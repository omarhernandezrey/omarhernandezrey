/**
 * Ilustraciones animadas de los proyectos: un esquema propio por proyecto que
 * muestra qué hace (tienda con pago, asistente de voz, API, microservicios).
 * Cada una se dibuja en un lienzo de ART_W × ART_H.
 */
import type { Theme } from '../config/theme.ts';
import { checkMark, glyph, n, text } from '../core/svg.ts';

export const ART_W = 442;
export const ART_H = 112;

export type ArtKind = 'shop' | 'voice' | 'api' | 'services';

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Tienda: catálogo, flujo hacia el teléfono y pago confirmado. */
function shop(t: Theme): string {
  const products = [0, 1, 2]
    .map((i) => {
      const x = i * 78;
      return [
        `<rect x="${x}" y="6" width="68" height="100" rx="9" fill="${t.panel}" stroke="${t.line}"/>`,
        `<rect class="a-shim" style="animation-delay:${n(i * 0.5)}s" x="${x + 8}" y="14" width="52" height="42" rx="6" fill="${t.line}"/>`,
        `<rect x="${x + 8}" y="64" width="44" height="5" rx="2.5" fill="${t.inkMute}" opacity=".7"/>`,
        `<rect x="${x + 8}" y="75" width="28" height="5" rx="2.5" fill="${t.line}"/>`,
        `<rect x="${x + 8}" y="88" width="34" height="11" rx="5.5" fill="${i === 1 ? t.accentFill : t.lineSoft}"/>`,
      ].join('');
    })
    .join('');
  const phone = [
    `<rect x="270" y="0" width="68" height="112" rx="13" fill="${t.panel}" stroke="${t.inkMute}" stroke-width="1.4"/>`,
    `<rect x="294" y="6" width="20" height="4" rx="2" fill="${t.line}"/>`,
    `<rect x="279" y="20" width="16" height="16" rx="4" fill="${t.line}"/><rect x="300" y="22" width="28" height="4" rx="2" fill="${t.inkMute}" opacity=".7"/><rect x="300" y="30" width="18" height="4" rx="2" fill="${t.line}"/>`,
    `<rect x="279" y="44" width="16" height="16" rx="4" fill="${t.line}"/><rect x="300" y="46" width="24" height="4" rx="2" fill="${t.inkMute}" opacity=".7"/><rect x="300" y="54" width="20" height="4" rx="2" fill="${t.line}"/>`,
    `<path d="M279 70H329" stroke="${t.line}"/>`,
    `<rect class="a-pay" x="279" y="82" width="50" height="18" rx="9" fill="${t.accentFill}"/>`,
    `<rect x="293" y="89" width="22" height="4" rx="2" fill="${t.onAccent}"/>`,
  ].join('');
  const paid = [
    `<g class="a-pop">`,
    `<circle cx="394" cy="40" r="22" fill="${t.accentFill}"/>`,
    checkMark(384, 30, 20, t.onAccent, 3),
    `</g>`,
    `<circle class="a-ring" cx="394" cy="40" r="22" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<rect x="364" y="78" width="60" height="5" rx="2.5" fill="${t.inkMute}" opacity=".7"/>`,
    `<rect x="374" y="90" width="40" height="5" rx="2.5" fill="${t.line}"/>`,
  ].join('');
  return [
    products,
    `<path class="a-flow" d="M236 56H266" stroke="${t.accent}" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>`,
    phone,
    `<path class="a-flow" d="M342 56H366" stroke="${t.accent}" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>`,
    paid,
  ].join('');
}

