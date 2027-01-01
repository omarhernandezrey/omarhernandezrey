/**
 * Contador rodante: cada dígito gira hasta su valor final.
 */
import { n, text } from './svg.ts';
import { measure } from './text.ts';


export interface OdometerResult {
  readonly svg: string;
  readonly width: number;
  /** Dígitos usados: para generar solo los keyframes necesarios. */
  readonly steps: ReadonlySet<number>;
}

export function odometer(id: string, x: number, baseline: number, value: string, size: number, fill: string, delay: number): OdometerResult {
  const lineH = Math.round(size * 1.15);
  const cell = Math.max(...'0123456789'.split('').map((d) => measure(d, 'display-700', size)));
  const steps = new Set<number>();
  let cx = x;
  let digitIndex = 0;
  const out = [...value].map((ch) => {
    if (!/\d/.test(ch)) {
      const w = measure(ch, 'display-700', size);
      const glyph = text(cx, baseline, ch, { cls: 'd7', size, fill });
      cx += w;
      return glyph;
    }
    // Pila 0‥9 y luego 0‥d; el último (el valor real) queda en la línea base,
    // así sin animación se lee la cifra correcta.
    const d = Number(ch);
    const seq = [...Array.from({ length: 10 }, (_, i) => i), ...Array.from({ length: d + 1 }, (_, i) => i)];
    steps.add(seq.length - 1);
    const stack = seq
      .map((digit, i) =>
        text(cx + cell / 2, baseline - (seq.length - 1 - i) * lineH, String(digit), { cls: 'd7', size, fill, anchor: 'middle' }),
      )
      .join('');
    const column = `<g class="od od${seq.length - 1}" style="animation-delay:${n(delay + digitIndex * 0.12)}s">${stack}</g>`;
    cx += cell;
    digitIndex += 1;
    return column;
  });
  const width = cx - x;
  const clip = `<clipPath id="${id}"><rect x="${n(x - 2)}" y="${n(baseline - size * 0.86)}" width="${n(width + 4)}" height="${n(size * 1.1)}"/></clipPath>`;
  return { svg: `${clip}<g clip-path="url(#${id})">${out.join('')}</g>`, width, steps };
}

export function odometerCss(size: number, steps: ReadonlySet<number>): string {
  const lineH = Math.round(size * 1.15);
  return [
    `.od{animation-duration:2s;animation-timing-function:cubic-bezier(.16,.84,.24,1);animation-fill-mode:both}`,
    ...[...steps].map((k) => `.od${k}{animation-name:od${k}}@keyframes od${k}{from{transform:translateY(${k * lineH}px)}}`),
  ].join('\n');
}
