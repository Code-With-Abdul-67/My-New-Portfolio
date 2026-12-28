/**
 * Single source of truth for Abdul Baseer's portfolio.
 * 100% real personal engineering identity, projects, playbook, lab tools, setup, and links.
 */

export const PROFILE = {
  firstName: 'ABDUL',
  lastName: 'BASEER',
  displayName: 'Abdul Baseer',
  role: 'Platform Support Engineer & Full Stack Developer',
  roleShort: 'Full-Stack Engineering · IT Operations',
  location: 'Karachi, PK',
  timezone: 'PKT (UTC+5)',
  email: 'codewithabdul67@gmail.com',
  github: 'https://github.com/Code-With-Abdul-67',
  githubHandle: 'Code-With-Abdul-67',
  linkedin: 'https://www.linkedin.com/in/muhammad-abdul-baseer-08421b25b/',
  resume: '/resume.pdf',
  status: 'Open for work',
  bio: 'Full stack developer and platform support engineer in Karachi. I build fast modern web apps with Next.js, React, and PostgreSQL — and keep the cloud systems behind them running.',
  current: {
    label: 'Currently',
    value: 'Platform Support @ Quickstart',
    detail: 'Jr. Platform Support Specialist · Quickstart Technologies',
  },
  contactNote:
    "Open to freelance builds, technical collaborations, and full-time engineering roles. Let's build something sharp.",
} as const

