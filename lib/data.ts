// ─────────────────────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES IN THIS FILE.
//  Change text, links, projects and experience here; the components read it.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: "Jacob Slojkowski",
  firstName: "Jacob",
  initials: "JS",
  title: "Data Platform Engineer",
  focus: "Microsoft Fabric · Power BI · SQL Server BI",
  location: "Kraków, Poland",
  timeZone: "Europe/Warsaw",
  email: "slojkowski33@gmail.com",
  linkedin: "https://www.linkedin.com/in/jacob-slojkowski-617411145/",
  github: "https://github.com/Fewakes",
  // CV files in public/. MyCV.pdf is the English CV (main button), MyCV-PL.pdf the Polish one.
  // Replace a file with the same name to update it.
  cvUrl: "/MyCV.pdf",
  cvUrlPl: "/MyCV-PL.pdf",
  photoUrl: "https://i.ibb.co/67kg94j8/IMG-7736.jpg",
  // Used for SEO and link previews. Change it if your domain is different.
  url: "https://jacobslojkowski.org",
  employer: "LTM",
  employerNote: "formerly LTIMindtree",
  description:
    "Data Platform Engineer in Kraków specialising in Microsoft Fabric, Power BI and SQL Server BI (Analysis Services, Reporting Services, Power BI Report Server), with the full-stack skills to build the apps on top.",
};

export const links = [
  { name: "Home", hash: "#home" },
  { name: "About", hash: "#about" },
  { name: "Expertise", hash: "#expertise" },
  { name: "Toolkit", hash: "#toolkit" },
  { name: "Work", hash: "#work" },
  { name: "Experience", hash: "#experience" },
  { name: "Contact", hash: "#contact" },
] as const;

// ── Hero ─────────────────────────────────────────────────────────────────────

export const heroFocus = [
  "Microsoft Fabric",
  "Power BI",
  "Analysis Services",
  "Reporting Services",
  "Fabric Data Factory",
  "DAX & Power Query",
  "T-SQL",
] as const;

export const heroStats = [
  { value: 7, suffix: "", label: "Microsoft data & BI products I support" },
  { value: 6, suffix: "+", label: "full-stack apps designed and shipped" },
  { value: 3, suffix: "", label: "countries worked in: UK, Qatar, Poland" },
];

export const marqueeRows: string[][] = [
  [
    "Microsoft Fabric",
    "Power BI",
    "DAX",
    "Power Query (M)",
    "T-SQL",
    "SSAS Tabular",
    "Azure Analysis Services",
    "SSRS",
    "Power BI Report Server",
    "Data Factory",
    "Dataflows Gen2",
    "OneLake",
    "Lakehouse",
    "Warehouse",
    "Direct Lake",
  ],
  [
    "PySpark",
    "Spark SQL",
    "Python",
    "Star-schema modelling",
    "XMLA endpoint",
    "DAX Studio",
    "Tabular Editor",
    "SQL Server",
    "PostgreSQL",
    "TypeScript",
    "React",
    "Next.js",
    "Supabase",
    "Node.js",
    "CI/CD",
  ],
];

// ── Approach (3D scroll story) ───────────────────────────────────────────────

export const dataStory = [
  {
    step: "01",
    title: "Ingest the mess",
    body: "Rows from SQL Server, APIs, files and event streams: duplicated, late and inconsistent. Every real data platform starts here.",
    tags: ["Data Factory", "Pipelines", "Dataflows Gen2"],
  },
  {
    step: "02",
    title: "Refine it in layers",
    body: "Bronze keeps the raw copy, silver cleans and conforms it, gold makes it business-ready. Delta tables in OneLake.",
    tags: ["OneLake", "Lakehouse", "Delta", "PySpark"],
  },
  {
    step: "03",
    title: "Model it as a star",
    body: "A fact table at the centre, dimensions around it, measures in DAX and security in RLS. Fast because it is shaped right.",
    tags: ["Semantic model", "DAX", "RLS", "Direct Lake"],
  },
  {
    step: "04",
    title: "Deliver decisions",
    body: "Reports that answer the question, refresh on time and stay correct, from interactive Power BI to pixel-perfect paginated reports.",
    tags: ["Power BI", "Paginated reports", "Report Server"],
  },
];

