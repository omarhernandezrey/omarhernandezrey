import type { TimelineEntry, TimelineKind } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { n, panelFrame, svgDocument, text } from '../core/svg.ts';
import { fit, measure, wrap } from '../core/text.ts';
import { formatMonth, monthShort } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const W = 1000;
const PAD = 36;
const LABEL_W = 270;
const X0 = PAD + LABEL_W;
const X1 = W - PAD;
const TOP = 74;
const ROW_H = 52;
const BAR_H = 18;
const FIRST_YEAR = 2022;

const toMonthIndex = (y: number, m: number): number => y * 12 + m;

/** Escala de tiempo: de enero de FIRST_YEAR al final del año en curso. */
function scale(buildDate: string) {
  const lastYear = Number(buildDate.slice(0, 4)) + 1;
  const start = toMonthIndex(FIRST_YEAR, 0);
  const end = toMonthIndex(lastYear, 0);
  const xAt = (idx: number): number => X0 + ((idx - start) / (end - start)) * (X1 - X0);
  return {
    lastYear,
    /** 'YYYY-MM' -> x; `edge: 'end'` toma el final del mes. */
    xOf(ym: string, edge: 'start' | 'end' | 'mid' = 'start'): number {
      const [y, m] = ym.split('-').map(Number) as [number, number];
      const offset = edge === 'start' ? 0 : edge === 'end' ? 1 : 0.5;
      return xAt(toMonthIndex(y, m - 1) + offset);
    },
    xOfDate(iso: string): number {
      const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
      return xAt(toMonthIndex(y, m - 1) + (d - 1) / 30);
    },
  };
}

function kindColor(t: Theme, k: TimelineKind): string {
  const map: Record<TimelineKind, string> = {
    work: t.cyan,
    freelance: t.accentFill,
    project: t.orange,
    education: t.ink,
    learning: t.inkMute,
  };
  return map[k];
}

function describe(entries: readonly TimelineEntry[], to: string): string {
  return entries.map((e) => `${e.title} (${e.role}) ${e.start} ${to} ${e.end}: ${e.detail}`).join('. ');
}