/** Clean 6-item primary top dock navigation */
export const NAV_LINKS = [
  { id: 'hero', label: 'Home', href: '#hero' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'lab', label: 'Lab', href: '#lab' },
  { id: 'experience', label: 'Journey', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const

/** Complete 11-section index for the global ⌘K Command Palette */
export const ALL_SECTIONS = [
  { id: 'hero', label: 'Home · 3D Keyboard Hero', href: '#hero' },
  { id: 'about', label: 'About · Engineering Manifesto', href: '#about' },
  { id: 'work', label: 'Selected Work · 05 Builds', href: '#work' },
  { id: 'capabilities', label: 'Capabilities · Hardware Patchbay', href: '#capabilities' },
  { id: 'process', label: 'Engineering Playbook · How I Ship', href: '#process' },
  { id: 'lab', label: 'Interactive Lab · OSINT, DNS & Tokens', href: '#lab' },
  { id: 'craft', label: 'Craft & Toolchain · 15-Key PBT Deck', href: '#craft' },
  { id: 'experience', label: 'Career Journey · Quickstart, Freelance, Aptech', href: '#experience' },
  { id: 'setup', label: 'The Bench & Rig · PC, Dev & Ops Spec', href: '#setup' },
  { id: 'telemetry', label: 'Build Telemetry · Open-Source & GitHub', href: '#telemetry' },
  { id: 'contact', label: 'Contact · Direct Signal', href: '#contact' },
] as const

export const HERO_METRICS = [
  { value: '05', label: 'Live & CLI Projects' },
  { value: '03+', label: 'Yrs Building' },
  { value: '16+', label: 'Tools & Design' },
] as const

export const MANIFESTO_SEGMENTS: readonly { text: string; accent?: boolean }[] = [
  { text: 'Most developers stop at the browser.' },
  { text: 'Most ops engineers never touch graphic design.' },
  { text: 'I bridge all three —', accent: true },
  { text: 'crafting bold brand visuals & graphic design alongside' },
  { text: 'Next.js, PostgreSQL & Gemini AI,', accent: true },
  { text: 'while keeping the cloud platforms, identity systems, and Linux tooling behind them' },
  { text: 'rock-solid.', accent: true },
]

export interface Project {
  slug: string
  index: string
  title: string
  category: string
  description: string
  tech: string[]
  live?: string
  code?: string
  image?: string
  kind: 'web' | 'cli'
  terminalScript?: string[]
}

export const PROJECTS: Project[] = [
  {
    slug: 'ai-resume-analyzer',
    index: '01',
    title: 'AI Resume Analyzer',
    category: 'AI Integrated Tool',
    description:
      'Analyzes resumes against job descriptions using Google Gemini AI — delivering match scores, missing skills, and tailored improvements.',
    tech: ['Next.js', 'Gemini AI', 'Prisma', 'PostgreSQL'],
    live: 'https://ai-resume-analayzer-iota.vercel.app/',
    code: 'https://github.com/Code-With-Abdul-67/AI-Resume-Analayzer',
    kind: 'web',
  },
  {
    slug: 'next-notes',
    index: '02',
    title: 'Next Notes',
    category: 'Full Stack + AI',
    description:
      'Full stack notes workspace built on Next.js, PostgreSQL, and Prisma with built-in Gemini AI writing & summary tools.',
    tech: ['Next.js', 'PostgreSQL', 'Prisma', 'Gemini AI'],
    live: 'https://next-notes-sable.vercel.app/',
    image: '/images/work/next-notes.webp',
    kind: 'web',
  },
  {
    slug: 'next-weather',
    index: '03',
    title: 'Next Weather',
    category: 'Web Application',
    description:
      'Clean live forecast web application powered by Next.js, Tailwind CSS, and the OpenWeatherMap API.',
    tech: ['Next.js', 'Tailwind CSS', 'OpenWeatherMap API'],
    live: 'https://next-weather-sable.vercel.app/',
    image: '/images/work/next-weather.webp',
    kind: 'web',
  },
  {
    slug: 'phonsint',
    index: '04',
    title: 'PhonSint',
    category: 'Python OSINT Tool',
    description:
      'Open source intelligence (OSINT) phone lookup and carrier footprinting tool engineered in Python 3.',
    tech: ['Python 3', 'OSINT', 'CLI'],
    code: 'https://github.com/Code-With-Abdul-67/PhonSint',
    kind: 'cli',
    terminalScript: [
      '$ python3 phonsint.py --target +92-300-XXXXXXX --lookup',
      '[+] Loading carrier & regional prefix tables...',
      '[+] Valid E.164 :: Country: Pakistan (PK) · TZ: Asia/Karachi',
      '[+] Carrier signature: Jazz / Mobilink GSM · Line: Mobile',
      '[+] Running public OSINT footprint modules (4/4)...',
      '[ok] Report exported -> ./reports/phonsint_audit.json (0.42s)',
    ],
  },
  {
    slug: 'net-switch',
    index: '05',
    title: 'Net Switch',
    category: 'Linux CLI Utility',
    description:
      'Fast Bash command-line utility for switching network profiles, DNS resolvers, and interfaces cleanly on Linux.',
    tech: ['Bash', 'Linux', 'Networking'],
    code: 'https://github.com/Code-With-Abdul-67/Net-Switch',
    kind: 'cli',
    terminalScript: [
      '$ sudo ./net-switch --profile ops-vlan --iface wlan0',
      '[*] Backing up active resolv.conf & gateway route...',
      '[*] Flushing stale DHCP lease on wlan0 (192.168.1.44)',
      '[*] Applying static profile [ops-vlan] + DNS resolvers',
      '[+] Link UP :: 10.24.0.18/24 · Latency 6.4ms · 0% loss',
      '[ok] Network profile switched cleanly.',
    ],
  },
]

export interface NetSwitchProfile {
  id: string
  label: string
  iface: string
  ip: string
  dns: string
  latency: string
  lines: string[]
}

export const NET_SWITCH_PROFILES: readonly NetSwitchProfile[] = [
  {
    id: 'ops-vlan',
    label: 'ops-vlan',
    iface: 'wlan0',
    ip: '10.24.0.18/24',
    dns: '1.1.1.1 · 9.9.9.9',
    latency: '6.4ms',
    lines: [
      '$ sudo ./net-switch --profile ops-vlan --iface wlan0',
      '[*] Backing up active resolv.conf & gateway route...',
      '[*] Flushing stale DHCP lease on wlan0 (192.168.1.44)',
      '[*] Applying static profile [ops-vlan] + hardened DNS',
      '[+] Link UP :: 10.24.0.18/24 · Latency 6.4ms · 0% loss',
      '[ok] Network profile switched cleanly.',
    ],
  },
  {
    id: 'home-dhcp',
    label: 'home-dhcp',
    iface: 'eth0',
    ip: '192.168.100.12/24',
    dns: '192.168.100.1',
    latency: '3.1ms',
    lines: [
      '$ sudo ./net-switch --profile home-dhcp --iface eth0',
      '[*] Releasing static VLAN bind on wlan0...',
      '[*] Requesting fresh DHCP lease on eth0 via dhclient',
      '[*] Bound 192.168.100.12/24 via gateway 192.168.100.1',
      '[+] Link UP :: 1000Mb/s Full Duplex · Latency 3.1ms',
      '[ok] Restored default home routing table.',
    ],
  },
  {
    id: 'vpn-tun0',
    label: 'vpn-tun0',
    iface: 'tun0',
    ip: '172.16.42.9/24',
    dns: '10.8.0.1 (DoT)',
    latency: '21.8ms',
    lines: [
      '$ sudo ./net-switch --profile vpn-tun0 --iface tun0',
      '[*] Bringing up encrypted tunnel interface [tun0]...',
      '[*] Locking killswitch firewall rules (iptables/ufw)',
      '[*] Routing DNS exclusively over 10.8.0.1 (zero leak)',
      '[+] Tunnel UP :: 172.16.42.9/24 · Latency 21.8ms',
      '[ok] Isolated lab VPN profile active.',
    ],
  },
] as const

export interface CapabilityPatch {
  index: string
  slug: string
  tag: string
  title: string
  summary: string
  deliverables: string[]
  tools: string[]
  leadValue: string
}

export const CAPABILITY_PATCHES: readonly CapabilityPatch[] = [
  {
    index: '01',
    slug: 'fullstack',
    tag: 'WEB APPS',
    title: 'Full-Stack Products',
    summary:
      'End-to-end web applications engineered on Next.js, React, TypeScript, Prisma ORM, and PostgreSQL — fast, responsive, and built for real production loads.',
    deliverables: ['Next.js App Router', 'PostgreSQL + Prisma', 'NextAuth Sessions', 'Vercel CI/CD'],
    tools: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind'],
    leadValue: 'Full-Stack Build',
  },
  {
    index: '02',
    slug: 'gemini-ai',
    tag: 'AI PIPELINES',
    title: 'Gemini AI Workflows',
    summary:
      'Practical LLM integrations powered by Google Gemini API — structured JSON scoring, document analysis, smart summaries, and dependable prompt validation.',
    deliverables: ['Structured AI Output', 'Resume & Doc Analysis', 'Streaming UX', 'Latency Tuning'],
    tools: ['Gemini API', 'Node.js', 'Prisma', 'Zod / TS'],
    leadValue: 'AI Integration',
  },
  {
    index: '03',
    slug: 'ui-brand',
    tag: 'GRAPHIC & UI',
    title: 'Graphic & UI Design',
    summary:
      'High-impact graphic designing, custom vector brand logos, editorial posters, social creatives, and tactile Figma UI systems built to make products unmistakable.',
    deliverables: [
      'Brand & Logo Identities',
      'Posters & Social Graphics',
      'Figma UI Design Systems',
      'Dual-Theme Visual Kits',
    ],
    tools: ['Photoshop', 'Illustrator', 'Figma', 'Canva'],
    leadValue: 'Graphic Design',
  },
  {
    index: '04',
    slug: 'platform-ops',
    tag: 'CLOUD OPS',
    title: 'Platform Operations',
    summary:
      'Hands-on enterprise platform support covering JIRA incident workflows, Okta SSO identity troubleshooting, AWS lab environments, and root-cause reliability.',
    deliverables: ['JIRA SLA Triage', 'Okta SSO Recovery', 'AWS Lab Diagnostics', 'Runbook Hygiene'],
    tools: ['JIRA', 'Okta', 'AWS', 'IronCircle'],
    leadValue: 'Platform Support / Ops',
  },
  {
    index: '05',
    slug: 'security-cli',
    tag: 'SEC & CLI',
    title: 'Security & Linux CLI',
    summary:
      'Custom Python OSINT tooling, Bash network profile utilities, Wi-Fi/network hygiene audits, and scriptable automation built for Linux power workflows.',
    deliverables: ['Python OSINT Tools', 'Bash Network Utils', 'DNS / VLAN Routing', 'Security Audits'],
    tools: ['Python 3', 'Bash', 'Linux', 'OSINT'],
    leadValue: 'Platform Support / Ops',
  },
  {
    index: '06',
    slug: 'custom-pc',
    tag: 'HARDWARE',
    title: 'Custom Workstation PCs',
    summary:
      'Workload-matched custom PC builds from quiet creator/dev workstations to high-refresh gaming rigs — parts spec, thermal tuning, clean cabling, and stress benchmarks.',
    deliverables: ['Parts Spec & Sourcing', 'Thermal & Airflow Plan', 'Cable Management', 'OS & Stress Tests'],
    tools: ['Workstations', 'Cooling', 'BIOS Tuning', 'Benchmarks'],
    leadValue: 'Other',
  },
] as const

export interface PlaybookStage {
  index: string
  code: string
  title: string
  subtitle: string
  description: string
  outputs: string[]
  metricLabel: string
  metricValue: string
}

export const PLAYBOOK_STAGES: readonly PlaybookStage[] = [
  {
    index: '01',
    code: 'SPEC',
    title: 'Architecture & Data Spec',
    subtitle: 'Schema, routes & constraints first',
    description:
      'Every reliable build starts before the first component — defining relational PostgreSQL models, API contracts, auth boundaries, and clear success metrics.',
    outputs: ['Prisma Schema Map', 'API Contract Spec', 'User Flow Wireframes'],
    metricLabel: 'STAGE OUTPUT',
    metricValue: 'BLUEPRINT LOCKED',
  },
  {
    index: '02',
    code: 'CRAFT',
    title: 'Tactile Interface & Motion',
    subtitle: 'Design tokens, physics & clarity',
    description:
      'Translating Figma frames into semantic Light & Dark token systems with responsive rounded geometry and GPU-composited GSAP & spring interactions.',
    outputs: ['Dual-Theme Tokens', 'Responsive Layouts', '60fps GPU Motion'],
    metricLabel: 'FRAME TARGET',
    metricValue: '60 FPS · ZERO CLS',
  },
  {
    index: '03',
    code: 'WIRE',
    title: 'Full-Stack & AI Wiring',
    subtitle: 'End-to-end TypeScript & Gemini pipelines',
    description:
      'Connecting Next.js App Router handlers, NextAuth protection, PostgreSQL queries, and structured Google Gemini AI responses with strict error handling.',
    outputs: ['Type-Safe API Routes', 'Gemini JSON Pipelines', 'Auth & Validation'],
    metricLabel: 'TYPE SAFETY',
    metricValue: 'STRICT TS · PRISMA',
  },
  {
    index: '04',
    code: 'SHIP',
    title: 'Hardened Release & Ops',
    subtitle: 'Deploy, verify & keep it fast',
    description:
      'Shipping cleanly to Vercel or Linux environments with cross-viewport visual QA, bundle code-splitting for low-end devices, and SLA-minded observability.',
    outputs: ['Code-Split Builds', 'Mobile & Desktop QA', 'Clean Handoff Docs'],
    metricLabel: 'HANDOFF',
    metricValue: 'PRODUCTION READY',
  },
] as const

export interface SetupCategory {
  index: string
  code: string
  title: string
  badge: string
  items: { label: string; value: string }[]
}

export const BENCH_SETUP: readonly SetupCategory[] = [
  {
    index: '01',
    code: 'RIG',
    title: 'Custom Workstation & PC Craft',
    badge: 'HARDWARE',
    items: [
      { label: 'Philosophy', value: 'Quiet thermals, clean cable routing & zero bloat' },
      { label: 'Input Craft', value: 'Tactile 75% mechanical layout + coiled aviator cable' },
      { label: 'Environment', value: 'Windows dev workstation + Linux Bash / CLI labs' },
      { label: 'Tuning', value: 'Custom fan curves, BIOS optimization & stress benchmarks' },
    ],
  },
  {
    index: '02',
    code: 'DEV',
    title: 'Dev & Graphic Workbench',
    badge: 'CREATIVE + CODE',
    items: [
      { label: 'Core Stack', value: 'Next.js · React 19 · TypeScript · Tailwind CSS v4' },
      { label: 'Data & AI', value: 'PostgreSQL · Prisma ORM · Google Gemini API' },
      { label: 'Graphic Design', value: 'Brand Logos · Posters · Social Kits · Photoshop / Canva' },
      { label: 'UI & Motion', value: 'Figma Systems · GSAP ScrollTrigger · Framer Motion' },
    ],
  },
  {
    index: '03',
    code: 'OPS',
    title: 'Enterprise Ops & Security Desk',
    badge: 'PRODUCTION',
    items: [
      { label: 'Incident Triage', value: 'JIRA queues, repro isolation & SLA escalations' },
      { label: 'Identity & Cloud', value: 'Okta SSO diagnostics · AWS Cloud Labs' },
      { label: 'Cyber & Labs', value: 'IronCircle environments · Python OSINT · Network hygiene' },
      { label: 'Shell Tooling', value: 'Custom Bash interface switchers & DNS hardening' },
    ],
  },
  {
    index: '04',
    code: 'NOW',
    title: 'Current Focus & Availability',
    badge: 'LIVE STATUS',
    items: [
      { label: 'Day Role', value: 'Platform Support Specialist @ Quickstart Technologies' },
      { label: 'Shipping Now', value: 'AI-integrated Next.js workspaces & tactile web UI' },
      { label: 'Base & Hours', value: 'Karachi, PK · PKT (UTC+5) · Async remote-ready' },
      { label: 'Open For', value: 'Select freelance builds, collaborations & engineering roles' },
    ],
  },
] as const

export interface RepoCard {
  name: string
  lang: string
  category: string
  summary: string
  url: string
  live?: string
}

export const GITHUB_REPOS: readonly RepoCard[] = [
  {
    name: 'AI-Resume-Analayzer',
    lang: 'TypeScript',
    category: 'Next.js · Gemini AI',
    summary: 'ATS match scoring, missing skill extraction & tailored feedback using Google Gemini.',
    url: 'https://github.com/Code-With-Abdul-67/AI-Resume-Analayzer',
    live: 'https://ai-resume-analayzer-iota.vercel.app/',
  },
  {
    name: 'PhonSint',
    lang: 'Python 3',
    category: 'OSINT · CLI',
    summary: 'Command-line phone number OSINT footprinting, carrier lookup & E.164 auditing tool.',
    url: 'https://github.com/Code-With-Abdul-67/PhonSint',
  },
  {
    name: 'Net-Switch',
    lang: 'Bash / Linux',
    category: 'Networking · CLI',
    summary: 'Clean interface, DNS resolver & static/DHCP profile switching utility for Linux.',
    url: 'https://github.com/Code-With-Abdul-67/Net-Switch',
  },
  {
    name: 'Next-Notes & Weather',
    lang: 'Next.js / PG',
    category: 'Full-Stack Web Apps',
    summary: 'Live deployed PostgreSQL + Gemini notes workspace and OpenWeatherMap forecast app.',
    url: 'https://github.com/Code-With-Abdul-67',
    live: 'https://next-notes-sable.vercel.app/',
  },
] as const

export interface ExperienceItem {
  number: string
  period: string
  shortLabel: string
  role: string
  org: string
  mode?: string
  active?: boolean
  summary: string
  bullets: string[]
  outcome: string
}

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    number: '01',
    period: 'MAR 2026 – PRESENT',
    shortLabel: 'Quickstart',
    role: 'IT Help Desk & Platform Support',
    org: 'Quickstart Technologies',
    active: true,
    summary:
      'Managing daily platform operations, incident triage, cloud diagnostics, and technical customer support across enterprise learning environments.',
    bullets: [
      'Incident management & SLA triage via JIRA',
      'Okta SSO, AWS cloud labs & IronCircle troubleshooting',
      'Cross-team service reliability & root-cause escalations',
      'Direct technical support for enterprise learners & instructors',
    ],
    outcome: 'Keeping production platforms, Okta SSO, AWS labs & IronCircle running smoothly.',
  },
  {
    number: '02',
    period: '2022 – PRESENT',
    shortLabel: 'Freelance',
    role: 'Full Stack Developer',
    org: 'Independent · Freelance',
    summary:
      'Designing and shipping end-to-end web products, AI integrations, and responsive interfaces directly for clients and personal tools.',
    bullets: [
      'Next.js, React & TypeScript full-stack architecture',
      'PostgreSQL schemas, Prisma ORM & NextAuth.js',
      'Tailwind CSS design systems & fluid motion UI',
      'Google Gemini AI integrations & production Vercel deploys',
    ],
    outcome: 'Shipped full-stack apps, Gemini AI workflows, and custom UIs with clean handoffs.',
  },
  {
    number: '03',
    period: '2025',
    shortLabel: 'Aptech',
    role: 'ACCPAI Program',
    org: 'Aptech Pakistan',
    mode: 'Onsite',
    summary:
      'Structured onsite software engineering and applied AI training spanning full-stack web architecture, relational databases, and visual design.',
    bullets: [
      'Frontend engineering & responsive UI foundations',
      'Backend development, PHP & MySQL relational systems',
      'Applied AI tooling & modern web deployment workflows',
      'Visual layout craft & design systems',
    ],
    outcome: 'Solid computer science & full-stack delivery foundation built onsite in Karachi.',
  },
]

