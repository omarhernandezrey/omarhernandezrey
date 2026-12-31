import { cornerMarks, n, panelFrame, svgDocument, text } from '../core/svg.ts';
import { wrap } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

const W = 1000;
const COLS = 2;
const PAD = 36;
const CELL_W = (W - PAD * 2) / COLS;
const ROW_H = 84;

/** `count` celdas: cada una se ilumina por turnos con un marcador de foco. */
function css(count: number): string {
  const cycle = count * 2.4;
  const on = (100 / count) * 0.8;
  return `
.cell{animation:cell .6s ease-out both}
@keyframes cell{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.focus{opacity:0;animation:focus ${cycle}s ease-in-out infinite}
@keyframes focus{0%{opacity:0;transform:scaleY(.2)}${(on * 0.2).toFixed(1)}%{opacity:1;transform:scaleY(1)}${on.toFixed(1)}%{opacity:1;transform:scaleY(1)}${(on * 1.2).toFixed(1)}%,100%{opacity:0;transform:scaleY(.2)}}
.marks{stroke-dasharray:30;stroke-dashoffset:30;animation:marks 1.2s ease-out .3s forwards}
@keyframes marks{to{stroke-dashoffset:0}}`;
}

export function renderDossier(ctx: CardContext): string {
  if (ctx.vp === 'mobile') return renderDossierMobile(ctx);
  const { theme: t, profile: p, ui } = ctx;
  const rows = Math.ceil(p.dossier.length / COLS);
  const H = PAD * 2 + rows * ROW_H - 12;

  const cells = p.dossier
    .map((item, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = PAD + col * CELL_W + (col ? 24 : 0);
      const y = PAD + row * ROW_H;
      const lines = wrap(item.value, 'display-500', 16, CELL_W - 48).slice(0, 2);
      const sep =
        row < rows - 1
          ? `<path d="M${n(x)} ${y + ROW_H - 12}H${n(x + CELL_W - 24)}" stroke="${t.lineSoft}" stroke-dasharray="2 4"/>`
          : '';
      return [
        `<rect class="focus" style="animation-delay:${n(1.5 + i * 2.4)}s;transform-box:fill-box;transform-origin:center" x="${n(x - 14)}" y="${y + 26}" width="3" height="${lines.length > 1 ? 38 : 18}" rx="1.5" fill="${t.accentFill}"/>`,
        `<g class="cell" style="animation-delay:${n(i * 0.12)}s">`,
        text(x, y + 14, String(i + 1).padStart(2, '0'), { cls: 'm4', size: 10.5, fill: t.inkMute }),
        text(x + 26, y + 14, item.key, { cls: 'm7', size: 11, fill: t.accent, spacing: 1.6 }),
        ...lines.map((line, li) => text(x, y + 40 + li * 21, line, { cls: 'd5', size: 16, fill: t.ink })),
        sep,
        '</g>',
      ].join('');
    })
    .join('');

  const frame = panelFrame(t, W, H, 18);
  const body = [
    frame.body,
    `<path d="M${W / 2} ${PAD - 6}V${H - PAD + 6}" stroke="${t.lineSoft}"/>`,
    `<g class="marks">${cornerMarks(12, 12, W - 24, H - 24, 14, t.accent)}</g>`,
    cells,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: ui.dossier.title,
    desc: p.dossier.map((d) => `${d.key}: ${d.value}`).join('. '),
    theme: t,
    fonts: ['display-500', 'mono-400', 'mono-700'],
    css: css(p.dossier.length),
    defs: frame.defs,
    body,
  });
}

/** Perfil para teléfono: una fila por dato, a todo el ancho. */
function renderDossierMobile({ theme: t, profile: p, ui }: CardContext): string {
  const MW = MOBILE_W;
  const MPAD = 24;
  const inner = MW - MPAD * 2;
  let y = MPAD + 4;
  const cells: string[] = [];

  p.dossier.forEach((item, i) => {
    const lines = wrap(item.value, 'display-500', 16, inner).slice(0, 3);
    const block = [
      `<rect class="focus" style="animation-delay:${n(1.5 + i * 2.4)}s;transform-box:fill-box;transform-origin:center" x="${MPAD - 12}" y="${y + 24}" width="3" height="${lines.length * 22 - 4}" rx="1.5" fill="${t.accentFill}"/>`,
      `<g class="cell" style="animation-delay:${n(i * 0.12)}s">`,
      text(MPAD, y + 12, String(i + 1).padStart(2, '0'), { cls: 'm4', size: 11, fill: t.inkMute }),
      text(MPAD + 26, y + 12, item.key, { cls: 'm7', size: 11.5, fill: t.accent, spacing: 1.6 }),
      ...lines.map((line, li) => text(MPAD, y + 38 + li * 22, line, { cls: 'd5', size: 16, fill: t.ink })),
      '</g>',
    ];
    y += 38 + (lines.length - 1) * 22 + 20;
    if (i < p.dossier.length - 1) {
      block.push(`<path d="M${MPAD} ${y}H${MW - MPAD}" stroke="${t.lineSoft}" stroke-dasharray="2 4"/>`);
      y += 18;
    }
    cells.push(block.join(''));
  });

  const MH = y + MPAD - 8;
  const frame = panelFrame(t, MW, MH, 16);
  const body = [
    frame.body,
    `<g class="marks">${cornerMarks(10, 10, MW - 20, MH - 20, 12, t.accent)}</g>`,
    cells.join(''),
  ].join('');

  return svgDocument({
    width: MW,
    height: MH,
    title: ui.dossier.title,
    desc: p.dossier.map((d) => `${d.key}: ${d.value}`).join('. '),
    theme: t,
    fonts: ['display-500', 'mono-400', 'mono-700'],
    css: css(p.dossier.length),
    defs: frame.defs,
    body,
  });
}