export function renderTimeline(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderTimelineMobile(ctx);
  const { theme: t, profile: p, ui, buildDate } = ctx;
  const entries = [...p.timeline].sort((a, b) => a.start.localeCompare(b.start));
  const H = TOP + entries.length * ROW_H + 58;
  const { lastYear, xOf, xOfDate } = scale(buildDate);
  const todayX = xOfDate(buildDate);
  const todayYm = buildDate.slice(0, 7);

  // Rejilla anual
  const years: string[] = [];
  for (let y = FIRST_YEAR; y <= lastYear; y += 1) {
    const x = xOf(`${y}-01`);
    years.push(`<path d="M${n(x)} ${TOP - 18}V${H - 54}" stroke="${t.lineSoft}"/>`);
    if (y < lastYear) years.push(text(x + 6, TOP - 26, String(y), { cls: 'm7', size: 11, fill: t.inkMute, spacing: 1 }));
  }

  const rows = entries.map((e: TimelineEntry, i) => {
    const cy = TOP + i * ROW_H + ROW_H / 2;
    const color = kindColor(t, e.kind);
    const label = [
      text(PAD, cy - 2, fit(e.title, 'display-700', 15, LABEL_W - 20), { cls: 'd7', size: 15, fill: t.ink }),
      text(PAD, cy + 15, fit(e.role, 'mono-400', 11, LABEL_W - 20), { cls: 'm4', size: 11, fill: t.inkMute }),
    ].join('');
    const zebra = i % 2 === 0 ? `<rect x="${PAD - 12}" y="${cy - ROW_H / 2}" width="${W - PAD * 2 + 24}" height="${ROW_H}" rx="8" fill="${t.panelAlt}" opacity=".55"/>` : '';

    const isMilestone = e.start === e.end;
    const isFuture = e.start > todayYm;
    const detailW = measure(e.detail, 'mono-400', 10.5);

    if (isMilestone) {
      const x = xOf(e.start, 'mid');
      const s = 8;
      const diamond = `<path class="pop" style="animation-delay:${n(0.4 + i * 0.12)}s" d="M${n(x)} ${n(cy - s)}L${n(x + s)} ${n(cy)}L${n(x)} ${n(cy + s)}L${n(x - s)} ${n(cy)}Z" fill="${isFuture ? t.panel : t.accentFill}" stroke="${isFuture ? t.accent : t.accentFill}" stroke-width="1.5" ${isFuture ? 'stroke-dasharray="3 2"' : ''}/>`;
      const tag = `${e.detail} · ${monthShort(`${e.start}-01`, ui.months).toLowerCase()} ${e.start.slice(0, 4)}`;
      const tagW = measure(tag, 'mono-400', 10.5);
      const fitsRight = x + 16 + tagW < X1;
      return (
        zebra +
        label +
        diamond +
        text(fitsRight ? x + 16 : x - 16, cy + 4, tag, {
          cls: 'm4',
          size: 10.5,
          fill: isFuture ? t.accent : t.inkSoft,
          anchor: fitsRight ? 'start' : 'end',
        })
      );
    }

    const xs = xOf(e.start);
    const ongoing = e.end === 'now';
    const xe = ongoing ? todayX : xOf(e.end, 'end');
    const w = Math.max(6, xe - xs);
    const isLearning = e.kind === 'learning';
    const bar = `<rect class="grow" style="animation-delay:${n(0.3 + i * 0.12)}s" x="${n(xs)}" y="${cy - BAR_H / 2}" width="${n(w)}" height="${BAR_H}" rx="${BAR_H / 2}" fill="${isLearning ? 'url(#hatch)' : color}" ${isLearning ? `stroke="${t.line}"` : ''}/>`;
    const head = ongoing
      ? `<circle cx="${n(xe)}" cy="${cy}" r="4" fill="${color}"/><circle class="ring" cx="${n(xe)}" cy="${cy}" r="4" stroke="${color}" stroke-width="1.5"/>`
      : '';

    let detail: string;
    if (isLearning) {
      const lw = measure(e.detail, 'mono-400', 10.5) + 16;
      detail = `<rect x="${n(xs + 8)}" y="${cy - 9}" width="${n(lw)}" height="18" rx="9" fill="${t.panel}"/>${text(xs + 16, cy + 4, e.detail, { cls: 'm4', size: 10.5, fill: t.inkSoft })}`;
    } else if (w > detailW + 24) {
      const onBar = e.kind === 'freelance' ? t.onAccent : t.onBar;
      detail = text(xs + 12, cy + 4, e.detail, { cls: 'm7', size: 10.5, fill: onBar });
    } else if (xe + 12 + detailW < X1) {
      detail = text(xe + (ongoing ? 14 : 10), cy + 4, e.detail, { cls: 'm4', size: 10.5, fill: t.inkSoft });
    } else {
      detail = text(xs - 10, cy + 4, e.detail, { cls: 'm4', size: 10.5, fill: t.inkSoft, anchor: 'end' });
    }
    return zebra + label + bar + head + detail;
  });

  const pillW = measure(ui.now, 'mono-700', 10, 1) + 22;
  // La etiqueta no debe salirse del panel cuando «hoy» cae al final del año.
  const pillX = Math.min(todayX - pillW / 2, W - 14 - pillW);
  const today = [
    `<path class="now" d="M${n(todayX)} ${TOP - 12}V${H - 54}" stroke="${t.accent}" stroke-dasharray="3 3"/>`,
    `<rect x="${n(pillX)}" y="${TOP - 40}" width="${n(pillW)}" height="18" rx="9" fill="${t.accentFill}"/>`,
    text(pillX + pillW / 2, TOP - 27, ui.now, { cls: 'm7', size: 10, fill: t.onAccent, anchor: 'middle', spacing: 1 }),
  ].join('');

  const legendItems: { label: string; kind: TimelineKind | 'milestone' }[] = [
    { label: ui.timeline.legend.work, kind: 'work' },
    { label: ui.timeline.legend.freelance, kind: 'freelance' },
    { label: ui.timeline.legend.project, kind: 'project' },
    { label: ui.timeline.legend.learning, kind: 'learning' },
    { label: ui.timeline.legend.milestone, kind: 'milestone' },
  ];
  let lx = PAD;
  const ly = H - 22;
  const legend = legendItems
    .map((item) => {
      const sw =
        item.kind === 'milestone'
          ? `<path d="M${lx + 5} ${ly - 10}L${lx + 10} ${ly - 5}L${lx + 5} ${ly}L${lx} ${ly - 5}Z" fill="${t.accentFill}"/>`
          : `<rect x="${lx}" y="${ly - 9}" width="16" height="8" rx="4" fill="${item.kind === 'learning' ? 'url(#hatch)' : kindColor(t, item.kind)}" ${item.kind === 'learning' ? `stroke="${t.line}"` : ''}/>`;
      const out = sw + text(lx + 24, ly - 1, item.label, { cls: 'm4', size: 10.5, fill: t.inkMute, spacing: 1 });
      lx += 24 + measure(item.label, 'mono-400', 10.5, 1) + 26;
      return out;
    })
    .join('');

  const defs = `<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${t.panelAlt}"/><path d="M0 0V6" stroke="${t.inkMute}" stroke-width="1.5" opacity=".55"/></pattern>`;

  const css = `
.grow{transform-box:fill-box;transform-origin:0 50%;animation:grow 1s cubic-bezier(.2,.7,.2,1) both}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
.ring{transform-box:fill-box;transform-origin:center;animation:ring 2s ease-out infinite}
@keyframes ring{from{transform:scale(1);opacity:1}to{transform:scale(3.2);opacity:0}}
.now{animation:now 1.2s linear infinite}
@keyframes now{to{stroke-dashoffset:-12}}`;

  const frame = panelFrame(t, W, H, 18);
  const body = [
    frame.body,
    years.join(''),
    rows.join(''),
    today,
    `<path d="M${PAD} ${H - 46}H${W - PAD}" stroke="${t.lineSoft}"/>`,
    legend,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: ui.timeline.title,
    desc: describe(entries, ui.timeline.to),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    defs: frame.defs + defs,
    body,
  });
}

