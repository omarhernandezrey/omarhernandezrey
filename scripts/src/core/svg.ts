import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as simpleIcons from 'simple-icons';
import { autoThemeCss, type Theme } from '../config/theme.ts';
import { paths } from './paths.ts';
import type { FontKey } from './text.ts';

const FONT_FACES: Record<FontKey, { family: string; weight: number }> = {
  'display-500': { family: 'OHR Display', weight: 500 },
  'display-700': { family: 'OHR Display', weight: 700 },
  'mono-400': { family: 'OHR Mono', weight: 400 },
  'mono-700': { family: 'OHR Mono', weight: 700 },
};

const DISPLAY_STACK = `'OHR Display','Segoe UI','Helvetica Neue',Arial,sans-serif`;
const MONO_STACK = `'OHR Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

const fontCache = new Map<FontKey, string>();

function fontBase64(key: FontKey): string {
  const cached = fontCache.get(key);
  if (cached) return cached;
  const data = readFileSync(join(paths.fonts, `${key}.woff2`)).toString('base64');
  fontCache.set(key, data);
  return data;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

export const n = (value: number): string => String(Math.round(value * 100) / 100);

export interface DocumentOptions {
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly desc: string;
  readonly theme: Theme;
  readonly fonts: readonly FontKey[];
  readonly css?: string;
  readonly defs?: string;
  readonly body: string;
}

/** Documento SVG autocontenido: fuentes embebidas, sin peticiones externas. */
export function svgDocument(o: DocumentOptions): string {
  const faces = o.fonts
    .map((key) => {
      const f = FONT_FACES[key];
      return `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:normal;src:url(data:font/woff2;base64,${fontBase64(key)}) format('woff2');}`;
    })
    .join('');

  const css = [
    faces,
    ...(o.theme.name === 'auto' ? [autoThemeCss()] : []),
    `.d5{font-family:${DISPLAY_STACK};font-weight:500}`,
    `.d7{font-family:${DISPLAY_STACK};font-weight:700}`,
    `.m4{font-family:${MONO_STACK};font-weight:400}`,
    `.m7{font-family:${MONO_STACK};font-weight:700}`,
    o.css ?? '',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}',
  ].join('\n');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}" fill="none" role="img" aria-labelledby="title desc">`,
    `<title id="title">${esc(o.title)}</title>`,
    `<desc id="desc">${esc(o.desc)}</desc>`,
    `<style>${css}</style>`,
    o.defs ? `<defs>${o.defs}</defs>` : '',
    o.body,
    '</svg>',
  ].join('\n');
}

export interface TextOptions {
  readonly cls: 'd5' | 'd7' | 'm4' | 'm7';
  readonly size: number;
  readonly fill: string;
  readonly anchor?: 'start' | 'middle' | 'end';
  readonly spacing?: number;
  readonly opacity?: number;
  readonly extra?: string;
}

export function text(x: number, y: number, content: string, o: TextOptions): string {
  const attrs = [
    `x="${n(x)}"`,
    `y="${n(y)}"`,
    `class="${o.cls}"`,
    `font-size="${o.size}"`,
    `fill="${o.fill}"`,
    o.anchor && o.anchor !== 'start' ? `text-anchor="${o.anchor}"` : '',
    o.spacing ? `letter-spacing="${o.spacing}"` : '',
    o.opacity !== undefined ? `opacity="${o.opacity}"` : '',
    o.extra ?? '',
  ].filter(Boolean);
  return `<text ${attrs.join(' ')}>${esc(content)}</text>`;
}

interface SimpleIcon {
  readonly path: string;
  readonly hex: string;
  readonly title: string;
}

const ICONS = simpleIcons as unknown as Record<string, SimpleIcon | undefined>;

export function hasIcon(slug: string): boolean {
  return Boolean(ICONS[`si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`]);
}

/** Color de marca (hex con #) de un icono de simple-icons. */
export function iconHex(slug: string): string {
  const si = ICONS[`si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`];
  return si ? `#${si.hex}` : '#000000';
}

/** Icono de simple-icons (viewBox 24) reescalado y monocromo. */
export function icon(slug: string, x: number, y: number, size: number, fill: string): string {
  const si = ICONS[`si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`];
  if (!si) return '';
  return `<path transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})" d="${si.path}" fill="${fill}"/>`;
}

/** Marcas de recorte en esquinas, estilo HUD. */
export function cornerMarks(x: number, y: number, w: number, h: number, len: number, stroke: string): string {
  const d = [
    `M${x} ${y + len}V${y}H${x + len}`,
    `M${x + w - len} ${y}H${x + w}V${y + len}`,
    `M${x + w} ${y + h - len}V${y + h}H${x + w - len}`,
    `M${x + len} ${y + h}H${x}V${y + h - len}`,
  ].join('');
  return `<path d="${d}" stroke="${stroke}" stroke-width="1.5" stroke-linecap="square"/>`;
}

/** Flecha diagonal ↗ dibujada (no depende de la fuente). */
export function arrowUpRight(x: number, y: number, size: number, stroke: string): string {
  return `<path d="M${n(x)} ${n(y + size)}L${n(x + size)} ${n(y)}M${n(x + size * 0.3)} ${n(y)}H${n(x + size)}V${n(y + size * 0.7)}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Patrón de rejilla fina para fondos de panel. */
export function gridPattern(id: string, size: number, stroke: string, opacity: number | string): string {
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M${size} 0H0V${size}" stroke="${stroke}" stroke-width="1" opacity="${opacity}"/></pattern>`;
}

