/**
 * Experiencia laboral: una fila por empresa con insignia (logo o iniciales),
 * cargo, periodo, descripción y tecnologías.
 */
import type { Experience, ExperienceKind } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { badge, glyph, n, panelFrame, svgDocument, text, type GlyphName } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import { formatMonth } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const KIND_GLYPH: Record<ExperienceKind, GlyphName> = {
  work: 'briefcase',
  freelance: 'code',
  apprentice: 'cap',
};

function kindColor(t: Theme, kind: ExperienceKind): string {
  return kind === 'freelance' ? t.accent : t.cyan;
}

const monthIndex = (ym: string): number => {
  const [y, m] = ym.split('-').map(Number) as [number, number];
  return y * 12 + (m - 1);
};

interface Period {
  readonly label: string;
  readonly duration: string;
  readonly current: boolean;
}

function period(e: Experience, { ui, buildDate }: CardContext): Period {
  const current = e.end === 'now';
  const endYm = current ? buildDate.slice(0, 7) : e.end;
  const months = Math.max(1, monthIndex(endYm) - monthIndex(e.start) + 1);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const duration =
    years === 0
      ? ui.experience.month(months)
      : rest === 0
        ? ui.experience.year(years)
        : `${ui.experience.year(years)} ${ui.experience.month(rest)}`;
  const from = formatMonth(e.start, ui.months);
  const to = current ? ui.now : formatMonth(e.end, ui.months);
  return { label: `${from} — ${to}`, duration, current };
}

/** Chips de tecnologías en una o varias líneas; devuelve el SVG y el alto usado. */
function tagChips(t: Theme, tags: readonly string[], x0: number, y0: number, maxX: number, size: number, delay = 0): { svg: string; height: number } {
  const h = size + 13;
  let out0 = 0;
  let x = x0;
  let y = y0;
  const out = tags.map((tag) => {
    const w = measure(tag, 'mono-400', size) + 20;
    if (x + w > maxX && x > x0) {
      x = x0;
      y += h + 6;
    }
    const chip = `<g class="tag" style="animation-delay:${n(delay + out0 * 0.08)}s"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>${text(x + 10, y + h / 2 + size * 0.36, tag, {
      cls: 'm4',
      size,
      fill: t.inkSoft,
    })}</g>`;
    out0 += 1;
    x += w + 6;
    return chip;
  });
  return { svg: out.join(''), height: y - y0 + h };
}

const CSS = `
.tag{animation:tag .45s ease-out both}
@keyframes tag{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.orbit{animation:orbit 2.4s linear infinite}
@keyframes orbit{to{stroke-dashoffset:-28}}
.glow{animation:glow 4s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.35}to{opacity:1}}
.runner{animation:runner 2.6s cubic-bezier(.5,0,.5,1) infinite}
.row{animation:row .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes row{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}
@keyframes pulse{from{transform:scale(1);opacity:.9}to{transform:scale(2.6);opacity:0}}
.flow{animation:flow 1.4s linear infinite}
@keyframes flow{to{stroke-dashoffset:-12}}`;

function describe(p: CardContext['profile'], ctx: CardContext): string {
  return p.experience
    .map((e) => `${e.company} — ${e.role} (${period(e, ctx).label}): ${e.description}`)
    .join(' ');
}

