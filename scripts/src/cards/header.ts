/**
 * Cabecera del perfil: terminal que se escribe sola, nombre con degradado y
 * glitch, un «átomo» con el stack principal orbitando en 3D y cifras que
 * ruedan como un contador.
 */
import type { Theme } from '../config/theme.ts';
import { checkMark, esc, gridPattern, icon, n, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { fmt } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

/** Generador determinista: mismo dibujo en cada build (sin ruido en git). */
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

// ---------------------------------------------------------------------------
// Átomo: órbitas elípticas inclinadas con los iconos del stack principal.
// ---------------------------------------------------------------------------

interface Orbit {
  readonly radius: number;
  /** Inclinación de la elipse en grados. */
  readonly tilt: number;
  /** Achatamiento (1 = círculo visto de frente). */
  readonly squash: number;
  readonly seconds: number;
  readonly icons: readonly string[];
}

interface AtomOptions {
  readonly cx: number;
  readonly cy: number;
  readonly core: number;
  readonly chip: number;
  readonly orbits: readonly Orbit[];
}

function atom(t: Theme, o: AtomOptions): string {
  const { cx, cy } = o;

  const orbits = o.orbits
    .map((orbit, oi) => {
      const ry = orbit.radius * orbit.squash;
      const path = `<ellipse rx="${orbit.radius}" ry="${n(ry)}" stroke="${t.line}" stroke-width="1.2"/><ellipse class="trace" style="animation-duration:${orbit.seconds}s" rx="${orbit.radius}" ry="${n(ry)}" stroke="${t.accent}" stroke-width="1.4" pathLength="100" stroke-dasharray="14 86" opacity=".8"/>`;

      // Cada icono gira en el plano achatado e inclinado; las transformaciones
      // inversas lo mantienen derecho y sin deformar.
      const chips = orbit.icons
        .map((slug, ii) => {
          const delay = -((orbit.seconds / orbit.icons.length) * ii + oi * 1.3);
          const timing = `animation-duration:${orbit.seconds}s;animation-delay:${n(delay)}s`;
          const size = o.chip * 0.95;
          return [
            `<g class="orb" style="${timing}">`,
            `<g transform="translate(${orbit.radius} 0)">`,
            `<g class="unorb" style="${timing}">`,
            `<g transform="scale(1 ${n(1 / orbit.squash)}) rotate(${-orbit.tilt})">`,
            `<g class="depth" style="${timing}">`,
            `<circle r="${o.chip}" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.3"/>`,
            icon(slug, -size / 2, -size / 2, size, t.ink),
            `</g></g></g></g></g>`,
          ].join('');
        })
        .join('');

      return `<g transform="translate(${cx} ${cy}) rotate(${orbit.tilt})">${path}<g transform="scale(1 ${orbit.squash})">${chips}</g></g>`;
    })
    .join('');

  // Núcleo: esfera con meridianos que giran.
  const r = o.core;
  const meridians = [0, 1, 2]
    .map(
      (i) =>
        `<ellipse class="meridian" style="animation-delay:${n(-i * 1.6)}s" cx="${cx}" cy="${cy}" rx="${r}" ry="${r}" stroke="${t.accent}" stroke-width="1" opacity=".45"/>`,
    )
    .join('');
  const core = [
    `<circle class="halo" cx="${cx}" cy="${cy}" r="${r}" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle class="halo" style="animation-delay:1.5s" cx="${cx}" cy="${cy}" r="${r}" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#coreFill)"/>`,
    meridians,
    `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${n(r * 0.34)}" stroke="${t.accent}" stroke-width="1" opacity=".35"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${t.accent}" stroke-width="1.6"/>`,
    `<rect x="${n(cx - r * 0.62)}" y="${n(cy - r * 0.3)}" width="${n(r * 1.24)}" height="${n(r * 0.6)}" rx="${n(r * 0.3)}" fill="${t.panel}" opacity=".82"/>`,
    text(cx, cy + r * 0.15, 'OHR', { cls: 'd7', size: Math.round(r * 0.42), fill: t.ink, anchor: 'middle', spacing: 1 }),
  ].join('');

  return `<circle cx="${cx}" cy="${cy}" r="${n(o.orbits[0]!.radius * GLOW)}" fill="url(#atomGlow)"/>${orbits}${core}`;
}

/** Radio del resplandor respecto a la órbita mayor. */
const GLOW = 1.5;

function atomDefs(t: Theme, cx: number, cy: number, orbitRadius: number): string {
  const glow = n(orbitRadius * GLOW);
  return [
    `<radialGradient id="atomGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} ${cy}) scale(${glow})"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="coreFill" cx=".35" cy=".3" r=".9"><stop stop-color="${t.panelAlt}"/><stop offset="1" stop-color="${t.panel}"/></radialGradient>`,
  ].join('');
}

const ATOM_CSS = `
.orb{animation:spin 14s linear infinite}
.unorb{animation:spin 14s linear infinite reverse}
@keyframes spin{to{transform:rotate(360deg)}}
.depth{transform-box:fill-box;transform-origin:center;animation:depth 14s linear infinite}
@keyframes depth{0%{opacity:.78;transform:scale(.96)}25%{opacity:1;transform:scale(1.14)}50%{opacity:.78;transform:scale(.96)}75%{opacity:.42;transform:scale(.78)}100%{opacity:.78;transform:scale(.96)}}
.trace{animation:trace 14s linear infinite}
@keyframes trace{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.meridian{transform-box:fill-box;transform-origin:center;animation:meridian 4.8s ease-in-out infinite alternate}
@keyframes meridian{from{transform:scaleX(1)}to{transform:scaleX(-1)}}
.halo{transform-box:fill-box;transform-origin:center;animation:halo 3s ease-out infinite}
@keyframes halo{from{transform:scale(1);opacity:.8}to{transform:scale(2.1);opacity:0}}`;

// ---------------------------------------------------------------------------
// Contador: cada dígito rueda hasta su valor final.
// ---------------------------------------------------------------------------

interface OdometerResult {
  readonly svg: string;
  readonly width: number;
  /** Dígitos usados: para generar solo los keyframes necesarios. */
  readonly steps: ReadonlySet<number>;
}

function odometer(id: string, x: number, baseline: number, value: string, size: number, fill: string, delay: number): OdometerResult {
  const lineH = Math.round(size * 1.15);
  const cell = Math.max(...'0123456789'.split('').map((d) => measure(d, 'display-700', size)));
  const steps = new Set<number>();
  let cx = x;
  let digitIndex = 0;
  const out = [...value].map((ch) => {
    if (!/\d/.test(ch)) {
      const w = measure(ch, 'display-700', size);
      const glyph = text(cx, baseline, ch, { cls: 'd7', size, fill });
      cx += w;
      return glyph;
    }
    // Pila 0‥9 y luego 0‥d; el último (el valor real) queda en la línea base,
    // así sin animación se lee la cifra correcta.
    const d = Number(ch);
    const seq = [...Array.from({ length: 10 }, (_, i) => i), ...Array.from({ length: d + 1 }, (_, i) => i)];
    steps.add(seq.length - 1);
    const stack = seq
      .map((digit, i) =>
        text(cx + cell / 2, baseline - (seq.length - 1 - i) * lineH, String(digit), { cls: 'd7', size, fill, anchor: 'middle' }),
      )
      .join('');
    const column = `<g class="od od${seq.length - 1}" style="animation-delay:${n(delay + digitIndex * 0.12)}s">${stack}</g>`;
    cx += cell;
    digitIndex += 1;
    return column;
  });
  const width = cx - x;
  const clip = `<clipPath id="${id}"><rect x="${n(x - 2)}" y="${n(baseline - size * 0.86)}" width="${n(width + 4)}" height="${n(size * 1.1)}"/></clipPath>`;
  return { svg: `${clip}<g clip-path="url(#${id})">${out.join('')}</g>`, width, steps };
}

function odometerCss(size: number, steps: ReadonlySet<number>): string {
  const lineH = Math.round(size * 1.15);
  return [
    `.od{animation-duration:2s;animation-timing-function:cubic-bezier(.16,.84,.24,1);animation-fill-mode:both}`,
    ...[...steps].map((k) => `.od${k}{animation-name:od${k}}@keyframes od${k}{from{transform:translateY(${k * lineH}px)}}`),
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Fichas de cifras con adorno propio.
// ---------------------------------------------------------------------------

type Adorn = 'spark' | 'check' | 'gauge' | 'langs';

interface Kpi {
  readonly label: string;
  readonly value: string;
  readonly adorn: Adorn;
}

function kpis({ profile: p, ui, stats }: CardContext): Kpi[] {
  return [
    { label: ui.header.contributions, value: fmt(stats.total, ui.locale), adorn: 'spark' },
    { label: ui.header.tests, value: fmt(p.automatedTests, ui.locale), adorn: 'check' },
    { label: ui.header.seo, value: '100/100', adorn: 'gauge' },
    { label: ui.telemetry.publicRepos, value: fmt(stats.publicRepos, ui.locale), adorn: 'langs' },
  ];
}

function adornment(kind: Adorn, ctx: CardContext, right: number, cy: number, room: number): string {
  if (room < 30) return '';
  const { theme: t, stats } = ctx;
  switch (kind) {
    case 'spark': {
      const w = Math.min(62, room);
      const h = 22;
      const weeks = stats.weekly.slice(-26);
      const max = Math.max(1, ...weeks);
      const pts = weeks.map((v, i) => `${n(right - w + (i / (weeks.length - 1)) * w)},${n(cy + h / 2 - (v / max) * h)}`);
      const last = pts.at(-1)?.split(',') ?? ['0', '0'];
      return `<polyline class="draw" points="${pts.join(' ')}" stroke="${t.accent}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/><circle class="blink" cx="${last[0]}" cy="${last[1]}" r="2.5" fill="${t.accentFill}"/>`;
    }
    case 'check':
      return `<circle cx="${right - 13}" cy="${cy}" r="13" fill="${t.accentFill}"/>${checkMark(right - 19.5, cy - 6, 12, t.onAccent, 2.2)}<circle class="halo" cx="${right - 13}" cy="${cy}" r="13" stroke="${t.accent}" stroke-width="1.2"/>`;
    case 'gauge':
      return `<circle cx="${right - 13}" cy="${cy}" r="12" stroke="${t.line}" stroke-width="3"/><circle class="draw" cx="${right - 13}" cy="${cy}" r="12" stroke="${t.accent}" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 ${right - 13} ${cy})"/>`;
    case 'langs': {
      const w = Math.min(62, room);
      const total = stats.languages.reduce((s, l) => s + l.count, 0) || 1;
      let x = right - w;
      return stats.languages
        .map((l, i) => {
          const seg = (w * l.count) / total;
          const out = `<rect class="seg" style="animation-delay:${n(2 + i * 0.1)}s" x="${n(x)}" y="${cy - 4}" width="${n(Math.max(0, seg - 1.5))}" height="8" rx="2" fill="${t.series[i % t.series.length]}"/>`;
          x += seg;
          return out;
        })
        .join('');
    }
  }
}

interface TileBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

function kpiTile(ctx: CardContext, k: Kpi, i: number, box: TileBox, size: number): { svg: string; steps: ReadonlySet<number> } {
  const { theme: t } = ctx;
  const { x, y, w, h } = box;
  const od = odometer(`kpi${i}`, x + 16, y + h - 16, k.value, size, i === 0 ? t.accent : t.ink, 1.2 + i * 0.25);
  const room = w - 32 - od.width - 12;
  return {
    steps: od.steps,
    svg: [
      `<g class="tile" style="animation-delay:${n(0.9 + i * 0.14)}s">`,
      `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" rx="12" fill="${t.panelAlt}" fill-opacity=".78" stroke="${t.line}"/>`,
      `<path d="M${n(x + 12)} ${y}H${n(x + 44)}" stroke="${t.accent}" stroke-width="2" stroke-linecap="round"/>`,
      text(x + 16, y + 23, k.label.toUpperCase(), { cls: 'm7', size: 9.5, fill: t.inkMute, spacing: measure(k.label, 'mono-700', 9.5, 1.2) > w - 32 ? 0.5 : 1.2 }),
      od.svg,
      adornment(k.adorn, ctx, x + w - 16, y + h - 27, room),
      '</g>',
    ].join(''),
  };
}

const TILE_CSS = `
.tile{animation:tile .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes tile{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.draw{animation:draw 1.8s cubic-bezier(.3,.7,.2,1) 1.6s both}
@keyframes draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.seg{transform-box:fill-box;transform-origin:0 50%;animation:seg .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes seg{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;

// ---------------------------------------------------------------------------
// Nombre: degradado, eco en contorno, glitch ocasional y destello.
// ---------------------------------------------------------------------------

function nameBlock(t: Theme, first: string, last: string, x: number, y1: number, y2: number, size: number, spacing: number): { svg: string; defs: string; css: string; width: number } {
  const width = measure(last, 'display-700', size, spacing);
  const line = (fill: string, extra = ''): string =>
    `${text(x, y1, first, { cls: 'd7', size, fill, spacing, extra })}${text(x, y2, last, { cls: 'd7', size, fill, spacing, extra })}`;
  const top = y1 - size * 0.86;
  const height = y2 - top + size * 0.14;
  return {
    width,
    defs: [
      `<clipPath id="nameClip">${line('#000')}</clipPath>`,
      `<linearGradient id="nameGrad" gradientUnits="userSpaceOnUse" x1="${x}" y1="${n(top)}" x2="${n(x + width)}" y2="${n(y2)}"><stop stop-color="${t.ink}"/><stop offset=".58" stop-color="${t.ink}"/><stop offset="1" stop-color="${t.accent}"/></linearGradient>`,
      `<linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity=".95"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    ].join(''),
    svg: [
      `<g class="rise">`,
      `<g transform="translate(4 4)" opacity=".32">${line('none', `stroke="${t.accent}" stroke-width="1"`)}</g>`,
      `<g class="glitch g1">${line(t.cyan)}</g>`,
      `<g class="glitch g2">${line(t.orange)}</g>`,
      line('url(#nameGrad)'),
      `</g>`,
      `<g clip-path="url(#nameClip)"><rect class="sheen" x="${n(x - 190)}" y="${n(top)}" width="130" height="${n(height)}" fill="url(#sheenGrad)"/></g>`,
      `<rect class="wipe" x="${n(x - 4)}" y="${n(top)}" width="${n(width + 12)}" height="${n(height)}" fill="${t.accentFill}"/>`,
    ].join(''),
    css: `
.rise{animation:rise .8s cubic-bezier(.2,.7,.2,1) .9s both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.wipe{transform-box:fill-box;transform:scaleX(0);animation:wipe 1.3s cubic-bezier(.7,0,.2,1) .4s both}
@keyframes wipe{0%{transform:scaleX(0);transform-origin:0 0}49%{transform:scaleX(1);transform-origin:0 0}51%{transform:scaleX(1);transform-origin:100% 0}100%{transform:scaleX(0);transform-origin:100% 0}}
.sheen{animation:sheen 7s cubic-bezier(.5,0,.3,1) 3s infinite}
@keyframes sheen{0%{transform:translateX(0) skewX(-18deg)}38%,100%{transform:translateX(${n(width + 380)}px) skewX(-18deg)}}
.glitch{opacity:0;animation:glitch 6.5s steps(1,end) 3.5s infinite}
.g2{animation-name:glitch2}
@keyframes glitch{0%,91%{opacity:0;transform:none}92%{opacity:.85;transform:translate(-5px,1px)}94%{opacity:.85;transform:translate(4px,-1px)}96%{opacity:.6;transform:translate(-2px,0)}97%,100%{opacity:0;transform:none}}
@keyframes glitch2{0%,91%{opacity:0;transform:none}92%{opacity:.8;transform:translate(5px,-1px)}94%{opacity:.8;transform:translate(-4px,2px)}96%{opacity:.5;transform:translate(3px,0)}97%,100%{opacity:0;transform:none}}`,
  };
}

