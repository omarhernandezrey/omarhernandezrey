import type { Ui } from '../config/i18n.ts';
import type { Project, ProjectStatus } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { arrowUpRight, cornerMarks, n, svgDocument, text } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import type { CardContext } from './context.ts';

const W = 490;
const H = 316;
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

const EXTRA_CSS = `
.tag{animation:tag .45s ease-out both}
@keyframes tag{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.aura{animation:aura 5s ease-in-out infinite alternate}
@keyframes aura{from{opacity:.45}to{opacity:1}}
.meter{transform-box:fill-box;transform-origin:0 50%;animation:meter 1.2s cubic-bezier(.2,.7,.2,1) .5s both}
@keyframes meter{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;

const PULSE_CSS = `
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.4);opacity:0}}`;

export function renderProject(ctx: CardContext, p: Project, index: number): string {
  if (ctx.vp === 'mobile') return renderProjectMobile(ctx, p, index);
  const { theme: t, ui } = ctx;
  const status = statusMeta(t, ui, p.status);
  const pillW = measure(status.label, 'mono-700', 10, 1.2) + 30;

  const header = [
    text(PAD, 40, p.id, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.2 }),
    text(PAD + measure(p.id, 'mono-700', 11, 1.2) + 12, 40, p.period, { cls: 'm4', size: 11, fill: t.inkMute, spacing: 0.6 }),
    `<rect x="${n(W - PAD - pillW)}" y="24" width="${n(pillW)}" height="24" rx="12" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<circle cx="${n(W - PAD - pillW + 13)}" cy="36" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${n(W - PAD - pillW + 13)}" cy="36" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(W - PAD - pillW + 22, 40, status.label, { cls: 'm7', size: 10, fill: status.color, spacing: 1.2 }),
  ].join('');

  const desc = wrap(p.description, 'display-500', 14, W - PAD * 2)
    .slice(0, 4)
    .map((line, i) => text(PAD, 136 + i * 21, line, { cls: 'd5', size: 14, fill: t.inkSoft }))
    .join('');

  let tx = PAD;
  const tags = p.tags
    .map((tag, ti) => {
      const w = measure(tag, 'mono-400', 10.5) + 18;
      if (tx + w > W - PAD) return '';
      const out = `<g class="tag" style="animation-delay:${n(0.4 + ti * 0.09)}s"><rect x="${n(tx)}" y="226" width="${n(w)}" height="22" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>${text(tx + 9, 241, tag, {
        cls: 'm4',
        size: 10.5,
        fill: t.inkSoft,
      })}</g>`;
      tx += w + 6;
      return out;
    })
    .join('');

  const metricW = measure(p.metric.value, 'display-700', 34);
  const labelEnd = PAD + metricW + 10 + measure(p.metric.label, 'mono-400', 11);
  const repoPath = p.repo.replace('https://github.com/', '');
  const repoRoom = W - PAD - 22 - labelEnd - 16;
  const repoText = repoRoom > 60 ? fit(repoPath, 'mono-400', 10.5, repoRoom) : '';
  const footer = [
    `<path d="M${PAD} 266H${W - PAD}" stroke="${t.lineSoft}"/>`,
    `<rect class="meter" x="${PAD}" y="265" width="${n(Math.min(W - PAD * 2, metricW + 4))}" height="2" rx="1" fill="${t.accentFill}"/>`,
    text(PAD, 302, p.metric.value, { cls: 'd7', size: 34, fill: t.accent, spacing: -0.5 }),
    text(PAD + metricW + 10, 300, p.metric.label, { cls: 'm4', size: 11, fill: t.inkMute }),
    repoText ? text(W - PAD - 22, 299, repoText, { cls: 'm4', size: 10.5, fill: t.inkSoft, anchor: 'end' }) : '',
    arrowUpRight(W - PAD - 10, 290, 9, t.accent),
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${W - 40}" cy="30" r="170" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="6 94"/>`,
    cornerMarks(10, 10, W - 20, H - 20, 10, t.line),
    header,
    text(PAD, 88, fit(p.name, 'display-700', 30, W - PAD * 2), { cls: 'd7', size: 30, fill: t.ink, spacing: -0.5 }),
    text(PAD, 110, fit(p.kind, 'mono-400', 12, W - PAD * 2), { cls: 'm4', size: 12, fill: t.cyan }),
    desc,
    tags,
    footer,
  ].join('');

  const css = `
.edge{animation:edge 8s linear ${n(index * 1.7)}s infinite;opacity:0}
@keyframes edge{0%{stroke-dashoffset:100;opacity:1}100%{stroke-dashoffset:0;opacity:1}}${PULSE_CSS}${EXTRA_CSS}`;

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
 * Proyecto para teléfono: ficha compacta (se muestra a media columna) con
 * nombre, tipo, estado y métrica; el detalle queda en el repositorio enlazado.
 */
