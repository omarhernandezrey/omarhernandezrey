/**
 * Perfil en formato «bento»: declaración, puesto actual, recorrido full stack,
 * idiomas, foco y formación, cada uno en su ficha animada.
 */
import type { Theme } from '../config/theme.ts';
import { badge, checkMark, glyph, n, svgDocument, text, type GlyphName } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import { formatMonth } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Marco de una ficha con su etiqueta numerada. */
function tile(t: Theme, box: Box, index: number, key: string, body: string): string {
  const { x, y, w, h } = box;
  return [
    `<g class="tile" style="animation-delay:${n(index * 0.12)}s">`,
    `<rect x="${n(x + 0.75)}" y="${n(y + 0.75)}" width="${n(w - 1.5)}" height="${n(h - 1.5)}" rx="16" fill="${t.panel}" stroke="url(#rim)" stroke-width="1.5"/>`,
    `<rect x="${n(x + 0.75)}" y="${n(y + 0.75)}" width="${n(w - 1.5)}" height="${n(h - 1.5)}" rx="16" fill="url(#sheen)"/>`,
    text(x + 20, y + 30, String(index + 1).padStart(2, '0'), { cls: 'm4', size: 10.5, fill: t.inkMute }),
    text(x + 46, y + 30, key, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
    body,
    '</g>',
  ].join('');
}

// --- Declaración -----------------------------------------------------------

function manifestoLayout(ctx: CardContext, w: number, size: number) {
  const m = ctx.profile.manifesto;
  const inner = w - 40;
  const lead = wrap(m.lead, 'display-700', size, inner);
  const highlight = wrap(m.highlight, 'display-700', size, inner);
  const tail = wrap(m.tail, 'display-500', 15, inner).slice(0, 3);
  const lineH = Math.round(size * 1.2);
  const height = 52 + (lead.length + highlight.length) * lineH + 14 + tail.length * 21 + 12;
  return { lead, highlight, tail, lineH, height };
}

function manifestoTile(ctx: CardContext, box: Box, index: number, size: number): string {
  const { theme: t, ui } = ctx;
  const { x, y } = box;
  const L = manifestoLayout(ctx, box.w, size);
  let cy = y + 52 + size * 0.78;
  const out: string[] = [];
  L.lead.forEach((line) => {
    out.push(text(x + 20, cy, line, { cls: 'd7', size, fill: t.ink, spacing: -0.6 }));
    cy += L.lineH;
  });
  L.highlight.forEach((line, i) => {
    const lw = measure(line, 'display-700', size, -0.6);
    out.push(
      `<rect class="mark" style="animation-delay:${n(0.9 + i * 0.45)}s" x="${n(x + 16)}" y="${n(cy - size * 0.78)}" width="${n(lw + 10)}" height="${n(size * 1.02)}" rx="5" fill="${t.accentFill}" opacity=".16"/>`,
      text(x + 20, cy, line, { cls: 'd7', size, fill: t.accent, spacing: -0.6 }),
    );
    if (i === L.highlight.length - 1) {
      out.push(`<rect class="caret" x="${n(x + 20 + lw + 8)}" y="${n(cy - size * 0.74)}" width="${n(size * 0.14)}" height="${n(size * 0.88)}" fill="${t.accentFill}"/>`);
    }
    cy += L.lineH;
  });
  cy += 14 - L.lineH + size * 0.5;
  L.tail.forEach((line, i) => {
    out.push(text(x + 20, cy + i * 21, line, { cls: 'd5', size: 15, fill: t.inkSoft }));
  });
  // Llaves decorativas al fondo.
  out.unshift(
    text(x + box.w - 22, y + 50 + size * 2.7, '{ }', { cls: 'd7', size: Math.round(size * 3), fill: t.line, anchor: 'end', opacity: 0.3 }),
  );
  return tile(t, box, index, ui.dossier.role, out.join(''));
}

// --- Puesto actual ---------------------------------------------------------

function nowTile(ctx: CardContext, box: Box, index: number): string {
  const { theme: t, profile: p, ui } = ctx;
  const { x, y, w, h } = box;
  const status = ui.experience.current;
  const sw = measure(status, 'mono-700', 10.5, 1.2);
  const since = `${ui.dossier.since} ${formatMonth(p.now.since, ui.months).toLowerCase()}`;
  const lineY = y + h - 34;
  const noteLines = wrap(p.now.note, 'mono-400', 11.5, w - 40).slice(0, 2);
  const body = [
    `<circle cx="${n(x + w - 26 - sw)}" cy="${y + 26}" r="3.5" fill="${t.accentFill}"/>`,
    `<circle class="pulse" cx="${n(x + w - 26 - sw)}" cy="${y + 26}" r="3.5" stroke="${t.accent}" stroke-width="1.2"/>`,
    text(x + w - 18, y + 30, status, { cls: 'm7', size: 10.5, fill: t.accent, anchor: 'end', spacing: 1.2 }),
    `<rect class="ants" x="${x + 15}" y="${y + 49}" width="66" height="66" rx="18" stroke="${t.accent}" stroke-width="1.2" stroke-dasharray="4 10" opacity=".8"/>`,
    badge(t, x + 20, y + 54, 56, { logo: p.now.logo, monogram: p.now.monogram, color: t.cyan }),
    text(x + 92, y + 80, fit(p.now.company, 'display-700', 25, w - 112), { cls: 'd7', size: 25, fill: t.ink, spacing: -0.3 }),
    text(x + 92, y + 101, fit(p.now.role, 'mono-400', 12.5, w - 112), { cls: 'm4', size: 12.5, fill: t.cyan }),
    ...noteLines.map((line, i) => text(x + 20, y + 140 + i * 17, line, { cls: 'm4', size: 11.5, fill: t.inkMute })),
    `<path d="M${x + 20} ${lineY}H${x + w - 20}" stroke="${t.line}" stroke-width="2" stroke-linecap="round"/>`,
    `<path class="flow" d="M${x + 20} ${lineY}H${x + w - 20}" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="12 88"/>`,
    `<circle cx="${x + 20}" cy="${lineY}" r="4" fill="${t.accentFill}"/>`,
    text(x + 20, lineY + 20, since, { cls: 'm4', size: 10.5, fill: t.inkMute }),
    text(x + w - 20, lineY + 20, ui.now.toLowerCase(), { cls: 'm7', size: 10.5, fill: t.accent, anchor: 'end' }),
  ].join('');
  return tile(t, box, index, ui.dossier.now, body);
}

// --- Recorrido full stack --------------------------------------------------

function pipelineTile(ctx: CardContext, box: Box, index: number): string {
  const { theme: t, profile: p, ui } = ctx;
  const { x, y, w, h } = box;
  const steps = p.pipeline;
  const nodeH = 58;
  const gap = 26;
  const nodeW = (w - 40 - gap * (steps.length - 1)) / steps.length;
  const top = y + h - nodeH - 20;
  const mid = top + nodeH / 2;
  const x0 = x + 20 + nodeW / 2;
  const x1 = x + w - 20 - nodeW / 2;
  const nodes = steps
    .map((s, i) => {
      const nx = x + 20 + i * (nodeW + gap);
      return [
        `<rect x="${n(nx)}" y="${top}" width="${n(nodeW)}" height="${nodeH}" rx="12" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        `<rect class="node" style="animation-delay:${n(i * 0.9)}s" x="${n(nx)}" y="${top}" width="${n(nodeW)}" height="${nodeH}" rx="12" stroke="${t.accent}" stroke-width="1.6"/>`,
        text(nx + 14, top + 25, fit(s.label, 'display-700', 14.5, nodeW - 24), { cls: 'd7', size: 14.5, fill: t.ink, spacing: 0.6 }),
        text(nx + 14, top + 43, fit(s.sub, 'mono-400', 10.5, nodeW - 22), { cls: 'm4', size: 10.5, fill: t.inkMute }),
      ].join('');
    })
    .join('');
  const packets = [0, 1, 2]
    .map((i) => `<circle class="packet" style="animation-delay:${n(i * 1.2)}s" cx="${n(x0)}" cy="${mid}" r="3.5" fill="${t.accentFill}"/>`)
    .join('');
  const body = [
    `<path d="M${n(x0)} ${mid}H${n(x1)}" stroke="${t.line}" stroke-width="1.5" stroke-dasharray="3 4"/>`,
    packets,
    nodes,
  ].join('');
  return tile(t, box, index, ui.dossier.scope, body);
}

function pipelineTileMobile(ctx: CardContext, box: Box, index: number): string {
  const { theme: t, profile: p, ui } = ctx;
  const { x, y, w } = box;
  const steps = p.pipeline;
  const rowH = 52;
  const top = y + 50;
  const railX = x + 32;
  const y0 = top + 20;
  const y1 = top + (steps.length - 1) * rowH + 20;
  const rows = steps
    .map((s, i) => {
      const ry = top + i * rowH;
      return [
        `<circle cx="${railX}" cy="${ry + 20}" r="9" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        `<circle class="node" style="animation-delay:${n(i * 0.9)}s" cx="${railX}" cy="${ry + 20}" r="9" stroke="${t.accent}" stroke-width="1.6"/>`,
        text(railX, ry + 24, String(i + 1), { cls: 'm7', size: 10, fill: t.ink, anchor: 'middle' }),
        text(x + 58, ry + 18, s.label, { cls: 'd7', size: 15, fill: t.ink, spacing: 0.6 }),
        text(x + 58, ry + 35, fit(s.sub, 'mono-400', 11.5, w - 78), { cls: 'm4', size: 11.5, fill: t.inkMute }),
      ].join('');
    })
    .join('');
  const body = [
    `<path d="M${railX} ${y0}V${y1}" stroke="${t.line}" stroke-width="1.5" stroke-dasharray="3 4"/>`,
    `<path class="flow" d="M${railX} ${y0}V${y1}" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="10 90"/>`,
    rows,
  ].join('');
  return tile(t, box, index, ui.dossier.scope, body);
}

// --- Idiomas ---------------------------------------------------------------

function languagesTile(ctx: CardContext, box: Box, index: number): string {
  const { theme: t, profile: p, ui } = ctx;
  const { x, y, w } = box;
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const segGap = 4;
  const segW = (w - 40 - segGap * (LEVELS.length - 1)) / LEVELS.length;
  const rows = p.languages
    .map((lang, li) => {
      const ry = y + 58 + li * 40;
      const segs = LEVELS.map((_, si) => {
        const sx = x + 20 + si * (segW + segGap);
        const base = `<rect x="${n(sx)}" y="${ry + 8}" width="${n(segW)}" height="8" rx="3" fill="${t.lineSoft}"/>`;
        return si < lang.steps
          ? `${base}<rect class="seg" style="animation-delay:${n(0.6 + li * 0.3 + si * 0.09)}s" x="${n(sx)}" y="${ry + 8}" width="${n(segW)}" height="8" rx="3" fill="${t.accentFill}"/>`
          : base;
      }).join('');
      return [
        text(x + 20, ry, lang.name, { cls: 'd7', size: 15, fill: t.ink }),
        text(x + w - 20, ry - 1, lang.level, { cls: 'm4', size: 11, fill: t.inkSoft, anchor: 'end' }),
        segs,
      ].join('');
    })
    .join('');
  const scaleY = y + 58 + p.languages.length * 40 - 8;
  const scale = LEVELS.map((lvl, si) =>
    text(x + 20 + si * (segW + segGap) + segW / 2, scaleY, lvl, { cls: 'm4', size: 9.5, fill: t.inkMute, anchor: 'middle' }),
  ).join('');
  return tile(t, box, index, ui.dossier.languages, rows + scale);
}

// --- Foco ------------------------------------------------------------------

function focusTile(ctx: CardContext, box: Box, index: number, columns: number): string {
  const { theme: t, profile: p, ui } = ctx;
  const { x, y, w } = box;
  const gap = 10;
  const chipW = (w - 40 - gap * (columns - 1)) / columns;
  const chipH = 34;
  const chips = p.focus
    .map((f, i) => {
      const cx = x + 20 + (i % columns) * (chipW + gap);
      const cy = y + 46 + Math.floor(i / columns) * (chipH + 8);
      return [
        `<g class="chip" style="animation-delay:${n(0.5 + i * 0.1)}s">`,
        `<rect x="${n(cx)}" y="${cy}" width="${n(chipW)}" height="${chipH}" rx="10" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        `<rect class="node" style="animation-delay:${n(i * 1.1)}s" x="${n(cx)}" y="${cy}" width="${n(chipW)}" height="${chipH}" rx="10" stroke="${t.accent}" stroke-width="1.4"/>`,
        glyph(f.icon as GlyphName, cx + 11, cy + 9, 16, t.accent, 1.5),
        text(cx + 36, cy + 22, fit(f.label, 'display-500', 13.5, chipW - 44), { cls: 'd5', size: 13.5, fill: t.ink }),
        '</g>',
      ].join('');
    })
    .join('');
  return tile(t, box, index, ui.dossier.focus, chips);
}

// --- Formación -------------------------------------------------------------

function studyTile(ctx: CardContext, box: Box, index: number, which: number): string {
  const { theme: t, profile: p } = ctx;
  const { x, y, w } = box;
  const study = p.studies[which]!;
  const titleLines = wrap(study.title, 'display-700', 17, w - 40).slice(0, 2);
  const subTop = y + 62 + (titleLines.length - 1) * 21 + 21;
  const body = [
    `<circle cx="${n(x + w - 30)}" cy="${y + 26}" r="9" fill="${t.accentFill}"/>`,
    checkMark(x + w - 34.5, y + 21.5, 9, t.onAccent, 1.9),
    ...titleLines.map((line, i) => text(x + 20, y + 62 + i * 21, line, { cls: 'd7', size: 17, fill: t.ink })),
    ...wrap(study.sub, 'mono-400', 11, w - 40)
      .slice(0, 3)
      .map((line, i) => text(x + 20, subTop + i * 16, line, { cls: 'm4', size: 11, fill: t.inkMute })),
  ].join('');
  return tile(t, box, index, study.key, body);
}

function css(travel: number): string {
  return `
.tile{animation:tile .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes tile{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.mark{transform-box:fill-box;transform-origin:0 50%;animation:mark .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes mark{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.caret{animation:blink 1s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.6);opacity:0}}
.ants{animation:ants 2.4s linear infinite}
@keyframes ants{to{stroke-dashoffset:-28}}
.flow{animation:flow 3.2s linear infinite}
@keyframes flow{from{stroke-dashoffset:12}to{stroke-dashoffset:-88}}
.node{opacity:0;animation:node 3.6s ease-in-out infinite}
@keyframes node{0%,100%{opacity:0}18%{opacity:1}40%{opacity:0}}
.packet{opacity:0;animation:packet 3.6s cubic-bezier(.45,0,.55,1) infinite}
@keyframes packet{0%{transform:translateX(0);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translateX(${n(travel)}px);opacity:0}}
.seg{transform-box:fill-box;transform-origin:0 50%;animation:seg .5s cubic-bezier(.2,.7,.2,1) both}
@keyframes seg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.chip{animation:tile .5s ease-out both}`;
}

function defs(t: Theme): string {
  return [
    `<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${t.accent}" stop-opacity=".75"/><stop offset=".4" stop-color="${t.line}"/><stop offset="1" stop-color="${t.line}"/></linearGradient>`,
    `<radialGradient id="sheen" cx="0" cy="0" r=".9"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
  ].join('');
}

function describe({ profile: p }: CardContext): string {
  const m = p.manifesto;
  return [
    `${m.lead} ${m.highlight}. ${m.tail}`,
    `${p.now.role} — ${p.now.company}. ${p.now.note}`,
    p.pipeline.map((s) => `${s.label}: ${s.sub}`).join(' → '),
    p.focus.map((f) => f.label).join(', '),
    p.languages.map((l) => `${l.name}: ${l.level}`).join(', '),
    p.studies.map((s) => `${s.title} — ${s.sub}`).join('. '),
  ].join(' ');
}

export function renderDossier(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderDossierMobile(ctx);
  const { theme: t, ui } = ctx;
  const W = 1000;
  const GAP = 14;
  const LEFT = 632;
  const RIGHT = W - LEFT - GAP;
  const rowA = Math.max(214, manifestoLayout(ctx, LEFT, 31).height);
  const rowB = 146;
  const rowC = 136;
  const yB = rowA + GAP;
  const yC = yB + rowB + GAP;
  const H = yC + rowC;
  const FOCUS = 450;
  const third = (W - GAP * 2 - FOCUS) / 2;

  const pipeBox = { x: 0, y: yB, w: LEFT, h: rowB };
  const nodeW = (pipeBox.w - 40 - 26 * (ctx.profile.pipeline.length - 1)) / ctx.profile.pipeline.length;
  const travel = pipeBox.w - 40 - nodeW;

  const body = [
    manifestoTile(ctx, { x: 0, y: 0, w: LEFT, h: rowA }, 0, 31),
    nowTile(ctx, { x: LEFT + GAP, y: 0, w: RIGHT, h: rowA }, 1),
    pipelineTile(ctx, pipeBox, 2),
    languagesTile(ctx, { x: LEFT + GAP, y: yB, w: RIGHT, h: rowB }, 3),
    focusTile(ctx, { x: 0, y: yC, w: FOCUS, h: rowC }, 4, 2),
    studyTile(ctx, { x: FOCUS + GAP, y: yC, w: third, h: rowC }, 5, 0),
    studyTile(ctx, { x: FOCUS + GAP * 2 + third, y: yC, w: third, h: rowC }, 6, 1),
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: ui.dossier.title,
    desc: describe(ctx),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css: css(travel),
    defs: defs(t),
    body,
  });
}

/** Perfil para teléfono: las mismas fichas, una debajo de otra. */
function renderDossierMobile(ctx: CardContext): string {
  const { theme: t, profile: p, ui } = ctx;
  const MW = MOBILE_W;
  const GAP = 12;
  let y = 0;
  const next = (h: number): Box => {
    const box = { x: 0, y, w: MW, h };
    y += h + GAP;
    return box;
  };

  const body = [
    manifestoTile(ctx, next(manifestoLayout(ctx, MW, 24).height), 0, 24),
    nowTile(ctx, next(204), 1),
    pipelineTileMobile(ctx, next(50 + p.pipeline.length * 52 + 12), 2),
    languagesTile(ctx, next(58 + p.languages.length * 40 + 10), 3),
    focusTile(ctx, next(46 + p.focus.length * 42 + 10), 4, 1),
    studyTile(ctx, next(132), 5, 0),
    studyTile(ctx, next(116), 6, 1),
  ].join('');
  const MH = y - GAP;

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.dossier.title,
    desc: describe(ctx),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css: css(0),
    defs: defs(t),
    body,
  });
}