export function renderExperience(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderExperienceMobile(ctx);
  const { theme: t, profile: p, ui } = ctx;
  const W = 1000;
  const PAD = 36;
  const TOP = 26;
  const ROW_H = 166;
  const BADGE = 64;
  const BADGE_W = 112;
  const x0 = PAD + BADGE_W + 24;
  const H = TOP + p.experience.length * ROW_H + 4;

  const rows = p.experience.map((e, i) => {
    const top = TOP + i * ROW_H;
    const color = kindColor(t, e.kind);
    const per = period(e, ctx);
    const last = i === p.experience.length - 1;

    const rail = last
      ? ''
      : `<path ${i === 0 ? 'class="flow" ' : ''}d="M${PAD + BADGE_W / 2} ${top + BADGE + 16}V${top + ROW_H - 2}" stroke="${i === 0 ? t.accent : t.line}" stroke-width="1.5" stroke-dasharray="3 3"/>` +
        `<circle class="runner" style="animation-delay:${n(i * 0.9)}s" cx="${PAD + BADGE_W / 2}" cy="${top + BADGE + 16}" r="2.5" fill="${t.accentFill}"/>`;

    // Fila actual: resplandor de fondo y anillo que orbita la insignia.
    const spotlight = per.current
      ? `<rect class="glow" x="${PAD - 14}" y="${top - 6}" width="${W - PAD * 2 + 28}" height="${ROW_H - 8}" rx="14" fill="url(#now)"/>` +
        `<rect class="orbit" x="${PAD - 5}" y="${top + 1}" width="${BADGE_W + 10}" height="${BADGE + 10}" rx="19" stroke="${t.accent}" stroke-width="1.2" stroke-dasharray="4 10" opacity=".8"/>`
      : '';

    const companyW = measure(e.company, 'display-700', 25, -0.3);
    const kindLabel = ui.experience.kinds[e.kind];
    const kindW = measure(kindLabel, 'mono-700', 9.5, 1.2) + 38;
    const kindX = x0 + companyW + 14;
    const kindPill = [
      `<rect x="${n(kindX)}" y="${top + 12}" width="${n(kindW)}" height="22" rx="11" fill="${t.panelAlt}" stroke="${t.line}"/>`,
      glyph(KIND_GLYPH[e.kind], kindX + 9, top + 16.5, 13, color, 1.5),
      text(kindX + 28, top + 27, kindLabel, { cls: 'm7', size: 9.5, fill: color, spacing: 1.2 }),
    ].join('');

    const status = per.current ? `${ui.experience.current} · ${per.duration}` : per.duration;
    const statusW = measure(status, per.current ? 'mono-700' : 'mono-400', 11, per.current ? 0.8 : 0);
    const right = [
      text(W - PAD, top + 27, per.label, { cls: 'm7', size: 12, fill: t.ink, anchor: 'end', spacing: 0.8 }),
      text(W - PAD, top + 48, status, {
        cls: per.current ? 'm7' : 'm4',
        size: 11,
        fill: per.current ? t.accent : t.inkMute,
        anchor: 'end',
        spacing: per.current ? 0.8 : 0,
      }),
      per.current
        ? `<circle cx="${n(W - PAD - statusW - 12)}" cy="${top + 44}" r="3.5" fill="${t.accentFill}"/><circle class="pulse" cx="${n(W - PAD - statusW - 12)}" cy="${top + 44}" r="3.5" stroke="${t.accent}" stroke-width="1.2"/>`
        : '',
    ].join('');

    const roleW = measure(e.role, 'mono-400', 13);
    const desc = wrap(e.description, 'display-500', 15, 700)
      .slice(0, 2)
      .map((line, li) => text(x0, top + 88 + li * 22, line, { cls: 'd5', size: 15, fill: t.inkSoft }))
      .join('');
    const tags = tagChips(t, e.tags, x0, top + 124, W - PAD, 11, 0.5 + i * 0.15);

    return [
      spotlight,
      rail,
      `<g class="row" style="animation-delay:${n(i * 0.15)}s">`,
      badge(t, PAD, top + 6, BADGE_W, BADGE, { logo: e.logo, onDark: e.logoOnDark, monogram: e.monogram, color }),
      text(x0, top + 32, e.company, { cls: 'd7', size: 25, fill: t.ink, spacing: -0.3 }),
      kindPill,
      right,
      text(x0, top + 58, e.role, { cls: 'm4', size: 13, fill: t.cyan }),
      text(x0 + roleW + 10, top + 58, `· ${e.place}`, { cls: 'm4', size: 13, fill: t.inkMute }),
      desc,
      tags.svg,
      last ? '' : `<path d="M${x0} ${top + ROW_H - 4}H${W - PAD}" stroke="${t.lineSoft}"/>`,
      '</g>',
    ].join('');
  });

  const frame = panelFrame(t, W, H, 18);
  const body = [frame.body, rows.join('')].join('');
  const css = `${CSS}
@keyframes runner{0%{transform:translateY(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(${ROW_H - BADGE - 20}px);opacity:0}}`;

  return svgDocument({
    width: W,
    height: H,
    title: ui.experience.title,
    desc: describe(p, ctx),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css,
    defs: `${frame.defs}<linearGradient id="now" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset=".55" stop-color="${t.accentFill}" stop-opacity="0"/></linearGradient>`,
    body,
  });
}