export type StackLayer = 'frontend' | 'backend' | 'ops'

export interface StackKeycap {
  id: string
  code: string
  name: string
  layer: StackLayer
  layerLabel: string
  usage: string
  projects: string
}

export const STACK_KEYCAPS: readonly StackKeycap[] = [
  {
    id: 'nextjs',
    code: 'NXT',
    name: 'Next.js',
    layer: 'frontend',
    layerLabel: 'Frontend',
    usage: 'App Router, server actions & full-stack API routes for fast production apps.',
    projects: 'AI Resume Analyzer · Next Notes · Next Weather',
  },
  {
    id: 'react',
    code: 'RCT',
    name: 'React',
    layer: 'frontend',
    layerLabel: 'Frontend',
    usage: 'Component architecture, custom hooks & reactive state machines.',
    projects: 'All Web Apps · Interactive Portfolio',
  },
  {
    id: 'typescript',
    code: 'TS',
    name: 'TypeScript',
    layer: 'frontend',
    layerLabel: 'Frontend',
    usage: 'Strict end-to-end typing across UI props, Prisma models & API payloads.',
    projects: 'Full-Stack Builds & Production UI',
  },
  {
    id: 'tailwind',
    code: 'TW',
    name: 'Tailwind CSS',
    layer: 'frontend',
    layerLabel: 'Frontend',
    usage: 'Tokenized dual-theme systems, responsive grids & precision spacing.',
    projects: 'Next Weather · Next Notes · Portfolio',
  },
  {
    id: 'motion',
    code: 'MTN',
    name: 'Framer Motion',
    layer: 'frontend',
    layerLabel: 'Frontend',
    usage: 'Spring micro-interactions, layout transitions & tactile feedback.',
    projects: 'Interactive UI Systems · Portfolio',
  },
  {
    id: 'nodejs',
    code: 'NOD',
    name: 'Node.js / API',
    layer: 'backend',
    layerLabel: 'Backend & DB',
    usage: 'Serverless API handlers, request validation & third-party webhooks.',
    projects: 'AI Resume Analyzer · Next Notes',
  },
  {
    id: 'postgresql',
    code: 'SQL',
    name: 'PostgreSQL',
    layer: 'backend',
    layerLabel: 'Backend & DB',
    usage: 'Normalized relational data modeling for multi-user workspaces.',
    projects: 'AI Resume Analyzer · Next Notes',
  },
  {
    id: 'prisma',
    code: 'PRM',
    name: 'Prisma ORM',
    layer: 'backend',
    layerLabel: 'Backend & DB',
    usage: 'Type-safe schema migrations & clean query pipelines over Postgres.',
    projects: 'AI Resume Analyzer · Next Notes',
  },
  {
    id: 'nextauth',
    code: 'ATH',
    name: 'NextAuth.js',
    layer: 'backend',
    layerLabel: 'Backend & DB',
    usage: 'Session security, OAuth sign-in & protected route middleware.',
    projects: 'Full-Stack Authenticated Workspaces',
  },
  {
    id: 'rest',
    code: 'API',
    name: 'REST APIs',
    layer: 'backend',
    layerLabel: 'Backend & DB',
    usage: 'Clean JSON contracts, OpenWeatherMap & external cloud integrations.',
    projects: 'Next Weather · Gemini Pipelines',
  },
  {
    id: 'git',
    code: 'GIT',
    name: 'Git & GitHub',
    layer: 'ops',
    layerLabel: 'Tools & Ops',
    usage: 'Branching workflows, clean commit history & Vercel CI/CD deploys.',
    projects: 'All Open-Source & Client Repos',
  },
  {
    id: 'figma',
    code: 'FIG',
    name: 'Figma',
    layer: 'ops',
    layerLabel: 'Design & Ops',
    usage: 'Wireframing, component libraries & developer-ready visual specs.',
    projects: 'UI Prototypes & Brand Systems',
  },
  {
    id: 'graphic-design',
    code: 'GFX',
    name: 'Graphic Design',
    layer: 'ops',
    layerLabel: 'Design & Ops',
    usage: 'Custom vector logos, posters, social campaigns & editorial brand kits.',
    projects: 'Freelance Branding & Visual Design',
  },
  {
    id: 'python',
    code: 'PY3',
    name: 'Python 3',
    layer: 'ops',
    layerLabel: 'Design & Ops',
    usage: 'CLI automation, data parsers & open-source intelligence (OSINT) scripts.',
    projects: 'PhonSint OSINT Footprinter',
  },
  {
    id: 'linux',
    code: 'SH',
    name: 'Linux / Bash',
    layer: 'ops',
    layerLabel: 'Design & Ops',
    usage: 'Shell utilities, networking diagnostics, VLAN/DNS switching & labs.',
    projects: 'Net Switch · Daily Ops Workflows',
  },
  {
    id: 'gemini',
    code: 'LLM',
    name: 'Gemini AI',
    layer: 'ops',
    layerLabel: 'Design & Ops',
    usage: 'Structured JSON scoring, resume gap analysis & smart note summaries.',
    projects: 'AI Resume Analyzer · Next Notes',
  },
] as const