// ── About ────────────────────────────────────────────────────────────────────

export const aboutStatement: { text: string; em?: boolean; accent?: boolean }[] = [
  { text: "I've seen data from every side: as the" },
  { text: "operations lead", em: true },
  { text: "who needed answers, the" },
  { text: "analyst", em: true },
  { text: "who built the reports, the" },
  { text: "developer", em: true },
  { text: "who shipped the apps, and now the" },
  { text: "engineer", em: true },
  { text: "who keeps enterprise data platforms" },
  { text: "fast, correct and trusted.", accent: true },
];

export const lenses = [
  {
    icon: "ops",
    kicker: "The operator",
    title: "I know what a KPI has to answer",
    body: "Before data was my job, I coordinated a 150-driver nationwide fleet and managed Jaguar Land Rover's event fleet. I've been the stakeholder waiting for the report, so I build for the decision, not the dashboard.",
  },
  {
    icon: "analyst",
    kicker: "The analyst & teacher",
    title: "Statistics, made simple",
    body: "A master's in Data Analysis, Power BI reporting that moved delivery-time and fleet-utilisation KPIs, then 18 months teaching statistics in Doha: regression, ANOVA and hypothesis testing.",
  },
  {
    icon: "engineer",
    kicker: "The engineer",
    title: "Platforms, from the inside",
    body: "Full-time on the internals of Microsoft Fabric, Power BI and SQL Server BI: how models refresh, scale and break. I also build full-stack React and Next.js apps on Postgres backends.",
  },
] as const;

export const offTheClock =
  "Off the clock: complex strategy board games (the heavier the rulebook, the better), Formula 1 and karting.";

// ── Expertise: current role ──────────────────────────────────────────────────

export const currentRole = {
  title: "Consultant / Software Engineer",
  domain: "Microsoft Data Platform",
  company: "LTM",
  companyNote: "formerly LTIMindtree",
  location: "Kraków, Poland",
  since: "Aug 2026",
  summary:
    "Full-time and exclusively on Microsoft's BI and data-integration stack. I own complex technical cases end to end, from first triage to proven root cause, for enterprise customers worldwide, and I work alongside senior escalation and product engineering teams when an issue goes deep.",
};

export const platformProducts = [
  {
    code: "FABRIC",
    name: "Microsoft Fabric",
    scope:
      "Lakehouse, Warehouse, OneLake and capacities: the unified analytics platform end to end.",
    tone: "teal",
  },
  {
    code: "DI",
    name: "Fabric Data Integration",
    scope: "Data Factory pipelines, Dataflows Gen2, copy jobs, gateways and connectivity.",
    tone: "cyan",
  },
  {
    code: "PBI",
    name: "Power BI",
    scope: "Semantic models, DAX, refresh, performance, security and sharing.",
    tone: "amber",
  },
  {
    code: "PBIRS",
    name: "Power BI Report Server",
    scope: "On-premises Power BI: deployment, upgrades and scheduled refresh.",
    tone: "amber",
  },
  {
    code: "SSRS",
    name: "SQL Server Reporting Services",
    scope: "Paginated reports, data sources, subscriptions and deployment.",
    tone: "rose",
  },
  {
    code: "SSAS",
    name: "SQL Server Analysis Services",
    scope: "Tabular & Multidimensional models, processing, DAX and MDX.",
    tone: "violet",
  },
  {
    code: "AAS",
    name: "Azure Analysis Services",
    scope: "Cloud tabular models, scale-out, XMLA connectivity and migration paths.",
    tone: "cyan",
  },
] as const;

export const coverage = [
  { label: "Cloud", products: "Fabric, Power BI, Azure Analysis Services" },
  { label: "On-premises", products: "SSAS, SSRS, Power BI Report Server" },
  { label: "Hybrid", products: "Gateways, connectivity, migrations" },
];

export const troubleshootAreas = [
  "DAX & query performance",
  "VertiPaq & storage modes",
  "Refresh & gateway failures",
  "Connectivity & authentication",
  "Data modelling & RLS",
  "Capacity & throttling",
  "Pipeline & Dataflow failures",
  "Query folding",
  "Paginated reports & subscriptions",
  "Processing & partitions",
  "Upgrades & migrations",
];

