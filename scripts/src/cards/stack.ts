import { hasIcon, icon, n, panelFrame, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

interface Layout {
  readonly W: number;
  readonly padX: number;
  /** Ancho de la columna de rótulos; 0 = rótulo encima de los chips. */
  readonly labelW: number;
  readonly chipH: number;
  readonly gap: number;
  readonly lineGap: number;
  readonly rowGap: number;
  readonly icon: number;
  readonly font: number;
  readonly radius: number;
}

const DESKTOP: Layout = {
  W: 1000,
  padX: 36,
  labelW: 170,
  chipH: 38,
  gap: 10,
  lineGap: 10,
  rowGap: 18,
  icon: 16,
  font: 14,
  radius: 18,
};

const MOBILE: Layout = {
  W: MOBILE_W,
  padX: 22,
  labelW: 0,
  chipH: 36,
  gap: 8,
  lineGap: 8,
  rowGap: 20,
  icon: 15,
  font: 14,
  radius: 16,
};

interface PlacedChip {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly name: string;
  readonly icon?: string;
  readonly core: boolean;
}

export function renderStack({ theme: t, profile: p, ui, vp }: CardContext): string {
  const L = vp === 'mobile' ? MOBILE : DESKTOP;
  const stacked = L.labelW === 0;
  const chipsX0 = L.padX + L.labelW;
  const chipsX1 = L.W - L.padX;
  let y = stacked ? 26 : 34;
  const rowsOut: string[] = [];
  const chips: PlacedChip[] = [];

  p.stack.forEach((row, ri) => {
    const rowTop = y;
    rowsOut.push(
      text(L.padX, rowTop + (stacked ? 14 : 24), String(ri + 1).padStart(2, '0'), { cls: 'm4', size: stacked ? 11 : 10.5, fill: t.inkMute }),
      text(L.padX + 26, rowTop + (stacked ? 14 : 24), row.label, { cls: 'm7', size: stacked ? 11.5 : 11, fill: t.inkSoft, spacing: 1.6 }),
    );
    if (stacked) y += 28;
    let x = chipsX0;
    for (const item of row.items) {
      const withIcon = Boolean(item.icon && hasIcon(item.icon));
      const w = 14 + (withIcon ? L.icon + 9 : 0) + measure(item.name, 'display-500', L.font) + 16;
      if (x + w > chipsX1) {
        x = chipsX0;
        y += L.chipH + L.lineGap;
      }
      chips.push({ x, y, w, name: item.name, icon: withIcon ? item.icon : undefined, core: Boolean(item.core) });
      x += w + L.gap;
    }
    y += L.chipH + L.rowGap;
    if (ri < p.stack.length - 1) {
      rowsOut.push(`<path d="M${L.padX} ${n(y - L.rowGap / 2)}H${L.W - L.padX}" stroke="${t.lineSoft}"/>`);
    }
  });

  const legendY = y + 14;
  const H = legendY + (stacked ? 46 : 30);

  const chipsOut = chips
    .map((c, i) => {
      const stroke = c.core ? t.accent : t.line;
      const iconOut = c.icon ? icon(c.icon, c.x + 14, c.y + (L.chipH - L.icon) / 2, L.icon, c.core ? t.accent : t.inkSoft) : '';
      const tx = c.x + 14 + (c.icon ? L.icon + 9 : 0);
      const coreDot = c.core ? `<circle cx="${n(c.x + c.w - 7)}" cy="${c.y + 7}" r="2.5" fill="${t.accentFill}"/>` : '';
      // Los chips del stack principal respiran con un halo del acento.
      const halo = c.core
        ? `<rect class="halo" style="animation-delay:${n((i % 7) * 0.5)}s" x="${n(c.x - 3)}" y="${c.y - 3}" width="${n(c.w + 6)}" height="${L.chipH + 6}" rx="12" stroke="${t.accent}" stroke-width="1.5"/>`
        : '';
      return `<g class="chip" style="animation-delay:${n(i * 0.05)}s">${halo}<rect x="${n(c.x)}" y="${c.y}" width="${n(c.w)}" height="${L.chipH}" rx="9" fill="${c.core ? t.panelAlt : t.panel}" stroke="${stroke}" stroke-width="${c.core ? 1.5 : 1}"/>${iconOut}${text(tx, c.y + L.chipH / 2 + 5, c.name, {
        cls: 'd5',
        size: L.font,
        fill: c.core ? t.ink : t.inkSoft,
      })}${coreDot}</g>`;
    })
    .join('');

  const coreW = measure(ui.stack.core, 'mono-400', 11);
  const appliedX = L.padX + 18 + coreW + 22;
  const count = ui.stack.modules(chips.length);
  const legend = [
    `<rect x="${L.padX}" y="${legendY - 9}" width="10" height="10" rx="2" fill="${t.accentFill}"/>`,
    text(L.padX + 18, legendY, ui.stack.core, { cls: 'm4', size: 11, fill: t.inkMute }),
    `<rect x="${n(appliedX)}" y="${legendY - 9}" width="10" height="10" rx="2" stroke="${t.line}"/>`,
    text(appliedX + 18, legendY, ui.stack.applied, { cls: 'm4', size: 11, fill: t.inkMute }),
    stacked
      ? text(L.padX, legendY + 22, count, { cls: 'm4', size: 11, fill: t.inkMute })
      : text(L.W - L.padX, legendY, count, { cls: 'm4', size: 11, fill: t.inkMute, anchor: 'end' }),
  ].join('');

  // El barrido vertical solo tiene sentido con la columna de rótulos.
  const scanTop = 24;
  const scanH = legendY - 30 - scanTop;
  const scan = stacked
    ? ''
    : `<rect class="scan" x="${chipsX0 - 12}" y="${scanTop}" width="2" height="${n(scanH)}" fill="${t.accentFill}" opacity=".7"/>`;

  const css = `
.halo{opacity:0;animation:halo 3.6s ease-in-out infinite}
@keyframes halo{0%,100%{opacity:0}50%{opacity:.55}}
.chip{animation:chip .45s ease-out both}
@keyframes chip{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.scan{animation:scan 9s cubic-bezier(.45,0,.55,1) 2s infinite;opacity:0}
@keyframes scan{0%{opacity:0;transform:translateX(0)}8%{opacity:.7}92%{opacity:.7}100%{opacity:0;transform:translateX(${chipsX1 - chipsX0 + 24}px)}}`;

  const frame = panelFrame(t, L.W, H, L.radius);
  const body = [
    frame.body,
    rowsOut.join(''),
    chipsOut,
    scan,
    legend,
  ].join('');

  return svgDocument({
    width: L.W,
    height: H,
    title: ui.stack.title,
    desc: p.stack.map((r) => `${r.label}: ${r.items.map((i) => i.name).join(', ')}`).join('. '),
    theme: t,
    fonts: ['display-500', 'mono-400', 'mono-700'],
    css,
    defs: frame.defs,
    body,
  });
}
