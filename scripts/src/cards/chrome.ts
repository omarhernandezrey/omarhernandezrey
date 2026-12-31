/**
 * Piezas de navegación: divisores de sección, botones de enlace y
 * selector de idioma.
 */
import { SECTION_IDS, type SectionId } from '../config/i18n.ts';
import type { Lang, Link } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { arrowUpRight, n, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

export interface DividerSpec {
  readonly id: SectionId;
  readonly index: string;
  readonly title: string;
  readonly caption: string;
}

export function sections(ui: CardContext['ui']): DividerSpec[] {
  return SECTION_IDS.map((id, i) => ({
    id,
    index: String(i + 1).padStart(2, '0'),
    title: ui.sections[id].title,
    caption: ui.sections[id].caption,
  }));
}

export function renderDivider({ theme: t, ui, vp }: CardContext, s: DividerSpec): string {
  const mobile = vp === 'mobile';
  const W = mobile ? MOBILE_W : 1000;
  const H = mobile ? 48 : 60;
  const badgeW = mobile ? 42 : 52;
  const badgeH = mobile ? 24 : 28;
  const mid = H / 2 + 4;
  const titleSize = mobile ? 20 : 24;
  const capSize = mobile ? 10.5 : 12;
  const titleX = badgeW + (mobile ? 12 : 18);
  const titleW = measure(s.title, 'display-700', titleSize, 1);
  const capW = measure(s.caption, 'mono-400', capSize);
  const lineStart = titleX + titleW + (mobile ? 14 : 22);
  const showCaption = !mobile || W - capW - 14 - lineStart > 48;
  const lineEnd = showCaption ? W - capW - (mobile ? 12 : 22) : W;
  const tickGap = mobile ? 16 : 24;
  const ticks = Array.from({ length: Math.floor((lineEnd - lineStart) / tickGap) + 1 }, (_, i) => {
    const x = lineStart + i * tickGap;
    return `M${n(x)} ${mid}V${mid + (i % 4 === 0 ? 6 : 3)}`;
  }).join('');
  const runW = mobile ? 20 : 28;

  const body = [
    `<rect x="0" y="${n(mid - badgeH / 2 - 4)}" width="${badgeW}" height="${badgeH}" rx="6" fill="${t.accentFill}"/>`,
    text(badgeW / 2, mid + 1, s.index, { cls: 'm7', size: mobile ? 12.5 : 14, fill: t.onAccent, anchor: 'middle' }),
    text(titleX, mid + 5, s.title, { cls: 'd7', size: titleSize, fill: t.ink, spacing: 1 }),
    `<path d="M${n(lineStart)} ${mid}H${n(lineEnd)}" stroke="${t.line}"/>`,
    `<path d="${ticks}" stroke="${t.line}"/>`,
    `<rect class="run trail" x="${n(lineStart)}" y="${mid - 1.5}" width="${runW}" height="3" rx="1.5" fill="${t.accentFill}" opacity=".3"/>`,
    `<rect class="run" x="${n(lineStart)}" y="${mid - 1.5}" width="${runW}" height="3" rx="1.5" fill="${t.accentFill}"/>`,
    `<rect class="ring" x="0" y="${n(mid - badgeH / 2 - 4)}" width="${badgeW}" height="${badgeH}" rx="6" stroke="${t.accent}" stroke-width="1.5"/>`,
    showCaption ? text(W, mid + 4, s.caption, { cls: 'm4', size: capSize, fill: t.inkMute, anchor: 'end' }) : '',
  ].join('');

  const travel = Math.max(0, lineEnd - lineStart - runW);
  const css = `.run{animation:run 5s cubic-bezier(.65,0,.35,1) infinite alternate}.trail{animation-delay:.18s}@keyframes run{to{transform:translateX(${n(travel)}px)}}
.ring{transform-box:fill-box;transform-origin:center;animation:ring 3.2s ease-out infinite}@keyframes ring{0%{transform:scale(1);opacity:.7}60%,100%{transform:scale(1.28,1.5);opacity:0}}`;

  return svgDocument({
    width: W,
    height: H,
    title: `${s.index} ${s.title}`,
    desc: ui.sectionDesc(s.title),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}

export function renderButton({ theme: t, vp }: CardContext, link: Link, index: number): string {
  const mobile = vp === 'mobile';
  const W = mobile ? 160 : 320;
  const H = mobile ? 82 : 64;
  const idx = `[${String(index + 1).padStart(2, '0')}]`;
  const edge = `<rect class="edge" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="10 90"/>`;
  const frame = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`;

  const body = mobile
    ? [
        frame,
        edge,
        text(14, 30, idx, { cls: 'm7', size: 12, fill: t.accent }),
        `<circle cx="${W - 26}" cy="26" r="13" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        arrowUpRight(W - 30.5, 21.5, 9, t.accent),
        text(14, 62, link.label, { cls: 'd7', size: 16, fill: t.ink, spacing: 0.8 }),
      ].join('')
    : [
        frame,
        edge,
        text(20, 29, idx, { cls: 'm7', size: 11, fill: t.accent }),
        text(20 + measure(idx, 'mono-700', 11) + 8, 30, link.label, { cls: 'd7', size: 16, fill: t.ink, spacing: 1.2 }),
        text(20, 48, link.caption, { cls: 'm4', size: 11, fill: t.inkMute }),
        `<circle cx="${W - 34}" cy="32" r="15" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        arrowUpRight(W - 39, 27, 10, t.accent),
      ].join('');

  const css = `.edge{animation:edge 6s linear ${index * 0.8}s infinite}@keyframes edge{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}`;

  return svgDocument({
    width: W,
    height: H,
    title: link.label,
    desc: link.caption,
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}

/** Ficha del selector de idioma: resaltada si es el idioma que se está leyendo. */
export function renderLangChip(t: Theme, lang: Lang, active: boolean): string {
  const W = 56;
  const H = 28;
  const body = [
    active
      ? `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="${t.accentFill}"/>`
      : `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    text(W / 2, 18.5, lang.toUpperCase(), {
      cls: 'm7',
      size: 12,
      fill: active ? t.onAccent : t.inkSoft,
      anchor: 'middle',
      spacing: 1.6,
    }),
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: lang.toUpperCase(),
    desc: lang === 'es' ? 'Español' : 'English',
    theme: t,
    fonts: ['mono-700'],
    body,
  });
}