export const caseProcess = [
  {
    step: "01",
    title: "Triage",
    body: "Scope the impact. Capture the environment, timeline, timestamps and activity IDs.",
  },
  {
    step: "02",
    title: "Reproduce",
    body: "Rebuild the scenario in a lab and isolate one variable at a time.",
  },
  {
    step: "03",
    title: "Root cause",
    body: "Traces, logs, DMVs and query plans. Evidence, not guesses.",
  },
  {
    step: "04",
    title: "Resolve",
    body: "A fix, a workaround, or an engineering escalation with a clean repro.",
  },
  {
    step: "05",
    title: "Prevent",
    body: "Document the pattern and harden the design so it doesn't come back.",
  },
];

// ── Toolkit ──────────────────────────────────────────────────────────────────

export const toolkit = [
  {
    id: "fabric",
    title: "Microsoft Fabric",
    blurb: "End-to-end analytics on one lake, from ingestion to the semantic model.",
    wide: true,
    items: [
      "OneLake",
      "Lakehouse",
      "Warehouse",
      "Data Factory pipelines",
      "Dataflows Gen2",
      "Notebooks (PySpark)",
      "Direct Lake",
      "Deployment pipelines",
      "Capacity admin",
    ],
  },
  {
    id: "powerbi",
    title: "Power BI & semantic models",
    blurb: "Models that are fast, correct and secure.",
    wide: false,
    items: [
      "DAX",
      "Power Query (M)",
      "Star schemas",
      "RLS / OLS",
      "Incremental refresh",
      "Composite & DirectQuery",
      "Calculation groups",
      "Performance tuning",
    ],
  },
  {
    id: "sqlbi",
    title: "SQL Server BI",
    blurb: "The enterprise BI workhorses.",
    wide: false,
    items: [
      "SSAS Tabular",
      "SSAS Multidimensional",
      "Azure Analysis Services",
      "SSRS",
      "Power BI Report Server",
      "XMLA / TMSL",
      "MDX",
    ],
  },
  {
    id: "engineering",
    title: "SQL & data engineering",
    blurb: "Moving and shaping data reliably.",
    wide: false,
    items: [
      "T-SQL",
      "Query tuning",
      "ETL / ELT",
      "Medallion architecture",
      "PostgreSQL",
      "Python & pandas",
      "PySpark / Spark SQL",
    ],
  },
  {
    id: "diagnostics",
    title: "Diagnostics",
    blurb: "Finding the real root cause, fast.",
    wide: false,
    items: [
      "DAX Studio",
      "Tabular Editor",
      "VertiPaq Analyzer",
      "Profiler & XEvents",
      "SSMS",
      "Performance Analyzer",
      "Fiddler & HAR traces",
      "Repro labs",
    ],
  },
  {
    id: "product",
    title: "Product engineering",
    blurb: "I build the apps on top of the data, too.",
    wide: true,
    items: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Supabase",
      "Tailwind CSS",
      "PWA & offline (IndexedDB)",
      "End-to-end testing",
      "CI/CD",
      "Vercel & Cloudflare",
    ],
  },
  {
    id: "analytics",
    title: "Analytics & statistics",
    blurb: "The maths behind the measures.",
    wide: false,
    items: [
      "Regression",
      "ANOVA",
      "Hypothesis testing",
      "Excel (advanced)",
      "R",
      "KPI design",
      "Data storytelling",
    ],
  },
] as const;

// ── Work ─────────────────────────────────────────────────────────────────────

export type ProjectVisualKind = "booking" | "fitness" | "finance";

export type FeaturedProject = {
  id: string;
  index: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  status: string;
  visual: ProjectVisualKind;
  // Optional real screenshot (e.g. "/projects/gryf.png" in /public). Replaces the illustration.
  image?: string;
  // Optional set of real phone screenshots, shown as an interactive carousel instead of the illustration.
  screens?: { src: string; label: string }[];
  liveUrl?: string;
  codeUrl?: string;
};

