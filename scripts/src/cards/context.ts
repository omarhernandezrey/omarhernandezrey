import type { Ui } from '../config/i18n.ts';
import type { Lang, Profile } from '../config/profile.ts';
import type { Theme } from '../config/theme.ts';
import type { DerivedStats } from '../data/stats.ts';

/** Escritorio: tarjetas anchas. Móvil: una columna con letra grande. */
export type Viewport = 'desktop' | 'mobile';

/** Ancho del lienzo de las tarjetas móviles a todo el ancho (px CSS de un teléfono). */
export const MOBILE_W = 390;

export interface CardContext {
  readonly theme: Theme;
  readonly profile: Profile;
  readonly ui: Ui;
  readonly lang: Lang;
  readonly vp: Viewport;
  readonly stats: DerivedStats;
  /** YYYY-MM-DD de la generación. */
  readonly buildDate: string;
}

export interface RenderedCard {
  /** Nombre base del archivo (sin tema ni extensión). */
  readonly name: string;
  readonly svg: string;
}
