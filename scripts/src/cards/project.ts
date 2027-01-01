/**
 * Tarjeta de proyecto: ventana con una ilustración animada de lo que hace,
 * descripción, tecnologías y su métrica con contador.
 */
import type { Ui } from '../config/i18n.ts';
import type { Project, ProjectStatus } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { odometer, odometerCss } from '../core/odometer.ts';
import { arrowUpRight, cornerMarks, n, svgDocument, text } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import type { CardContext } from './context.ts';
import { ART_H, ART_W, PROJECT_ART_CSS, projectArt, type ArtKind } from './project-art.ts';

const W = 490;
const H = 458;
const PAD = 26;

function statusMeta(t: Theme, ui: Ui, s: ProjectStatus): { label: string; color: string; pulse: boolean } {
  const label = ui.project.status[s];
  switch (s) {
    case 'live':
      return { label, color: t.accent, pulse: true };
    case 'building':
      return { label, color: t.orange, pulse: true };
    case 'done':
      return { label, color: t.inkSoft, pulse: false };
  }
}

/** Resplandor del color del estado en la esquina de la tarjeta. */
function auraDefs(color: string, w: number, h: number, r: number): string {
  return [
    `<radialGradient id="aura"><stop stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    `<clipPath id="card"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}"/></clipPath>`,
  ].join('');
}

/** Ventana con barra de título y la ilustración del proyecto dentro. */
function preview(t: Theme, p: Project, x: number, y: number, w: number): string {
  const bar = 26;
  const scale = (w - 20) / ART_W;
  const h = bar + ART_H * scale + 20;
  const repoPath = p.repo.replace('https://github.com/', '');
  return [
    `<rect x="${x}" y="${y}" width="${w}" height="${n(h)}" rx="12" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<path d="M${x} ${y + bar}H${x + w}" stroke="${t.line}"/>`,
    `<circle cx="${x + 16}" cy="${y + 13}" r="3.5" fill="${t.orange}"/><circle cx="${x + 28}" cy="${y + 13}" r="3.5" fill="${t.accentFill}"/><circle cx="${x + 40}" cy="${y + 13}" r="3.5" fill="${t.cyan}"/>`,
    bar >= 24 && w > 300 ? text(x + 56, y + 17, fit(repoPath, 'mono-400', 10, w - 80), { cls: 'm4', size: 10, fill: t.inkMute }) : '',
    `<g transform="translate(${x + 10} ${y + bar + 10}) scale(${n(scale)})">${projectArt(p.art as ArtKind, t)}</g>`,
  ].join('');
}

function previewHeight(w: number): number {
  return 26 + (ART_H * (w - 20)) / ART_W + 20;
}

const CSS = `
.tag{animation:tag .45s ease-out both}
@keyframes tag{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.aura{animation:aura 5s ease-in-out infinite alternate}
@keyframes aura{from{opacity:.45}to{opacity:1}}
.meter{transform-box:fill-box;transform-origin:0 50%;animation:meter 1.2s cubic-bezier(.2,.7,.2,1) .5s both}
@keyframes meter{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.4);opacity:0}}
@keyframes edge{0%{stroke-dashoffset:100;opacity:1}100%{stroke-dashoffset:0;opacity:1}}${PROJECT_ART_CSS}`;