export const featuredProjects: FeaturedProject[] = [
  {
    id: "counselling",
    index: "01",
    title: "Counselling Practice Platform",
    category: "Booking platform · Private practice",
    summary:
      "A booking platform for a private counselling practice working with clients in Qatar, the UK and Poland. Clients book online, and the practice runs from a secure staff area with per-country views, private notes and live stats.",
    highlights: [
      "Online booking for clients across three countries",
      "Secure staff area with per-country tabs and private session notes",
      "Practice overview with booking stats and charts",
      "Transactional email and a Postgres backend",
    ],
    stack: ["Next.js 15", "TypeScript", "Supabase", "PostgreSQL", "Resend", "Vercel"],
    status: "Live",
    visual: "booking",
    // liveUrl: "https://…",
  },
  {
    id: "gryf",
    index: "02",
    title: "Gryf",
    category: "Fitness · Offline-first PWA",
    summary:
      "A free, bilingual (EN / PL) training app for the gym and for running that keeps working with no signal and syncs when it can. Built like production software: no lost sets, resilient local storage and an end-to-end suite that runs in CI.",
    highlights: [
      "Workout logging with sets, reps, RIR and a rest timer, plus an exercise library with muscle maps and technique cues",
      "Progress analytics: total weight lifted, estimated 1RM and hard sets per muscle",
      "GPS run tracking, training plans from 5 km upwards and a training calendar",
      "Offline-first with a durable write queue, so no set is ever lost, and 32 end-to-end tests in CI",
    ],
    stack: ["React", "Vite", "Supabase", "IndexedDB", "PWA", "Cloudflare Pages"],
    status: "Live",
    visual: "fitness",
    screens: [
      { src: "/projects/gryf/today.png", label: "Today" },
      { src: "/projects/gryf/workout.png", label: "Workout logging" },
      { src: "/projects/gryf/exercise.png", label: "Exercise guide" },
      { src: "/projects/gryf/progress.png", label: "Progress" },
      { src: "/projects/gryf/running.png", label: "Running" },
      { src: "/projects/gryf/calendar.png", label: "Calendar" },
    ],
    // The GitHub repo is private, so there is no Source button. Add codeUrl here if you make it public.
  },
  {
    id: "finance",
    index: "03",
    title: "Finance Tracker",
    category: "Personal finance · Banking analytics",
    // TODO(Jacob): add highlights, stack and a link once you share the details.
    summary:
      "A banking and personal-finance tracking application in active use. Accounts, transactions and spending in one place, with the analytics to see where the money actually goes.",
    highlights: [],
    stack: [],
    status: "Live",
    visual: "finance",
  },
];

export const earlierProjects = [
  {
    title: "Rootly",
    description:
      "Contact-relationship manager for professionals: tagging, grouping, filtering and an activity log for every relationship.",
    tags: ["React", "TypeScript", "Supabase", "shadcn/ui", "Zod", "Recharts"],
    imageUrl: "/thumbnails/Rootly.png",
    videoId: "1118468552",
  },
  {
    title: "The Wild Oasis · Staff",
    description:
      "Internal hotel-management system: bookings, cabins, check-ins, payment verification and an operations dashboard.",
    tags: ["Next.js", "Auth.js", "Server Actions", "Supabase"],
    imageUrl: "/thumbnails/TheWildOasis_CMR.png",
    videoId: "1118471674",
  },
  {
    title: "The Wild Oasis · Guests",
    description:
      "Guest-facing booking site: real-time availability, reservations, personal notes and self-service management.",
    tags: ["React", "React Query", "Redux", "Styled Components", "Supabase"],
    imageUrl: "/thumbnails/TheWildOasis_Guest.png",
    videoId: "1118471664",
  },
];

// ── Experience ───────────────────────────────────────────────────────────────

export type ExperienceRole = {
  title: string;
  period?: string;
  note?: string;
  points: string[];
};

export type ExperienceItem = {
  org: string;
  orgNote?: string;
  location: string;
  period: string;
  kind: "work" | "education";
  type: string;
  current?: boolean;
  roles: ExperienceRole[];
  tags?: string[];
};

