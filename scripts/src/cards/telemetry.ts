import { odometer, odometerCss } from '../core/odometer.ts';
import { n, panelFrame, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { fmt, formatDate, monthShort } from '../data/stats.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const W = 1000;
const H = 410;
const PAD = 36;
const WAVE = { x0: 452, x1: W - PAD, cy: 158, half: 78 } as const;

const CSS_BASE = `
.blink{animation:blink 1.6s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.kpi{animation:kpi .6s ease-out both}
@keyframes kpi{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.bar{transform-box:fill-box;transform-origin:center;animation:bar .7s cubic-bezier(.2,.7,.2,1) both,wave 2.6s ease-in-out infinite alternate}
@keyframes bar{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes wave{from{transform:scaleY(1)}to{transform:scaleY(.78)}}
.seg{transform-box:fill-box;transform-origin:0 50%;animation:seg .9s cubic-bezier(.2,.7,.2,1) both}
@keyframes seg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.head{animation:head 10s linear 1.5s infinite;opacity:0}`;

function kpiList({ stats: s, ui }: CardContext) {
  const tl = ui.telemetry;
  const f = (v: number) => fmt(v, ui.locale);
  return [
    { value: f(s.total), label: tl.contributions, hl: true },
    { value: f(s.activeDays), label: tl.activeDays, hl: false },
    { value: `${s.longestStreak}d`, label: tl.longestStreak, hl: false },
    { value: `${s.currentStreak}d`, label: tl.currentStreak, hl: false },
    { value: f(s.bestDay.count), label: `${tl.peak} · ${formatDate(s.bestDay.date, ui.months)}`, hl: false },
    { value: f(s.publicRepos), label: tl.publicRepos, hl: false },
  ];
}

export function renderTelemetry(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderTelemetryMobile(ctx);
  const { theme: t, stats: s, profile: p, ui } = ctx;
  const tl = ui.telemetry;
  // --- Cabecera ---------------------------------------------------------
  const head = [
    `<circle class="blink" cx="${PAD + 4}" cy="34" r="4" fill="${t.accentFill}"/>`,
    text(PAD + 16, 38, tl.heading, { cls: 'm7', size: 11, fill: t.inkSoft, spacing: 1.4 }),
    text(W - PAD, 38, `${tl.synced} ${formatDate(s.lastDate, ui.months)}`, { cls: 'm4', size: 11, fill: t.inkMute, anchor: 'end' }),
    `<path d="M${PAD} 56H${W - PAD}" stroke="${t.lineSoft}"/>`,
  ].join('');

  // --- KPIs -------------------------------------------------------------
  const kpis = kpiList(ctx);
  const cellW = 190;
  const cellH = 76;
  const steps = new Set<number>();
  const kpiOut = kpis
    .map((k, i) => {
      const x = PAD + (i % 2) * cellW;
      const y = 76 + Math.floor(i / 2) * cellH;
      const od = odometer(`k${i}`, x, y + 34, k.value, 32, k.hl ? t.accent : t.ink, 0.4 + i * 0.15);
      od.steps.forEach((st) => steps.add(st));
      return `<g class="kpi" style="animation-delay:${n(i * 0.1)}s">${od.svg}${text(x, y + 54, k.label, { cls: 'm4', size: 10.5, fill: t.inkMute })}</g>`;
    })
    .join('');

  // --- Forma de onda semanal ---------------------------------------------
  const weeks = s.weekly;
  const max = Math.max(1, ...weeks);
  const step = (WAVE.x1 - WAVE.x0) / weeks.length;
  const barW = Math.max(3, step * 0.62);
  const bars = weeks
    .map((v, i) => {
      const x = WAVE.x0 + i * step + (step - barW) / 2;
      if (v === 0) {
        return `<rect x="${n(x)}" y="${WAVE.cy - 1}" width="${n(barW)}" height="2" rx="1" fill="${t.line}"/>`;
      }
      const h = Math.max(4, Math.sqrt(v / max) * WAVE.half);
      const op = 0.35 + 0.65 * (v / max);
      return `<rect class="bar" style="animation-delay:${n(i * 0.018)}s,${n(1.6 + i * 0.09)}s" x="${n(x)}" y="${n(WAVE.cy - h)}" width="${n(barW)}" height="${n(h * 2)}" rx="${n(barW / 2)}" fill="${t.accentFill}" fill-opacity="${n(op)}"/>`;
    })
    .join('');

  let prevMonth = '';
  const months = s.weekStarts
    .map((iso, i) => {
      const m = iso.slice(0, 7);
      if (m === prevMonth) return '';
      prevMonth = m;
      if (i === 0) return '';
      const x = WAVE.x0 + i * step;
      return `<path d="M${n(x)} ${WAVE.cy + WAVE.half + 8}V${WAVE.cy + WAVE.half + 14}" stroke="${t.line}"/>${text(x, WAVE.cy + WAVE.half + 28, monthShort(iso, ui.months), {
        cls: 'm4',
        size: 10,
        fill: t.inkMute,
        anchor: 'middle',
      })}`;
    })
    .join('');

  const wave = [
    `<path d="M${WAVE.x0} ${WAVE.cy}H${WAVE.x1}" stroke="${t.lineSoft}"/>`,
    bars,
    `<rect class="head" x="${WAVE.x0}" y="${WAVE.cy - WAVE.half - 6}" width="2" height="${WAVE.half * 2 + 12}" fill="${t.ink}" opacity=".7"/>`,
    months,
    text(WAVE.x0, 76, tl.perWeek, { cls: 'm4', size: 10.5, fill: t.inkMute }),
    text(WAVE.x1, 76, tl.maxWeek(fmt(max, ui.locale)), { cls: 'm4', size: 10.5, fill: t.inkMute, anchor: 'end' }),
  ].join('');

  // --- Lenguajes ------------------------------------------------------------
  const langY = 338;
  const total = s.languages.reduce((sum, l) => sum + l.count, 0) || 1;
  const barX0 = PAD;
  const barX1 = W - PAD;
  let cursor = barX0;
  const segments = s.languages
    .map((l, i) => {
      const w = ((barX1 - barX0) * l.count) / total;
      const out = `<rect class="seg" style="animation-delay:${n(0.5 + i * 0.12)}s" x="${n(cursor)}" y="${langY}" width="${n(Math.max(0, w - 2))}" height="10" rx="2" fill="${t.series[i % t.series.length]}"/>`;
      cursor += w;
      return out;
    })
    .join('');

  let lx = PAD;
  const legend = s.languages
    .map((l, i) => {
      const pct = Math.round((l.count / total) * 100);
      const label = `${l.name === 'Otros' ? tl.others : l.name} ${pct}%`;
      const out = `<rect x="${n(lx)}" y="${langY + 30}" width="9" height="9" rx="2" fill="${t.series[i % t.series.length]}"/>${text(lx + 15, langY + 39, label, {
        cls: 'm4',
        size: 11,
        fill: t.inkSoft,
      })}`;
      lx += 15 + measure(label, 'mono-400', 11) + 22;
      return out;
    })
    .join('');

  const langs = [
    `<path d="M${PAD} ${langY - 34}H${W - PAD}" stroke="${t.lineSoft}"/>`,
    text(PAD, langY - 12, tl.languages, { cls: 'm7', size: 10.5, fill: t.inkMute, spacing: 1.4 }),
    segments,
    legend,
  ].join('');

  const travel = WAVE.x1 - WAVE.x0 - 2;
  const css = `${CSS_BASE}
${odometerCss(32, steps)}
@keyframes head{0%{transform:translateX(0);opacity:0}5%{opacity:.7}95%{opacity:.7}100%{transform:translateX(${n(travel)}px);opacity:0}}`;

  const frame = panelFrame(t, W, H, 18);
  const body = [
    frame.body,
    head,
    kpiOut,
    `<path d="M${WAVE.x0 - 36} 76V292" stroke="${t.lineSoft}"/>`,
    wave,
    langs,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: tl.title,
    desc: tl.desc(p.login, s.total, s.activeDays, s.longestStreak, s.publicRepos),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    defs: frame.defs,
    body,
  });
}

