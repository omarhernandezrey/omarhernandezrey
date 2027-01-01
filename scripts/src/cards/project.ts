/**
 * Tarjeta de proyecto: una escena animada que cuenta lo que hace, junto a su
 * descripción, tres cifras con contador y las tecnologías.
 */
import type { Ui } from '../config/i18n.ts';
import type { Project, ProjectStatus } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { odometer, odometerCss } from '../core/odometer.ts';
import { arrowUpRight, gridPattern, n, svgDocument, text } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';
import { PROJECT_SCENE_CSS, SCENE_H, SCENE_W, projectScene, type SceneKind } from './project-scene.ts';

const W = 1000;
const H = 376;
const MARGIN = 20;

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

const CSS = `
.tag{animation:tag .45s ease-out both}
@keyframes tag{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.aura{animation:aura 5s ease-in-out infinite alternate}
@keyframes aura{from{opacity:.45}to{opacity:1}}
.meter{transform-box:fill-box;transform-origin:0 50%;animation:meter 1.2s cubic-bezier(.2,.7,.2,1) .5s both}
@keyframes meter{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.4);opacity:0}}
@keyframes edge{0%{stroke-dashoffset:100;opacity:1}100%{stroke-dashoffset:0;opacity:1}}${PROJECT_SCENE_CSS}`;

/** Marco de la escena: fondo con rejilla, brillo y la maqueta animada recortada. */
function sceneFrame(t: Theme, p: Project, lang: CardContext['lang'], x: number, y: number, scale = 1): string {
  return [
    `<g transform="translate(${x} ${y})${scale === 1 ? '' : ` scale(${n(scale)})`}">`,
    `<rect width="${SCENE_W}" height="${SCENE_H}" rx="14" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<g clip-path="url(#scene)">`,
    `<rect width="${SCENE_W}" height="${SCENE_H}" fill="url(#grid)"/>`,
    `<circle class="aura" cx="${SCENE_W - 70}" cy="40" r="260" fill="url(#glow)"/>`,
    projectScene(p.art as SceneKind, t, lang),
    `</g></g>`,
  ].join('');
}

