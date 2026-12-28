import type { StaticImageData } from "next/image";
import type { DotPictureName } from "@/lib/dot-pictures";
import portraitCutout from "@/assets/portrait-cutout.webp";
import sysenactTeamPhoto from "@/assets/sysenact-team.jpg";

/**
 * All site copy lives here. Components only decide layout. Never add a claim,
 * number, client or tool that Minidu has not approved.
 */

export type Photo = { src: StaticImageData; alt: string };
export type Link = { label: string; href: string };

export const profile = {
  name: "Minidu Perera",
  title: "Software Engineer",
  headline: "I build and run business systems people can trust.",
  pitch: "Software engineer who ships AI-powered systems into production, working directly with the people who use them.",
  /** The words of the pitch that take the accent colour. */
  pitchHighlight: "AI-powered systems into production",
  location: "Colombo, Sri Lanka",
  email: "miniduthiranjayaiso@gmail.com",
  /** Canonical address of this site. */
  website: "https://miniduperera.tech",
  seo: {
    title: "Minidu Perera · Software Engineer · Business systems and AI · Sri Lanka",
    description:
      "Software engineer who builds and runs AI-powered business systems that people can trust. Six months on a live banking system.",
  },
  /** The same portrait with its background removed, for the hero. */
  cutout: { src: portraitCutout, alt: "Minidu Perera in a white shirt, looking to one side" } satisfies Photo,
  /** Facts from the CV. The pictures beside them are in components/home/stats.tsx. */
  stats: {
    months: { value: 6, unit: "months", text: "on-site at a bank, on a live production system, with the people who used it" },
    faster: { value: 30, suffix: "%", unit: "faster", text: "loan workflow, by replacing an Excel process" },
    tests: { value: 340, suffix: "+", unit: "automated tests", text: "on Life OS, the system I use every day" },
  },
  resume: { href: "/resume.pdf", downloadName: "Minidu-Perera-Software-Engineer-CV.pdf" },
  contact: {
    heading: "Have a system people need to rely on?",
    hello: "Say hi.",
    text: "Email me about a role or a project. I’m in Colombo (GMT+5:30) and work with teams here or remotely.",
  },
  substackHref: "https://minidu.substack.com/",
  footerLinks: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/minidu-perera-dev/" },
    { label: "GitHub", href: "https://github.com/Minidu-perara" },
    { label: "Substack", href: "https://minidu.substack.com/" },
  ] satisfies Link[],
} as const;

export const demoCaption =
  "A scripted demo with made-up data. It shows the pattern I use in Life OS: agents suggest, code checks, every change has a receipt.";

/** Sections in the main navigation, in page order. */
export const navItems = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

/** The two pieces of work the home page shows in full. */
export const selectedWork = {
  loan: {
    title: "Moving a bank’s loan process out of Excel",
    label: "SysEnact Consulting, Nov 2024 to May 2025",
    summary:
      "I built the loan-disbursement module on a bank’s live system: the officers’ screens, the input checks and the logic behind them. It replaced a spreadsheet process and made the loan workflow 30% faster.",
    stack: ["Java", "InfoBasic", "Temenos T24", "Linux"],
    link: { label: "Read the loan case study", href: "/case-studies/loan-disbursement" },
  },
  lifeOs: {
    title: "Life OS, letting AI act on real data safely",
    label: "Personal project, 2026 to present, in daily use",
    summary:
      "I designed and built a planning system where Claude agents read my live data and propose changes. The service checks every change before it is applied, keeps a receipt and can undo it. Over 340 automated tests cover it.",
    stack: ["TypeScript", "Node.js", "SQLite", "Python", "WhatsApp bot", "Claude agents"],
    link: { label: "Read the Life OS case study", href: "/case-studies/life-os" },
  },
} as const;