export const experience: ExperienceItem[] = [
  {
    org: "LTM",
    orgNote: "formerly LTIMindtree",
    location: "Kraków, Poland",
    period: "Aug 2026 — Present",
    kind: "work",
    type: "Full-time",
    current: true,
    roles: [
      {
        title: "Consultant / Software Engineer, Microsoft Data Platform",
        points: [
          "Dedicated to Microsoft Fabric, Power BI, Power BI Report Server, SSRS, SSAS and Azure Analysis Services, plus Fabric data integration.",
          "Root-cause analysis of semantic-model performance, DAX, data modelling, refresh, connectivity and pipeline failures at enterprise scale.",
          "Reproduce complex customer scenarios in lab environments. Escalate product-level issues with clean, evidence-based repros.",
        ],
      },
    ],
    tags: ["Fabric", "Power BI", "SSAS", "AAS", "SSRS", "PBIRS", "Data Factory"],
  },
  {
    org: "GEMS American Academy Qatar",
    location: "Doha, Qatar",
    period: "Jul 2024 — Dec 2025",
    kind: "work",
    type: "Full-time",
    roles: [
      {
        title: "Statistics & Data Analysis Lecturer",
        points: [
          "Taught statistics and data analysis in the American curriculum: regression, analysis of variance and hypothesis testing.",
          "Prepared students for midterm exams and turned complex analysis into practical skills with Excel, Python and R.",
        ],
      },
    ],
    tags: ["Statistics", "Python", "R", "Excel"],
  },
  {
    org: "Pretty Estimate Ltd",
    location: "London, UK · Remote",
    period: "Jan 2023 — Dec 2025",
    kind: "work",
    type: "Freelance",
    roles: [
      {
        title: "Software Developer (React · Next.js), Freelance",
        points: [
          "Built and maintained web applications for a B2B start-up in automated quotations.",
          "Shipped scalable front-ends with React, Next.js, Redux and Tailwind, and used product data to drive improvements.",
        ],
      },
    ],
    tags: ["React", "Next.js", "Redux", "Tailwind"],
  },
  {
    org: "pladis Global",
    location: "Ashby-de-la-Zouch, UK",
    period: "May 2022 — Jul 2024",
    kind: "work",
    type: "Full-time · promoted",
    roles: [
      {
        title: "Logistical Data Analyst",
        period: "Jan 2024 — Jul 2024",
        note: "Promoted · Remote",
        points: [
          "Turned raw operational data into Power BI reporting for a nationwide logistics operation.",
          "Recommendations that improved delivery times, cut empty miles and raised trailer utilisation at no extra cost.",
          "Designed and maintained the SQL database behind the reporting.",
        ],
      },
      {
        title: "Transport & Fleet Coordinator",
        period: "May 2022 — Jan 2024",
        points: [
          "Coordinated a 150-driver fleet as the primary contact for drivers and customers.",
          "Used data to optimise nationwide transport: efficiency, customer satisfaction and fleet utilisation.",
        ],
      },
    ],
    tags: ["Power BI", "SQL", "Excel", "KPIs"],
  },
  {
    org: "Manheim UK",
    location: "Bruntingthorpe, UK",
    period: "Jan 2021 — Jun 2022",
    kind: "work",
    type: "Full-time",
    roles: [
      {
        title: "Fleet & Process Manager, Jaguar Land Rover",
        points: [
          "Managed Jaguar Land Rover's demonstration and event fleet for high-profile events such as Wimbledon and major race meetings.",
          "Designed the vehicle-preparation process, led a rapid-turnaround team and analysed vehicle- and key-tracking data.",
        ],
      },
    ],
    tags: ["Operations", "Process design", "Leadership"],
  },
  {
    org: "Manchester Metropolitan University",
    location: "Manchester, UK",
    period: "2015 — 2019",
    kind: "education",
    type: "Education",
    roles: [
      {
        title: "Master's degree, Data Analysis",
        period: "2019",
        points: [],
      },
      {
        title: "BA (Hons) International Business Management",
        period: "2015 — 2018",
        points: [],
      },
    ],
  },
];

// Add Microsoft certifications here when you have them (e.g. PL-300, DP-600, DP-700).
// The section appears automatically once this list is not empty.
export const certifications: { name: string; issuer: string; year?: string; url?: string }[] = [];

// ── Contact & legal ──────────────────────────────────────────────────────────

export const contactIntro =
  "Open to conversations about data platforms, Fabric and Power BI, analytics engineering, or a product that needs both the data and the code.";

export const legal = {
  trademarks:
    "Microsoft, Microsoft Fabric, Power BI, SQL Server and Azure are trademarks of the Microsoft group of companies. Other names may be trademarks of their respective owners.",
  personal:
    "This is a personal site. Views are my own and do not represent my employer or its clients.",
};
