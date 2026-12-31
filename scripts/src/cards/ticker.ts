/**
 * Cinta continua con el stack: se desplaza sin saltos de derecha a izquierda.
 */
import { hasIcon, icon, n, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

export function renderTicker({ theme: t, profile: p, ui, vp }: CardContext): string {
  const mobile = vp === 'mobile';
  const W = mobile ? MOBILE_W : 1000;
  const H = mobile ? 42 : 46;
  const FONT = mobile ? 13.5 : 14;
  const ICON = 15;
  const GAP = mobile ? 26 : 34;
  const mid = H / 2;

  // Una pasada completa de la cinta; se dibuja una vez y se reutiliza con <use>.
  let x = 0;
  const items = p.stack
    .flatMap((row) => row.items)
    .map((item) => {
      const withIcon = Boolean(item.icon && hasIcon(item.icon));
      const core = Boolean(item.core);
      const start = x;
      const iconOut = withIcon ? icon(item.icon as string, start, mid - ICON / 2, ICON, core ? t.accent : t.inkMute) : '';
      const tx = start + (withIcon ? ICON + 8 : 0);
      const tw = measure(item.name, core ? 'display-700' : 'display-500', FONT);
      const dotX = tx + tw + GAP / 2;
      x = tx + tw + GAP;
      return [
        iconOut,
        text(tx, mid + FONT * 0.36, item.name, { cls: core ? 'd7' : 'd5', size: FONT, fill: core ? t.ink : t.inkSoft }),
        `<rect x="${n(dotX - 2)}" y="${n(mid - 2)}" width="4" height="4" transform="rotate(45 ${n(dotX)} ${n(mid)})" fill="${t.accentFill}"/>`,
      ].join('');
    })
    .join('');
  const loop = x;
  // Velocidad constante (~38 px/s) sea cual sea el largo de la cinta.
  const seconds = Math.round(loop / 38);
  const fade = mobile ? 34 : 70;

  const defs = [
    `<g id="seq">${items}</g>`,
    `<clipPath id="strip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${n(mid - 1)}"/></clipPath>`,
    `<linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.panel}"/><stop offset="1" stop-color="${t.panel}" stop-opacity="0"/></linearGradient>`,
    `<linearGradient id="fadeR" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${t.panel}" stop-opacity="0"/><stop offset="1" stop-color="${t.panel}"/></linearGradient>`,
  ].join('');

  const body = [
    `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${n(mid - 1)}" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`,
    `<g clip-path="url(#strip)">`,
    `<g class="belt"><use href="#seq"/><use href="#seq" x="${n(loop)}"/></g>`,
    `<rect x="1" y="1" width="${fade}" height="${H - 2}" fill="url(#fadeL)"/>`,
    `<rect x="${W - 1 - fade}" y="1" width="${fade}" height="${H - 2}" fill="url(#fadeR)"/>`,
    `</g>`,
  ].join('');

  const css = `.belt{animation:belt ${seconds}s linear infinite}@keyframes belt{from{transform:translateX(${fade}px)}to{transform:translateX(${n(fade - loop)}px)}}`;

  return svgDocument({
    width: W,
    height: H,
    title: ui.stack.title,
    desc: p.stack.flatMap((row) => row.items.map((i) => i.name)).join(', '),
    theme: t,
    fonts: ['display-500', 'display-700'],
    css,
    defs,
    body,
  });
}