// ---------------------------------------------------------------------------
// Terminal: cada línea se escribe carácter a carácter.
// ---------------------------------------------------------------------------

function typed(x: number, y: number, content: string, size: number, fill: string, start: number, perChar: number): string {
  const spans = [...content]
    .map((ch, i) => `<tspan class="ch" style="animation-delay:${n(start + i * perChar)}s">${esc(ch)}</tspan>`)
    .join('');
  return `<text x="${n(x)}" y="${n(y)}" class="m4" font-size="${size}" fill="${fill}" xml:space="preserve">${spans}</text>`;
}

const FX_CSS = `
.mote{opacity:0;animation:mote 9s linear infinite}
@keyframes mote{0%{transform:translateY(0);opacity:0}15%{opacity:.75}85%{opacity:.35}100%{transform:translateY(-70px);opacity:0}}
.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq 1.1s ease-in-out infinite alternate}
@keyframes eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
.blink{animation:blink 1.6s steps(2,start) infinite}
.caret{animation:blink 1s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.ch{animation:ch .03s linear both}
@keyframes ch{from{fill-opacity:0}}
.tag{animation:tagin .3s ease-out both}
@keyframes tagin{from{opacity:0}}
.drift{animation:drift 16s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(60px,-26px)}}`;

function coreIcons(ctx: CardContext): string[] {
  return ctx.profile.stack.flatMap((row) => row.items.filter((item) => item.core && item.icon).map((item) => item.icon as string));
}