/** Trayectoria para teléfono: lista vertical, de lo más reciente a lo más antiguo. */
function renderTimelineMobile({ theme: t, profile: p, ui }: CardContext): string {
  const MW = MOBILE_W;
  const MPAD = 22;
  const railX = MPAD + 7;
  const tx = MPAD + 30;
  const inner = MW - MPAD - tx;
  const entries = [...p.timeline].sort((a, b) => b.start.localeCompare(a.start));
  let y = 30;
  const rows: string[] = [];
  const nodes: number[] = [];

  entries.forEach((e, i) => {
    const color = kindColor(t, e.kind);
    const isMilestone = e.start === e.end;
    const ongoing = e.end === 'now';
    const when = isMilestone
      ? formatMonth(e.start, ui.months)
      : `${formatMonth(e.start, ui.months)} — ${ongoing ? ui.now : formatMonth(e.end, ui.months)}`;
    const cy = y + 6;
    nodes.push(cy);

    const s = 6.5;
    const node = isMilestone
      ? `<path class="pop" style="animation-delay:${n(0.2 + i * 0.1)}s" d="M${railX} ${n(cy - s)}L${n(railX + s)} ${cy}L${railX} ${n(cy + s)}L${n(railX - s)} ${cy}Z" fill="${t.accentFill}"/>`
      : [
          `<circle class="pop" style="animation-delay:${n(0.2 + i * 0.1)}s" cx="${railX}" cy="${cy}" r="5.5" fill="${e.kind === 'learning' ? t.panelAlt : color}" ${e.kind === 'learning' ? `stroke="${t.inkMute}" stroke-width="1.5"` : ''}/>`,
          ongoing ? `<circle class="ring" cx="${railX}" cy="${cy}" r="5.5" stroke="${color}" stroke-width="1.5"/>` : '',
        ].join('');

    const detail = wrap(e.detail, 'mono-400', 11, inner).slice(0, 3);
    const block = [
      node,
      text(tx, y + 10, when, { cls: 'm7', size: 11, fill: ongoing ? t.accent : t.inkMute, spacing: 0.8 }),
      text(tx, y + 33, fit(e.title, 'display-700', 17, inner), { cls: 'd7', size: 17, fill: t.ink }),
      text(tx, y + 52, fit(e.role, 'mono-400', 11.5, inner), { cls: 'm4', size: 11.5, fill: t.cyan }),
      ...detail.map((line, li) => text(tx, y + 72 + li * 16, line, { cls: 'm4', size: 11, fill: t.inkSoft })),
    ];
    rows.push(block.join(''));
    y += 72 + (detail.length - 1) * 16 + 30;
  });

  const legendItems: { label: string; kind: TimelineKind | 'milestone' }[] = [
    { label: ui.timeline.legend.work, kind: 'work' },
    { label: ui.timeline.legend.freelance, kind: 'freelance' },
    { label: ui.timeline.legend.project, kind: 'project' },
    { label: ui.timeline.legend.learning, kind: 'learning' },
    { label: ui.timeline.legend.milestone, kind: 'milestone' },
  ];
  const legendTop = y;
  let lx = MPAD;
  let ly = legendTop + 28;
  const legend = legendItems
    .map((item) => {
      const itemW = 18 + measure(item.label, 'mono-400', 10.5, 0.8) + 18;
      if (lx + itemW - 18 > MW - MPAD) {
        lx = MPAD;
        ly += 20;
      }
      const sw =
        item.kind === 'milestone'
          ? `<path d="M${lx + 5} ${ly - 9}L${lx + 10} ${ly - 4}L${lx + 5} ${ly + 1}L${lx} ${ly - 4}Z" fill="${t.accentFill}"/>`
          : `<circle cx="${lx + 5}" cy="${ly - 4}" r="5" fill="${item.kind === 'learning' ? t.panelAlt : kindColor(t, item.kind)}" ${item.kind === 'learning' ? `stroke="${t.inkMute}" stroke-width="1.5"` : ''}/>`;
      const out = sw + text(lx + 18, ly, item.label, { cls: 'm4', size: 10.5, fill: t.inkMute, spacing: 0.8 });
      lx += itemW;
      return out;
    })
    .join('');

  const MH = ly + 24;
  const css = `
.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
.ring{transform-box:fill-box;transform-origin:center;animation:ring 2s ease-out infinite}
@keyframes ring{from{transform:scale(1);opacity:1}to{transform:scale(2.8);opacity:0}}
.flow{animation:flow 5s linear infinite}
@keyframes flow{from{stroke-dashoffset:8}to{stroke-dashoffset:-92}}`;

  const frame = panelFrame(t, MW, MH, 16);
  const body = [
    frame.body,
    `<path d="M${railX} ${nodes[0] ?? 0}V${nodes.at(-1) ?? 0}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<path class="flow" d="M${railX} ${nodes.at(-1) ?? 0}V${nodes[0] ?? 0}" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="8 92"/>`,
    rows.join(''),
    `<path d="M${MPAD} ${legendTop + 4}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    legend,
  ].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.timeline.title,
    desc: describe(entries, ui.timeline.to),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    defs: frame.defs,
    body,
  });
}
