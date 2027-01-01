export type ThemeName = 'dark' | 'light' | 'auto';

export interface Theme {
  readonly name: ThemeName;
  /** Fondo exterior de los paneles. */
  readonly bg: string;
  readonly panel: string;
  readonly panelAlt: string;
  readonly line: string;
  readonly lineSoft: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly inkMute: string;
  /** Acento para texto y trazos (contraste AA sobre el panel). */
  readonly accent: string;
  /** Acento para rellenos grandes (barras, glows). */
  readonly accentFill: string;
  /** Texto sobre accentFill. */
  readonly onAccent: string;
  readonly cyan: string;
  readonly orange: string;
  /** Texto sobre barras de color (trayectoria). */
  readonly onBar: string;
  /** Fondo para logos claros pensados para fondo oscuro. */
  readonly logoDark: string;
  /** Línea del escáner de certificados. */
  readonly beam: string;
  /** Opacidades que cambian con el tema. */
  readonly gridOpacity: number | string;
  readonly glowOpacity: number | string;
  readonly scanOpacity: number | string;
  /** Paleta categórica para series (lenguajes, leyendas). */
  readonly series: readonly string[];
}

const dark: Theme = {
  name: 'dark',
  bg: '#07090D',
  panel: '#0C1016',
  panelAlt: '#121820',
  line: '#26303C',
  lineSoft: '#18202A',
  ink: '#EAEFF4',
  inkSoft: '#A9B3BF',
  inkMute: '#6C7786',
  accent: '#C8F135',
  accentFill: '#C8F135',
  onAccent: '#0A0D04',
  cyan: '#4ADEFF',
  orange: '#FF8A4C',
  onBar: '#07090D',
  logoDark: '#121820',
  beam: '#C8F135',
  gridOpacity: 0.35,
  glowOpacity: 0.14,
  scanOpacity: 0.06,
  series: ['#C8F135', '#4ADEFF', '#FF8A4C', '#A594FF', '#FF6B9A', '#7C8796', '#3A4552'],
};

const light: Theme = {
  name: 'light',
  bg: '#F6F5EF',
  panel: '#FFFFFF',
  panelAlt: '#F1F0E9',
  line: '#D6D4C8',
  lineSoft: '#E7E5DC',
  ink: '#101317',
  inkSoft: '#434A54',
  inkMute: '#767D87',
  accent: '#4C7A00',
  accentFill: '#B6E01E',
  onAccent: '#101317',
  cyan: '#00709F',
  orange: '#C2410C',
  onBar: '#FFFFFF',
  logoDark: '#15110E',
  beam: '#8DB800',
  gridOpacity: 0.5,
  glowOpacity: 0.22,
  scanOpacity: 0.1,
  series: ['#8DB800', '#0088BF', '#E0621F', '#7360E6', '#D93F74', '#8A919B', '#C9C7BC'],
};

/** Temas con colores fijos: un archivo por tema (vista de escritorio). */
export const THEMES: readonly Theme[] = [dark, light];

type ScalarKey = Exclude<keyof Theme, 'name' | 'series'>;

const SCALARS: readonly ScalarKey[] = [
  'bg',
  'panel',
  'panelAlt',
  'line',
  'lineSoft',
  'ink',
  'inkSoft',
  'inkMute',
  'accent',
  'accentFill',
  'onAccent',
  'cyan',
  'orange',
  'onBar',
  'logoDark',
  'beam',
  'gridOpacity',
  'glowOpacity',
  'scanOpacity',
];

const cssName = (key: string): string => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/**
 * Tema adaptable: cada color es una variable CSS que el propio SVG resuelve
 * con `prefers-color-scheme`. Un solo archivo sirve para claro y oscuro
 * (vista móvil).
 */
export const AUTO_THEME: Theme = {
  ...(Object.fromEntries(SCALARS.map((k) => [k, `var(${cssName(k)})`])) as Pick<Theme, ScalarKey>),
  name: 'auto',
  series: dark.series.map((_, i) => `var(--s${i})`),
};

function declarations(t: Theme): string {
  return [
    ...SCALARS.map((k) => `${cssName(k)}:${t[k]}`),
    ...t.series.map((c, i) => `--s${i}:${c}`),
  ].join(';');
}

/** Variables del tema adaptable: claro por defecto, oscuro si el sistema lo pide. */
export function autoThemeCss(): string {
  return `:root{${declarations(light)}}@media (prefers-color-scheme:dark){:root{${declarations(dark)}}}`;
}