/** How a change reaches Life OS, in order. The home page draws these as a path. */
export const lifeOsSteps = [
  { title: "Read", text: "The service exports the context an agent is allowed to read." },
  { title: "Propose", text: "The agent writes a structured submission, such as a new event or a goal proposal." },
  { title: "Check", text: "The service validates it and applies it, or turns it away." },
  { title: "Record", text: "Each applied change gets a receipt and can be undone." },
] as const;

/**
 * Invented numbers for the Life OS charts, always labelled as sample data.
 * The real app holds personal records, so never replace these with real ones.
 */
export const lifeOsSample = {
  note: "Sample data",
  day: {
    title: "A day of proposals",
    labels: { above: "Applied", below: "Turned away by the check", earlier: "The two days before" },
    description: "Sample chart. Through a day, most changes the agents propose are applied, shown above the line. A few are turned away by the check, shown below it.",
    /** Every two hours from midnight, today first, then the two days before. */
    applied: [
      [1, 1, 2, 9, 16, 11, 8, 10, 13, 19, 24, 12, 3],
      [1, 1, 3, 7, 12, 13, 9, 7, 11, 17, 18, 10, 2],
      [0, 1, 1, 6, 9, 8, 10, 9, 8, 12, 15, 9, 2],
    ],
    turnedAway: [
      [0, 0, 0, 2, 4, 3, 1, 2, 3, 5, 6, 3, 0],
      [0, 0, 1, 1, 3, 4, 2, 1, 2, 3, 5, 2, 0],
      [0, 0, 0, 1, 2, 2, 3, 1, 1, 3, 3, 1, 0],
    ],
  },
  areas: {
    title: "What it keeps track of",
    caption: { dots: "One dot for each entry.", strands: "A thicker strand is a bigger share." },
    periods: ["This week", "This month"],
    items: [
      { name: "Notes", values: [31, 96], color: "var(--color-strand-1)" },
      { name: "Goals", values: [14, 78], color: "var(--color-strand-2)" },
      { name: "Workouts", values: [18, 52], color: "var(--color-strand-3)" },
      { name: "Job applications", values: [22, 60], color: "var(--color-strand-4)" },
    ],
  },
};

export type Quote = { text: string; credit: string };

export type Experience = {
  role: string;
  company?: string;
  /** Shown before the dates. */
  place?: string;
  period: string;
  /** What the chart in Education calls it, if not by its company or title. */
  short?: string;
  points: string[];
  photo?: Photo;
  quote?: Quote;
};

/** A client's exact words. Do not edit. */
export const clientReview: Quote = {
  text: "Amazed by the detailing Minidu did. I had not even asked for that level of detailing. Just a wonderful experience to deal with such intelligence & dedicated people.",
  credit: "Upwork client",
};

export const experience: Experience[] = [
  {
    role: "Software Engineer, business systems",
    place: "Current role",
    period: "Dec 2026 to present",
    short: "Business systems",
    points: [
      "Building an ERP-style system for a local rental business: equipment tracking, dispatch and returns, and invoicing, in Next.js and PostgreSQL.",
    ],
  },
  {
    role: "Freelance Software Engineer",
    place: "Sri Lanka, remote",
    period: "Mar 2026 to present",
    points: [
      "Tested a mobile carrier-billing subscription flow for an Upwork client: five test runs with screen-recorded bug reports. Completed with a 5-star review.",
      "Fixed a failing Shopify integration and updated the WordPress site for a local PC retailer.",
    ],
    quote: clientReview,
  },
  {
    role: "Software Engineer Intern",
    company: "SysEnact Consulting",
    place: "Colombo",
    period: "Nov 2024 to May 2025",
    points: [
      "Built a loan-disbursement module end to end on a client’s live production system, making the loan workflow 30% faster.",
      "Wrote backend logic in Java and InfoBasic on Temenos T24, learned on the job.",
      "Handled Linux server operations (SSH, SFTP, permissions, deployments) and set up Azure virtual machines and networking.",
      "Fixed live production issues with business analysts, often the same day.",
    ],
    photo: { src: sysenactTeamPhoto, alt: "The SysEnact Consulting team" },
  },
];