/** Experiencia para teléfono: un bloque por empresa, a una columna. */
function renderExperienceMobile(ctx: CardContext): string {
  const { theme: t, profile: p, ui } = ctx;
  const MW = MOBILE_W;
  const PAD = 22;
  const BADGE = 52;
  const BADGE_W = 92;
  const inner = MW - PAD * 2;
  const tx = PAD + BADGE_W + 14;
  let y = 24;
  const rows: string[] = [];

  p.experience.forEach((e, i) => {
    const top = y;
    const color = kindColor(t, e.kind);
    const per = period(e, ctx);
    const last = i === p.experience.length - 1;
    const kindLabel = ui.experience.kinds[e.kind];

    const head = [
      per.current
        ? `<rect class="orbit" x="${PAD - 5}" y="${top - 5}" width="${BADGE_W + 10}" height="${BADGE + 10}" rx="16" stroke="${t.accent}" stroke-width="1.2" stroke-dasharray="4 10" opacity=".8"/>`
        : '',
      badge(t, PAD, top, BADGE_W, BADGE, { logo: e.logo, onDark: e.logoOnDark, monogram: e.monogram, color }),
      text(tx, top + 20, fit(e.company, 'display-700', 20, MW - PAD - tx), { cls: 'd7', size: 20, fill: t.ink, spacing: -0.2 }),
      glyph(KIND_GLYPH[e.kind], tx, top + 31, 13, color, 1.5),
      text(tx + 19, top + 42, kindLabel, { cls: 'm7', size: 10.5, fill: color, spacing: 1.2 }),
    ];

    let cy = top + BADGE + 26;
    const roleLines = wrap(e.role, 'mono-400', 12.5, inner).slice(0, 2);
    roleLines.forEach((line, li) => {
      head.push(text(PAD, cy + li * 18, line, { cls: 'm4', size: 12.5, fill: t.cyan }));
    });
    cy += roleLines.length * 18 + 2;

    const status = per.current ? `${ui.experience.current} · ${per.duration}` : per.duration;
    head.push(
      text(PAD, cy, per.label, { cls: 'm7', size: 11.5, fill: t.ink, spacing: 0.6 }),
      text(MW - PAD, cy, status, {
        cls: per.current ? 'm7' : 'm4',
        size: 11,
        fill: per.current ? t.accent : t.inkMute,
        anchor: 'end',
        spacing: per.current ? 0.8 : 0,
      }),
    );
    if (per.current) {
      const sw = measure(status, 'mono-700', 11, 0.8);
      head.push(
        `<circle cx="${n(MW - PAD - sw - 11)}" cy="${cy - 4}" r="3.5" fill="${t.accentFill}"/><circle class="pulse" cx="${n(MW - PAD - sw - 11)}" cy="${cy - 4}" r="3.5" stroke="${t.accent}" stroke-width="1.2"/>`,
      );
    }
    cy += 20;
    head.push(text(PAD, cy, fit(e.place, 'mono-400', 11.5, inner), { cls: 'm4', size: 11.5, fill: t.inkMute }));
    cy += 28;

    const desc = wrap(e.description, 'display-500', 15, inner).slice(0, 6);
    desc.forEach((line, li) => {
      head.push(text(PAD, cy + li * 22, line, { cls: 'd5', size: 15, fill: t.inkSoft }));
    });
    cy += (desc.length - 1) * 22 + 18;

    const tags = tagChips(t, e.tags, PAD, cy, MW - PAD, 11.5, 0.5 + i * 0.15);
    head.push(tags.svg);
    cy += tags.height + 22;

    if (!last) {
      head.push(`<path d="M${PAD} ${cy}H${MW - PAD}" stroke="${t.lineSoft}"/>`);
      cy += 24;
    }
    rows.push(`<g class="row" style="animation-delay:${n(i * 0.15)}s">${head.join('')}</g>`);
    y = cy;
  });

  const MH = y + 2;
  const frame = panelFrame(t, MW, MH, 16);
  const body = [frame.body, rows.join('')].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.experience.title,
    desc: describe(p, ctx),
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css: CSS,
    defs: frame.defs,
    body,
  });
}
