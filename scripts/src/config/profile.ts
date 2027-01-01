/**
 * Fuente única de verdad del contenido del perfil.
 * Editar aquí y ejecutar `npm run build` para regenerar todos los SVG
 * y los dos README (español e inglés).
 *
 * Los textos que cambian con el idioma se escriben con `L('español', 'english')`.
 */

export type Lang = 'es' | 'en';
export const LANGS: readonly Lang[] = ['es', 'en'];

export interface LText {
  readonly es: string;
  readonly en: string;
}

type Text = string | LText;

const L = (es: string, en: string): LText => ({ es, en });

/** Convierte cada `LText` del árbol en el texto del idioma pedido. */
export type Localized<T> = T extends LText
  ? string
  : T extends readonly (infer U)[]
    ? readonly Localized<U>[]
    : T extends object
      ? { readonly [K in keyof T]: Localized<T[K]> }
      : T;

function isLText(value: unknown): value is LText {
  if (typeof value !== 'object' || value === null) return false;
  const keys = Object.keys(value);
  return keys.length === 2 && 'es' in value && 'en' in value;
}

export function localize<T>(value: T, lang: Lang): Localized<T> {
  if (isLText(value)) return value[lang] as Localized<T>;
  if (Array.isArray(value)) return value.map((v) => localize(v, lang)) as Localized<T>;
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, localize(v, lang)]),
    ) as Localized<T>;
  }
  return value as Localized<T>;
}

interface RawLink {
  readonly label: Text;
  readonly href: string;
  readonly caption: string;
}

interface RawStackItem {
  readonly name: Text;
  /** Slug de simple-icons (sin prefijo `si`). Vacío = chip solo texto. */
  readonly icon?: string;
  /** Tecnología del stack principal: se resalta. */
  readonly core?: boolean;
}

interface RawStackRow {
  readonly label: Text;
  readonly items: readonly RawStackItem[];
}

export type ProjectStatus = 'live' | 'building' | 'done';

interface RawProject {
  readonly id: string;
  readonly name: Text;
  readonly kind: Text;
  readonly period: Text;
  readonly description: Text;
  readonly metric: { readonly value: Text; readonly label: Text };
  readonly tags: readonly Text[];
  readonly status: ProjectStatus;
  readonly repo: string;
  readonly demo?: string;
}

export type ExperienceKind = 'work' | 'freelance' | 'apprentice';

interface RawExperience {
  readonly company: string;
  /** Iniciales para la insignia cuando no hay logo. */
  readonly monogram: string;
  /**
   * Nombre del PNG en assets/logos (opcional). Si el archivo existe se usa
   * el logo; si no, se dibuja la insignia con las iniciales.
   */
  readonly logo?: string;
  readonly kind: ExperienceKind;
  readonly role: Text;
  readonly place: Text;
  /** YYYY-MM */
  readonly start: string;
  /** YYYY-MM | 'now' */
  readonly end: string;
  readonly description: Text;
  readonly tags: readonly Text[];
}

interface RawLiveSite {
  readonly name: string;
  readonly kind: Text;
  readonly href: string;
}

export type TimelineKind = 'work' | 'freelance' | 'project' | 'education' | 'learning';

interface RawTimelineEntry {
  readonly title: Text;
  readonly role: Text;
  readonly detail: Text;
  readonly kind: TimelineKind;
  /** YYYY-MM */
  readonly start: string;
  /** YYYY-MM | 'now'. Igual a start = hito puntual. */
  readonly end: string;
}

interface RawDegree {
  readonly level: Text;
  readonly title: Text;
  readonly institution: string;
  /** Nombre del PNG en assets/logos. */
  readonly logo?: string;
  /** Slug de simple-icons, alternativa al PNG. */
  readonly icon?: string;
  readonly note: Text;
}

interface RawCertificate {
  /** Nombre base del archivo en assets/certificates. */
  readonly id: string;
  readonly title: Text;
  readonly issuer: string;
  readonly meta: Text;
  readonly isNew?: boolean;
}