/** Asistente de voz: micrófono, onda y el agente eligiendo una herramienta. */
function voice(t: Theme): string {
  const rnd = seeded(23);
  const bars = Array.from({ length: 24 }, (_, i) => {
    const h = 14 + rnd() * 70;
    const x = 96 + i * 7;
    return `<rect class="a-wave" style="animation-delay:${n(-rnd() * 1.2)}s;animation-duration:${n(0.7 + rnd() * 0.7)}s" x="${x}" y="${n(56 - h / 2)}" width="4" height="${n(h)}" rx="2" fill="${t.accentFill}" fill-opacity="${n(0.45 + rnd() * 0.55)}"/>`;
  }).join('');
  const mic = [
    `<circle class="a-ring" cx="44" cy="56" r="28" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle class="a-ring" style="animation-delay:1.2s" cx="44" cy="56" r="28" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle cx="44" cy="56" r="28" fill="${t.panel}" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<rect x="37" y="38" width="14" height="24" rx="7" stroke="${t.ink}" stroke-width="1.8"/>`,
    `<path d="M31 56a13 13 0 0026 0M44 69v7M38 76h12" stroke="${t.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
  ].join('');
  const tools: { y: number; icon: 'code' | 'search' | 'calendar' }[] = [
    { y: 18, icon: 'code' },
    { y: 56, icon: 'search' },
    { y: 94, icon: 'calendar' },
  ];
  const agent = [
    ...tools.map(
      (tool, i) =>
        `<path d="M322 56C352 56 352 ${tool.y} 392 ${tool.y}" stroke="${t.line}" stroke-width="1.4"/><path class="a-pick" style="animation-delay:${n(i * 1.4)}s" d="M322 56C352 56 352 ${tool.y} 392 ${tool.y}" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round"/>`,
    ),
    `<rect x="282" y="36" width="40" height="40" rx="11" fill="${t.panel}" stroke="${t.accent}" stroke-width="1.5"/>`,
    glyph('chip', 291, 45, 22, t.accent, 1.7),
    ...tools.map((tool, i) =>
      [
        `<rect x="394" y="${tool.y - 15}" width="30" height="30" rx="8" fill="${t.panel}" stroke="${t.line}"/>`,
        `<rect class="a-pick" style="animation-delay:${n(i * 1.4)}s" x="394" y="${tool.y - 15}" width="30" height="30" rx="8" fill="${t.accentFill}" fill-opacity=".18" stroke="${t.accent}" stroke-width="1.6"/>`,
        glyph(tool.icon, 401, tool.y - 8, 16, t.ink, 1.6),
      ].join(''),
    ),
  ].join('');
  return [mic, bars, `<path class="a-flow" d="M266 56H280" stroke="${t.accent}" stroke-width="1.6" stroke-dasharray="4 4" stroke-linecap="round"/>`, agent].join('');
}

/** API: petición que se escribe, respuesta y las tres garantías de la plataforma. */
function api(t: Theme): string {
  const path = '/api/terms';
  const typed = [...path]
    .map((ch, i) => `<tspan class="a-type" style="animation-delay:${n(0.4 + i * 0.09)}s">${ch}</tspan>`)
    .join('');
  const json = [
    { x: 14, w: 8, c: t.inkMute },
    { x: 26, w: 46, c: t.accent },
    { x: 78, w: 84, c: t.inkSoft },
    { x: 26, w: 62, c: t.accent },
    { x: 94, w: 52, c: t.inkSoft },
    { x: 26, w: 38, c: t.accent },
    { x: 70, w: 104, c: t.inkSoft },
    { x: 14, w: 8, c: t.inkMute },
  ];
  const rows = [0, 1, 1, 2, 2, 3, 3, 4];
  const body = json
    .map(
      (seg, i) =>
        `<rect class="a-json" style="animation-delay:${n(1.7 + rows[i]! * 0.22)}s" x="${seg.x}" y="${44 + rows[i]! * 13}" width="${seg.w}" height="5" rx="2.5" fill="${seg.c}"/>`,
    )
    .join('');
  const request = [
    `<rect x="0" y="0" width="246" height="112" rx="10" fill="${t.panel}" stroke="${t.line}"/>`,
    `<rect x="12" y="11" width="36" height="18" rx="6" fill="${t.cyan}" fill-opacity=".16" stroke="${t.cyan}"/>`,
    text(30, 24, 'GET', { cls: 'm7', size: 10, fill: t.cyan, anchor: 'middle', spacing: 0.6 }),
    `<text x="56" y="24" class="m4" font-size="11.5" fill="${t.ink}">${typed}</text>`,
    `<g class="a-ok"><rect x="176" y="11" width="58" height="18" rx="9" fill="${t.accentFill}"/>${text(205, 24, '200 OK', { cls: 'm7', size: 9.5, fill: t.onAccent, anchor: 'middle', spacing: 0.4 })}</g>`,
    `<path d="M12 36H234" stroke="${t.lineSoft}"/>`,
    body,
  ].join('');

  const guards = [
    { label: 'JWT', y: 0 },
    { label: 'RATE LIMIT', y: 40 },
    { label: 'OPENAPI', y: 80 },
  ]
    .map((g, i) => {
      const x = 266;
      const extra =
        i === 0
          ? `<path d="M${x + 11} ${g.y + 15}v-3a5 5 0 0110 0v3M${x + 9} ${g.y + 15}h14v9h-14z" stroke="${t.accent}" stroke-width="1.5" stroke-linejoin="round"/>`
          : i === 1
            ? `<path d="M${x + 8} ${g.y + 22}a8 8 0 0116 0" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/><path class="a-needle" style="transform-origin:${x + 16}px ${g.y + 22}px" d="M${x + 16} ${g.y + 22}L${x + 22} ${g.y + 15}" stroke="${t.ink}" stroke-width="1.5" stroke-linecap="round"/>`
            : `<path d="M${x + 10} ${g.y + 8}h8l4 4v12h-12zM${x + 18} ${g.y + 8}v4h4M${x + 13} ${g.y + 17}h6M${x + 13} ${g.y + 21}h6" stroke="${t.accent}" stroke-width="1.4" stroke-linejoin="round"/>`;
      const meter =
        i === 1
          ? `<rect x="${x + 42}" y="${g.y + 20}" width="124" height="5" rx="2.5" fill="${t.lineSoft}"/><rect class="a-limit" x="${x + 42}" y="${g.y + 20}" width="124" height="5" rx="2.5" fill="${t.accentFill}"/>`
          : `<rect x="${x + 42}" y="${g.y + 20}" width="${i === 0 ? 92 : 70}" height="5" rx="2.5" fill="${t.line}"/>`;
      return [
        `<rect x="${x}" y="${g.y}" width="176" height="32" rx="9" fill="${t.panel}" stroke="${t.line}"/>`,
        `<rect class="a-pick" style="animation-delay:${n(i * 1.4)}s" x="${x}" y="${g.y}" width="176" height="32" rx="9" stroke="${t.accent}" stroke-width="1.5"/>`,
        extra,
        text(x + 42, g.y + 14, g.label, { cls: 'm7', size: 9.5, fill: t.ink, spacing: 1.2 }),
        meter,
      ].join('');
    })
    .join('');
  return request + guards;
}

