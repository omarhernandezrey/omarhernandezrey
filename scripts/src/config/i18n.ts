/**
 * Textos fijos de las tarjetas (rótulos, leyendas, estados) por idioma.
 * El contenido del perfil vive en profile.ts.
 */
import type { Lang } from './profile.ts';

const es = {
  locale: 'es-CO',
  months: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
  now: 'HOY',
  sections: {
    perfil: { title: 'PERFIL', caption: '// whoami' },
    experiencia: { title: 'EXPERIENCIA', caption: '// historial laboral' },
    stack: { title: 'STACK', caption: '// módulos cargados' },
    proyectos: { title: 'PROYECTOS', caption: '// despliegues' },
    trayectoria: { title: 'TRAYECTORIA', caption: '// log 2022 — hoy' },
    educacion: { title: 'EDUCACIÓN', caption: '// credenciales verificadas' },
    actividad: { title: 'ACTIVIDAD', caption: '// telemetría en vivo' },
  },
  sectionDesc: (title: string) => `Sección ${title.toLowerCase()}`,
  header: {
    online: 'EN LÍNEA',
    terminal: 'omar@bogota: ~/perfil',
    contributions: 'contribuciones / año',
    tests: 'pruebas automatizadas',
    seo: 'SEO en PageSpeed',
    desc: (role: string, city: string) =>
      `${role}. ${city}. Stack: React, Next.js, TypeScript, Node.js, PostgreSQL y Docker.`,
  },
  dossier: { title: 'Perfil profesional', role: 'ROL', now: 'HOY', scope: 'FULL STACK', focus: 'FOCO', languages: 'IDIOMAS', since: 'desde' },
  experience: {
    title: 'Experiencia laboral',
    current: 'ACTUAL',
    kinds: { work: 'EMPLEO', freelance: 'FREELANCE', apprentice: 'APRENDIZAJE' },
    month: (n: number) => (n === 1 ? '1 mes' : `${n} meses`),
    year: (n: number) => (n === 1 ? '1 año' : `${n} años`),
  },
  stack: {
    title: 'Stack tecnológico',
    core: 'stack principal',
    applied: 'experiencia aplicada',
    modules: (n: number) => `${n} módulos`,
  },
  project: {
    status: { live: 'EN PRODUCCIÓN', building: 'EN DESARROLLO', done: 'COMPLETADO' },
  },
  live: { badge: 'EN VIVO', heading: 'EN PRODUCCIÓN' },
  timeline: {
    title: 'Trayectoria 2022 — hoy',
    to: 'a',
    legend: {
      work: 'TRABAJO',
      freelance: 'FREELANCE',
      project: 'PROYECTOS',
      learning: 'FORMACIÓN',
      milestone: 'HITO ACADÉMICO',
    },
  },
  education: { title: 'Educación' },
  certificate: { verified: 'VERIFICADO', isNew: 'NUEVO', view: 'VER' },
  telemetry: {
    title: 'Actividad en GitHub',
    heading: 'ACTIVIDAD EN GITHUB · ÚLTIMOS 12 MESES',
    headingShort: 'GITHUB · ÚLTIMOS 12 MESES',
    synced: 'sincronizado',
    contributions: 'contribuciones',
    activeDays: 'días activos',
    longestStreak: 'racha más larga',
    currentStreak: 'racha actual',
    peak: 'pico',
    publicRepos: 'repos públicos',
    perWeek: 'contribuciones por semana',
    maxWeek: (v: string) => `máx. ${v} / semana`,
    languages: 'LENGUAJE PRINCIPAL POR REPOSITORIO',
    others: 'Otros',
    desc: (login: string, total: number, days: number, streak: number, repos: number) =>
      `${login}: ${total} contribuciones en 12 meses, ${days} días activos, racha más larga de ${streak} días, ${repos} repositorios públicos.`,
  },
  footer: {
    channel: 'CANAL ABIERTO',
    headline: '¿Construimos algo juntos?',
    headlineLines: ['¿Construimos', 'algo juntos?'],
    note: 'SVG generados con TypeScript · sin servicios externos · actualización diaria',
    noteShort: 'SVG generados con TypeScript · actualización diaria',
    contact: 'Contacto',
  },
  readme: {
    generated: 'README generado automáticamente por scripts/src/readme.ts.',
    doNotEdit: 'No editar a mano: cambia scripts/src/config/profile.ts y ejecuta `npm run build`.',
    switchTo: { es: 'Leer en español', en: 'Read in English' },
    dossierAlt: 'Perfil profesional: rol, actualidad, foco, formación e idiomas',
    experienceAlt: 'Experiencia laboral',
    stackAlt: 'Stack: TypeScript, React, Next.js, Node.js, PostgreSQL, Docker y más',
    timelineAlt: 'Trayectoria profesional y académica de 2022 a hoy',
    liveAlt: 'En producción',
    educationAlt: 'Educación',
    certHint: 'Haz clic en cualquier certificado para verlo completo.',
    telemetryAlt: 'Actividad en GitHub de los últimos 12 meses',
  },
};