/** Kept for HeroCLI `stack` command compatibility */
export const STACK = [
  {
    title: 'Frontend',
    items: STACK_KEYCAPS.filter((k) => k.layer === 'frontend'),
  },
  {
    title: 'Backend & DB',
    items: STACK_KEYCAPS.filter((k) => k.layer === 'backend'),
  },
  {
    title: 'Tools & Ops',
    items: STACK_KEYCAPS.filter((k) => k.layer === 'ops'),
  },
] as const

export const PIPELINE_NODES = [
  {
    id: 'ui',
    step: '01',
    label: 'Next.js UI',
    sub: 'React · TypeScript · Tailwind',
    detail: 'Fast server-rendered views with responsive rounded surfaces and fluid 60fps transitions.',
  },
  {
    id: 'api',
    step: '02',
    label: 'API & Auth',
    sub: 'Route Handlers · NextAuth',
    detail: 'Type-safe endpoints handling session guards, input validation, and clean JSON contracts.',
  },
  {
    id: 'data',
    step: '03',
    label: 'Prisma + PG',
    sub: 'PostgreSQL Relational Store',
    detail: 'Structured migrations, indexed relational queries, and reliable multi-user persistence.',
  },
  {
    id: 'ai',
    step: '04',
    label: 'Gemini AI',
    sub: 'Structured LLM Pipelines',
    detail: 'Context-grounded scoring, resume gap analysis, and automated workspace summaries.',
  },
] as const

export const OPS_SYSTEMS = [
  { name: 'JIRA Incident Triage', detail: 'SLA tracking, repro isolation & cross-team escalations' },
  { name: 'Okta SSO & Identity', detail: 'Access provisioning, MFA diagnostics & auth recovery' },
  { name: 'AWS Cloud Labs', detail: 'Hands-on sandbox networking, EC2 & lab health checks' },
  { name: 'IronCircle & Security', detail: 'Cybersecurity lab environments, OSINT & network hygiene' },
] as const

export const LEAD_OPTIONS = [
  'Full-Stack Build',
  'Graphic Design',
  'UI Design',
  'AI Integration',
  'Full-Time Role',
  'Platform Support / Ops',
  'Other',
] as const