export type Project = { title: string; role: string; summary: string; stack: string[]; href: string; picture: DotPictureName };

export const otherProjects: Project[] = [
  {
    title: "IoT Wearable Health Monitor",
    role: "SLIIT, led a team of 5",
    summary:
      "A wearable for elderly care. I built the fall and anomaly detection models and the data pipeline. Over 95% fall-detection accuracy.",
    stack: ["Python", "scikit-learn", "MQTT", "Arduino", "MERN"],
    href: "/case-studies/iot-wearable-health-monitor",
    picture: "watch",
  },
  {
    title: "Edge-based Smart Waste Monitoring",
    role: "SLIIT final-year research",
    summary: "Two sensor nodes that change how often they report as a bin fills. Research paper in progress.",
    stack: ["ESP32", "ESP8266", "MQTT"],
    href: "/case-studies/edge-smart-waste-monitoring",
    picture: "bins",
  },
  {
    title: "Fit Link",
    role: "SLIIT, led a team of 4",
    summary: "A social platform for workouts and meal plans. I built the Spring Boot backend, with secure login and privacy controls.",
    stack: ["Java", "Spring Boot", "MongoDB"],
    href: "/case-studies/fit-link",
    picture: "dumbbell",
  },
  {
    title: "Wedding Management System",
    role: "SLIIT, led a team of 8",
    summary: "A platform connecting couples with venues and vendors, with dashboards and admin panels.",
    stack: ["MongoDB", "Express", "React", "Node.js"],
    href: "/case-studies/wedding-management-system",
    picture: "rings",
  },
];

export type SkillGroup = { area: string; items: string[] };

export const skills: SkillGroup[] = [
  { area: "Languages", items: ["Java", "TypeScript/JavaScript", "Python", "SQL", "InfoBasic", "C++"] },
  { area: "Backend and web", items: ["Spring Boot", "Node.js/Express", "REST APIs", "Next.js", "React", "PostgreSQL", "MongoDB", "SQLite", "WordPress"] },
  { area: "Business systems", items: ["Temenos T24 core banking", "Enquiry and Version programming", "working with business analysts and users"] },
  { area: "AI agents and systems", items: ["Claude agent systems", "agent harnesses", "prompting", "Claude Code", "OpenAI Codex"] },
  { area: "Running systems", items: ["Linux", "SSH/SFTP", "permissions", "deployments", "production debugging", "Azure VMs and networking", "Git"] },
  { area: "Testing", items: ["Unit and integration testing", "Playwright", "Cypress", "Selenium"] },
  { area: "IoT and data", items: ["ESP32/ESP8266", "Arduino", "MQTT", "scikit-learn", "TensorFlow", "pandas"] },
  { area: "Familiar with", items: ["AWS ECS (networking, load balancing)", "AWS SQS", "LLM deployment"] },
];

export type Education = { title: string; place: string; period: string; text?: string; verify?: string };

// TODO(Minidu): say "graduated" only once the award is confirmed.
export const education: Education[] = [
  {
    title: "BSc (Hons) Information Technology",
    place: "SLIIT, Malabe",
    period: "Nov 2022 to Dec 2026",
    text: "Final-year research on edge-based IoT waste monitoring.",
  },
  {
    title: "Introduction to evals",
    place: "Claude Academy (Anthropic)",
    period: "Course completed Nov 2026",
    verify: "https://academy.claude.com/verify/512f3ee4fd81de4c6d25328ea0326c15",
  },
];

