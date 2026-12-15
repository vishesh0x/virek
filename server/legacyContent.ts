/**
 * The first content that was saved to the database (D1) when the site was set up.
 *
 * The database keeps this copy until someone edits it in /admin. When the site
 * reads content, any value that is still the same as this first copy is replaced
 * with the current default copy in src/data/virekData.ts. Values that were
 * edited in /admin are kept as they are. Nothing is written to the database.
 */
import type { PublicStudioContent } from '../src/types/studio.ts';

interface LegacyProjectText {
  category: string;
  availability: string;
  imageAlt: string;
  headline: string;
  summary: string;
  highlights: string[];
}

interface LegacySeed {
  capabilities: { title: string; outcome: string; description: string; deliverables: string[] }[];
  processSteps: { title: string; duration: string; description: string; artifact: string }[];
  faqs: { question: string; answer: string }[];
  studioPrinciples: { title: string; summary: string }[];
  products: Record<string, LegacyProjectText>;
  siteSettings: Record<string, string>;
}

const LEGACY_SEED: LegacySeed = {
  "capabilities": [
    {
      "title": "Fast Websites",
      "outcome": "Pages load in under one second and convert visitors into leads.",
      "description": "We build custom websites and product pages with clean HTML, structured data, and technical SEO. Pages rank well in search and answer engines on mobile networks.",
      "deliverables": [
        "Custom responsive pages with clear, direct copy",
        "Fast page load and technical search optimization",
        "Validated inquiry forms and direct WhatsApp links",
        "Global edge hosting and clean URL structure"
      ]
    },
    {
      "title": "Web and Mobile Apps",
      "outcome": "Android apps and web platforms that run reliably every day.",
      "description": "We build focused Android utilities like Voffice and GitaVerse. We also build full-stack web applications like our WanderHost demo with clean databases and server APIs.",
      "deliverables": [
        "Native Android apps ready for Google Play",
        "Booking portals and customer accounts",
        "Local phone storage and offline-ready tools",
        "Clean interfaces for phones and desktops"
      ]
    },
    {
      "title": "Business Systems and Automation",
      "outcome": "Replace manual spreadsheets with one reliable operations tool.",
      "description": "We build custom CRMs, GST billing panels, stock trackers, payment portals, and WhatsApp alerts. Your team runs daily work from one owned system.",
      "deliverables": [
        "Custom stock, GST billing, and CRM panels",
        "Online invoice links and milestone payment workflows",
        "Automated WhatsApp alerts and staff roles",
        "Full source code ownership with zero seat fees"
      ]
    }
  ],
  "processSteps": [
    {
      "title": "Scope Review",
      "duration": "1 to 2 Days",
      "description": "We inspect your manual bottlenecks, define required pages or app features, and send a written milestone scope.",
      "artifact": "Written technical scope and quote"
    },
    {
      "title": "Core Architecture",
      "duration": "Weeks 1 to 2",
      "description": "We set up database tables, server APIs, authentication, and the clean interface layout on a private test link.",
      "artifact": "Live preview link"
    },
    {
      "title": "Integration and Testing",
      "duration": "Weeks 2 to 4",
      "description": "We connect payment links, WhatsApp alerts, and automated tests, then check performance across phone and desktop screens.",
      "artifact": "Verified staging build"
    },
    {
      "title": "Handover and Launch",
      "duration": "Final Week",
      "description": "We deploy to your domain or Google Play account and transfer the repository, keys, and setup guide to your team.",
      "artifact": "100% source code ownership"
    }
  ],
  "faqs": [
    {
      "question": "Why are project prices quoted after a scope review instead of fixed online?",
      "answer": "Every website, mobile app, and internal system has different data tables, user roles, and third-party tools. Reviewing your scope first keeps your milestone quote accurate with zero surprise fees later."
    },
    {
      "question": "How do clients pay project milestones and invoices?",
      "answer": "Once we agree on a milestone schedule, Virek generates an invoice with an assigned code and sends you a direct payment link. Each invoice link locks the verified amount and currency, or you can settle via bank transfer."
    },
    {
      "question": "Do we own all source code and hosting accounts when the build finishes?",
      "answer": "Yes. Once final milestones clear, your company owns the full Git repository, cloud hosting setup, and Android app signing keys with no ongoing software lock-in."
    },
    {
      "question": "Do you work with clients outside India?",
      "answer": "Yes. Virek operates from India and delivers software remotely for teams across India, the United States, Europe, Singapore, and the Middle East."
    }
  ],
  "studioPrinciples": [
    {
      "title": "Clear scope before code",
      "summary": "Every project starts with a written list of screens, tables, and milestones so nobody guesses deadlines or cost."
    },
    {
      "title": "Fast by default on mobile networks",
      "summary": "We avoid heavy page builders and unused scripts so pages and web apps respond quickly even on standard 4G phones."
    },
    {
      "title": "Search and answer engine clarity",
      "summary": "Pages use direct headings, canonical metadata, Schema.org markup, and structured text so search crawlers and AI models cite your business accurately."
    },
    {
      "title": "Clean handover with zero lock-in",
      "summary": "You receive the full source code, clear documentation, and full control over hosting and accounts after delivery."
    }
  ],
  "products": {
    "voffice": {
      "category": "Android App · Offline Office Suite",
      "availability": "Android 10+ · v2.3.0 · Google Play",
      "imageAlt": "Voffice home screen on Android showing search, scanner, PDF tools, and local files",
      "headline": "Your whole office works offline with zero internet permission.",
      "summary": "Open, edit, and create Word, Excel, PowerPoint, and PDF files on Android using Kotlin, Jetpack Compose, and a Rust core. Scan paper into searchable PDFs, run mail merge, and work with no ads, no account, and no internet permission.",
      "highlights": [
        "Four editors: Documents (.docx/.odt + mail merge), Sheets (Rust engine, 80+ functions), Slides, and PDF",
        "Full PDF tools: merge, split, redact, sign, watermark, reflow reading view, compare, and convert",
        "On-device scanner: book spine split, A4 ID copies, whiteboard filter, and 5-script ML Kit OCR",
        "Apache-2.0 stack on phones, tablets, foldables, and Chromebooks with zero internet permission"
      ]
    },
    "gitaverse": {
      "category": "Android App · Offline Bhagavad Gita Reader",
      "availability": "Free · Android 8.0+ · v2.0.1",
      "imageAlt": "GitaVerse light and dark reader screens on Android showing Bhagavad Gita 2.47",
      "headline": "The Bhagavad Gita, offline with word-by-word meanings.",
      "summary": "Read all 18 chapters and 700 verses in Sanskrit, transliteration, Hindi, and English. Tap any word for its meaning, keep private notes on your device, and study with no ads and no internet permission.",
      "highlights": [
        "Four layers (Sanskrit, transliteration, Hindi, English) plus tap-any-word meanings",
        "18 chapters, 700 verses, chapter summaries, glossary, private notes, and streak widget",
        "Zero internet permission, zero ads, and Material 3 light, dark, and AMOLED themes",
        "Open source in Kotlin and Jetpack Compose (GPL v3+) for phones, tablets, and foldables"
      ]
    },
    "wanderhost": {
      "category": "Web App Demo · Stays & Booking UI",
      "availability": "Demo Build · Sample Data",
      "imageAlt": "WanderHost web demo interface showing transparent all-in stay pricing and search filters",
      "headline": "Transparent stays search and all-in pricing demo build.",
      "summary": "A full-stack demonstration platform built with sample property listings to test transparent GST-inclusive pricing, date availability filters, and host listing flows with public source code.",
      "highlights": [
        "All-in nightly pricing showing cleaning fees, service fees, and GST upfront",
        "Filter sample listings by destination, dates, and guest count",
        "Host workflow prototype for listing rates and calendar blocks"
      ]
    }
  },
  "siteSettings": {
    "studioName": "Virek",
    "heroEyebrow": "Virek Studio · Websites, Mobile Apps, and Custom Systems",
    "heroHeadline": "We build fast websites, mobile apps, and business systems.",
    "heroSubheadline": "We replace slow websites and manual spreadsheets with fast software that your team owns outright.",
    "heroImage": "/src/assets/images/virek_studio_workspace_1797225978373.jpg",
    "heroImageAlt": "Minimalist Virek studio desk in natural daylight",
    "aboutHeadline": "We build reliable software that teams own without recurring lock-in",
    "aboutIntro": "Virek operates from India and delivers websites, Android utilities, and internal operations software for teams worldwide.",
    "footerTagline": "Virek builds fast websites, Android apps, and internal business systems for teams in India and globally.",
    "locationNote": "Built in India · Serving teams worldwide",
    "responseSla": "We reply within one business day with a clear technical plan and milestone schedule.",
    "heroPrimaryCta": "Start a Project",
    "heroSecondaryCta": "Explore Shipped Work",
    "navCta": "Start a Project",
    "workHeadline": "Live Android apps, web platforms, and operational case studies",
    "workIntro": "Explore our shipped products and compare manual workflows before and after custom software.",
    "footerCtaHeadline": "Let’s make your next idea real.",
    "footerPrimaryCta": "Start a project",
    "footerSecondaryCta": "Explore our work"
  }
};

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Replace each field that still has its first saved value with the current default. */
function upgradeFields<T extends object>(stored: T, legacy: Partial<T> | undefined, fallback: T | undefined): T {
  if (!legacy || !fallback) return stored;
  const out = { ...stored };
  for (const key of Object.keys(legacy) as (keyof T)[]) {
    if (same(stored[key], legacy[key]) && fallback[key] !== undefined) out[key] = fallback[key];
  }
  return out;
}

