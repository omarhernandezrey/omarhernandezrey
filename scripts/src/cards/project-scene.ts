/**
 * Escenas de los proyectos: una maqueta animada por proyecto que cuenta, en un
 * bucle corto, lo que hace (compra con pago, orden por voz, búsqueda con API,
 * compra entre microservicios). Cada una se dibuja en SCENE_W × SCENE_H.
 */
import type { Lang } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import { checkMark, esc, glyph, n, text } from '../core/svg.ts';
import { measure } from '../core/text.ts';

export const SCENE_W = 560;
export const SCENE_H = 336;

export type SceneKind = 'shop' | 'voice' | 'api' | 'services';

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Ventana con barra de título, sombra y etiqueta. */
function win(t: Theme, x: number, y: number, w: number, h: number, label: string): string {
  return [
    `<rect x="${x + 6}" y="${y + 9}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".1"/>`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.panel}" stroke="${t.line}"/>`,
    `<path d="M${x} ${y + 26}H${x + w}" stroke="${t.line}"/>`,
    `<circle cx="${x + 15}" cy="${y + 13}" r="3.2" fill="${t.orange}"/><circle cx="${x + 26}" cy="${y + 13}" r="3.2" fill="${t.accentFill}"/><circle cx="${x + 37}" cy="${y + 13}" r="3.2" fill="${t.cyan}"/>`,
    text(x + 52, y + 17, label, { cls: 'm4', size: 9.5, fill: t.inkMute }),
  ].join('');
}

/** Texto que se escribe letra a letra dentro del bucle de la escena. */
function typed(x: number, y: number, value: string, size: number, fill: string, start: number, step: number, hold: '' | 'h' | 'l' = ''): string {
  const cls = 'm4';
  const spans = [...value]
    .map((ch, i) => `<tspan class="s-type${hold}" style="animation-delay:${n(start + i * step)}s">${esc(ch)}</tspan>`)
    .join('');
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}" xml:space="preserve">${spans}</text>`;
}

const bar = (x: number, y: number, w: number, h: number, fill: string, opacity = 1): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="${h / 2}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;