function renderProjectMobile({ theme: t, ui }: CardContext, p: Project, index: number): string {
  const MW = 200;
  const MH = 252;
  const MPAD = 16;
  const inner = MW - MPAD * 2;
  const status = statusMeta(t, ui, p.status);

  const nameLines = wrap(p.name, 'display-700', 21, inner).slice(0, 2);
  const kindTop = 76 + (nameLines.length - 1) * 24 + 24;
  // Cada parte del tipo («web + móvil») en su propia línea, sin separadores colgando.
  const kindLines = p.kind
    .split(' · ')
    .flatMap((part) => wrap(part, 'mono-400', 11, inner))
    .slice(0, 3);
  const labelLines = wrap(p.metric.label, 'mono-400', 10.5, inner).slice(0, 2);
  const metricY = MH - 20 - labelLines.length * 14;
  const metricW = measure(p.metric.value, 'display-700', 30, -0.5);

  // Dos primeras tecnologías, si caben entre el tipo y la métrica.
  const tagY = kindTop + 6 + (kindLines.length - 1) * 15 + 14;
  let tagX = MPAD;
  const tags =
    tagY + 22 <= metricY - 46
      ? p.tags
          .slice(0, 2)
          .map((tag, ti) => {
            const w = measure(tag, 'mono-400', 10) + 14;
            if (tagX + w > MW - MPAD) return '';
            const out = `<g class="tag" style="animation-delay:${n(0.4 + ti * 0.09)}s"><rect x="${n(tagX)}" y="${tagY}" width="${n(w)}" height="20" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>${text(tagX + 7, tagY + 14, tag, { cls: 'm4', size: 10, fill: t.inkSoft })}</g>`;
            tagX += w + 5;
            return out;
          })
          .join('')
      : '';

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${MW - 24}" cy="20" r="110" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="14" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="6 94"/>`,
    tags,
    `<rect class="meter" x="${MPAD}" y="${metricY - 39}" width="${n(Math.min(inner, metricW + 4))}" height="2" rx="1" fill="${t.accentFill}"/>`,
    text(MPAD, 30, p.id, { cls: 'm7', size: 11.5, fill: t.accent, spacing: 1.2 }),
    `<circle cx="${MPAD + 4}" cy="46" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${MPAD + 4}" cy="46" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(MPAD + 14, 50, status.label, { cls: 'm7', size: 10, fill: status.color, spacing: 1 }),
    ...nameLines.map((line, i) => text(MPAD, 82 + i * 24, line, { cls: 'd7', size: 21, fill: t.ink, spacing: -0.3 })),
    ...kindLines.map((line, i) => text(MPAD, kindTop + 6 + i * 15, line, { cls: 'm4', size: 11, fill: t.cyan })),
    `<path d="M${MPAD} ${metricY - 38}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    text(MPAD, metricY, p.metric.value, { cls: 'd7', size: 30, fill: t.accent, spacing: -0.5 }),
    arrowUpRight(MW - MPAD - 10, metricY - 20, 9, t.accent),
    ...labelLines.map((line, i) => text(MPAD, metricY + 18 + i * 14, line, { cls: 'm4', size: 10.5, fill: t.inkMute })),
  ].join('');

  const css = `
.edge{animation:edge 8s linear ${n(index * 1.7)}s infinite;opacity:0}
@keyframes edge{0%{stroke-dashoffset:100;opacity:1}100%{stroke-dashoffset:0;opacity:1}}${PULSE_CSS}${EXTRA_CSS}`;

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
