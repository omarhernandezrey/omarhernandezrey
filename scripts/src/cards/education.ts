import { join } from 'node:path';
import type { Degree } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { paths } from '../core/paths.ts';
import { checkMark, cornerMarks, dataUri, icon, iconHex, n, panelFrame, svgDocument, text } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Logo de la institución sobre blanco: PNG de assets/logos o icono de marca. */
function logoBox(t: Theme, d: Degree, x: number, y: number): string {
  const LOGO = { w: 96, h: 48 } as const;
  const frame = `<rect x="${n(x)}" y="${y}" width="${LOGO.w}" height="${LOGO.h}" rx="10" fill="#FFFFFF" stroke="${t.line}"/>`;
  if (d.logo) {
    const logo = dataUri(join(paths.logos, `${d.logo}.png`), 'image/png');
    return `${frame}<image href="${logo}" x="${n(x + 8)}" y="${y + 6}" width="${LOGO.w - 16}" height="${LOGO.h - 12}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  if (d.icon) {
    const size = 28;
    return frame + icon(d.icon, x + (LOGO.w - size) / 2, y + (LOGO.h - size) / 2, size, iconHex(d.icon));
  }
  return frame;
}

/** Tarjeta horizontal de un título: logo a la izquierda, datos a la derecha. */
function degreeCard(t: Theme, d: Degree, box: Box, i: number): string {
  const { x, y, w, h } = box;
  const tx = x + 136;
  const room = w - 136 - 20;
  const levelW = measure(d.level, 'mono-700', 10, 1.4) + 20;
  const titleLines = wrap(d.title, 'display-700', 17, room).slice(0, 2);
  const titleTop = y + (titleLines.length > 1 ? 34 : 44);
  const sy = y + h - 24;

  return [
    `<g class="card" style="animation-delay:${n(i * 0.15)}s">`,
    `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" rx="14" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    cornerMarks(x + 8, y + 8, w - 16, h - 16, 8, t.accent),
    logoBox(t, d, x + 20, y + 22),
    `<rect x="${n(x + 20)}" y="${y + 82}" width="${n(levelW)}" height="22" rx="11" stroke="${t.line}"/>`,
    text(x + 20 + levelW / 2, y + 97, d.level, { cls: 'm7', size: 10, fill: t.accent, anchor: 'middle', spacing: 1.4 }),
    ...titleLines.map((line, li) => text(tx, titleTop + li * 21, line, { cls: 'd7', size: 17, fill: t.ink })),
    text(tx, titleTop + titleLines.length * 21 - 1, fit(d.institution, 'mono-400', 11.5, room), { cls: 'm4', size: 11.5, fill: t.inkMute }),
    `<circle cx="${n(tx + 8)}" cy="${sy}" r="8" fill="${t.accentFill}"/>`,
    checkMark(tx + 4, sy - 4, 8, t.onAccent, 1.8),
    text(tx + 24, sy + 4, fit(d.note, 'mono-400', 10.5, room - 24), { cls: 'm4', size: 10.5, fill: t.inkSoft }),
    '</g>',
  ].join('');
}

/** Tarjeta vertical (teléfono): logo y nivel arriba, datos a todo el ancho. */
function degreeCardStacked(t: Theme, d: Degree, box: Box, i: number): string {
  const { x, y, w, h } = box;
  const tx = x + 18;
  const room = w - 36;
  const levelW = measure(d.level, 'mono-700', 10.5, 1.4) + 22;
  const titleLines = wrap(d.title, 'display-700', 18, room).slice(0, 2);
  const noteLines = wrap(d.note, 'mono-400', 11, room - 24).slice(0, 2);
  const sy = y + h - 24 - (noteLines.length - 1) * 16;

  return [
    `<g class="card" style="animation-delay:${n(i * 0.15)}s">`,
    `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" rx="14" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    cornerMarks(x + 8, y + 8, w - 16, h - 16, 8, t.accent),
    logoBox(t, d, tx, y + 18),
    `<rect x="${n(x + w - 18 - levelW)}" y="${y + 31}" width="${n(levelW)}" height="22" rx="11" stroke="${t.line}"/>`,
    text(x + w - 18 - levelW / 2, y + 46, d.level, { cls: 'm7', size: 10.5, fill: t.accent, anchor: 'middle', spacing: 1.4 }),
    ...titleLines.map((line, li) => text(tx, y + 94 + li * 22, line, { cls: 'd7', size: 18, fill: t.ink })),
    text(tx, y + 94 + titleLines.length * 22 - 1, fit(d.institution, 'mono-400', 12, room), { cls: 'm4', size: 12, fill: t.inkMute }),
    `<circle cx="${n(tx + 8)}" cy="${sy}" r="8" fill="${t.accentFill}"/>`,
    checkMark(tx + 4, sy - 4, 8, t.onAccent, 1.8),
    ...noteLines.map((line, li) => text(tx + 24, sy + 4 + li * 16, line, { cls: 'm4', size: 11, fill: t.inkSoft })),
    '</g>',
  ].join('');
}

/** Destello diagonal que recorre una tarjeta, recortado a su contorno. */
function shine(box: Box, i: number): string {
  const { x, y, w, h } = box;
  return [
    `<clipPath id="dc${i}"><rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" rx="14"/></clipPath>`,
    `<g clip-path="url(#dc${i})"><rect class="shine" style="animation-delay:${n(2 + i * 1.6)}s" x="${n(x - 90)}" y="${y}" width="60" height="${h}" fill="#FFFFFF" transform="skewX(-20)"/></g>`,
  ].join('');
}