export type Ui = typeof es;

const en: Ui = {
  locale: 'en-US',
  months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  now: 'NOW',
  sections: {
    perfil: { title: 'PROFILE', caption: '// whoami' },
    experiencia: { title: 'EXPERIENCE', caption: '// work history' },
    stack: { title: 'STACK', caption: '// loaded modules' },
    proyectos: { title: 'PROJECTS', caption: '// deployments' },
    trayectoria: { title: 'JOURNEY', caption: '// log 2022 — now' },
    educacion: { title: 'EDUCATION', caption: '// verified credentials' },
    actividad: { title: 'ACTIVITY', caption: '// live telemetry' },
  },
  sectionDesc: (title: string) => `${title.charAt(0)}${title.slice(1).toLowerCase()} section`,
  header: {
    online: 'ONLINE',
    terminal: 'omar@bogota: ~/profile',
    contributions: 'contributions / year',
    tests: 'automated tests',
    seo: 'SEO on PageSpeed',
    desc: (role: string, city: string) =>
      `${role}. ${city}. Stack: React, Next.js, TypeScript, Node.js, PostgreSQL and Docker.`,
  },
  dossier: { title: 'Professional profile', role: 'ROLE', now: 'NOW', scope: 'FULL STACK', focus: 'FOCUS', languages: 'LANGUAGES', since: 'since' },
  experience: {
    title: 'Work experience',
    current: 'CURRENT',
    kinds: { work: 'EMPLOYMENT', freelance: 'FREELANCE', apprentice: 'APPRENTICESHIP' },
    month: (n: number) => (n === 1 ? '1 month' : `${n} months`),
    year: (n: number) => (n === 1 ? '1 year' : `${n} years`),
  },
  stack: {
    title: 'Tech stack',
    core: 'core stack',
    applied: 'hands-on experience',
    modules: (n: number) => `${n} modules`,
  },
  project: {
    status: { live: 'LIVE', building: 'IN PROGRESS', done: 'COMPLETED' },
  },
  live: { badge: 'LIVE', heading: 'IN PRODUCTION' },
  timeline: {
    title: 'Journey 2022 — now',
    to: 'to',
    legend: {
      work: 'WORK',
      freelance: 'FREELANCE',
      project: 'PROJECTS',
      learning: 'LEARNING',
      milestone: 'ACADEMIC MILESTONE',
    },
  },
  education: { title: 'Education' },
  certificate: { verified: 'VERIFIED', isNew: 'NEW', view: 'VIEW' },
  telemetry: {
    title: 'GitHub activity',
    heading: 'GITHUB ACTIVITY · LAST 12 MONTHS',
    headingShort: 'GITHUB · LAST 12 MONTHS',
    synced: 'synced',
    contributions: 'contributions',
    activeDays: 'active days',
    longestStreak: 'longest streak',
    currentStreak: 'current streak',
    peak: 'peak',
    publicRepos: 'public repos',
    perWeek: 'contributions per week',
    maxWeek: (v: string) => `max ${v} / week`,
    languages: 'PRIMARY LANGUAGE PER REPOSITORY',
    others: 'Other',
    desc: (login: string, total: number, days: number, streak: number, repos: number) =>
      `${login}: ${total} contributions in 12 months, ${days} active days, longest streak of ${streak} days, ${repos} public repositories.`,
  },
  footer: {
    channel: 'OPEN CHANNEL',
    headline: 'Let’s build something together',
    headlineLines: ['Let’s build', 'something together'],
    note: 'SVGs generated with TypeScript · no external services · updated daily',
    noteShort: 'SVGs generated with TypeScript · updated daily',
    contact: 'Contact',
  },
  readme: {
    generated: 'README generated automatically by scripts/src/readme.ts.',
    doNotEdit: 'Do not edit by hand: change scripts/src/config/profile.ts and run `npm run build`.',
    switchTo: { es: 'Leer en español', en: 'Read in English' },
    dossierAlt: 'Professional profile: role, current position, focus, education and languages',
    experienceAlt: 'Work experience',
    stackAlt: 'Stack: TypeScript, React, Next.js, Node.js, PostgreSQL, Docker and more',
    timelineAlt: 'Professional and academic journey from 2022 to today',
    liveAlt: 'In production',
    educationAlt: 'Education',
    certHint: 'Click any certificate to view it in full.',
    telemetryAlt: 'GitHub activity over the last 12 months',
  },
};

export const UI: Readonly<Record<Lang, Ui>> = { es, en };

export const SECTION_IDS = [
  'perfil',
  'experiencia',
  'stack',
  'proyectos',
  'trayectoria',
  'educacion',
  'actividad',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