/** Reparte los iconos del stack principal entre las órbitas. */
function orbitsFor(icons: readonly string[], big: number, small: number): Orbit[] {
  const third = Math.ceil(icons.length / 3);
  return [
    { radius: big, tilt: -30, squash: 0.36, seconds: 15, icons: icons.slice(0, third) },
    { radius: big, tilt: 30, squash: 0.36, seconds: 19, icons: icons.slice(third, third * 2) },
    { radius: small, tilt: 90, squash: 0.42, seconds: 12, icons: icons.slice(third * 2) },
  ];
}

export function renderHeader(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderHeaderMobile(ctx);
  const { theme: t, profile: p, ui, buildDate } = ctx;
  const W = 1000;
  const H = 478;
  const PAD = 40;
  const scene = { cx: 800, cy: 214 } as const;

  // --- Barra superior ---------------------------------------------------
  const location = `${p.location.city} · ${p.location.tz} · ${p.location.coords}`;
  const buildLabel = `OHR//SYS · build ${buildDate.replaceAll('-', '.')}`;
  const topBar = [
    `<circle class="blink" cx="48" cy="32" r="4" fill="${t.accentFill}"/>`,
    text(60, 36, ui.header.online, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
    text(60 + measure(ui.header.online, 'mono-700', 11, 1.6) + 16, 36, location, { cls: 'm4', size: 11, fill: t.inkMute, spacing: 0.6 }),
    text(W - PAD, 36, buildLabel, { cls: 'm4', size: 11, fill: t.inkMute, anchor: 'end', spacing: 0.6 }),
    equalizer(W - PAD - measure(buildLabel, 'mono-400', 11, 0.6) - 38, 38, t.accentFill),
    `<path d="M24 54H${W - 24}" stroke="${t.line}"/>`,
  ].join('');

  // --- Terminal ---------------------------------------------------------
  const term = { x: PAD, y: 70, w: 540, h: 134 } as const;
  const tagColor: Record<string, string> = { run: t.cyan, ok: t.accent, live: t.orange };
  const tagW = measure('[live] ', 'mono-700', 12);
  let clock = 0.5;
  const lines = p.boot
    .map((line, i) => {
      const y = term.y + 50 + i * 18.5;
      const tag = `[${line.tag.padStart(3, ' ').padEnd(4, ' ')}]`;
      const start = clock;
      clock += 0.18 + [...line.text].length * 0.016 + 0.22;
      return `<g class="tag" style="animation-delay:${n(start)}s">${text(term.x + 18, y, tag, { cls: 'm7', size: 12, fill: tagColor[line.tag] ?? t.inkSoft })}</g>${typed(term.x + 18 + tagW, y, line.text, 12.5, t.inkSoft, start + 0.18, 0.016)}`;
    })
    .join('');
  const lastLine = p.boot.at(-1)?.text ?? '';
  const caretX = term.x + 18 + tagW + measure(lastLine, 'mono-400', 12.5) + 6;
  const caretY = term.y + 50 + (p.boot.length - 1) * 18.5;
  const terminal = [
    `<rect x="${term.x}" y="${term.y}" width="${term.w}" height="${term.h}" rx="12" fill="${t.panelAlt}" fill-opacity=".72" stroke="${t.line}"/>`,
    `<path d="M${term.x} ${term.y + 26}H${term.x + term.w}" stroke="${t.line}"/>`,
    `<circle cx="${term.x + 18}" cy="${term.y + 13}" r="4" fill="${t.orange}"/><circle cx="${term.x + 32}" cy="${term.y + 13}" r="4" fill="${t.accentFill}"/><circle cx="${term.x + 46}" cy="${term.y + 13}" r="4" fill="${t.cyan}"/>`,
    text(term.x + 66, term.y + 17, ui.header.terminal, { cls: 'm4', size: 10.5, fill: t.inkMute, spacing: 0.4 }),
    text(term.x + term.w - 16, term.y + 17, 'zsh', { cls: 'm4', size: 10.5, fill: t.inkMute, anchor: 'end' }),
    lines,
    `<g class="tag" style="animation-delay:${n(clock)}s"><rect class="caret" x="${n(caretX)}" y="${n(caretY - 11)}" width="8" height="14" fill="${t.accentFill}"/></g>`,
  ].join('');

  // --- Nombre y rol ------------------------------------------------------
  const name = nameBlock(t, p.name.first, p.name.last, PAD + 2, 268, 328, 62, -1.6);
  const role = [
    `<rect x="${PAD + 4}" y="352" width="56" height="4" rx="2" fill="${t.accentFill}"/>`,
    text(PAD + 72, 359, p.role, { cls: 'd5', size: 18.5, fill: t.inkSoft }),
  ].join('');

  // --- Átomo -------------------------------------------------------------
  const orbits = orbitsFor(coreIcons(ctx), 158, 106);
  const legend = p.orbit.join('  ·  ');
  const sceneOut = [
    atom(t, { cx: scene.cx, cy: scene.cy, core: 36, chip: 19, orbits }),
    text(scene.cx, 352, legend, { cls: 'm7', size: 10.5, fill: t.inkMute, anchor: 'middle', spacing: 1.6 }),
  ].join('');

  // --- Cifras ------------------------------------------------------------
  const gap = 14;
  const tileW = (W - PAD * 2 - gap * 3) / 4;
  const steps = new Set<number>();
  const tiles = kpis(ctx)
    .map((k, i) => {
      const tile = kpiTile(ctx, k, i, { x: PAD + i * (tileW + gap), y: 384, w: tileW, h: 72 }, 30);
      tile.steps.forEach((s) => steps.add(s));
      return tile.svg;
    })
    .join('');

  const css = `${name.css}${ATOM_CSS}${TILE_CSS}${FX_CSS}
${odometerCss(30, steps)}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-120px)}to{transform:translateY(${H + 40}px)}}`;

  const defs = [
    name.defs,
    atomDefs(t, scene.cx, scene.cy, 158),
    gridPattern('grid', 24, t.line, t.gridOpacity),
    `<radialGradient id="aura2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 430) scale(360)"><stop stop-color="${t.cyan}" stop-opacity=".1"/><stop offset="1" stop-color="${t.cyan}" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity="${t.scanOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    `<linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}"><stop stop-color="${t.accent}" stop-opacity=".75"/><stop offset=".3" stop-color="${t.line}"/><stop offset=".75" stop-color="${t.line}"/><stop offset="1" stop-color="${t.cyan}" stop-opacity=".6"/></linearGradient>`,
    `<clipPath id="panel"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22"/></clipPath>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="${t.panel}"/>`,
    `<g clip-path="url(#panel)">`,
    `<rect width="${W}" height="${H}" fill="url(#grid)"/>`,
    `<rect class="drift" x="-240" y="70" width="720" height="720" fill="url(#aura2)"/>`,
    `<rect class="scan" x="0" y="0" width="${W}" height="110" fill="url(#scanGrad)"/>`,
    particles(18, W, H, t.accentFill, 7),
    `</g>`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" stroke="url(#rim)" stroke-width="1.5"/>`,
    topBar,
    sceneOut,
    terminal,
    name.svg,
    role,
    tiles,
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

/** Cabecera para teléfono: átomo arriba, nombre grande y cifras en 2 × 2. */
function renderHeaderMobile(ctx: CardContext): string {
  const { theme: t, profile: p, ui } = ctx;
  const MW = MOBILE_W;
  const PAD = 22;
  const scene = { cx: MW / 2, cy: 146 } as const;

  const topBar = [
    `<circle class="blink" cx="${PAD + 4}" cy="28" r="4" fill="${t.accentFill}"/>`,
    text(PAD + 16, 32, ui.header.online, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
    equalizer(PAD + 16 + measure(ui.header.online, 'mono-700', 11, 1.6) + 10, 34, t.accentFill),
    text(MW - PAD, 32, `${p.location.city} · ${p.location.tz}`, { cls: 'm4', size: 11, fill: t.inkMute, anchor: 'end', spacing: 0.4 }),
    `<path d="M${PAD - 6} 48H${MW - PAD + 6}" stroke="${t.line}"/>`,
  ].join('');

  const orbits = orbitsFor(coreIcons(ctx), 122, 84);
  const sceneOut = [
    atom(t, { cx: scene.cx, cy: scene.cy, core: 28, chip: 16, orbits }),
    text(scene.cx, 256, p.orbit.join(' · '), { cls: 'm7', size: 10.5, fill: t.inkMute, anchor: 'middle', spacing: 1.4 }),
  ].join('');

  const name = nameBlock(t, p.name.first, p.name.last, PAD - 2, 312, 356, 42, -1);
  const roleLines = p.role.split(' · ');
  const role = [
    `<rect x="${PAD}" y="374" width="4" height="${roleLines.length * 22 - 2}" rx="2" fill="${t.accentFill}"/>`,
    ...roleLines.map((line, i) => text(PAD + 14, 389 + i * 22, line, { cls: 'd5', size: 16.5, fill: t.inkSoft })),
  ].join('');

  // Estado actual: la última línea de la terminal, como ficha.
  const live = p.boot.at(-1)?.text ?? '';
  const pillY = 374 + roleLines.length * 22 + 14;
  const pill = [
    `<rect x="${PAD}" y="${pillY}" width="${n(Math.min(MW - PAD * 2, measure(live, 'mono-400', 11.5) + 40))}" height="30" rx="15" fill="${t.panelAlt}" fill-opacity=".78" stroke="${t.line}"/>`,
    `<circle cx="${PAD + 15}" cy="${pillY + 15}" r="3.5" fill="${t.orange}"/>`,
    `<circle class="halo" cx="${PAD + 15}" cy="${pillY + 15}" r="3.5" stroke="${t.orange}" stroke-width="1.2"/>`,
    typed(PAD + 27, pillY + 19, live, 11.5, t.inkSoft, 1.6, 0.03),
  ].join('');

  const gap = 10;
  const tileW = (MW - PAD * 2 - gap) / 2;
  const tileH = 66;
  const tilesTop = pillY + 46;
  const steps = new Set<number>();
  const tiles = kpis(ctx)
    .map((k, i) => {
      const tile = kpiTile(
        ctx,
        k,
        i,
        { x: PAD + (i % 2) * (tileW + gap), y: tilesTop + Math.floor(i / 2) * (tileH + gap), w: tileW, h: tileH },
        26,
      );
      tile.steps.forEach((s) => steps.add(s));
      return tile.svg;
    })
    .join('');
  const MH = tilesTop + 2 * tileH + gap + PAD;

  const css = `${name.css}${ATOM_CSS}${TILE_CSS}${FX_CSS}
${odometerCss(26, steps)}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-120px)}to{transform:translateY(${MH + 40}px)}}`;

  const defs = [
    name.defs,
    atomDefs(t, scene.cx, scene.cy, 122),
    gridPattern('grid', 24, t.line, t.gridOpacity),
    `<linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.accentFill}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accentFill}" stop-opacity="${t.scanOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    `<linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${MW}" y2="${MH}"><stop stop-color="${t.accent}" stop-opacity=".75"/><stop offset=".3" stop-color="${t.line}"/><stop offset=".75" stop-color="${t.line}"/><stop offset="1" stop-color="${t.cyan}" stop-opacity=".6"/></linearGradient>`,
    `<clipPath id="panel"><rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18"/></clipPath>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" fill="${t.panel}"/>`,
    `<g clip-path="url(#panel)">`,
    `<rect width="${MW}" height="${MH}" fill="url(#grid)"/>`,
    `<rect class="scan" x="0" y="0" width="${MW}" height="110" fill="url(#scanGrad)"/>`,
    particles(10, MW, MH, t.accentFill, 11),
    `</g>`,
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" stroke="url(#rim)" stroke-width="1.5"/>`,
    topBar,
    sceneOut,
    name.svg,
    role,
    pill,
    tiles,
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