/** Imagen raster local como data URI (los SVG en <img> no cargan URLs externas). */
export function dataUri(file: string, mime: 'image/jpeg' | 'image/png'): string {
  return `data:${mime};base64,${readFileSync(file).toString('base64')}`;
}

/** Marca de verificación dibujada. */
export function checkMark(x: number, y: number, size: number, stroke: string, width = 1.8): string {
  return `<path d="M${n(x)} ${n(y + size * 0.55)}L${n(x + size * 0.38)} ${n(y + size * 0.9)}L${n(x + size)} ${n(y + size * 0.1)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Iconos de línea propios (rejilla de 24). */
const GLYPHS = {
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  code: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
  cap: 'M2 9l10-4 10 4-10 4zM6 11v5c3 2.5 9 2.5 12 0v-5',
  pin: 'M12 21s-6-5.2-6-10a6 6 0 1112 0c0 4.8-6 10-6 10zM12 13.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  calendar: 'M5 6h14v13H5zM5 10h14M9 4v4M15 4v4',
  cart: 'M3 5h2.5l2 9.5h9L19 8H7M9.5 19a1 1 0 100-2 1 1 0 000 2zM16 19a1 1 0 100-2 1 1 0 000 2z',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20.5 20.5l-4.5-4.5',
  chip: 'M8 8h8v8H8zM10 4v4M14 4v4M10 16v4M14 16v4M4 10h4M4 14h4M16 10h4M16 14h4',
} as const;

export type GlyphName = keyof typeof GLYPHS;

export function glyph(name: GlyphName, x: number, y: number, size: number, stroke: string, width = 1.6): string {
  const scale = size / 24;
  return `<path transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})" d="${GLYPHS[name]}" stroke="${stroke}" stroke-width="${n(width / scale)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export interface BadgeOptions {
  /** Nombre del PNG en assets/logos; si no existe se dibujan las iniciales. */
  readonly logo?: string;
  /** El logo trae su propio fondo: llena la insignia sin margen blanco. */
  readonly bleed?: boolean;
  readonly monogram: string;
  readonly color: string;
}

/**
 * Insignia cuadrada de una empresa: su logo (PNG en assets/logos) sobre
 * blanco o, si aún no hay archivo, sus iniciales con el color de la fila.
 */
export function badge(t: Theme, x: number, y: number, size: number, o: BadgeOptions): string {
  const r = n(size * 0.22);
  const file = o.logo ? join(paths.logos, `${o.logo}.png`) : '';
  if (file && existsSync(file) && o.bleed) {
    const id = `bd${o.logo}`;
    return [
      `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" rx="${r}"/></clipPath>`,
      `<image href="${dataUri(file, 'image/png')}" x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`,
      `<rect x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" rx="${r}" stroke="${t.line}"/>`,
    ].join('');
  }
  if (file && existsSync(file)) {
    const pad = size * 0.14;
    return [
      `<rect x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" rx="${r}" fill="#FFFFFF" stroke="${t.line}"/>`,
      `<image href="${dataUri(file, 'image/png')}" x="${n(x + pad)}" y="${n(y + pad)}" width="${n(size - pad * 2)}" height="${n(size - pad * 2)}" preserveAspectRatio="xMidYMid meet"/>`,
    ].join('');
  }
  const font = size * 0.36;
  return [
    `<rect x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" rx="${r}" fill="${t.panelAlt}" stroke="${t.line}"/>`,
    `<rect x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" rx="${r}" stroke="${o.color}" stroke-width="1.5" pathLength="100" stroke-dasharray="18 82" stroke-dashoffset="9"/>`,
    text(x + size / 2, y + size / 2 + font * 0.36, o.monogram, {
      cls: 'd7',
      size: Math.round(font * 10) / 10,
      fill: o.color,
      anchor: 'middle',
      spacing: 0.5,
    }),
  ].join('');
}

export interface Frame {
  readonly defs: string;
  readonly body: string;
}

/**
 * Marco de panel: relleno, resplandor suave en la esquina superior izquierda
 * y borde degradado del acento a la línea. Da profundidad sin recargar.
 */
export function panelFrame(t: Theme, w: number, h: number, r: number, id = 'pf'): Frame {
  const glowR = n(Math.min(w * 0.42, 420));
  return {
    defs: [
      `<linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n(Math.min(w, 520))}" y2="${n(Math.min(h, 260))}"><stop stop-color="${t.accent}" stop-opacity=".7"/><stop offset=".45" stop-color="${t.line}"/><stop offset="1" stop-color="${t.line}"/></linearGradient>`,
      `<radialGradient id="${id}g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(${glowR})"><stop stop-color="${t.accentFill}" stop-opacity="${t.glowOpacity}"/><stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/></radialGradient>`,
      `<clipPath id="${id}c"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}"/></clipPath>`,
    ].join(''),
    body: [
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="${t.panel}"/>`,
      `<g clip-path="url(#${id}c)" opacity=".6"><rect width="${glowR}" height="${glowR}" fill="url(#${id}g)"/></g>`,
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" stroke="url(#${id}s)" stroke-width="1.5"/>`,
    ].join(''),
  };
}

/** Línea de pulso tipo monitor, de ancho `w`, centrada en `y`. */
export function heartbeat(x: number, y: number, w: number, amp: number): string {
  const u = w / 20;
  const pts: [number, number][] = [
    [0, 0], [6, 0], [7, -0.25], [8, 0], [8.8, 0.35], [9.6, -1], [10.5, 0.7], [11.2, 0], [13, 0], [14, -0.35], [15, 0], [20, 0],
  ];
  return pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${n(x + px * u)} ${n(y + py * amp)}`).join('');
}