const raw = {
  login: 'omarhernandezrey',
  name: { first: 'OMAR', last: 'HERNÁNDEZ REY' },
  fullName: 'Omar Hernández Rey',
  role: L('Ingeniero de Software · Desarrollador Full Stack', 'Software Engineer · Full Stack Developer'),
  location: { city: 'BOGOTÁ, CO', tz: 'UTC−5', coords: '4.61°N · 74.08°W' },
  email: 'omarhernandezrey@gmail.com',
  site: 'https://omarhernandezrey.com',
  linkedin: 'https://www.linkedin.com/in/omar-hernandez-rey',
  github: 'https://github.com/omarhernandezrey',

  /** Suma de las pruebas automatizadas de FlexiCommerce (101) y JARVIS Local (1.827). */
  automatedTests: 1928,

  /** Estado actual: se muestra en el pie y en la descripción del perfil. */
  status: L(
    'Desarrollador Junior en Buen Data · Bogotá, Colombia',
    'Junior Developer at Buen Data · Bogotá, Colombia',
  ),

  intro: L(
    'Construyo aplicaciones web **rápidas, seguras y listas para producción** con React, Next.js, TypeScript y Node.js: desde la interfaz responsive y las APIs REST hasta PostgreSQL, MongoDB, Docker y CI/CD. He llevado a producción e-commerce con pasarelas de pago, sitios con SEO técnico 100/100 y agentes de IA con modelos locales, siempre con pruebas automatizadas y buenas prácticas de seguridad.',
    'I build **fast, secure, production-ready** web applications with React, Next.js, TypeScript and Node.js: from the responsive interface and REST APIs to PostgreSQL, MongoDB, Docker and CI/CD. I have shipped e-commerce with payment gateways, sites scoring 100/100 in technical SEO and AI agents running on local models, always with automated tests and solid security practices.',
  ),

  /** Panel de perfil (bento). */
  manifesto: {
    lead: L('Construyo aplicaciones web', 'I build web applications that are'),
    highlight: L('rápidas, seguras y listas para producción', 'fast, secure and production-ready'),
    tail: L(
      'De la interfaz a la base de datos y el despliegue, con pruebas automatizadas y buenas prácticas de seguridad.',
      'From the interface to the database and deployment, with automated tests and solid security practices.',
    ),
  },
  now: {
    company: 'Buen Data',
    monogram: 'BD',
    logo: 'buen-data',
    role: L('Desarrollador Junior', 'Junior Developer'),
    note: L('Moodle Partner Premium · Bogotá, Colombia', 'Moodle Premium Partner · Bogotá, Colombia'),
    since: '2026-12',
  },
  pipeline: [
    { label: L('INTERFAZ', 'INTERFACE'), sub: 'React · Next.js' },
    { label: 'API', sub: 'Node.js · REST' },
    { label: L('DATOS', 'DATA'), sub: 'Postgres · Mongo' },
    { label: L('DESPLIEGUE', 'DEPLOY'), sub: 'Docker · CI/CD' },
  ],
  focus: [
    { icon: 'cart', label: L('E-commerce con pagos', 'E-commerce + payments') },
    { icon: 'search', label: L('SEO técnico 100/100', 'Technical SEO 100/100') },
    { icon: 'code', label: L('APIs REST', 'REST APIs') },
    { icon: 'chip', label: L('Agentes de IA local', 'Local AI agents') },
  ],
  languages: [
    { name: L('Español', 'Spanish'), level: L('Nativo', 'Native'), steps: 6 },
    { name: L('Inglés', 'English'), level: L('B1 · lectura técnica', 'B1 · technical reading'), steps: 3 },
  ],
  studies: [
    {
      key: L('FORMACIÓN', 'EDUCATION'),
      title: L('Ingeniería de Software', 'Software Engineering'),
      sub: L(
        'Politécnico Grancolombiano · requisitos culminados (oct. 2026)',
        'Politécnico Grancolombiano · requirements completed (Oct 2026)',
      ),
    },
    {
      key: L('BASE', 'FOUNDATION'),
      title: L('Tecnólogo ADSI', 'Systems Analysis Technologist'),
      sub: L('SENA · 2022 · +100 cursos de desarrollo', 'SENA · 2022 · 100+ development courses'),
    },
  ],

  boot: [
    { tag: 'run', text: L('init perfil --user omarhernandezrey', 'init profile --user omarhernandezrey') },
    { tag: 'ok', text: 'stack: react · next.js · typescript · node.js' },
    { tag: 'ok', text: L('datos: postgresql · mongodb · redis', 'data: postgresql · mongodb · redis') },
    {
      tag: 'ok',
      text: L('entrega: docker · ci/cd · pruebas automatizadas', 'delivery: docker · ci/cd · automated tests'),
    },
    { tag: 'live', text: L('hoy: desarrollador junior · buen data', 'now: junior developer · buen data') },
  ],

  orbit: ['FRONT', 'BACK', 'DATA', L('IA', 'AI'), 'OPS'],

  dossier: [
    {
      key: L('ROL', 'ROLE'),
      value: L(
        'Full Stack — de la interfaz a la base de datos y el despliegue',
        'Full Stack — from the interface to the database and deployment',
      ),
    },
    {
      key: L('HOY', 'NOW'),
      value: L(
        'Desarrollador Junior en Buen Data · Moodle Partner Premium',
        'Junior Developer at Buen Data · Moodle Premium Partner',
      ),
    },
    {
      key: L('FOCO', 'FOCUS'),
      value: L(
        'E-commerce con pagos, SEO técnico, APIs REST y agentes de IA local',
        'E-commerce with payments, technical SEO, REST APIs and local AI agents',
      ),
    },
    {
      key: L('FORMACIÓN', 'EDUCATION'),
      value: L(
        'Ingeniería de Software · Politécnico Grancolombiano · requisitos culminados (oct. 2026)',
        'Software Engineering · Politécnico Grancolombiano · requirements completed (Oct 2026)',
      ),
    },
    {
      key: L('BASE', 'FOUNDATION'),
      value: L(
        'Tecnólogo ADSI · SENA (2022) · +100 cursos de desarrollo',
        'Technologist in Systems Analysis · SENA (2022) · 100+ development courses',
      ),
    },
    {
      key: L('IDIOMAS', 'LANGUAGES'),
      value: L('Español nativo · Inglés B1 (lectura técnica)', 'Native Spanish · English B1 (technical reading)'),
    },
  ],

  links: [
    { label: L('PORTAFOLIO', 'PORTFOLIO'), href: 'https://omarhernandezrey.com', caption: 'omarhernandezrey.com' },
    {
      label: 'LINKEDIN',
      href: 'https://www.linkedin.com/in/omar-hernandez-rey',
      caption: 'in/omar-hernandez-rey',
    },
    { label: 'EMAIL', href: 'mailto:omarhernandezrey@gmail.com', caption: 'omarhernandezrey@gmail.com' },
  ] as readonly RawLink[],

  experience: [
    {
      company: 'Buen Data',
      monogram: 'BD',
      logo: 'buen-data',
      kind: 'work',
      role: L('Desarrollador Junior', 'Junior Developer'),
      place: L('Bogotá · Moodle Partner Premium', 'Bogotá · Moodle Premium Partner'),
      start: '2026-12',
      end: 'now',
      description: L(
        'Desarrollo sobre Moodle para plataformas de educación virtual: plugins con IA de DataCurso, aplicaciones móviles y pruebas, con PHP, JavaScript y Python.',
        'Development on Moodle for e-learning platforms: DataCurso AI plugins, mobile apps and testing, with PHP, JavaScript and Python.',
      ),
      tags: ['Moodle', 'PHP', 'JavaScript', 'Python'],
    },
    {
      company: 'Tienda Lizz',
      monogram: 'TL',
      logo: 'tienda-lizz',
      kind: 'freelance',
      role: L('Desarrollador Full Stack · Freelance', 'Full Stack Developer · Freelance'),
      place: L('Bogotá · e-commerce', 'Bogotá · e-commerce'),
      start: '2024-11',
      end: '2025-09',
      description: L(
        'E-commerce de bolsos de cuero: catálogo de 50 productos con búsqueda y filtros, carrito, checkout en 3 pasos y avisos de pedido por correo y WhatsApp.',
        'Leather handbag e-commerce: 50-product catalog with search and filters, cart, 3-step checkout and order notifications by email and WhatsApp.',
      ),
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'SendGrid'],
    },
    {
      company: 'TIVIT Colombia',
      monogram: 'TV',
      logo: 'tivit',
      kind: 'apprentice',
      role: L('Aprendiz · Desarrollo de Software', 'Apprentice · Software Development'),
      place: L('Bogotá · servicios de TI', 'Bogotá · IT services'),
      start: '2022-05',
      end: '2022-11',
      description: L(
        'Bases de datos Oracle en QA, soporte a equipos backend Java y apoyo a la automatización DevOps, con Git y documentación técnica.',
        'Oracle databases in QA, support for Java backend teams and DevOps automation, with Git and technical documentation.',
      ),
      tags: ['Oracle', 'Java', 'DevOps', 'Git'],
    },
  ] as readonly RawExperience[],

  stack: [
    {
      label: L('LENGUAJES', 'LANGUAGES'),
      items: [
        { name: 'TypeScript', icon: 'typescript', core: true },
        { name: 'JavaScript', icon: 'javascript' },
        { name: 'PHP', icon: 'php' },
        { name: 'Python', icon: 'python' },
        { name: 'Java', icon: 'openjdk' },
        { name: 'Kotlin', icon: 'kotlin' },
        { name: 'SQL' },
      ],
    },
    {
      label: 'FRONTEND',
      items: [
        { name: 'React', icon: 'react', core: true },
        { name: 'Next.js', icon: 'nextdotjs', core: true },
        { name: 'React Native', icon: 'react' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'Flutter', icon: 'flutter' },
      ],
    },
    {
      label: 'BACKEND',
      items: [
        { name: 'Node.js', icon: 'nodedotjs', core: true },
        { name: 'Express', icon: 'express' },
        { name: 'Spring Boot', icon: 'springboot' },
        { name: 'Prisma', icon: 'prisma' },
        { name: L('APIs REST', 'REST APIs'), icon: 'openapiinitiative' },
        { name: 'Moodle', icon: 'moodle' },
      ],
    },
    {
      label: L('DATOS', 'DATA'),
      items: [
        { name: 'PostgreSQL', icon: 'postgresql', core: true },
        { name: 'MongoDB', icon: 'mongodb' },
        { name: 'MySQL', icon: 'mysql' },
        { name: 'Redis', icon: 'redis' },
        { name: 'Oracle' },
      ],
    },
    {
      label: 'DEVOPS · QA',
      items: [
        { name: 'Docker', icon: 'docker', core: true },
        { name: 'GitHub Actions', icon: 'githubactions' },
        { name: 'Jenkins', icon: 'jenkins' },
        { name: 'Jest', icon: 'jest' },
        { name: 'Linux', icon: 'linux' },
        { name: 'Git', icon: 'git' },
      ],
    },
    {
      label: L('IA · MÉTODO', 'AI · METHOD'),
      items: [
        { name: L('Ollama · LLM local', 'Ollama · local LLM'), icon: 'ollama' },
        { name: L('Agentes con herramientas', 'Tool-using agents') },
        { name: 'Scrum' },
      ],
    },
  ] as readonly RawStackRow[],

  projects: [
    {
      id: 'P/01',
      name: 'FlexiCommerce',
      kind: L('E-commerce full stack · web + móvil', 'Full stack e-commerce · web + mobile'),
      period: 'FEB — JUN 2026',
      description: L(
        'Pagos reales con Wompi, PWA en Next.js y app en React Native sobre una API REST en Express, Prisma, PostgreSQL y Redis. CI/CD en GitHub Actions, Jenkins y CircleCI.',
        'Real payments with Wompi, a Next.js PWA and a React Native app on a REST API built with Express, Prisma, PostgreSQL and Redis. CI/CD on GitHub Actions, Jenkins and CircleCI.',
      ),
      metric: { value: '101', label: L('pruebas automatizadas', 'automated tests') },
      tags: ['Next.js', 'React Native', 'Express', 'PostgreSQL', 'Redis'],
      status: 'done',
      repo: 'https://github.com/omarhernandezrey/FlexiCommerce',
    },
    {
      id: 'P/02',
      name: 'JARVIS Local',
      kind: L('Asistente de IA por voz · 100% local', 'Voice AI assistant · 100% local'),
      period: L('JUL 2026 — HOY', 'JUL 2026 — NOW'),
      description: L(
        'Agente conversacional en Python que ejecuta acciones en el sistema eligiendo herramientas de forma autónoma, con LLM local y memoria semántica.',
        'Conversational agent in Python that acts on the system by choosing its own tools, with a local LLM and semantic memory.',
      ),
      metric: { value: L('1.827', '1,827'), label: L('pruebas en CI', 'tests in CI') },
      tags: ['Python', L('LLM local', 'Local LLM'), L('Memoria semántica', 'Semantic memory'), 'Linux'],
      status: 'building',
      repo: 'https://github.com/omarhernandezrey/Jarvis',
    },
    {
      id: 'P/03',
      name: 'Diccionario Dev',
      kind: L('Plataforma técnica con API pública', 'Technical platform with a public API'),
      period: L('NOV — DIC 2025', 'NOV — DEC 2025'),
      description: L(
        'Next.js y TypeScript con panel administrativo protegido con JWT, rate limiting y documentación OpenAPI publicada automáticamente con GitHub Actions.',
        'Next.js and TypeScript with a JWT-protected admin panel, rate limiting and OpenAPI docs published automatically with GitHub Actions.',
      ),
      metric: { value: 'API', label: L('pública documentada', 'public and documented') },
      tags: ['Next.js', 'TypeScript', 'JWT', 'OpenAPI'],
      status: 'live',
      repo: 'https://github.com/omarhernandezrey/diccionario-dev',
      demo: 'https://diccionario-dev-xi.vercel.app',
    },
    {
      id: 'P/04',
      name: L('Microservicios', 'Microservices'),
      kind: L('Productos e inventario · backend distribuido', 'Products and inventory · distributed backend'),
      period: 'OCT 2025',
      description: L(
        'Dos microservicios en Java 21 y Spring Boot 3 con PostgreSQL y Docker Compose, tolerantes a fallos con Resilience4j y autenticación por API key.',
        'Two microservices in Java 21 and Spring Boot 3 with PostgreSQL and Docker Compose, fault tolerant with Resilience4j and API key authentication.',
      ),
      metric: { value: '2', label: L('servicios tolerantes a fallos', 'fault-tolerant services') },
      tags: ['Java 21', 'Spring Boot 3', 'Docker', 'Resilience4j'],
      status: 'done',
      repo: 'https://github.com/omarhernandezrey/linktic-backend',
    },
  ] as readonly RawProject[],

  /** Sitios en producción: una tarjeta enlazada por cada uno. */
  live: [
    {
      name: 'Tienda Lizz',
      kind: L('E-commerce · bolsos de cuero', 'E-commerce · leather handbags'),
      href: 'https://tienda-lizz-io.vercel.app',
    },
    {
      name: 'Roxana Enfermera',
      kind: L('Sitio comercial · SEO 100/100', 'Business site · SEO 100/100'),
      href: 'https://enfermeria-roxana.vercel.app',
    },
    {
      name: 'Diccionario Dev',
      kind: L('Plataforma con API pública', 'Platform with a public API'),
      href: 'https://diccionario-dev-xi.vercel.app',
    },
  ] as readonly RawLiveSite[],

  timeline: [
    {
      title: 'TIVIT Colombia',
      role: L('Aprendiz · Desarrollo de Software', 'Apprentice · Software Development'),
      detail: L('Oracle en QA · soporte backend Java · DevOps', 'Oracle in QA · Java backend support · DevOps'),
      kind: 'work',
      start: '2022-05',
      end: '2022-11',
    },
    {
      title: 'SENA',
      role: L('Tecnólogo ADSI', 'Technologist · Systems Analysis'),
      detail: L(
        'Análisis y Desarrollo de Sistemas de Información',
        'Information Systems Analysis and Development',
      ),
      kind: 'education',
      start: '2022-11',
      end: '2022-11',
    },
    {
      title: L('Formación continua', 'Continuous learning'),
      role: 'Platzi · MinTIC · SENA · IBM',
      detail: L(
        '+100 cursos completados en desarrollo de software',
        '100+ software development courses completed',
      ),
      kind: 'learning',
      start: '2022-01',
      end: 'now',
    },
    {
      title: 'Tienda Lizz',
      role: 'Freelance · e-commerce',
      detail: L(
        'Catálogo de 50 productos · carrito · checkout en 3 pasos',
        '50-product catalog · cart · 3-step checkout',
      ),
      kind: 'freelance',
      start: '2024-11',
      end: '2025-09',
    },
    {
      title: 'Roxana Enfermera',
      role: L('Freelance · sitio comercial', 'Freelance · business site'),
      detail: L('SEO 100/100 · rendimiento móvil 96/100', 'SEO 100/100 · mobile performance 96/100'),
      kind: 'freelance',
      start: '2024-12',
      end: '2026-01',
    },
    {
      title: L('Proyectos propios', 'Own projects'),
      role: 'FlexiCommerce · JARVIS Local',
      detail: L(
        'E-commerce con pagos reales · agente de IA local',
        'E-commerce with real payments · local AI agent',
      ),
      kind: 'project',
      start: '2026-02',
      end: 'now',
    },
    {
      title: 'Politécnico Grancolombiano',
      role: L('Ingeniería de Software', 'Software Engineering'),
      detail: L('Requisitos de grado culminados', 'Degree requirements completed'),
      kind: 'education',
      start: '2026-10',
      end: '2026-10',
    },
    {
      title: 'Buen Data',
      role: L('Desarrollador Junior', 'Junior Developer'),
      detail: 'Moodle · PHP · JavaScript · Python',
      kind: 'work',
      start: '2026-12',
      end: 'now',
    },
  ] as readonly RawTimelineEntry[],

  education: {
    stats: [
      { value: '93', label: L('certificados', 'certificates') },
      { value: L('+1.500', '1,500+'), label: L('horas de formación', 'hours of training') },
      { value: '6', label: L('instituciones', 'institutions') },
      { value: '2', label: L('carreras de educación superior', 'higher-education programs') },
    ],
    degrees: [
      {
        level: L('PREGRADO', 'BACHELOR’S'),
        title: L('Ingeniería de Software', 'Software Engineering'),
        institution: 'Politécnico Grancolombiano',
        logo: 'politecnico',
        note: L('Requisitos culminados · ceremonia en 2027', 'Requirements completed · ceremony in 2027'),
      },
      {
        level: L('TECNOLOGÍA', 'TECHNOLOGIST'),
        title: L(
          'Análisis y Desarrollo de Sistemas de Información',
          'Information Systems Analysis and Development',
        ),
        institution: 'SENA',
        logo: 'sena',
        note: L('Titulado · nov. 2022', 'Graduated · Nov 2022'),
      },
      {
        level: L('RUTA', 'TRACK'),
        title: L('Desarrollo Web Full Stack', 'Full Stack Web Development'),
        institution: 'Platzi',
        icon: 'platzi',
        note: L('Carrera completa · 2020 – 2025', 'Full track · 2020 – 2025'),
      },
      {
        level: 'BOOTCAMP',
        title: L('Desarrollo Web Full Stack', 'Full Stack Web Development'),
        institution: 'Talento Tech Bogotá · MinTIC',
        logo: 'talento-tech',
        note: L('159 horas · ago. 2024', '159 hours · Aug 2024'),
      },
    ] as readonly RawDegree[],
    certificates: [
      {
        id: 'sena-tecnologo-adsi',
        title: L(
          'Tecnólogo en Análisis y Desarrollo de Sistemas de Información',
          'Technologist in Information Systems Analysis and Development',
        ),
        issuer: 'SENA',
        meta: L('Título de tecnólogo · nov 2022', 'Technologist degree · Nov 2022'),
      },
      {
        id: 'talento-tech-full-stack',
        title: L('Bootcamp Desarrollo Web Full Stack', 'Full Stack Web Development Bootcamp'),
        issuer: 'TALENTO TECH · MINTIC',
        meta: L('159 horas · ago 2024', '159 hours · Aug 2024'),
      },
      {
        id: 'itcertificate-full-stack',
        title: 'Full Stack Developer Certified Specialist',
        issuer: 'ITCERTIFICATE',
        meta: L('Certificación · oct 2024', 'Certification · Oct 2024'),
      },
      {
        id: 'itcertificate-back-end',
        title: 'Back End Developer Certified Professional',
        issuer: 'ITCERTIFICATE',
        meta: L('Certificación · oct 2024', 'Certification · Oct 2024'),
      },
      {
        id: 'ibm-git-github',
        title: L('Fundamentos de Git y GitHub', 'Git and GitHub Fundamentals'),
        issuer: 'IBM SKILLSBUILD',
        meta: L('5 horas · oct 2026', '5 hours · Oct 2026'),
        isNew: true,
      },
      {
        id: 'platzi-react',
        title: L('Curso de React.js', 'React.js Course'),
        issuer: 'PLATZI',
        meta: L('25 horas · nov 2023', '25 hours · Nov 2023'),
      },
    ] as readonly RawCertificate[],
  },
};

export type Profile = Localized<typeof raw>;
export type Link = Profile['links'][number];
export type StackRow = Profile['stack'][number];
export type Project = Profile['projects'][number];
export type Experience = Profile['experience'][number];
export type LiveSite = Profile['live'][number];
export type TimelineEntry = Profile['timeline'][number];
export type Degree = Profile['education']['degrees'][number];
export type Certificate = Profile['education']['certificates'][number];

export function getProfile(lang: Lang): Profile {
  return localize(raw, lang);
}