export function upgradeLegacyContent(
  content: PublicStudioContent,
  defaults: PublicStudioContent
): PublicStudioContent {
  const settings = { ...content.siteSettings } as unknown as Record<string, string>;
  const defaultSettings = defaults.siteSettings as unknown as Record<string, string>;
  for (const [key, oldValue] of Object.entries(LEGACY_SEED.siteSettings)) {
    if (settings[key] === oldValue && defaultSettings[key] !== undefined) settings[key] = defaultSettings[key];
  }

  return {
    siteSettings: settings as unknown as PublicStudioContent['siteSettings'],
    projects: content.projects.map((p) =>
      upgradeFields(p, LEGACY_SEED.products[p.id] as Partial<typeof p>, defaults.projects.find((d) => d.id === p.id))
    ),
    capabilities: content.capabilities.map((c, i) =>
      upgradeFields(c, LEGACY_SEED.capabilities[i] as Partial<typeof c>, defaults.capabilities[i])
    ),
    processSteps: content.processSteps.map((s, i) =>
      upgradeFields(s, LEGACY_SEED.processSteps[i] as Partial<typeof s>, defaults.processSteps[i])
    ),
    faqs: content.faqs.map((f) =>
      upgradeFields(
        f,
        LEGACY_SEED.faqs[defaults.faqs.findIndex((d) => d.id === f.id)] as Partial<typeof f>,
        defaults.faqs.find((d) => d.id === f.id)
      )
    ),
    studioPrinciples: content.studioPrinciples.map((p, i) =>
      upgradeFields(p, LEGACY_SEED.studioPrinciples[i] as Partial<typeof p>, defaults.studioPrinciples[i])
    ),
  };
}