/** Copy for /services, for small freelance clients. */
export const services = {
  seo: {
    title: "Freelance software work · Minidu Perera",
    description:
      "Small, clear jobs, finished properly: testing a web or mobile flow, fixing a React, Next.js or Node.js app, or automating a task in Python.",
  },
  headline: "Small, clear jobs, finished properly.",
  text: "I take on a few freelance jobs in evenings and weekends. I work by message and quote a fixed price before I start.",
  jobs: [
    {
      title: "Build a small ERP system for your business",
      text: "Stock, bookings, dispatch and invoices in one place instead of spreadsheets. In my current role I’m building one for a local rental business.",
    },
    {
      title: "Test your web or mobile flow",
      text: "I run it on a real phone or browser and send bug reports with recordings and steps to repeat each problem.",
    },
    { title: "Fix or extend a React, Next.js or Node.js app", text: "One bug, one feature or one API connection." },
    { title: "Automate a small task in Python", text: "One script that replaces something you do by hand." },
    { title: "Add one AI step to an app you already have", text: "For example, sorting or summarising, with a check before anything is saved." },
  ],
  steps: [
    "Send me the flow, the bug or the task.",
    "I reply with a short plan and a fixed price.",
    "You get the finished work with notes on what I checked.",
  ],
  button: "Email me about a job",
} as const;

/** One section of a case study: optional paragraphs, then an optional list. */
export type CaseStudySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Numbered, for things that happen in order. */
  steps?: string[];
};

/** Which drawing opens a case study. Ones without a drawing are text only. */
export type CaseStudyDrawing = "loan" | "life-os" | "wearable" | "waste";

export type CaseStudy = {
  slug: string;
  title: string;
  /** The line under the title. */
  meta: string;
  seo: { title: string; description: string };
  drawing?: CaseStudyDrawing;
  sections: CaseStudySection[];
  stack: string[];
  back: Link;
};

const toWork: Link = { label: "Back to selected work", href: "/#work" };
const toProjects: Link = { label: "Back to projects", href: "/#projects" };