export function renderProject(ctx: CardContext, p: Project, index: number): string {
  if (ctx.vp === 'mobile') return renderProjectMobile(ctx, p, index);
  const { theme: t, ui } = ctx;
  const status = statusMeta(t, ui, p.status);
  const pillW = measure(status.label, 'mono-700', 10, 1.2) + 30;
  const top = 14 + previewHeight(W - 28) + 10;

  const header = [
    text(PAD, top + 22, p.id, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.2 }),
    text(PAD + measure(p.id, 'mono-700', 11, 1.2) + 12, top + 22, p.period, { cls: 'm4', size: 11, fill: t.inkMute, spacing: 0.6 }),
    `<rect x="${n(W - PAD - pillW)}" y="${n(top + 6)}" width="${n(pillW)}" height="24" rx="12" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<circle cx="${n(W - PAD - pillW + 13)}" cy="${n(top + 18)}" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${n(W - PAD - pillW + 13)}" cy="${n(top + 18)}" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(W - PAD - pillW + 22, top + 22, status.label, { cls: 'm7', size: 10, fill: status.color, spacing: 1.2 }),
  ].join('');

  const desc = wrap(p.description, 'display-500', 14, W - PAD * 2)
    .slice(0, 4)
    .map((line, i) => text(PAD, top + 104 + i * 20, line, { cls: 'd5', size: 14, fill: t.inkSoft }))
    .join('');

  const tagY = top + 182;
  let tx = PAD;
  const tags = p.tags
    .map((tag, ti) => {
      const w = measure(tag, 'mono-400', 10.5) + 18;
      if (tx + w > W - PAD) return '';
      const out = `<g class="tag" style="animation-delay:${n(0.4 + ti * 0.09)}s"><rect x="${n(tx)}" y="${n(tagY)}" width="${n(w)}" height="22" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>${text(tx + 9, tagY + 15, tag, {
        cls: 'm4',
        size: 10.5,
        fill: t.inkSoft,
      })}</g>`;
      tx += w + 6;
      return out;
    })
    .join('');

  const lineY = tagY + 38;
  const od = odometer('metric', PAD, lineY + 37, p.metric.value, 34, t.accent, 0.8);
  const labelEnd = PAD + od.width + 10 + measure(p.metric.label, 'mono-400', 11);
  const repoPath = p.repo.replace('https://github.com/', '');
  const repoRoom = W - PAD - 22 - labelEnd - 16;
  const repoText = repoRoom > 60 ? fit(repoPath, 'mono-400', 10.5, repoRoom) : '';
  const footer = [
    `<path d="M${PAD} ${n(lineY)}H${W - PAD}" stroke="${t.lineSoft}"/>`,
    `<rect class="meter" x="${PAD}" y="${n(lineY - 1)}" width="${n(Math.min(W - PAD * 2, od.width + 4))}" height="2" rx="1" fill="${t.accentFill}"/>`,
    od.svg,
    text(PAD + od.width + 10, lineY + 35, p.metric.label, { cls: 'm4', size: 11, fill: t.inkMute }),
    repoText ? text(W - PAD - 22, lineY + 34, repoText, { cls: 'm4', size: 10.5, fill: t.inkSoft, anchor: 'end' }) : '',
    arrowUpRight(W - PAD - 10, lineY + 25, 9, t.accent),
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${W - 40}" cy="${n(top + 10)}" r="190" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="6 94"/>`,
    cornerMarks(10, 10, W - 20, H - 20, 10, t.line),
    preview(t, p, 14, 14, W - 28),
    header,
    text(PAD, top + 60, fit(p.name, 'display-700', 30, W - PAD * 2), { cls: 'd7', size: 30, fill: t.ink, spacing: -0.5 }),
    text(PAD, top + 81, fit(p.kind, 'mono-400', 12, W - PAD * 2), { cls: 'm4', size: 12, fill: t.cyan }),
    desc,
    tags,
    footer,
  ].join('');

  const css = `
.edge{animation:edge 8s linear ${n(index * 1.7)}s infinite;opacity:0}${CSS}
${odometerCss(34, od.steps)}`;

  return svgDocument({
    width: W,
    height: H,
    defs: auraDefs(status.color, W, H, 16),
    title: `${p.name} — ${p.kind}`,
    desc: `${p.description} ${p.metric.value} ${p.metric.label}.`,
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}

/**
 * Proyecto para teléfono: ficha compacta (se muestra a media columna) con la
 * ilustración, nombre, tipo, estado y métrica; el detalle queda en el
 * repositorio enlazado.
 */
function renderProjectMobile({ theme: t, ui }: CardContext, p: Project, index: number): string {
  const MW = 200;
  const MPAD = 16;
  const inner = MW - MPAD * 2;
  const status = statusMeta(t, ui, p.status);
  const top = 8 + previewHeight(MW - 16) + 4;
  const MH = Math.round(top + 216);

  const nameLines = wrap(p.name, 'display-700', 21, inner).slice(0, 2);
  const kindTop = top + 72 + (nameLines.length - 1) * 24 + 22;
  // Cada parte del tipo («web + móvil») en su propia línea, sin separadores colgando.
  const kindLines = p.kind
    .split(' · ')
    .flatMap((part) => wrap(part, 'mono-400', 11, inner))
    .slice(0, 3);
  const labelLines = wrap(p.metric.label, 'mono-400', 10.5, inner).slice(0, 2);
  const metricY = MH - 20 - labelLines.length * 14;
  const od = odometer('metric', MPAD, metricY, p.metric.value, 30, t.accent, 0.8);

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${MW - 24}" cy="${n(top)}" r="110" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="14" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="6 94"/>`,
    preview(t, p, 8, 8, MW - 16),
    text(MPAD, top + 22, p.id, { cls: 'm7', size: 11.5, fill: t.accent, spacing: 1.2 }),
    `<circle cx="${MPAD + 4}" cy="${n(top + 38)}" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${MPAD + 4}" cy="${n(top + 38)}" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(MPAD + 14, top + 42, status.label, { cls: 'm7', size: 10, fill: status.color, spacing: 1 }),
    ...nameLines.map((line, i) => text(MPAD, top + 72 + i * 24, line, { cls: 'd7', size: 21, fill: t.ink, spacing: -0.3 })),
    ...kindLines.map((line, i) => text(MPAD, kindTop + i * 15, line, { cls: 'm4', size: 11, fill: t.cyan })),
    `<path d="M${MPAD} ${metricY - 38}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    `<rect class="meter" x="${MPAD}" y="${metricY - 39}" width="${n(Math.min(inner, od.width + 4))}" height="2" rx="1" fill="${t.accentFill}"/>`,
    od.svg,
    arrowUpRight(MW - MPAD - 10, metricY - 20, 9, t.accent),
    ...labelLines.map((line, i) => text(MPAD, metricY + 18 + i * 14, line, { cls: 'm4', size: 10.5, fill: t.inkMute })),
  ].join('');

  const css = `
.edge{animation:edge 8s linear ${n(index * 1.7)}s infinite;opacity:0}${CSS}
${odometerCss(30, od.steps)}`;

  return svgDocument({
    width: MW,
    height: MH,
    defs: auraDefs(status.color, MW, MH, 14),
    title: `${p.name} — ${p.kind}`,
    desc: `${p.description} ${p.metric.value} ${p.metric.label}.`,
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}
