import { sections } from './cards/chrome.ts';
import type { SectionId, Ui } from './config/i18n.ts';
import { LANGS, type Lang, type Profile } from './config/profile.ts';

const REPO_URL = 'https://github.com/omarhernandezrey/omarhernandezrey';

/** Carpeta de los SVG de cada idioma (el español queda en la raíz). */
export function assetsDir(lang: Lang): string {
  return lang === 'es' ? './assets/generated' : `./assets/generated/${lang}`;
}

/** Archivo README de cada idioma. */
export function readmeFile(lang: Lang): string {
  return lang === 'es' ? 'README.md' : `README.${lang}.md`;
}

/**
 * Por debajo de este ancho de pantalla se sirve la versión móvil de cada
 * tarjeta (una columna, letra grande). El SVG móvil resuelve por sí mismo
 * el tema claro u oscuro.
 */
const MOBILE_MEDIA = '(max-width: 767px)';

interface PictureOptions {
  readonly dir: string;
  readonly name: string;
  readonly alt: string;
  readonly width?: string;
  readonly href?: string;
  /** false = la misma imagen en cualquier pantalla. */
  readonly mobile?: boolean;
}

function picture({ dir, name, alt, width = '100%', href, mobile = true }: PictureOptions): string {
  const pic =
    `<picture>` +
    (mobile ? `<source media="${MOBILE_MEDIA}" srcset="${dir}/${name}-m.svg">` : '') +
    `<source media="(prefers-color-scheme: dark)" srcset="${dir}/${name}-dark.svg">` +
    `<img src="${dir}/${name}-light.svg" width="${width}" alt="${alt.replaceAll('"', '&quot;')}">` +
    `</picture>`;
  return href ? `<a href="${href}">${pic}</a>` : pic;
}

function rows(items: readonly string[], perRow: number): string {
  const out: string[] = [];
  for (let i = 0; i < items.length; i += perRow) {
    out.push(`<p align="center">\n${items.slice(i, i + perRow).join(' ')}\n</p>`);
  }
  return out.join('\n\n');
}

function languageSwitch(current: Lang, ui: Ui): string {
  const chips = LANGS.map((lang) => {
    const active = lang === current;
    const href = lang === 'es' ? `${REPO_URL}#readme` : `${REPO_URL}/blob/main/${readmeFile(lang)}`;
    return picture({
      dir: assetsDir('es'),
      name: `lang-${lang}-${active ? 'on' : 'off'}`,
      alt: active ? lang.toUpperCase() : ui.readme.switchTo[lang],
      width: '56',
      href: active ? undefined : href,
      mobile: false,
    });
  });
  return `<p align="right">\n${chips.join(' ')}\n</p>`;
}

export function renderReadme(p: Profile, ui: Ui, lang: Lang): string {
  const dir = assetsDir(lang);
  const specs = sections(ui);
  const divider = (id: SectionId): string => {
    const s = specs.find((x) => x.id === id);
    if (!s) throw new Error(`Sección desconocida: ${id}`);
    return `<br>\n\n${picture({ dir, name: `divider-${id}`, alt: `${s.index} · ${s.title}` })}\n`;
  };

  const buttons = p.links.map((l, i) =>
    picture({ dir, name: `button-${i + 1}`, alt: `${l.label}: ${l.caption}`, width: '32%', href: l.href }),
  );

  const projects = p.projects.map((pr, i) =>
    picture({
      dir,
      name: `project-${i + 1}`,
      alt: `${pr.name} — ${pr.kind}. ${pr.metric.value} ${pr.metric.label}.`,
      width: '49%',
      href: pr.repo,
    }),
  );

  const live = p.live.map((site, i) =>
    picture({
      dir,
      name: `live-${i + 1}`,
      alt: `${ui.readme.liveAlt}: ${site.name} — ${site.kind}`,
      width: '32%',
      href: site.href,
    }),
  );

  const certs = p.education.certificates.map((c, i) =>
    picture({
      dir,
      name: `cert-${i + 1}`,
      alt: `${c.issuer}: ${c.title} (${c.meta})`,
      width: '32%',
      href: `./assets/certificates/${c.id}.jpg`,
    }),
  );

  const educationAlt = `${ui.readme.educationAlt}: ${p.education.degrees
    .map((d) => `${d.title} (${d.institution})`)
    .join(', ')}`;
  const experienceAlt = `${ui.readme.experienceAlt}: ${p.experience
    .map((e) => `${e.company} — ${e.role}`)
    .join(', ')}`;

  return `<!--
  ${ui.readme.generated}
  ${ui.readme.doNotEdit}
-->

${languageSwitch(lang, ui)}

${picture({ dir, name: 'header', alt: `${p.name.first} ${p.name.last} — ${p.role}`, href: p.site })}

${rows(buttons, 3)}

${picture({ dir, name: 'ticker', alt: ui.readme.stackAlt })}

${divider('perfil')}
${picture({ dir, name: 'dossier', alt: `${ui.readme.dossierAlt}. ${p.intro.replaceAll('**', '')}` })}

${divider('experiencia')}
${picture({ dir, name: 'experience', alt: experienceAlt })}

${divider('stack')}
${picture({ dir, name: 'stack', alt: ui.readme.stackAlt })}

${divider('proyectos')}
${rows(projects, 2)}

${rows(live, 3)}

${divider('trayectoria')}
${picture({ dir, name: 'timeline', alt: ui.readme.timelineAlt })}

${divider('educacion')}
${picture({ dir, name: 'education', alt: educationAlt })}

${rows(certs, 3)}

<p align="center"><sub>${ui.readme.certHint}</sub></p>

${divider('actividad')}
${picture({ dir, name: 'telemetry', alt: ui.readme.telemetryAlt })}

<br>

${picture({ dir, name: 'footer', alt: `${ui.footer.headline} ${p.email}`, href: `mailto:${p.email}` })}
`;
}