/** FlexiCommerce: del catálogo al carrito y al pago aprobado en el teléfono. */
function shop(t: Theme, es: boolean): string {
  const cols = [34, 162, 290];
  const rows = [98, 198];
  const cards = rows
    .flatMap((y, r) =>
      cols.map((x, c) => {
        const hot = r === 0 && c === 1;
        const plus = (stroke: string): string => `<path d="M${x + 92} ${y + 70}h10M${x + 97} ${y + 65}v10" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>`;
        return [
          `<rect x="${x}" y="${y}" width="118" height="90" rx="9" fill="${t.panelAlt}" stroke="${hot ? t.accent : t.line}"/>`,
          `<rect class="s-shim" style="animation-delay:${n((r * 3 + c) * 0.35)}s" x="${x + 8}" y="${y + 8}" width="102" height="40" rx="6" fill="${t.line}"/>`,
          bar(x + 8, y + 58, 58, 5, t.inkMute, 0.7),
          bar(x + 8, y + 70, 34, 5, t.line),
          hot
            ? `<g class="s-add"><rect x="${x + 84}" y="${y + 60}" width="26" height="20" rx="10" fill="${t.accentFill}"/>${plus(t.onAccent)}</g>`
            : `<rect x="${x + 84}" y="${y + 60}" width="26" height="20" rx="10" fill="${t.lineSoft}"/>${plus(t.inkMute)}`,
        ].join('');
      }),
    )
    .join('');

  const browser = [
    win(t, 20, 26, 410, 280, 'PWA · Next.js'),
    `<rect x="34" y="60" width="16" height="16" rx="4" fill="${t.accentFill}"/>`,
    bar(60, 66, 34, 5, t.inkMute, 0.7),
    bar(102, 66, 26, 5, t.line),
    `<rect x="150" y="58" width="176" height="20" rx="10" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    glyph('search', 156, 61, 14, t.inkMute, 1.5),
    bar(176, 66, 70, 5, t.line),
    glyph('cart', 368, 57, 22, t.ink, 1.6),
    `<g class="s-badge"><circle cx="389" cy="60" r="7.5" fill="${t.accentFill}"/>${text(389, 63, '1', { cls: 'm7', size: 8.5, fill: t.onAccent, anchor: 'middle' })}</g>`,
    `<path d="M34 88H416" stroke="${t.lineSoft}"/>`,
    cards,
    `<circle class="s-fly" cx="259" cy="168" r="5" fill="${t.accentFill}"/>`,
  ].join('');

  const methods = [es ? 'Tarjeta' : 'Card', 'PSE', 'Nequi'];
  let mx = 424;
  const chips = methods
    .map((label, i) => {
      const w = measure(label, 'mono-400', 8) + 12;
      const out = [
        `<rect x="${n(mx)}" y="190" width="${n(w)}" height="18" rx="6" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        `<rect class="s-pick" style="animation-delay:${n(i * 1.4)}s" x="${n(mx)}" y="190" width="${n(w)}" height="18" rx="6" fill="${t.accentFill}" fill-opacity=".16" stroke="${t.accent}" stroke-width="1.3"/>`,
        text(mx + w / 2, 202, label, { cls: 'm4', size: 8, fill: t.inkSoft, anchor: 'middle' }),
      ].join('');
      mx += w + 4;
      return out;
    })
    .join('');

  const item = (y: number, w: number): string =>
    [`<rect x="424" y="${y}" width="18" height="18" rx="4" fill="${t.line}"/>`, bar(448, y + 3, w, 5, t.inkMute, 0.7), bar(448, y + 11, 28, 5, t.line), bar(510, y + 6, 22, 5, t.lineSoft)].join('');

  const phone = [
    `<rect x="418" y="57" width="132" height="272" rx="22" fill="#000" opacity=".13"/>`,
    `<rect x="412" y="48" width="132" height="272" rx="22" fill="${t.panel}" stroke="${t.inkMute}" stroke-width="1.5"/>`,
    `<rect x="458" y="55" width="40" height="5" rx="2.5" fill="${t.line}"/>`,
    text(424, 84, es ? 'Tu pedido' : 'Your order', { cls: 'd7', size: 11.5, fill: t.ink }),
    item(94, 48),
    item(118, 38),
    `<path d="M424 144H532" stroke="${t.lineSoft}"/>`,
    text(424, 160, es ? 'IVA 19 %' : 'VAT 19%', { cls: 'm4', size: 8.5, fill: t.inkMute }),
    bar(506, 154, 26, 5, t.line),
    text(424, 178, 'Total', { cls: 'm7', size: 9.5, fill: t.ink }),
    bar(490, 171, 42, 7, t.accentFill),
    chips,
    `<g class="s-pay"><rect x="424" y="220" width="108" height="26" rx="13" fill="${t.accentFill}"/>${text(478, 237, es ? 'Pagar con Wompi' : 'Pay with Wompi', { cls: 'm7', size: 8.5, fill: t.onAccent, anchor: 'middle' })}</g>`,
    bar(424, 262, 70, 5, t.line),
    bar(424, 274, 46, 5, t.lineSoft),
    bar(458, 306, 40, 4, t.line),
    // Pago aprobado: cubre la pantalla del teléfono al final del bucle.
    `<g class="s-done">`,
    `<rect x="414" y="66" width="128" height="250" rx="18" fill="${t.panel}"/>`,
    `<circle class="s-burst" cx="478" cy="158" r="26" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle cx="478" cy="158" r="26" fill="${t.accentFill}"/>`,
    checkMark(466, 146, 24, t.onAccent, 3.2),
    text(478, 210, es ? 'Pago aprobado' : 'Payment approved', { cls: 'd7', size: 12, fill: t.ink, anchor: 'middle' }),
    text(478, 228, es ? 'webhook de Wompi' : 'Wompi webhook', { cls: 'm4', size: 8.5, fill: t.inkMute, anchor: 'middle' }),
    text(478, 241, es ? 'firma verificada' : 'signature verified', { cls: 'm4', size: 8.5, fill: t.inkMute, anchor: 'middle' }),
    `</g>`,
  ].join('');

  return browser + phone + text(544, 38, 'APP · React Native', { cls: 'm4', size: 9, fill: t.inkMute, anchor: 'end' });
}