/** Case studies, written in the first person. Keep them to what the CV supports. */
export const caseStudies: CaseStudy[] = [
  {
    slug: "loan-disbursement",
    back: toWork,
    title: selectedWork.loan.title,
    meta: selectedWork.loan.label,
    seo: {
      title: "Moving a bank’s loan process out of Excel",
      description: "How I replaced a bank’s spreadsheet loan process with one system, and made the loan workflow 30% faster.",
    },
    drawing: "loan",
    sections: [
      {
        heading: "Context",
        paragraphs: [
          "SysEnact implements Temenos T24 core banking for banks in Sri Lanka and Singapore. I spent six months on a client bank’s loan system, on-site at its head office with four loan officers and SysEnact’s business analysts.",
        ],
      },
      {
        heading: "The problem",
        paragraphs: [
          "A loan passes through credit, legal, risk and approval before the money goes out. The loan officers ran the last part in Excel. They collected forms and notes, typed them into spreadsheets and kept their own logs. No single record showed where a loan stood.",
        ],
      },
      {
        heading: "What I built",
        bullets: [
          "Screens for the pre-disbursement officer, with separate flows for mortgage and non-mortgage loans",
          "Java logic that checks each input, updates the right tables and moves the loan between stages",
          "Remarks that are added or cleared by stage, so a returned file carries its reason with it",
          "Enquiries that show each officer only what their access allows",
          "A reporting module",
        ],
      },
      {
        heading: "How I worked",
        paragraphs: [
          "I sat with the loan officers, watched how they handled a file, and turned their requests into working logic, with the business analysts agreeing the scope. After go-live I fixed live issues, often the same day.",
        ],
      },
      {
        heading: "Result",
        paragraphs: ["The officers work from one system instead of spreadsheets and paper. The loan workflow became 30% faster."],
      },
      {
        heading: "What I learned",
        paragraphs: [
          "On a live banking server a mistake matters, so report an error fast. The quickest route to the right fix is the person who uses the system.",
        ],
      },
    ],
    stack: [...selectedWork.loan.stack],
  },
  {
    // TODO(Minidu): screenshots with sample data and a two-minute demo video.
    // The real app holds personal records, so never show real data.
    slug: "life-os",
    back: toWork,
    title: selectedWork.lifeOs.title,
    meta: selectedWork.lifeOs.label,
    seo: {
      title: "Life OS, letting AI act on real data safely",
      description: "A planning system where AI agents propose changes and the service checks every one, keeps a receipt and can undo it.",
    },
    drawing: "life-os",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "A Node.js and TypeScript service on SQLite, with a web app and a WhatsApp bot I built. It imports my Obsidian notes and tracks goals, workouts and job applications. I use it every day.",
        ],
      },
      {
        heading: "The problem",
        paragraphs: ["An AI agent is useful only if it can act on real data. It is safe only if a wrong action can’t slip through."],
      },
      { heading: "How it works", steps: lifeOsSteps.map((step) => step.text) },
      {
        heading: "How it is tested",
        paragraphs: [
          "Over 340 automated tests, including integration tests that start the server, plus browser checks of the screens at several sizes using made-up data.",
        ],
      },
    ],
    stack: [...selectedWork.lifeOs.stack],
  },
  {
    slug: "iot-wearable-health-monitor",
    back: toProjects,
    title: "IoT Wearable Health Monitor",
    meta: "SLIIT, led a team of 5",
    seo: {
      title: "IoT Wearable Health Monitor",
      description: "A wearable for elderly care that detects falls with over 95% accuracy, built by a team of five that I led.",
    },
    drawing: "wearable",
    sections: [
      {
        heading: "What it is",
        paragraphs: ["A wearable for elderly care that tracks heart rate, motion, steps and falls, and shows them to a caregiver on a dashboard."],
      },
      {
        heading: "My part",
        paragraphs: ["I led the team of five and built two parts of the system:"],
        bullets: ["The scikit-learn models for fall and anomaly detection", "The MQTT data pipeline that feeds the caregiver dashboard"],
      },
      { heading: "Result", paragraphs: ["Fall detection reached over 95% accuracy."] },
    ],
    stack: ["Python", "scikit-learn", "MQTT", "Arduino", "MERN"],
  },
  {
    slug: "edge-smart-waste-monitoring",
    back: toProjects,
    title: "Edge-based Smart Waste Monitoring",
    meta: "SLIIT final-year research",
    seo: {
      title: "Edge-based Smart Waste Monitoring",
      description: "My final-year research: two sensor nodes that change how often they report as a bin fills.",
    },
    drawing: "waste",
    sections: [
      {
        heading: "What it is",
        paragraphs: ["My final-year research project: a two-node prototype for monitoring waste bins, built on an ESP32 and an ESP8266."],
      },
      {
        heading: "How it works",
        bullets: [
          "Each node changes how often it reports as its bin fills",
          "A laptop acts as the edge gateway over MQTT",
          "Readings appear on a live dashboard",
        ],
      },
      { heading: "Status", paragraphs: ["Research paper in progress."] },
    ],
    stack: ["ESP32", "ESP8266", "MQTT"],
  },
  {
    slug: "fit-link",
    back: toProjects,
    title: "Fit Link",
    meta: "SLIIT, led a team of 4",
    seo: {
      title: "Fit Link",
      description: "A social platform for workouts and meal plans, with a Spring Boot backend I built while leading the team.",
    },
    sections: [
      { heading: "What it is", paragraphs: ["A social platform for sharing workouts and meal plans."] },
      {
        heading: "My part",
        paragraphs: [
          "I led the team of four and built the Spring Boot REST backend for posts and profiles, with secure login and privacy controls.",
        ],
      },
    ],
    stack: ["Java", "Spring Boot", "MongoDB"],
  },
  {
    slug: "wedding-management-system",
    back: toProjects,
    title: "Wedding Management System",
    meta: "SLIIT, led a team of 8",
    seo: {
      title: "Wedding Management System",
      description: "A platform connecting couples with venues and vendors, built by a team of eight that I led.",
    },
    sections: [
      {
        heading: "What it is",
        paragraphs: ["A platform connecting couples with venues and vendors, with dashboards and admin panels."],
      },
      { heading: "My part", paragraphs: ["I led the eight-person team."] },
    ],
    stack: ["MongoDB", "Express", "React", "Node.js"],
  },
];