function sceneDefs(t: Theme): string {
  return [
    `<clipPath id="scene"><rect width="${SCENE_W}" height="${SCENE_H}" rx="14"/></clipPath>`,
    gridPattern('grid', 28, t.line, t.gridOpacity),
    `<radialGradient id="glow"><stop stop-color="${t.accentFill}" stop-opacity=".13"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
  ].join('');
}

/** Tres cifras del proyecto en columnas, cada una con su contador. */
function factsRow(t: Theme, p: Project, x: number, y: number, w: number, size: number): { svg: string; steps: Set<number> } {
  const colW = w / 3;
  const steps = new Set<number>();
  const svg = p.facts
    .map((fact, i) => {
      const fx = x + i * colW + (i === 0 ? 0 : 14);
      const od = odometer(`fact${i}`, fx, y + size + 5, fact.value, size, t.accent, 0.7 + i * 0.25);
      od.steps.forEach((k) => steps.add(k));
      const label = wrap(fact.label, 'mono-400', 9.5, colW - 18)
        .slice(0, 2)
        .map((line, li) => text(fx, y + size + 21 + li * 12, line, { cls: 'm4', size: 9.5, fill: t.inkMute }))
        .join('');
      const rule = i === 0 ? '' : `<path d="M${n(x + i * colW)} ${y + 10}V${y + size + 35}" stroke="${t.lineSoft}"/>`;
      return rule + od.svg + label;
    })
    .join('');
  return {
    svg: `<path d="M${x} ${y}H${x + w}" stroke="${t.lineSoft}"/><rect class="meter" x="${x}" y="${y - 1}" width="64" height="2" rx="1" fill="${t.accentFill}"/>${svg}`,
    steps,
  };
}

function tagRow(t: Theme, p: Project, x: number, y: number, w: number): string {
  let tx = x;
  return p.tags
    .map((tag, ti) => {
      const tw = measure(tag, 'mono-400', 10) + 14;
      if (tx + tw > x + w) return '';
      const out = `<g class="tag" style="animation-delay:${n(0.4 + ti * 0.09)}s"><rect x="${n(tx)}" y="${y}" width="${n(tw)}" height="22" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>${text(tx + 7, y + 15, tag, {
        cls: 'm4',
        size: 10,
        fill: t.inkSoft,
      })}</g>`;
      tx += tw + 6;
      return out;
    })
    .join('');
}

export function renderProject(ctx: CardContext, p: Project, index: number): string {
  if (ctx.vp === 'mobile') return renderProjectMobile(ctx, p, index);
  const { theme: t, ui } = ctx;
  const status = statusMeta(t, ui, p.status);
  // La escena alterna de lado para que la sección no se lea como una tabla.
  const flip = index % 2 === 1;
  const sx = flip ? W - MARGIN - SCENE_W : MARGIN;
  const ix = flip ? MARGIN + 12 : MARGIN + SCENE_W + 30;
  const iw = W - SCENE_W - MARGIN * 2 - 42;
  const top = MARGIN;

  const pillW = measure(status.label, 'mono-700', 10, 1.2) + 30;
  const header = [
    text(ix, top + 24, p.id, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.2 }),
    text(ix + measure(p.id, 'mono-700', 11, 1.2) + 12, top + 24, p.period, { cls: 'm4', size: 11, fill: t.inkMute, spacing: 0.6 }),
    `<rect x="${n(ix + iw - pillW)}" y="${top + 8}" width="${n(pillW)}" height="24" rx="12" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<circle cx="${n(ix + iw - pillW + 13)}" cy="${top + 20}" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${n(ix + iw - pillW + 13)}" cy="${top + 20}" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(ix + iw - pillW + 22, top + 24, status.label, { cls: 'm7', size: 10, fill: status.color, spacing: 1.2 }),
  ].join('');

  const descLines = wrap(p.description, 'display-500', 14, iw);
  const desc = descLines.map((line, i) => text(ix, top + 128 + i * 20, line, { cls: 'd5', size: 14, fill: t.inkSoft })).join('');

  const factsY = top + 212;
  const facts = factsRow(t, p, ix, factsY, iw, 27);
  const tags = tagRow(t, p, ix, top + 286, iw);

  const repoPath = p.repo.replace('https://github.com/', '');
  const footer = [
    text(ix, top + 336, fit(repoPath, 'mono-400', 10.5, iw - 30), { cls: 'm4', size: 10.5, fill: t.inkSoft }),
    arrowUpRight(ix + iw - 10, top + 327, 9, t.accent),
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${flip ? 60 : W - 60}" cy="30" r="240" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="5 95"/>`,
    sceneFrame(t, p, ctx.lang, sx, top),
    header,
    text(ix, top + 76, fit(p.name, 'display-700', 38, iw), { cls: 'd7', size: 38, fill: t.ink, spacing: -0.8 }),
    text(ix, top + 99, fit(p.kind, 'mono-400', 12, iw), { cls: 'm4', size: 12, fill: t.cyan }),
    desc,
    facts.svg,
    tags,
    footer,
  ].join('');

  const css = `
.edge{animation:edge 9s linear ${n(index * 1.7)}s infinite;opacity:0}${CSS}
${odometerCss(27, facts.steps)}`;

  return svgDocument({
    width: W,
    height: H,
    defs: auraDefs(status.color, W, H, 18) + sceneDefs(t),
    title: `${p.name} — ${p.kind}`,
    desc: `${p.description} ${p.facts.map((f) => `${f.value} ${f.label}`).join(', ')}.`,
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}

/**
 * Proyecto para teléfono: la misma escena arriba, a todo el ancho, y debajo el
 * texto, las cifras y las tecnologías.
 */
function renderProjectMobile({ theme: t, ui, lang }: CardContext, p: Project, index: number): string {
  const MW = MOBILE_W;
  const side = 12;
  const scale = (MW - side * 2) / SCENE_W;
  const ix = 20;
  const iw = MW - ix * 2;
  const status = statusMeta(t, ui, p.status);
  const top = side + Math.round(SCENE_H * scale) + 6;
  const pillW = measure(status.label, 'mono-700', 9.5, 1) + 28;

  const descLines = wrap(p.description, 'display-500', 13.5, iw);
  const descY = top + 104;
  const factsY = descY + (descLines.length - 1) * 19 + 18;
  const facts = factsRow(t, p, ix, factsY, iw, 24);
  const tagY = factsY + 76;
  const MH = tagY + 22 + 18;

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="16" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#card)"><circle class="aura" cx="${MW - 30}" cy="${top}" r="170" fill="url(#aura)"/></g>`,
    `<rect class="edge" x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="16" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="5 95"/>`,
    sceneFrame(t, p, lang, side, side, scale),
    text(ix, top + 24, p.id, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.2 }),
    text(ix + measure(p.id, 'mono-700', 11, 1.2) + 10, top + 24, p.period, { cls: 'm4', size: 10.5, fill: t.inkMute, spacing: 0.5 }),
    `<rect x="${n(ix + iw - pillW)}" y="${top + 9}" width="${n(pillW)}" height="22" rx="11" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<circle cx="${n(ix + iw - pillW + 12)}" cy="${top + 20}" r="3.5" fill="${status.color}"/>`,
    status.pulse ? `<circle class="pulse" cx="${n(ix + iw - pillW + 12)}" cy="${top + 20}" r="3.5" stroke="${status.color}" stroke-width="1.2"/>` : '',
    text(ix + iw - pillW + 21, top + 24, status.label, { cls: 'm7', size: 9.5, fill: status.color, spacing: 1 }),
    text(ix, top + 60, fit(p.name, 'display-700', 28, iw), { cls: 'd7', size: 28, fill: t.ink, spacing: -0.5 }),
    text(ix, top + 80, fit(p.kind, 'mono-400', 11.5, iw), { cls: 'm4', size: 11.5, fill: t.cyan }),
    ...descLines.map((line, i) => text(ix, descY + i * 19, line, { cls: 'd5', size: 13.5, fill: t.inkSoft })),
    facts.svg,
    tagRow(t, p, ix, tagY, iw),
  ].join('');

  const css = `
.edge{animation:edge 9s linear ${n(index * 1.7)}s infinite;opacity:0}${CSS}
${odometerCss(24, facts.steps)}`;

  return svgDocument({
    width: MW,
    height: MH,
    defs: auraDefs(status.color, MW, MH, 16) + sceneDefs(t),
    title: `${p.name} — ${p.kind}`,
    desc: `${p.description} ${p.facts.map((f) => `${f.value} ${f.label}`).join(', ')}.`,
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    body,
  });
}