const CSS = `
.shine{opacity:0;animation:shine 7s ease-in-out infinite}
@keyframes shine{0%{opacity:0;transform:translateX(0) skewX(-20deg)}6%{opacity:.09}30%{opacity:.09}36%,100%{opacity:0;transform:translateX(720px) skewX(-20deg)}}
.bar{transform-box:fill-box;transform-origin:0 50%;animation:bar 1s cubic-bezier(.2,.7,.2,1) both}
@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.stat,.card{animation:rise .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;

function describe({ profile: p }: CardContext): string {
  const e = p.education;
  return `${e.stats.map((s) => `${s.value} ${s.label}`).join(', ')}. ${e.degrees
    .map((d) => `${d.title}, ${d.institution} (${d.note})`)
    .join('. ')}.`;
}

export function renderEducation(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderEducationMobile(ctx);
  const { theme: t, profile: p, ui } = ctx;
  const W = 1000;
  const PAD = 28;
  const GAP = 16;
  const CARD_Y = 132;
  const CARD_H = 128;
  const CARD_W = (W - PAD * 2 - GAP) / 2;
  const e = p.education;
  const gridRows = Math.ceil(e.degrees.length / 2);
  const H = CARD_Y + gridRows * CARD_H + (gridRows - 1) * GAP + PAD;

  const colW = (W - PAD * 2) / e.stats.length;
  const stats = e.stats
    .map((s, i) => {
      const x = PAD + i * colW;
      const sep = i > 0 ? `<path d="M${n(x - 14)} 30V90" stroke="${t.lineSoft}"/>` : '';
      return `${sep}<g class="stat" style="animation-delay:${n(i * 0.1)}s">${text(x + 6, 70, s.value, {
        cls: 'd7',
        size: 38,
        fill: i === 0 ? t.accent : t.ink,
        spacing: -1,
      })}${text(x + 8, 92, fit(s.label, 'mono-400', 11, colW - 30), { cls: 'm4', size: 11, fill: t.inkMute })}</g><rect class="bar" style="animation-delay:${n(0.4 + i * 0.12)}s" x="${n(x + 8)}" y="102" width="${i === 0 ? 46 : 28}" height="2" rx="1" fill="${i === 0 ? t.accentFill : t.line}"/>`;
    })
    .join('');

  const frame = panelFrame(t, W, H, 18);
  const boxes = e.degrees.map((_, i) => ({
    x: PAD + (i % 2) * (CARD_W + GAP),
    y: CARD_Y + Math.floor(i / 2) * (CARD_H + GAP),
    w: CARD_W,
    h: CARD_H,
  }));
  const body = [
    frame.body,
    stats,
    `<path d="M${PAD} 116H${W - PAD}" stroke="${t.lineSoft}"/>`,
    ...e.degrees.map((d, i) => degreeCard(t, d, boxes[i] as Box, i) + shine(boxes[i] as Box, i)),
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: ui.education.title,
    desc: describe(ctx),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css: CSS,
    defs: frame.defs,
    body,
  });
}

/** Educación para teléfono: cifras en 2 × 2 y un título por fila. */
function renderEducationMobile(ctx: CardContext): string {
  const { theme: t, profile: p, ui } = ctx;
  const MW = MOBILE_W;
  const MPAD = 20;
  const inner = MW - MPAD * 2;
  const e = p.education;

  const cellW = inner / 2;
  const cellH = 78;
  const stats = e.stats
    .map((s, i) => {
      const x = MPAD + (i % 2) * cellW + 4;
      const y = 20 + Math.floor(i / 2) * cellH;
      const labelLines = wrap(s.label, 'mono-400', 11, cellW - 16).slice(0, 2);
      return `<g class="stat" style="animation-delay:${n(i * 0.1)}s">${text(x, y + 34, s.value, {
        cls: 'd7',
        size: 32,
        fill: i === 0 ? t.accent : t.ink,
        spacing: -0.8,
      })}${labelLines.map((line, li) => text(x + 1, y + 52 + li * 14, line, { cls: 'm4', size: 11, fill: t.inkMute })).join('')}</g>`;
    })
    .join('');
  const statRows = Math.ceil(e.stats.length / 2);
  const cardsTop = 20 + statRows * cellH + 22;

  const GAP = 12;
  let cy = cardsTop;
  const cards = e.degrees.map((d, i) => {
    const titleExtra = wrap(d.title, 'display-700', 18, inner - 36).length > 1 ? 22 : 0;
    const noteExtra = wrap(d.note, 'mono-400', 11, inner - 60).length > 1 ? 16 : 0;
    const h = 168 + titleExtra + noteExtra;
    const box = { x: MPAD, y: cy, w: inner, h };
    const card = degreeCardStacked(t, d, box, i) + shine(box, i);
    cy += h + GAP;
    return card;
  });
  const MH = cy - GAP + MPAD;

  const frame = panelFrame(t, MW, MH, 16);
  const body = [
    frame.body,
    `<path d="M${MW / 2} 28V${20 + statRows * cellH - 10}" stroke="${t.lineSoft}"/>`,
    stats,
    `<path d="M${MPAD} ${cardsTop - 12}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    ...cards,
  ].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.education.title,
    desc: describe(ctx),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css: CSS,
    defs: frame.defs,
    body,
  });
}
