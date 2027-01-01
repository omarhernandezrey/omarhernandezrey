/**
 * Cinta continua con las prácticas de trabajo: se desplaza sin saltos de
 * derecha a izquierda.
 */
import { n, svgDocument, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';
import { MOBILE_W, type CardContext } from './context.ts';

export function renderTicker({ theme: t, profile: p, ui, vp }: CardContext): string {
  const mobile = vp === 'mobile';
  const W = mobile ? MOBILE_W : 1000;
  const H = mobile ? 42 : 46;
  const FONT = mobile ? 13.5 : 14;
  const GAP = mobile ? 34 : 44;
  const mid = H / 2;

  // Una pasada completa de la cinta; se dibuja una vez y se reutiliza con <use>.
  let x = 0;
  const items = p.practices
    .map((name, i) => {
      const strong = i % 2 === 0;
      const tw = measure(name, strong ? 'display-700' : 'display-500', FONT);
      const dotX = x + tw + GAP / 2;
      const out = [
        text(x, mid + FONT * 0.36, name, { cls: strong ? 'd7' : 'd5', size: FONT, fill: strong ? t.ink : t.inkSoft }),
        `<rect x="${n(dotX - 2)}" y="${n(mid - 2)}" width="4" height="4" transform="rotate(45 ${n(dotX)} ${n(mid)})" fill="${t.accentFill}"/>`,
      ].join('');
      x += tw + GAP;
      return out;
    })
    .join('');
  const loop = x;
  const copies = Math.ceil(W / loop) + 1;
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
    `<g class="belt">${Array.from({ length: copies }, (_, i) => `<use href="#seq" x="${n(i * loop)}"/>`).join('')}</g>`,
    `<rect x="1" y="1" width="${fade}" height="${H - 2}" fill="url(#fadeL)"/>`,
    `<rect x="${W - 1 - fade}" y="1" width="${fade}" height="${H - 2}" fill="url(#fadeR)"/>`,
    `</g>`,
  ].join('');

  const css = `.belt{animation:belt ${seconds}s linear infinite}@keyframes belt{from{transform:translateX(${fade}px)}to{transform:translateX(${n(fade - loop)}px)}}`;

  return svgDocument({
    width: W,
    height: H,
    title: ui.readme.practicesAlt,
    desc: p.practices.join(', '),
    theme: t,
    fonts: ['display-500', 'display-700'],
    css,
    defs,
    body,
  });
}
