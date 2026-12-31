import { gridPattern, n, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { fmt } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const W = 1000;
const H = 400;
const ORBIT = { cx: 800, cy: 224, ring: 118, label: 146 } as const;
const SWEEP_SECONDS = 6;

/** Generador determinista: mismas partículas en cada build (sin ruido en git). */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Motas que suben y se desvanecen por el fondo del panel. */
function particles(count: number, w: number, h: number, fill: string, seed: number): string {
  const rnd = seeded(seed);
  return Array.from({ length: count }, () => {
    const x = 20 + rnd() * (w - 40);
    const y = 70 + rnd() * (h - 90);
    const r = 0.8 + rnd() * 1.4;
    const dur = 6 + rnd() * 7;
    const delay = rnd() * 8;
    return `<circle class="mote" style="animation-duration:${n(dur)}s;animation-delay:${n(delay)}s" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;
  }).join('');
}

/** Barras de ecualizador (señal en vivo). */
function equalizer(x: number, baseline: number, fill: string): string {
  return [7, 11, 5, 9, 6]
    .map(
      (h, i) =>
        `<rect class="eq" style="animation-delay:${n(i * 0.17)}s" x="${n(x + i * 5)}" y="${baseline - h}" width="3" height="${h}" rx="1" fill="${fill}"/>`,
    )
    .join('');
}

const FX_CSS = `
.mote{opacity:0;animation:mote 9s linear infinite}
@keyframes mote{0%{transform:translateY(0);opacity:0}15%{opacity:.75}85%{opacity:.35}100%{transform:translateY(-70px);opacity:0}}
.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq 1.1s ease-in-out infinite alternate}
@keyframes eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
.kpi{animation:kpi .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes kpi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;

export function renderHeader(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderHeaderMobile(ctx);
  const { theme: t, profile: p, ui, stats, buildDate } = ctx;
  const kpis = [
    { value: fmt(stats.total, ui.locale), label: ui.header.contributions },
    { value: fmt(p.automatedTests, ui.locale), label: ui.header.tests },
    { value: '100/100', label: ui.header.seo },
  ];

  // --- Barra superior ---------------------------------------------------
  const location = `${p.location.city} · ${p.location.tz} · ${p.location.coords}`;
  const buildLabel = `OHR//SYS · build ${buildDate.replaceAll('-', '.')}`;
  const topBar = [
    `<circle class="blink" cx="48" cy="32" r="4" fill="${t.accentFill}"/>`,
    text(60, 36, ui.header.online, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
    text(60 + measure(ui.header.online, 'mono-700', 11, 1.6) + 16, 36, location, { cls: 'm4', size: 11, fill: t.inkMute, spacing: 0.6 }),
    text(W - 40, 36, buildLabel, {
      cls: 'm4',
      size: 11,
      fill: t.inkMute,
      anchor: 'end',
      spacing: 0.6,
    }),
    equalizer(W - 40 - measure(buildLabel, 'mono-400', 11, 0.6) - 38, 38, t.accentFill),
    `<path d="M24 56H${W - 24}" stroke="${t.line}"/>`,
  ].join('');

  // --- Secuencia de arranque -------------------------------------------
  const tagColor: Record<string, string> = { run: t.cyan, ok: t.accent, live: t.orange };
  const boot = p.boot
    .map((line, i) => {
      const y = 90 + i * 21;
      const tag = `[${line.tag.padStart(3, ' ').padEnd(4, ' ')}]`;
      return `<g class="boot" style="animation-delay:${n(0.25 + i * 0.32)}s">${text(48, y, tag, {
        cls: 'm7',
        size: 12,
        fill: tagColor[line.tag] ?? t.inkSoft,
      })}${text(104, y, line.text, { cls: 'm4', size: 12.5, fill: t.inkSoft })}</g>`;
    })
    .join('');
  const lastBootY = 90 + (p.boot.length - 1) * 21;
  const cursorX = 104 + measure(p.boot.at(-1)?.text ?? '', 'mono-400', 12.5) + 6;
  const cursor = `<rect class="caret" x="${n(cursorX)}" y="${lastBootY - 11}" width="8" height="14" fill="${t.accentFill}"/>`;

  // --- Nombre y rol ------------------------------------------------------
  const nameSize = 60;
  const lastWidth = measure(p.name.last, 'display-700', nameSize, -1.5);
  const name = [
    `<g class="rise" style="animation-delay:1.7s">`,
    text(44, 252, p.name.first, { cls: 'd7', size: nameSize, fill: t.ink, spacing: -1.5 }),
    text(44, 312, p.name.last, { cls: 'd7', size: nameSize, fill: t.ink, spacing: -1.5 }),
    `</g>`,
    `<g clip-path="url(#nameClip)"><rect class="sheen" x="-150" y="196" width="120" height="130" fill="url(#sheenGrad)"/></g>`,
    `<rect class="wipe" x="40" y="200" width="${n(lastWidth + 12)}" height="124" fill="${t.accentFill}"/>`,
    `<rect x="44" y="326" width="56" height="4" fill="${t.accentFill}"/>`,
    text(112, 332, p.role, { cls: 'd5', size: 18, fill: t.inkSoft }),
  ].join('');

  // --- KPIs inferiores ---------------------------------------------------
  let kx = 44;
  const kpiRow = kpis
    .map((k, ki) => {
      const vw = measure(k.value, 'display-700', 18);
      const lw = measure(k.label, 'mono-400', 11);
      const out = `<g class="kpi" style="animation-delay:${n(2.4 + ki * 0.18)}s">${text(kx, 372, k.value, { cls: 'd7', size: 18, fill: t.accent })}${text(kx + vw + 8, 371, k.label, {
        cls: 'm4',
        size: 11,
        fill: t.inkMute,
      })}</g>`;
      kx += vw + 8 + lw + 28;
      return out;
    })
    .join('');

  // --- Radar orbital -----------------------------------------------------
  const { cx, cy, ring, label } = ORBIT;
  const nodes = p.orbit
    .map((lbl, i) => {
      const deg = (360 / p.orbit.length) * i;
      const rad = ((deg - 90) * Math.PI) / 180;
      const nx = cx + Math.cos(rad) * ring;
      const ny = cy + Math.sin(rad) * ring;
      const lx = cx + Math.cos(rad) * label;
      const ly = cy + Math.sin(rad) * label;
      const delay = (deg / 360) * SWEEP_SECONDS;
      return `<g class="ping" style="animation-delay:${n(delay)}s"><circle cx="${n(nx)}" cy="${n(ny)}" r="5" fill="${t.panel}" stroke="${t.accent}" stroke-width="1.5"/><circle cx="${n(nx)}" cy="${n(ny)}" r="2" fill="${t.accentFill}"/>${text(lx, ly + 4, lbl, {
        cls: 'm7',
        size: 11,
        fill: t.ink,
        anchor: 'middle',
        spacing: 1.4,
      })}</g>`;
    })
    .join('');

  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i * 5 * Math.PI) / 180;
    const r1 = ring + 8;
    const r2 = ring + (i % 6 === 0 ? 16 : 12);
    return `M${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)}L${n(cx + Math.cos(a) * r2)} ${n(cy + Math.sin(a) * r2)}`;
  }).join('');

  // Cuña de barrido: trailing de -140° a -90° (línea guía arriba, gira en sentido horario).
  const polar = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    return { x: cx + Math.cos(r) * ring, y: cy + Math.sin(r) * ring };
  };
  const wedgeFrom = polar(-140);
  const wedgeTo = polar(-90);

  const radar = [
    `<circle cx="${cx}" cy="${cy}" r="${ring}" stroke="${t.line}" stroke-width="1"/>`,
    `<path d="${ticks}" stroke="${t.inkMute}" stroke-width="1" opacity=".55"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${ring * 0.66}" stroke="${t.lineSoft}" stroke-width="1"/>`,
    `<circle class="spin-rev" cx="${cx}" cy="${cy}" r="${ring * 0.4}" stroke="${t.accent}" stroke-width="1.2" stroke-dasharray="3 7" opacity=".9"/>`,
    `<path d="M${cx - ring} ${cy}H${cx + ring}M${cx} ${cy - ring}V${cy + ring}" stroke="${t.lineSoft}"/>`,
    // Barrido: arranca apuntando arriba (-90°) para sincronizar con los nodos.
    `<g class="sweep"><path d="M${cx} ${cy}L${n(wedgeFrom.x)} ${n(wedgeFrom.y)}A${ring} ${ring} 0 0 1 ${n(wedgeTo.x)} ${n(wedgeTo.y)}Z" fill="url(#sweepGrad)"/><path d="M${cx} ${cy}L${cx} ${cy - ring}" stroke="${t.accent}" stroke-width="1.5"/></g>`,
    nodes,
    `<g class="sat"><circle cx="${n(cx + ring * 0.66)}" cy="${cy}" r="3" fill="${t.cyan}"/></g>`,
    `<g class="sat sat2"><circle cx="${cx}" cy="${n(cy - ring * 0.4)}" r="2.5" fill="${t.orange}"/></g>`,
    `<circle class="core" cx="${cx}" cy="${cy}" r="30" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle cx="${cx}" cy="${cy}" r="30" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.5"/>`,
    text(cx, cy + 6, 'OHR', { cls: 'd7', size: 17, fill: t.ink, anchor: 'middle', spacing: 1 }),
  ].join('');

  const css = `
.blink{animation:blink 1.6s steps(2,start) infinite}
.caret{animation:blink 1s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.boot{animation:boot .5s cubic-bezier(.2,.7,.2,1) both}
@keyframes boot{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
.rise{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.wipe{transform-box:fill-box;transform:scaleX(0);animation:wipe 1.3s cubic-bezier(.7,0,.2,1) 1.2s both}
@keyframes wipe{0%{transform:scaleX(0);transform-origin:0 0}49%{transform:scaleX(1);transform-origin:0 0}51%{transform:scaleX(1);transform-origin:100% 0}100%{transform:scaleX(0);transform-origin:100% 0}}
.sweep{transform-origin:${cx}px ${cy}px;animation:spin ${SWEEP_SECONDS}s linear infinite}
.spin-rev{transform-origin:${cx}px ${cy}px;animation:spin 24s linear infinite reverse}
@keyframes spin{to{transform:rotate(360deg)}}
.ping{animation:ping ${SWEEP_SECONDS}s ease-out infinite}
@keyframes ping{0%{opacity:1}6%{opacity:1}30%{opacity:.45}100%{opacity:.45}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-120px)}to{transform:translateY(${H + 40}px)}}
.sat{transform-origin:${cx}px ${cy}px;animation:spin 11s linear infinite}
.sat2{animation-duration:7s;animation-direction:reverse}
.core{transform-box:fill-box;transform-origin:center;animation:core 3s ease-out infinite}
@keyframes core{from{transform:scale(1);opacity:.8}to{transform:scale(1.9);opacity:0}}
.sheen{animation:sheen 7s cubic-bezier(.5,0,.3,1) 3.4s infinite}
@keyframes sheen{0%{transform:translateX(0) skewX(-18deg)}38%,100%{transform:translateX(${n(lastWidth + 320)}px) skewX(-18deg)}}${FX_CSS}`;

  const defs = [
    `<clipPath id="nameClip">${text(44, 252, p.name.first, { cls: 'd7', size: nameSize, fill: '#000', spacing: -1.5 })}${text(44, 312, p.name.last, { cls: 'd7', size: nameSize, fill: '#000', spacing: -1.5 })}</clipPath>`,
    `<linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity=".95"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    gridPattern('grid', 24, t.line, t.gridOpacity),
    `<radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} ${cy}) scale(300)"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="sweepGrad" gradientUnits="userSpaceOnUse" x1="${n(cx - ring * 0.8)}" y1="${cy}" x2="${cx}" y2="${cy}"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity=".28"/></linearGradient>`,
    `<linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity="${t.scanOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    `<clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20"/></clipPath>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${t.panel}"/>`,
    `<g clip-path="url(#panel)">`,
    `<rect width="${W}" height="${H}" fill="url(#grid)"/>`,
    `<rect width="${W}" height="${H}" fill="url(#glow)"/>`,
    `<rect class="scan" x="0" y="0" width="${W}" height="110" fill="url(#scanGrad)"/>`,
    particles(16, W, H, t.accentFill, 7),
    `</g>`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" stroke="${t.line}" stroke-width="1.5"/>`,
    topBar,
    boot,
    cursor,
    name,
    kpiRow,
    radar,
  ].join('\n');

  return svgDocument({
    width: W,
    height: H,
    title: `${p.name.first} ${p.name.last} — ${p.role}`,
    desc: ui.header.desc(p.role, p.location.city),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    defs,
    body,
  });
}

