import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderButton, renderDivider, renderLangChip, sections } from './cards/chrome.ts';
import type { CardContext, RenderedCard, Viewport } from './cards/context.ts';
import { renderCertificate } from './cards/certificate.ts';
import { renderDossier } from './cards/dossier.ts';
import { renderEducation } from './cards/education.ts';
import { renderExperience } from './cards/experience.ts';
import { renderFooter } from './cards/footer.ts';
import { renderHeader } from './cards/header.ts';
import { renderLiveSite } from './cards/live.ts';
import { renderProject } from './cards/project.ts';
import { renderStack } from './cards/stack.ts';
import { renderTelemetry } from './cards/telemetry.ts';
import { renderTicker } from './cards/ticker.ts';
import { renderTimeline } from './cards/timeline.ts';
import { UI } from './config/i18n.ts';
import { getProfile, LANGS } from './config/profile.ts';
import { AUTO_THEME, THEMES, type Theme } from './config/theme.ts';
import { paths } from './core/paths.ts';
import { loadTelemetry } from './data/github.ts';
import { deriveStats } from './data/stats.ts';
import { assetsDir, readmeFile, renderReadme } from './readme.ts';

const MAX_SVG_BYTES = 200 * 1024;

/**
 * Variantes de cada tarjeta: escritorio en dos temas fijos y móvil en un
 * solo archivo que se adapta al tema del sistema.
 */
const VARIANTS: readonly { theme: Theme; vp: Viewport; suffix: string }[] = [
  ...THEMES.map((theme) => ({ theme, vp: 'desktop' as const, suffix: theme.name })),
  { theme: AUTO_THEME, vp: 'mobile', suffix: 'm' },
];

function todayInBogota(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

function renderAll(ctx: CardContext): RenderedCard[] {
  const p = ctx.profile;
  return [
    { name: 'header', svg: renderHeader(ctx) },
    ...p.links.map((l, i) => ({ name: `button-${i + 1}`, svg: renderButton(ctx, l, i) })),
    { name: 'ticker', svg: renderTicker(ctx) },
    ...sections(ctx.ui).map((s) => ({ name: `divider-${s.id}`, svg: renderDivider(ctx, s) })),
    { name: 'dossier', svg: renderDossier(ctx) },
    { name: 'experience', svg: renderExperience(ctx) },
    { name: 'stack', svg: renderStack(ctx) },
    ...p.projects.map((pr, i) => ({ name: `project-${i + 1}`, svg: renderProject(ctx, pr, i) })),
    ...p.live.map((site, i) => ({ name: `live-${i + 1}`, svg: renderLiveSite(ctx, site, i) })),
    { name: 'timeline', svg: renderTimeline(ctx) },
    { name: 'education', svg: renderEducation(ctx) },
    ...p.education.certificates.map((c, i) => ({ name: `cert-${i + 1}`, svg: renderCertificate(ctx, c, i) })),
    { name: 'telemetry', svg: renderTelemetry(ctx) },
    { name: 'footer', svg: renderFooter(ctx) },
  ];
}

async function main(): Promise<void> {
  const buildDate = process.env.BUILD_DATE ?? todayInBogota();
  const token = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || undefined;
  const telemetry = await loadTelemetry(getProfile('es').login, token);
  const stats = deriveStats(telemetry);

  let count = 0;
  let totalBytes = 0;

  /** Escribe los SVG de una carpeta y borra los que ya no se generan. */
  async function writeDir(dir: string, files: ReadonlyMap<string, string>): Promise<void> {
    await mkdir(dir, { recursive: true });
    for (const [file, svg] of files) {
      const bytes = Buffer.byteLength(svg);
      if (bytes > MAX_SVG_BYTES) throw new Error(`${file} pesa ${bytes} bytes (> ${MAX_SVG_BYTES})`);
      count += 1;
      totalBytes += bytes;
      await writeFile(join(dir, file), svg, 'utf8');
    }
    for (const file of await readdir(dir)) {
      if (file.endsWith('.svg') && !files.has(file)) await rm(join(dir, file));
    }
  }

  for (const lang of LANGS) {
    const profile = getProfile(lang);
    const ui = UI[lang];
    const files = new Map<string, string>();

    for (const { theme, vp, suffix } of VARIANTS) {
      for (const card of renderAll({ theme, profile, ui, lang, vp, stats, buildDate })) {
        files.set(`${card.name}-${suffix}.svg`, card.svg);
      }
    }

    // El selector de idioma es común a todos los README: vive con los SVG en español.
    if (lang === 'es') {
      for (const theme of THEMES) {
        for (const chip of LANGS) {
          files.set(`lang-${chip}-on-${theme.name}.svg`, renderLangChip(theme, chip, true));
          files.set(`lang-${chip}-off-${theme.name}.svg`, renderLangChip(theme, chip, false));
        }
      }
    }

    await writeDir(join(paths.root, assetsDir(lang)), files);
    await writeFile(join(paths.root, readmeFile(lang)), renderReadme(profile, ui, lang), 'utf8');
  }

  console.log(`[build] ${count} SVG · ${(totalBytes / 1024).toFixed(0)} KB · ${buildDate}`);
}

main().catch((error: unknown) => {
  console.error('[build] Error:', error);
  process.exitCode = 1;
});