/** JARVIS: la voz se transcribe y baja por la cascada hasta la capa que la resuelve. */
function voice(t: Theme, es: boolean): string {
  const rnd = seeded(23);
  const wave = Array.from({ length: 27 }, (_, i) => {
    const h = 8 + rnd() * 38;
    return `<rect class="s-wave" style="animation-delay:${n(-rnd() * 1.2)}s;animation-duration:${n(0.7 + rnd() * 0.7)}s" x="${30 + i * 7}" y="${n(192 - h / 2)}" width="4" height="${n(h)}" rx="2" fill="${t.accentFill}" fill-opacity="${n(0.45 + rnd() * 0.55)}"/>`;
  }).join('');

  const orb = [
    `<circle class="s-ring" cx="124" cy="104" r="44" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle class="s-ring" style="animation-delay:1.2s" cx="124" cy="104" r="44" stroke="${t.accent}" stroke-width="1.5"/>`,
    `<circle class="s-spin" cx="124" cy="104" r="58" stroke="${t.inkMute}" stroke-width="1.2" stroke-dasharray="2 9" stroke-linecap="round"/>`,
    `<circle cx="124" cy="104" r="44" fill="${t.panel}" stroke="${t.accent}" stroke-width="1.6"/>`,
    `<rect x="115" y="80" width="18" height="30" rx="9" stroke="${t.ink}" stroke-width="2"/>`,
    `<path d="M107 102a17 17 0 0034 0M124 119v10M116 129h16" stroke="${t.ink}" stroke-width="2" stroke-linecap="round"/>`,
  ].join('');

  const phrase = es ? 'va a llover en Cartagena' : 'will it rain in Cartagena';
  const bubble = [
    `<rect x="24" y="228" width="206" height="80" rx="12" fill="${t.panel}" stroke="${t.line}"/>`,
    text(38, 249, es ? 'VOZ → TEXTO' : 'SPEECH → TEXT', { cls: 'm7', size: 8.5, fill: t.inkMute, spacing: 1.2 }),
    typed(38, 272, phrase, 10.5, t.ink, 0.5, 0.08),
    text(38, 293, 'faster-whisper · local', { cls: 'm4', size: 8.5, fill: t.inkMute }),
  ].join('');

  const layers = es
    ? [
        ['Respuesta instantánea', 'saludos, hora, fecha'],
        ['Parser determinista', 'frases conocidas'],
        ['Agente con herramientas', 'lenguaje libre'],
        ['Chat con el LLM', 'conversación y razonamiento'],
      ]
    : [
        ['Instant reply', 'greetings, time, date'],
        ['Deterministic parser', 'known phrases'],
        ['Agent with tools', 'free-form language'],
        ['Chat with the LLM', 'conversation and reasoning'],
      ];
  const rows = layers
    .map(([name, sub], i) => {
      const y = 56 + i * 52;
      return [
        `<rect x="266" y="${y}" width="270" height="44" rx="10" fill="${t.panel}" stroke="${t.line}"/>`,
        i === 0 ? `<rect class="s-miss" x="266" y="${y}" width="270" height="44" rx="10" stroke="${t.inkMute}" stroke-width="1.4"/>` : '',
        i === 1 ? `<rect class="s-hit" x="266" y="${y}" width="270" height="44" rx="10" fill="${t.accentFill}" fill-opacity=".13" stroke="${t.accent}" stroke-width="1.6"/>` : '',
        `<circle cx="288" cy="${y + 22}" r="11" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        text(288, y + 26, String(i + 1), { cls: 'm7', size: 10, fill: t.inkSoft, anchor: 'middle' }),
        text(308, y + 19, name!, { cls: 'm7', size: 10.5, fill: t.ink }),
        text(308, y + 33, sub!, { cls: 'm4', size: 8.5, fill: t.inkMute }),
        `<circle cx="250" cy="${y + 22}" r="3" fill="${t.line}"/>`,
      ].join('');
    })
    .join('');

  const result = [
    `<g class="s-res">`,
    `<rect x="266" y="272" width="270" height="32" rx="16" fill="${t.accentFill}" fill-opacity=".14" stroke="${t.accent}" stroke-width="1.3"/>`,
    checkMark(280, 282, 12, t.accent, 2),
    text(300, 292, es ? 'clima · respondido en 1,5 s' : 'weather · answered in 1.5 s', { cls: 'm7', size: 10, fill: t.accent }),
    `</g>`,
  ].join('');

  return [
    orb,
    wave,
    bubble,
    text(266, 44, es ? 'CASCADA DE 4 CAPAS' : '4-LAYER CASCADE', { cls: 'm7', size: 9, fill: t.inkMute, spacing: 1.4 }),
    `<path class="s-flow" d="M172 96C214 96 210 78 244 78" stroke="${t.accent}" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round"/>`,
    `<path d="M250 78V234" stroke="${t.line}" stroke-width="1.4"/>`,
    rows,
    `<circle class="s-drop" cx="250" cy="78" r="5" fill="${t.accentFill}"/>`,
    result,
  ].join('');
}

/** Diccionario Dev: se busca un término, aparece su ficha y la API responde. */
function api(t: Theme, es: boolean): string {
  const modes = es ? ['Concepto', 'Entrevista', 'Debug', 'Traducción'] : ['Concept', 'Interview', 'Debug', 'Translate'];
  let mx = 34;
  const tabs = modes
    .map((label, i) => {
      const w = measure(label, 'mono-400', 8.5) + 14;
      const out = [
        `<rect x="${n(mx)}" y="102" width="${n(w)}" height="20" rx="10" fill="${t.panelAlt}" stroke="${t.line}"/>`,
        `<rect class="s-pick4" style="animation-delay:${n(i * 2)}s" x="${n(mx)}" y="102" width="${n(w)}" height="20" rx="10" fill="${t.accentFill}" fill-opacity=".16" stroke="${t.accent}" stroke-width="1.3"/>`,
        text(mx + w / 2, 115.5, label, { cls: 'm4', size: 8.5, fill: t.inkSoft, anchor: 'middle' }),
      ].join('');
      mx += w + 6;
      return out;
    })
    .join('');

  const code: [number, [string, string][]][] = [
    [0, [['.nav', t.cyan], [' {', t.inkSoft]]],
    [14, [['display', t.ink], [': ', t.inkSoft], ['flex', t.accent], [';', t.inkSoft]]],
    [14, [['gap', t.ink], [': ', t.inkSoft], ['12px', t.accent], [';', t.inkSoft]]],
    [0, [['}', t.inkSoft]]],
  ];
  const lines = code
    .map(
      ([indent, parts], i) =>
        `<text class="m4 s-line" style="animation-delay:${n(2.1 + i * 0.22)}s" x="${60 + indent}" y="${212 + i * 17}" font-size="9.5" xml:space="preserve">${parts
          .map(([value, fill]) => `<tspan fill="${fill}">${esc(value)}</tspan>`)
          .join('')}</text>`,
    )
    .join('');

  const termW = measure('flexbox', 'display-700', 16);
  const app = [
    win(t, 20, 26, 304, 284, 'Diccionario Dev'),
    `<rect x="34" y="62" width="276" height="30" rx="15" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.3"/>`,
    glyph('search', 44, 69, 16, t.inkMute, 1.6),
    typed(68, 81.5, 'flexbox', 12, t.ink, 0.4, 0.14, 'h'),
    tabs,
    `<g class="s-rise">`,
    `<rect x="34" y="132" width="276" height="164" rx="10" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    text(48, 158, 'flexbox', { cls: 'd7', size: 16, fill: t.ink }),
    `<rect x="${n(56 + termW)}" y="145" width="32" height="17" rx="8.5" stroke="${t.cyan}"/>`,
    text(72 + termW, 157, 'CSS', { cls: 'm7', size: 8, fill: t.cyan, anchor: 'middle', spacing: 0.6 }),
    text(296, 157, 'ES · EN', { cls: 'm4', size: 8.5, fill: t.inkMute, anchor: 'end' }),
    bar(48, 169, 226, 5, t.inkMute, 0.6),
    bar(48, 180, 158, 5, t.line),
    `<rect x="48" y="194" width="248" height="90" rx="8" fill="${t.bg}" stroke="${t.lineSoft}"/>`,
    `</g>`,
    lines,
  ].join('');

  const json = [
    [0, 10, t.inkMute],
    [12, 48, t.accent],
    [66, 78, t.inkSoft],
    [12, 64, t.accent],
    [82, 50, t.inkSoft],
    [12, 40, t.accent],
    [58, 96, t.inkSoft],
    [0, 10, t.inkMute],
  ] as const;
  const jsonRow = [0, 1, 1, 2, 2, 3, 3, 4];
  const body = json
    .map(
      ([x, w, fill], i) =>
        `<rect class="s-json" style="animation-delay:${n(4.2 + jsonRow[i]! * 0.2)}s" x="${348 + x}" y="${126 + jsonRow[i]! * 12}" width="${w}" height="5" rx="2.5" fill="${fill}"/>`,
    )
    .join('');
  const consoleWin = [
    win(t, 336, 26, 204, 168, 'API'),
    `<rect x="348" y="62" width="32" height="18" rx="6" fill="${t.cyan}" fill-opacity=".16" stroke="${t.cyan}"/>`,
    text(364, 75, 'GET', { cls: 'm7', size: 9.5, fill: t.cyan, anchor: 'middle', spacing: 0.5 }),
    typed(386, 75, '/api/terms?q=flexbox', 9, t.ink, 2.6, 0.05, 'l'),
    `<g class="s-ok"><rect x="348" y="90" width="54" height="18" rx="9" fill="${t.accentFill}"/>${text(375, 102.5, '200 OK', { cls: 'm7', size: 9, fill: t.onAccent, anchor: 'middle', spacing: 0.3 })}</g>`,
    text(410, 102.5, 'application/json', { cls: 'm4', size: 8.5, fill: t.inkMute }),
    `<path d="M348 116H528" stroke="${t.lineSoft}"/>`,
    body,
  ].join('');

  const guards = [
    { label: 'JWT', sub: 'cookies HttpOnly' },
    { label: 'RATE LIMIT', sub: '' },
    { label: 'OPENAPI', sub: es ? 'docs en GitHub Pages' : 'docs on GitHub Pages' },
  ]
    .map((g, i) => {
      const x = 336;
      const y = 206 + i * 37;
      const iconSvg =
        i === 0
          ? `<path d="M${x + 14} ${y + 14}v-3a5 5 0 0110 0v3M${x + 12} ${y + 14}h14v9h-14z" stroke="${t.accent}" stroke-width="1.5" stroke-linejoin="round"/>`
          : i === 1
            ? `<path d="M${x + 10} ${y + 21}a9 9 0 0118 0" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round"/><path class="s-needle" style="transform-origin:${x + 19}px ${y + 21}px" d="M${x + 19} ${y + 21}L${x + 25} ${y + 13}" stroke="${t.ink}" stroke-width="1.5" stroke-linecap="round"/>`
            : `<path d="M${x + 13} ${y + 7}h8l4 4v12h-12zM${x + 21} ${y + 7}v4h4M${x + 16} ${y + 16}h6M${x + 16} ${y + 20}h6" stroke="${t.accent}" stroke-width="1.4" stroke-linejoin="round"/>`;
      return [
        `<rect x="${x}" y="${y}" width="204" height="30" rx="9" fill="${t.panel}" stroke="${t.line}"/>`,
        `<rect class="s-pick" style="animation-delay:${n(i * 1.4)}s" x="${x}" y="${y}" width="204" height="30" rx="9" stroke="${t.accent}" stroke-width="1.5"/>`,
        iconSvg,
        text(x + 42, y + 13.5, g.label, { cls: 'm7', size: 9.5, fill: t.ink, spacing: 1.2 }),
        g.sub
          ? text(x + 42, y + 24, g.sub, { cls: 'm4', size: 8, fill: t.inkMute })
          : `${bar(x + 42, y + 19, 150, 5, t.lineSoft)}<rect class="s-limit" x="${x + 42}" y="${y + 19}" width="150" height="5" rx="2.5" fill="${t.accentFill}"/>`,
      ].join('');
    })
    .join('');

  return app + consoleWin + guards;
}

/** Microservicios: una compra que cruza los dos servicios, con fallo y reintento. */
function services(t: Theme, es: boolean): string {
  const db = (cx: number, name: string): string =>
    [
      `<path class="s-flow" d="M${cx} 140V166" stroke="${t.accent}" stroke-width="1.5" stroke-dasharray="3 3"/>`,
      `<path d="M${cx - 26} 176v24c0 4.5 12 8 26 8s26-3.5 26-8v-24" fill="${t.panel}" stroke="${t.inkMute}" stroke-width="1.3"/>`,
      `<ellipse cx="${cx}" cy="176" rx="26" ry="8" fill="${t.panelAlt}" stroke="${t.inkMute}" stroke-width="1.3"/>`,
      `<path d="M${cx - 26} 188c0 4.5 12 8 26 8s26-3.5 26-8" stroke="${t.line}" stroke-width="1.2"/>`,
      text(cx, 228, name, { cls: 'm7', size: 9, fill: t.inkSoft, anchor: 'middle' }),
      text(cx, 242, 'PostgreSQL 16', { cls: 'm4', size: 8, fill: t.inkMute, anchor: 'middle' }),
    ].join('');

  const service = (x: number, w: number, name: string, route: string, note: string, failing: boolean): string =>
    [
      `<rect x="${x + 5}" y="68" width="${w}" height="78" rx="12" fill="#000" opacity=".12"/>`,
      `<rect x="${x}" y="60" width="${w}" height="78" rx="12" fill="${t.panel}" stroke="${t.line}"/>`,
      `<circle cx="${x + 16}" cy="80" r="4" fill="${t.accentFill}"/>`,
      failing ? `<circle class="s-fail" cx="${x + 16}" cy="80" r="4.5" fill="${t.orange}"/>` : `<circle class="s-ring" cx="${x + 16}" cy="80" r="4" stroke="${t.accent}" stroke-width="1.2"/>`,
      text(x + 28, 84, name, { cls: 'm7', size: 10.5, fill: t.ink }),
      text(x + 14, 106, route, { cls: 'm4', size: 9, fill: t.cyan }),
      text(x + 14, 124, note, { cls: 'm4', size: 8, fill: t.inkMute }),
    ].join('');

  const legend = ['timeout', es ? 'retry exponencial' : 'exponential retry', 'circuit breaker']
    .map((label, i) => {
      const y = 178 + i * 27;
      return [
        `<rect x="16" y="${y}" width="124" height="22" rx="7" fill="${t.panel}" stroke="${t.line}"/>`,
        `<rect class="s-pick" style="animation-delay:${n(i * 1.4)}s" x="16" y="${y}" width="124" height="22" rx="7" fill="${t.accentFill}" fill-opacity=".14" stroke="${t.accent}" stroke-width="1.3"/>`,
        `<circle cx="28" cy="${y + 11}" r="3" fill="${t.accentFill}"/>`,
        text(38, y + 14.5, label, { cls: 'm4', size: 8.5, fill: t.inkSoft }),
      ].join('');
    })
    .join('');

  const log = [
    `<rect x="16" y="276" width="528" height="40" rx="10" fill="${t.panel}" stroke="${t.line}"/>`,
    `<rect x="28" y="287" width="40" height="18" rx="6" fill="${t.cyan}" fill-opacity=".16" stroke="${t.cyan}"/>`,
    text(48, 300, 'POST', { cls: 'm7', size: 9.5, fill: t.cyan, anchor: 'middle', spacing: 0.5 }),
    typed(76, 300, '/purchases', 10, t.ink, 0.3, 0.06, 'h'),
    text(146, 300, '{ productId, qty }', { cls: 'm4', size: 9.5, fill: t.inkMute }),
    `<g class="s-201"><rect x="378" y="287" width="40" height="18" rx="9" fill="${t.accentFill}"/>${text(398, 300, '201', { cls: 'm7', size: 9.5, fill: t.onAccent, anchor: 'middle' })}${text(426, 300, '{ data: purchase }', { cls: 'm4', size: 9.5, fill: t.inkSoft })}</g>`,
  ].join('');

  return [
    `<rect x="152" y="28" width="392" height="232" rx="14" stroke="${t.line}" stroke-width="1.2" stroke-dasharray="5 5"/>`,
    text(166, 47, 'docker compose', { cls: 'm4', size: 9, fill: t.inkMute }),
    // Cliente.
    `<rect x="16" y="71" width="108" height="56" rx="12" fill="${t.panel}" stroke="${t.line}"/>`,
    glyph('code', 25, 89, 20, t.inkSoft, 1.6),
    text(52, 96, es ? 'cliente' : 'client', { cls: 'm7', size: 10.5, fill: t.ink }),
    text(52, 111, 'X-API-KEY', { cls: 'm4', size: 8.5, fill: t.cyan }),
    `<path d="M124 99H172" stroke="${t.line}" stroke-width="1.4"/>`,
    // Enlace entre servicios y cortacircuitos.
    `<path d="M318 90H392M318 108H392" stroke="${t.line}" stroke-width="1.4"/>`,
    service(172, 146, 'inventory-service', 'POST /purchases', es ? 'valida y descuenta stock' : 'checks and deducts stock', false),
    service(392, 148, 'products-service', 'GET /products/{id}', es ? 'CRUD y consulta de precios' : 'CRUD and price lookup', true),
    `<rect x="337" y="78" width="36" height="42" rx="9" fill="${t.panelAlt}" stroke="${t.accent}" stroke-width="1.4"/>`,
    `<circle cx="345" cy="99" r="2.5" fill="${t.ink}"/><circle cx="365" cy="99" r="2.5" fill="${t.ink}"/>`,
    `<path class="s-switch" style="transform-origin:345px 99px" d="M345 99H365" stroke="${t.ink}" stroke-width="1.8" stroke-linecap="round"/>`,
    `<text class="m7 s-closed" x="355" y="70" font-size="7.5" fill="${t.accent}" text-anchor="middle" letter-spacing=".6">CLOSED</text>`,
    `<text class="m7 s-open" x="355" y="70" font-size="7.5" fill="${t.orange}" text-anchor="middle" letter-spacing=".6">OPEN</text>`,
    db(245, 'inventory'),
    db(466, 'products'),
    // Paquetes de la compra.
    `<circle class="s-p1" cx="124" cy="99" r="4" fill="${t.accentFill}"/>`,
    `<circle class="s-p2" cx="318" cy="90" r="4" fill="${t.accentFill}"/>`,
    `<circle class="s-p3" cx="318" cy="90" r="4" fill="${t.accentFill}"/>`,
    `<circle class="s-p4" cx="392" cy="108" r="4" fill="${t.cyan}"/>`,
    `<circle class="s-p5" cx="172" cy="99" r="4" fill="${t.cyan}"/>`,
    text(16, 168, es ? 'RESILIENCIA' : 'RESILIENCE', { cls: 'm7', size: 8.5, fill: t.inkMute, spacing: 1.2 }),
    legend,
    log,
  ].join('');
}

/** Bucle común de 9 s: cada escena cuenta su historia y vuelve a empezar. */
const CSS = `
.s-type{animation:s-type 9s steps(1,end) infinite both}
@keyframes s-type{0%{fill-opacity:0}1%,72%{fill-opacity:1}73%,100%{fill-opacity:0}}
.s-typeh{animation:s-typeh 9s steps(1,end) infinite both}
@keyframes s-typeh{0%{fill-opacity:0}1%,90%{fill-opacity:1}91%,100%{fill-opacity:0}}
.s-typel{animation:s-typel 9s steps(1,end) infinite both}
@keyframes s-typel{0%{fill-opacity:0}1%,50%{fill-opacity:1}51%,100%{fill-opacity:0}}
.s-shim{animation:s-shim 2.6s ease-in-out infinite}
@keyframes s-shim{0%,100%{opacity:.5}50%{opacity:1}}
.s-flow{animation:s-flow .9s linear infinite}
@keyframes s-flow{to{stroke-dashoffset:-8}}
.s-ring{transform-box:fill-box;transform-origin:center;animation:s-ring 2.4s ease-out infinite}
@keyframes s-ring{from{transform:scale(1);opacity:.8}to{transform:scale(1.7);opacity:0}}
.s-spin{transform-box:fill-box;transform-origin:center;animation:s-spin 24s linear infinite}
@keyframes s-spin{to{transform:rotate(360deg)}}
.s-wave{transform-box:fill-box;transform-origin:center;animation:s-wave 1s ease-in-out infinite alternate}
@keyframes s-wave{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
.s-pick{opacity:0;animation:s-pick 4.2s ease-in-out infinite}
@keyframes s-pick{0%,100%{opacity:0}8%,26%{opacity:1}34%{opacity:0}}
.s-pick4{opacity:0;animation:s-pick4 8s ease-in-out infinite}
@keyframes s-pick4{0%,100%{opacity:0}4%,21%{opacity:1}26%{opacity:0}}
.s-add{transform-box:fill-box;transform-origin:center;animation:s-add 9s ease-in-out infinite}
@keyframes s-add{0%,7%,13%,100%{transform:scale(1)}10%{transform:scale(.8)}}
.s-fly{animation:s-fly 9s cubic-bezier(.4,0,.2,1) infinite}
@keyframes s-fly{0%,11%{transform:translate(0,0);opacity:0}12%{transform:translate(0,0);opacity:1}24%{transform:translate(123px,-100px);opacity:1}26%,100%{transform:translate(123px,-100px);opacity:0}}
.s-badge{transform-box:fill-box;transform-origin:center;animation:s-badge 9s cubic-bezier(.3,1.5,.5,1) infinite}
@keyframes s-badge{0%,24%{transform:scale(0)}29%,95%{transform:scale(1)}99%,100%{transform:scale(0)}}
.s-pay{transform-box:fill-box;transform-origin:center;animation:s-pay 9s ease-in-out infinite}
@keyframes s-pay{0%,48%,56%,100%{transform:scale(1)}52%{transform:scale(.93)}}
.s-done{animation:s-done 9s ease-out infinite}
@keyframes s-done{0%,56%{opacity:0}60%,93%{opacity:1}97%,100%{opacity:0}}
.s-burst{transform-box:fill-box;transform-origin:center;animation:s-burst 9s ease-out infinite}
@keyframes s-burst{0%,58%{transform:scale(1);opacity:0}59%{transform:scale(1);opacity:.9}70%,100%{transform:scale(1.8);opacity:0}}
.s-drop{animation:s-drop 9s cubic-bezier(.4,0,.2,1) infinite}
@keyframes s-drop{0%,30%{transform:translateY(0);opacity:0}32%,37%{transform:translateY(0);opacity:1}43%,90%{transform:translateY(52px);opacity:1}94%,100%{transform:translateY(52px);opacity:0}}
.s-miss{animation:s-miss 9s steps(1,end) infinite}
@keyframes s-miss{0%,32%{opacity:0}33%,37%{opacity:1}38%,100%{opacity:0}}
.s-hit{animation:s-hit 9s ease-out infinite}
@keyframes s-hit{0%,43%{opacity:0}46%,90%{opacity:1}94%,100%{opacity:0}}
.s-res{animation:s-res 9s cubic-bezier(.2,.7,.2,1) infinite}
@keyframes s-res{0%,48%{opacity:0;transform:translateY(8px)}53%,90%{opacity:1;transform:none}94%,100%{opacity:0;transform:none}}
.s-rise{animation:s-rise 9s cubic-bezier(.2,.7,.2,1) infinite}
@keyframes s-rise{0%,17%{opacity:0;transform:translateY(10px)}22%,91%{opacity:1;transform:none}95%,100%{opacity:0;transform:none}}
.s-line{animation:s-line 9s steps(1,end) infinite both}
@keyframes s-line{0%{opacity:0}1%,66%{opacity:1}67%,100%{opacity:0}}
.s-ok{animation:s-ok 9s steps(1,end) infinite}
@keyframes s-ok{0%,43%{opacity:0}44%,90%{opacity:1}91%,100%{opacity:0}}
.s-json{transform-box:fill-box;transform-origin:0 50%;animation:s-json 9s cubic-bezier(.2,.7,.2,1) infinite both}
@keyframes s-json{0%{transform:scaleX(0);opacity:0}4%,40%{transform:scaleX(1);opacity:1}44%,100%{transform:scaleX(1);opacity:0}}
.s-limit{transform-box:fill-box;transform-origin:0 50%;animation:s-limit 3.6s linear infinite}
@keyframes s-limit{0%{transform:scaleX(.08)}85%{transform:scaleX(1)}86%,100%{transform:scaleX(.08)}}
.s-needle{animation:s-needle 3.6s linear infinite}
@keyframes s-needle{0%{transform:rotate(-70deg)}85%{transform:rotate(40deg)}86%,100%{transform:rotate(-70deg)}}
.s-p1{animation:s-p1 9s ease-in-out infinite}
@keyframes s-p1{0%,8%{transform:translateX(0);opacity:0}9%{opacity:1}15%{transform:translateX(48px);opacity:1}16%,100%{transform:translateX(48px);opacity:0}}
.s-p2{animation:s-p2 9s ease-in-out infinite}
@keyframes s-p2{0%,16%{transform:translateX(0);opacity:0}17%{opacity:1}25%{transform:translateX(74px);opacity:1}26%,100%{transform:translateX(74px);opacity:0}}
.s-fail{transform-box:fill-box;transform-origin:center;animation:s-fail 9s ease-out infinite}
@keyframes s-fail{0%,25%{opacity:0;transform:scale(1)}26%,40%{opacity:1;transform:scale(1.25)}44%,100%{opacity:0;transform:scale(1)}}
.s-switch{animation:s-switch 9s ease-in-out infinite}
@keyframes s-switch{0%,27%,44%,100%{transform:rotate(0)}30%,41%{transform:rotate(-34deg)}}
.s-open{animation:s-open 9s steps(1,end) infinite}
@keyframes s-open{0%,28%{opacity:0}29%,42%{opacity:1}43%,100%{opacity:0}}
.s-closed{animation:s-closed 9s steps(1,end) infinite}
@keyframes s-closed{0%,28%{opacity:1}29%,42%{opacity:0}43%,100%{opacity:1}}
.s-p3{animation:s-p3 9s ease-in-out infinite}
@keyframes s-p3{0%,46%{transform:translateX(0);opacity:0}47%{opacity:1}56%{transform:translateX(74px);opacity:1}57%,100%{transform:translateX(74px);opacity:0}}
.s-p4{animation:s-p4 9s ease-in-out infinite}
@keyframes s-p4{0%,59%{transform:translateX(0);opacity:0}60%{opacity:1}68%{transform:translateX(-74px);opacity:1}69%,100%{transform:translateX(-74px);opacity:0}}
.s-p5{animation:s-p5 9s ease-in-out infinite}
@keyframes s-p5{0%,70%{transform:translateX(0);opacity:0}71%{opacity:1}77%{transform:translateX(-48px);opacity:1}78%,100%{transform:translateX(-48px);opacity:0}}
.s-201{animation:s-201 9s steps(1,end) infinite}
@keyframes s-201{0%,77%{opacity:0}78%,96%{opacity:1}97%,100%{opacity:0}}`;

export function projectScene(kind: SceneKind, t: Theme, lang: Lang): string {
  const es = lang === 'es';
  switch (kind) {
    case 'shop':
      return shop(t, es);
    case 'voice':
      return voice(t, es);
    case 'api':
      return api(t, es);
    case 'services':
      return services(t, es);
  }
}

export const PROJECT_SCENE_CSS = CSS;
