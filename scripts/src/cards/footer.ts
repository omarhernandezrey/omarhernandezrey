import { gridPattern, n, svgDocument, text } from '../core/svg.ts';
import { measure, wrap } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const W = 1000;
const H = 250;

const CSS = `
.caret{animation:blink 1s steps(2,start) infinite}
.edge{animation:edge 5s linear infinite}
@keyframes edge{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.blink{animation:blink 1.6s steps(2,start) infinite}
@keyframes blink{to{visibility:hidden}}
.wave{transform-box:fill-box;transform-origin:center;animation:wave 3s ease-out infinite;opacity:0}
@keyframes wave{from{transform:scale(.15);opacity:.9}to{transform:scale(1.25);opacity:0}}`;

export function renderFooter(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderFooterMobile(ctx);
  const { theme: t, profile: p, ui, buildDate } = ctx;
  const sx = 850;
  const sy = 118;
  const waves = [0, 1, 2, 3]
    .map(
      (i) =>
        `<circle class="wave" style="animation-delay:${n(i * 0.75)}s" cx="${sx}" cy="${sy}" r="70" stroke="${t.accent}" stroke-width="1.5"/>`,
    )
    .join('');

  const signal = [
    waves,
    `<circle cx="${sx}" cy="${sy}" r="70" stroke="${t.lineSoft}"/>`,
    `<circle cx="${sx}" cy="${sy}" r="40" stroke="${t.lineSoft}"/>`,
    `<circle cx="${sx}" cy="${sy}" r="9" fill="${t.accentFill}"/>`,
    `<circle cx="${sx}" cy="${sy}" r="16" stroke="${t.accent}" stroke-width="1.5"/>`,
  ].join('');

  const year = buildDate.slice(0, 4);
  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${t.panel}"/>`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="url(#grid)"/>`,
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" stroke="${t.line}" stroke-width="1.5"/>`,
    `<circle class="blink" cx="48" cy="44" r="4" fill="${t.orange}"/>`,
    text(60, 48, ui.footer.channel, { cls: 'm7', size: 11, fill: t.orange, spacing: 1.6 }),
    text(44, 108, ui.footer.headline, { cls: 'd7', size: 42, fill: t.ink, spacing: -1 }),
    `<rect class="caret" x="${n(44 + measure(ui.footer.headline, 'display-700', 42, -1) + 10)}" y="76" width="5" height="36" fill="${t.accentFill}"/>`,
    text(44, 142, p.contactLine, { cls: 'd5', size: 16, fill: t.inkSoft }),
    `<rect x="44" y="160" width="${n(measure(p.email, 'mono-700', 14) + 32)}" height="34" rx="9" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<rect class="edge" x="44" y="160" width="${n(measure(p.email, 'mono-700', 14) + 32)}" height="34" rx="9" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="30 70"/>`,
    text(60, 182, p.email, { cls: 'm7', size: 14, fill: t.accent }),
    signal,
    `<path d="M24 214H${W - 24}" stroke="${t.lineSoft}"/>`,
    text(44, 236, `© ${year} ${p.fullName}`, { cls: 'm4', size: 10.5, fill: t.inkMute }),
    text(W - 44, 236, ui.footer.note, {
      cls: 'm4',
      size: 10.5,
      fill: t.inkMute,
      anchor: 'end',
    }),
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: ui.footer.headline,
    desc: `${p.contactLine}. ${ui.footer.contact}: ${p.email}`,
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css: CSS,
    defs: gridPattern('grid', 24, t.line, t.gridOpacity),
    body,
  });
}

/** Pie para teléfono: titular en dos líneas y correo a todo el ancho. */
function renderFooterMobile({ theme: t, profile: p, ui, buildDate }: CardContext): string {
  const MW = MOBILE_W;
  const MPAD = 22;
  const inner = MW - MPAD * 2;
  const sx = MW - 58;
  const sy = 52;
  const waves = [0, 1, 2]
    .map(
      (i) =>
        `<circle class="wave" style="animation-delay:${n(i)}s" cx="${sx}" cy="${sy}" r="34" stroke="${t.accent}" stroke-width="1.5"/>`,
    )
    .join('');
  const statusLines = wrap(p.contactLine, 'display-500', 15.5, inner).slice(0, 3);
  const statusTop = 104 + (ui.footer.headlineLines.length - 1) * 36 + 36;
  const mailTop = statusTop + (statusLines.length - 1) * 22 + 20;
  const mailSize = 13;
  const mailW = Math.min(inner, measure(p.email, 'mono-700', mailSize) + 30);
  const lineY = mailTop + 60;
  const MH = lineY + 56;
  const year = buildDate.slice(0, 4);

  const body = [
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" fill="${t.panel}"/>`,
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" fill="url(#grid)"/>`,
    `<rect x="1" y="1" width="${MW - 2}" height="${MH - 2}" rx="18" stroke="${t.line}" stroke-width="1.5"/>`,
    `<circle class="blink" cx="${MPAD + 4}" cy="38" r="4" fill="${t.orange}"/>`,
    text(MPAD + 16, 42, ui.footer.channel, { cls: 'm7', size: 11.5, fill: t.orange, spacing: 1.6 }),
    waves,
    `<circle cx="${sx}" cy="${sy}" r="34" stroke="${t.lineSoft}"/>`,
    `<circle cx="${sx}" cy="${sy}" r="6" fill="${t.accentFill}"/>`,
    `<circle cx="${sx}" cy="${sy}" r="12" stroke="${t.accent}" stroke-width="1.5"/>`,
    ...ui.footer.headlineLines.map((line, i) =>
      text(MPAD - 1, 104 + i * 36, line, { cls: 'd7', size: 32, fill: t.ink, spacing: -0.8 }),
    ),
    ...statusLines.map((line, i) => text(MPAD, statusTop + i * 22, line, { cls: 'd5', size: 15.5, fill: t.inkSoft })),
    `<rect x="${MPAD}" y="${mailTop}" width="${n(mailW)}" height="38" rx="9" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<rect class="edge" x="${MPAD}" y="${mailTop}" width="${n(mailW)}" height="38" rx="9" stroke="${t.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="30 70"/>`,
    text(MPAD + 15, mailTop + 24, p.email, { cls: 'm7', size: mailSize, fill: t.accent }),
    `<path d="M${MPAD - 6} ${lineY}H${MW - MPAD + 6}" stroke="${t.lineSoft}"/>`,
    text(MPAD, lineY + 22, `© ${year} ${p.fullName}`, { cls: 'm4', size: 11, fill: t.inkMute }),
    text(MPAD, lineY + 39, ui.footer.noteShort, { cls: 'm4', size: 10, fill: t.inkMute }),
  ].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.footer.headline,
    desc: `${p.contactLine}. ${ui.footer.contact}: ${p.email}`,
    theme: t,
    fonts: ['display-500', 'display-700', 'mono-400', 'mono-700'],
    css: CSS,
    defs: gridPattern('grid', 24, t.line, t.gridOpacity),
    body,
  });
}