/** Actividad para teléfono: KPIs en 2 columnas, onda semanal y lenguajes. */
function renderTelemetryMobile(ctx: CardContext): string {
  const { theme: t, stats: s, profile: p, ui } = ctx;
  const tl = ui.telemetry;
  const MW = MOBILE_W;
  const MPAD = 22;
  const inner = MW - MPAD * 2;

  const head = [
    `<circle class="blink" cx="${MPAD + 4}" cy="30" r="4" fill="${t.accentFill}"/>`,
    text(MPAD + 16, 34, tl.headingShort, { cls: 'm7', size: 11.5, fill: t.inkSoft, spacing: 1.2 }),
    text(MPAD, 54, `${tl.synced} ${formatDate(s.lastDate, ui.months)}`, { cls: 'm4', size: 11, fill: t.inkMute }),
    `<path d="M${MPAD} 68H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
  ].join('');

  const kpis = kpiList(ctx);
  const cellW = inner / 2;
  const cellH = 68;
  const kpiTop = 82;
  const steps = new Set<number>();
  const kpiOut = kpis
    .map((k, i) => {
      const x = MPAD + (i % 2) * cellW;
      const y = kpiTop + Math.floor(i / 2) * cellH;
      const od = odometer(`k${i}`, x, y + 30, k.value, 29, k.hl ? t.accent : t.ink, 0.4 + i * 0.15);
      od.steps.forEach((st) => steps.add(st));
      return `<g class="kpi" style="animation-delay:${n(i * 0.1)}s">${od.svg}${text(x, y + 49, k.label, { cls: 'm4', size: 11, fill: t.inkMute })}</g>`;
    })
    .join('');

  const waveTop = kpiTop + Math.ceil(kpis.length / 2) * cellH + 12;
  const wave = { x0: MPAD, x1: MW - MPAD, cy: waveTop + 84, half: 46 } as const;
  const weeks = s.weekly;
  const max = Math.max(1, ...weeks);
  const step = (wave.x1 - wave.x0) / weeks.length;
  const barW = Math.max(2.5, step * 0.62);
  const bars = weeks
    .map((v, i) => {
      const x = wave.x0 + i * step + (step - barW) / 2;
      if (v === 0) return `<rect x="${n(x)}" y="${wave.cy - 1}" width="${n(barW)}" height="2" rx="1" fill="${t.line}"/>`;
      const h = Math.max(3, Math.sqrt(v / max) * wave.half);
      const op = 0.35 + 0.65 * (v / max);
      return `<rect class="bar" style="animation-delay:${n(i * 0.018)}s,${n(1.6 + i * 0.09)}s" x="${n(x)}" y="${n(wave.cy - h)}" width="${n(barW)}" height="${n(h * 2)}" rx="${n(barW / 2)}" fill="${t.accentFill}" fill-opacity="${n(op)}"/>`;
    })
    .join('');

  // Meses: uno sí y uno no para que no se monten.
  let prevMonth = '';
  let monthCount = 0;
  const months = s.weekStarts
    .map((iso, i) => {
      const m = iso.slice(0, 7);
      if (m === prevMonth) return '';
      prevMonth = m;
      if (i === 0) return '';
      monthCount += 1;
      if (monthCount % 2 === 0) return '';
      const x = wave.x0 + i * step;
      return `<path d="M${n(x)} ${wave.cy + wave.half + 8}V${wave.cy + wave.half + 13}" stroke="${t.line}"/>${text(x, wave.cy + wave.half + 27, monthShort(iso, ui.months), {
        cls: 'm4',
        size: 10.5,
        fill: t.inkMute,
        anchor: 'middle',
      })}`;
    })
    .join('');

  const waveOut = [
    `<path d="M${MPAD} ${waveTop}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    text(wave.x0, waveTop + 24, tl.perWeek, { cls: 'm4', size: 11, fill: t.inkMute }),
    `<path d="M${wave.x0} ${wave.cy}H${wave.x1}" stroke="${t.lineSoft}"/>`,
    bars,
    `<rect class="head" x="${wave.x0}" y="${wave.cy - wave.half - 4}" width="2" height="${wave.half * 2 + 8}" fill="${t.ink}" opacity=".7"/>`,
    months,
  ].join('');

  const langTop = wave.cy + wave.half + 46;
  const total = s.languages.reduce((sum, l) => sum + l.count, 0) || 1;
  let cursor = MPAD;
  const segments = s.languages
    .map((l, i) => {
      const w = (inner * l.count) / total;
      const out = `<rect class="seg" style="animation-delay:${n(0.5 + i * 0.12)}s" x="${n(cursor)}" y="${langTop + 34}" width="${n(Math.max(0, w - 2))}" height="10" rx="2" fill="${t.series[i % t.series.length]}"/>`;
      cursor += w;
      return out;
    })
    .join('');

  let lx = MPAD;
  let ly = langTop + 68;
  const legend = s.languages
    .map((l, i) => {
      const pct = Math.round((l.count / total) * 100);
      const label = `${l.name === 'Otros' ? tl.others : l.name} ${pct}%`;
      const itemW = 15 + measure(label, 'mono-400', 11.5) + 18;
      if (lx + itemW - 18 > MW - MPAD) {
        lx = MPAD;
        ly += 21;
      }
      const out = `<rect x="${n(lx)}" y="${ly - 9}" width="9" height="9" rx="2" fill="${t.series[i % t.series.length]}"/>${text(lx + 15, ly, label, {
        cls: 'm4',
        size: 11.5,
        fill: t.inkSoft,
      })}`;
      lx += itemW;
      return out;
    })
    .join('');

  const langs = [
    `<path d="M${MPAD} ${langTop}H${MW - MPAD}" stroke="${t.lineSoft}"/>`,
    text(MPAD, langTop + 22, tl.languages, { cls: 'm7', size: 10, fill: t.inkMute, spacing: 0.8 }),
    segments,
    legend,
  ].join('');

  const MH = ly + 26;
  const travel = wave.x1 - wave.x0 - 2;
  const css = `${CSS_BASE}
${odometerCss(29, steps)}
@keyframes head{0%{transform:translateX(0);opacity:0}5%{opacity:.7}95%{opacity:.7}100%{transform:translateX(${n(travel)}px);opacity:0}}`;

  const frame = panelFrame(t, MW, MH, 16);
  const body = [
    frame.body,
    head,
    kpiOut,
    waveOut,
    langs,
  ].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: tl.title,
    desc: tl.desc(p.login, s.total, s.activeDays, s.longestStreak, s.publicRepos),
    theme: t,
    fonts: ['display-700', 'mono-400', 'mono-700'],
    css,
    defs: frame.defs,
    body,
  });
}