/** Microservicios: dos servicios con su base de datos y un cortacircuitos entre ambos. */
function services(t: Theme): string {
  const service = (x: number, name: string, delay: number): string =>
    [
      `<rect x="${x}" y="4" width="166" height="50" rx="11" fill="${t.panel}" stroke="${t.line}"/>`,
      `<circle cx="${x + 18}" cy="22" r="4" fill="${t.accentFill}"/><circle class="a-ring" style="animation-delay:${delay}s" cx="${x + 18}" cy="22" r="4" stroke="${t.accent}" stroke-width="1.2"/>`,
      text(x + 30, 26, name, { cls: 'm7', size: 10.5, fill: t.ink, spacing: 0.2 }),
      `<rect x="${x + 14}" y="36" width="70" height="5" rx="2.5" fill="${t.line}"/><rect x="${x + 90}" y="36" width="34" height="5" rx="2.5" fill="${t.lineSoft}"/>`,
      // Base de datos propia de cada servicio.
      `<path class="a-flow" d="M${x + 83} 56V74" stroke="${t.accent}" stroke-width="1.5" stroke-dasharray="3 3"/>`,
      `<path d="M${x + 61} 82v18c0 4 10 7 22 7s22-3 22-7V82" fill="${t.panel}" stroke="${t.inkMute}" stroke-width="1.3"/>`,
      `<ellipse cx="${x + 83}" cy="82" rx="22" ry="7" fill="${t.panelAlt}" stroke="${t.inkMute}" stroke-width="1.3"/>`,
      `<path d="M${x + 61} 91c0 4 10 7 22 7s22-3 22-7" stroke="${t.line}" stroke-width="1.2"/>`,
    ].join('');
  const link = [
    `<path d="M172 22H270" stroke="${t.line}" stroke-width="1.4"/>`,
    `<path d="M172 38H270" stroke="${t.line}" stroke-width="1.4"/>`,
    `<circle class="a-go" cx="176" cy="22" r="3.5" fill="${t.accentFill}"/>`,
    `<circle class="a-back" cx="266" cy="38" r="3.5" fill="${t.cyan}"/>`,
    // Cortacircuitos: se abre un instante y vuelve a cerrar.
    `<rect x="203" y="11" width="36" height="38" rx="9" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.4"/>`,
    `<circle cx="211" cy="30" r="2.5" fill="${t.ink}"/><circle cx="231" cy="30" r="2.5" fill="${t.ink}"/>`,
    `<path class="a-switch" style="transform-origin:211px 30px" d="M211 30H231" stroke="${t.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
  ].join('');
  return service(6, 'products-service', 0) + service(270, 'inventory-service', 0.9) + link;
}

const CSS = `
.a-shim{animation:a-shim 2.6s ease-in-out infinite}
@keyframes a-shim{0%,100%{opacity:.55}50%{opacity:1}}
.a-flow{animation:a-flow .9s linear infinite}
@keyframes a-flow{to{stroke-dashoffset:-8}}
.a-pay{transform-box:fill-box;transform-origin:center;animation:a-pay 4.8s ease-in-out infinite}
@keyframes a-pay{0%,18%,30%,100%{transform:scale(1)}24%{transform:scale(.9)}}
.a-pop{transform-box:fill-box;transform-origin:center;animation:a-pop 4.8s cubic-bezier(.3,1.5,.5,1) infinite}
@keyframes a-pop{0%,30%{transform:scale(0);opacity:0}42%,88%{transform:scale(1);opacity:1}96%,100%{transform:scale(1);opacity:0}}
.a-ring{transform-box:fill-box;transform-origin:center;animation:a-ring 2.4s ease-out infinite}
@keyframes a-ring{from{transform:scale(1);opacity:.8}to{transform:scale(1.9);opacity:0}}
.a-wave{transform-box:fill-box;transform-origin:center;animation:a-wave 1s ease-in-out infinite alternate}
@keyframes a-wave{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
.a-pick{opacity:0;animation:a-pick 4.2s ease-in-out infinite}
@keyframes a-pick{0%,100%{opacity:0}8%,26%{opacity:1}34%{opacity:0}}
.a-type{animation:a-type 7s steps(1,end) infinite}
@keyframes a-type{0%{fill-opacity:0}1%,86%{fill-opacity:1}87%,100%{fill-opacity:0}}
.a-ok{animation:a-ok 7s steps(1,end) infinite}
@keyframes a-ok{0%,22%{opacity:0}23%,88%{opacity:1}89%,100%{opacity:0}}
.a-json{transform-box:fill-box;transform-origin:0 50%;animation:a-json 7s cubic-bezier(.2,.7,.2,1) infinite}
@keyframes a-json{0%{transform:scaleX(0);opacity:0}5%,70%{transform:scaleX(1);opacity:1}76%,100%{transform:scaleX(1);opacity:0}}
.a-limit{transform-box:fill-box;transform-origin:0 50%;animation:a-limit 3.6s linear infinite}
@keyframes a-limit{0%{transform:scaleX(.08)}85%{transform:scaleX(1)}86%,100%{transform:scaleX(.08)}}
.a-needle{animation:a-needle 3.6s linear infinite}
@keyframes a-needle{0%{transform:rotate(-70deg)}85%{transform:rotate(40deg)}86%,100%{transform:rotate(-70deg)}}
.a-go{animation:a-go 2.4s cubic-bezier(.45,0,.55,1) infinite}
@keyframes a-go{0%{transform:translateX(0);opacity:0}10%{opacity:1}42%{transform:translateX(24px);opacity:1}48%{opacity:0}58%{transform:translateX(66px);opacity:0}64%{opacity:1}100%{transform:translateX(90px);opacity:0}}
.a-back{animation:a-back 2.4s cubic-bezier(.45,0,.55,1) 1.2s infinite}
@keyframes a-back{0%{transform:translateX(0);opacity:0}10%{opacity:1}42%{transform:translateX(-24px);opacity:1}48%{opacity:0}58%{transform:translateX(-66px);opacity:0}64%{opacity:1}100%{transform:translateX(-90px);opacity:0}}
.a-switch{animation:a-switch 7.2s ease-in-out infinite}
@keyframes a-switch{0%,62%,78%,100%{transform:rotate(0)}66%,74%{transform:rotate(-32deg)}}`;

export function projectArt(kind: ArtKind, t: Theme): string {
  switch (kind) {
    case 'shop':
      return shop(t);
    case 'voice':
      return voice(t);
    case 'api':
      return api(t);
    case 'services':
      return services(t);
  }
}

export const PROJECT_ART_CSS = CSS;