/** Cabecera para teléfono: una columna, nombre grande y KPIs en tres celdas. */
function renderHeaderMobile({ theme: t, profile: p, ui, stats }: CardContext): string {
  const MW = MOBILE_W;
  const MH = 452;
  const PAD = 22;
  const orbit = { cx: MW - 70, cy: 206, ring: 40 } as const;

  const topBar = [
    `<circle class="blink" cx="${PAD + 4}" cy="28" r="4" fill="${t.accentFill}"/>`,
    text(PAD + 16, 32, ui.header.online, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
    equalizer(PAD + 16 + measure(ui.header.online, 'mono-700', 11, 1.6) + 10, 34, t.accentFill),
    text(MW - PAD, 32, `${p.location.city} · ${p.location.tz}`, {
      cls: 'm4',
      size: 11,
      fill: t.inkMute,
      anchor: 'end',
      spacing: 0.4,
    }),
    `<path d="M${PAD - 6} 48H${MW - PAD + 6}" stroke="${t.line}"/>`,
  ].join('');

  const tagColor: Record<string, string> = { run: t.cyan, ok: t.accent, live: t.orange };
  const bootSize = 11;
  const tagW = measure('[run ] ', 'mono-700', bootSize);
  const boot = p.boot
    .map((line, i) => {
      const y = 76 + i * 20;
      const tag = `[${line.tag.padStart(3, ' ').padEnd(4, ' ')}]`;
      return `<g class="boot" style="animation-delay:${n(0.25 + i * 0.32)}s">${text(PAD, y, tag, {
        cls: 'm7',
        size: bootSize,
        fill: tagColor[line.tag] ?? t.inkSoft,
      })}${text(PAD + tagW, y, line.text, { cls: 'm4', size: bootSize, fill: t.inkSoft })}</g>`;
    })
    .join('');

  const nameSize = 42;
  const lastWidth = measure(p.name.last, 'display-700', nameSize, -1);
  const roleLines = p.role.split(' · ');
  const name = [
    `<g class="rise" style="animation-delay:1.7s">`,
    text(PAD - 2, 236, p.name.first, { cls: 'd7', size: nameSize, fill: t.ink, spacing: -1 }),
    text(PAD - 2, 280, p.name.last, { cls: 'd7', size: nameSize, fill: t.ink, spacing: -1 }),
    `</g>`,
    `<g clip-path="url(#nameClip)"><rect class="sheen" x="-130" y="196" width="100" height="96" fill="url(#sheenGrad)"/></g>`,
    `<rect class="wipe" x="${PAD - 6}" y="198" width="${n(lastWidth + 12)}" height="92" fill="${t.accentFill}"/>`,
    `<rect x="${PAD}" y="302" width="4" height="${roleLines.length * 22 - 2}" rx="2" fill="${t.accentFill}"/>`,
    ...roleLines.map((line, i) => text(PAD + 14, 317 + i * 22, line, { cls: 'd5', size: 16.5, fill: t.inkSoft })),
  ].join('');

  const kpis = [
    { value: fmt(stats.total, ui.locale), label: ui.header.contributions },
    { value: fmt(p.automatedTests, ui.locale), label: ui.header.tests },
    { value: '100/100', label: ui.header.seo },
  ];
  const cellW = (MW - PAD * 2) / kpis.length;
  const kpiTop = 372;
  const kpiRow = kpis
    .map((k, i) => {
      const x = PAD + i * cellW;
      // Rótulo en dos líneas: corta por el separador o por el primer espacio.
      const cut = k.label.includes(' / ') ? k.label.indexOf(' / ') : k.label.indexOf(' ');
      const lines = cut > 0 ? [k.label.slice(0, cut), k.label.slice(cut + 1)] : [k.label];
      return [
        i > 0 ? `<path d="M${n(x - 8)} ${kpiTop + 2}V${kpiTop + 54}" stroke="${t.lineSoft}"/>` : '',
        `<g class="kpi" style="animation-delay:${n(2.4 + i * 0.18)}s">`,
        text(x, kpiTop + 22, k.value, { cls: 'd7', size: 21, fill: t.accent, spacing: -0.3 }),
        ...lines.map((line, li) => text(x, kpiTop + 40 + li * 13, line, { cls: 'm4', size: 10.5, fill: t.inkMute })),
        '</g>',
      ].join('');
    })
    .join('');

  const { cx, cy, ring } = orbit;
  const nodes = p.orbit
    .map((_, i) => {
      const deg = (360 / p.orbit.length) * i;
      const rad = ((deg - 90) * Math.PI) / 180;
      const nx = cx + Math.cos(rad) * ring;
      const ny = cy + Math.sin(rad) * ring;
      return `<g class="ping" style="animation-delay:${n((deg / 360) * SWEEP_SECONDS)}s"><circle cx="${n(nx)}" cy="${n(ny)}" r="3.5" fill="${t.panel}" stroke="${t.accent}" stroke-width="1.2"/><circle cx="${n(nx)}" cy="${n(ny)}" r="1.4" fill="${t.accentFill}"/></g>`;
    })
    .join('');
  const polar = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    return { x: cx + Math.cos(r) * ring, y: cy + Math.sin(r) * ring };
  };
  const wedgeFrom = polar(-140);
  const wedgeTo = polar(-90);
  const radar = [
    `<circle cx="${cx}" cy="${cy}" r="${ring}" stroke="${t.line}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${n(ring * 0.62)}" stroke="${t.lineSoft}"/>`,
    `<g class="sweep"><path d="M${cx} ${cy}L${n(wedgeFrom.x)} ${n(wedgeFrom.y)}A${ring} ${ring} 0 0 1 ${n(wedgeTo.x)} ${n(wedgeTo.y)}Z" fill="url(#sweepGrad)"/><path d="M${cx} ${cy}L${cx} ${cy - ring}" stroke="${t.accent}" stroke-width="1.2"/></g>`,
    nodes,
    `<g class="sat"><circle cx="${n(cx + ring * 0.62)}" cy="${cy}" r="2.5" fill="${t.cyan}"/></g>`,
    `<circle class="core" cx="${cx}" cy="${cy}" r="14" stroke="${t.accent}" stroke-width="1.2"/>`,
    `<circle cx="${cx}" cy="${cy}" r="14" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.2"/>`,
    text(cx, cy + 3.5, 'OHR', { cls: 'd7', size: 9.5, fill: t.ink, anchor: 'middle', spacing: 0.6 }),
  ].join('');

  const css = `
.blink{animation:blink 1.6s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.boot{animation:boot .5s cubic-bezier(.2,.7,.2,1) both}
@keyframes boot{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
.rise{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.wipe{transform-box:fill-box;transform:scaleX(0);animation:wipe 1.3s cubic-bezier(.7,0,.2,1) 1.2s both}
@keyframes wipe{0%{transform:scaleX(0);transform-origin:0 0}49%{transform:scaleX(1);transform-origin:0 0}51%{transform:scaleX(1);transform-origin:100% 0}100%{transform:scaleX(0);transform-origin:100% 0}}
.sweep{transform-origin:${cx}px ${cy}px;animation:spin ${SWEEP_SECONDS}s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.ping{animation:ping ${SWEEP_SECONDS}s ease-out infinite}
@keyframes ping{0%{opacity:1}6%{opacity:1}30%{opacity:.45}100%{opacity:.45}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-120px)}to{transform:translateY(${MH + 40}px)}}
.sat{transform-origin:${cx}px ${cy}px;animation:spin 11s linear infinite}
.core{transform-box:fill-box;transform-origin:center;animation:core 3s ease-out infinite}
@keyframes core{from{transform:scale(1);opacity:.8}to{transform:scale(2);opacity:0}}
.sheen{animation:sheen 7s cubic-bezier(.5,0,.3,1) 3.4s infinite}
@keyframes sheen{0%{transform:translateX(0) skewX(-18deg)}38%,100%{transform:translateX(${n(lastWidth + 280)}px) skewX(-18deg)}}${FX_CSS}`;

  const defs = [
    `<clipPath id="nameClip">${text(PAD - 2, 236, p.name.first, { cls: 'd7', size: nameSize, fill: '#000', spacing: -1 })}${text(PAD - 2, 280, p.name.last, { cls: 'd7', size: nameSize, fill: '#000', spacing: -1 })}</clipPath>`,
    `<linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity=".95"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    gridPattern('grid', 24, t.line, t.gridOpacity),
    `<radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} ${cy}) scale(220)"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="sweepGrad" gradientUnits="userSpaceOnUse" x1="${n(cx - ring * 0.8)}" y1="${cy}" x2="${cx}" y2="${cy}"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity=".28"/></linearGradient>`,
    `<linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity="${t.scanOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    `<clipPath id="panel"><rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18"/></clipPath>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" fill="${t.panel}"/>`,
    `<g clip-path="url(#panel)">`,
    `<rect width="${MW}" height="${MH}" fill="url(#grid)"/>`,
    `<rect width="${MW}" height="${MH}" fill="url(#glow)"/>`,
    `<rect class="scan" x="0" y="0" width="${MW}" height="110" fill="url(#scanGrad)"/>`,
    particles(9, MW, MH, t.accentFill, 11),
    `</g>`,
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" stroke="${t.line}" stroke-width="1.5"/>`,
    topBar,
    boot,
    radar,
    name,
    `<path d="M${PAD - 6} 360H${MW - PAD + 6}" stroke="${t.line}"/>`,
    kpiRow,
  ].join('\n');

  return svgDocument({
    width: MW,
    height: MH,
    title: `${p.name.first} ${p.name.last} — ${p.role}`,
    desc: ui.header.desc(p.role, p.location.city),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    defs,
    body,
  });
}
