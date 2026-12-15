import type { GstLineItem, EngagementModel } from '../utils/businessLogic';

export interface CapabilityItem {
  index: string;
  title: string;
  outcome: string;
  description: string;
  deliverables: string[];
}

export interface ShippedProduct {
  id: 'voffice' | 'gitaverse' | 'wanderhost';
  name: string;
  subdomain: string;
  url: string;
  category: string;
  availability: string;
  image: string;
  imageAlt: string;
  headline: string;
  summary: string;
  highlights: string[];
}

/**
 * Concept builds show the kind of system Virek builds for a sector.
 * They are not client case studies, so they carry no client names and no result numbers.
 */
export interface ConceptBuild {
  id: 'clinic' | 'gst' | 'storefront';
  index: string;
  title: string;
  sector: string;
  typicalScope: string;
  before: {
    label: string;
    painPoints: string[];
  };
  after: {
    label: string;
    outcomes: string[];
  };
  stack: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  duration: string;
  description: string;
  artifact: string;
}

export interface EngagementTrack {
  id: EngagementModel;
  name: string;
  idealFor: string;
  timeline: string;
  quoteModel: string;
  billingNote: string;
  included: string[];
  ctaLabel: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface StudioPrinciple {
  index: string;
  title: string;
  summary: string;
}

export const INITIAL_GST_ITEMS: GstLineItem[] = [
  {
    id: 'sku-valve',
    sku: 'IND-402',
    name: 'Brass Valve Set (10 Units)',
    unitPriceInr: 4200,
    qty: 4,
    gstRatePercent: 18,
  },
  {
    id: 'sku-sensor',
    sku: 'IND-118',
    name: 'Pressure Sensor Unit',
    unitPriceInr: 2850,
    qty: 6,
    gstRatePercent: 18,
  },
  {
    id: 'sku-seal',
    sku: 'IND-095',
    name: 'Gasket Kit (50 Units)',
    unitPriceInr: 950,
    qty: 10,
    gstRatePercent: 12,
  },
];

export const CLINIC_SLOTS = [
  { id: 'slot-1', time: '10:30 AM', doctor: 'Dr. Kavita Rao', room: 'Room 2' },
  { id: 'slot-2', time: '12:15 PM', doctor: 'Dr. Arjun Nair', room: 'Room 1' },
  { id: 'slot-3', time: '04:00 PM', doctor: 'Dr. Kavita Rao', room: 'Room 2' },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: 'Fast Websites',
    outcome: 'Pages load in under one second and convert visitors into leads.',
    description:
      'We build custom websites and product pages with clean HTML, structured data, and technical SEO. Pages rank well in search and answer engines on mobile networks.',
    deliverables: [
      'Custom responsive pages with clear, direct copy',
      'Fast page load and technical search optimization',
      'Validated inquiry forms and direct WhatsApp links',
      'Global edge hosting and clean URL structure',
    ],
  },
  {
    index: '02',
    title: 'Web and Mobile Apps',
    outcome: 'Android apps and web platforms that run reliably every day.',
    description:
      'We build focused Android utilities like Voffice and GitaVerse. We also build full-stack web applications like our WanderHost demo with clean databases and server APIs.',
    deliverables: [
      'Native Android apps ready for Google Play',
      'Booking portals and customer accounts',
      'Local phone storage and offline-ready tools',
      'Clean interfaces for phones and desktops',
    ],
  },
  {
    index: '03',
    title: 'Business Systems and Automation',
    outcome: 'Replace manual spreadsheets with one reliable operations tool.',
    description:
      'We build custom CRMs, GST billing panels, stock trackers, payment portals, and WhatsApp alerts. Your team runs daily work from one owned system.',
    deliverables: [
      'Custom stock, GST billing, and CRM panels',
      'Online invoice links and milestone payment workflows',
      'Automated WhatsApp alerts and staff roles',
      'Full source code ownership with zero seat fees',
    ],
  },
];

export const SHIPPED_PRODUCTS: ShippedProduct[] = [
  {
    id: 'voffice',
    name: 'Voffice',
    subdomain: 'voffice.virek.in',
    url: 'https://voffice.virek.in',
    category: 'Android App · Offline Office Suite',
    availability: 'Android 10+ · v2.3.0 · Google Play',
    image: '/images/work/voffice-01.webp',
    imageAlt: 'Voffice home screen on Android showing search, scanner, PDF tools, and local files',
    headline: 'Your whole office works offline with zero internet permission.',
    summary:
      'Open, edit, and create Word, Excel, PowerPoint, and PDF files on Android using Kotlin, Jetpack Compose, and a Rust core. Scan paper into searchable PDFs, run mail merge, and work with no ads, no account, and no internet permission.',
    highlights: [
      'Four editors: Documents (.docx/.odt + mail merge), Sheets (Rust engine, 80+ functions), Slides, and PDF',
      'Full PDF tools: merge, split, redact, sign, watermark, reflow reading view, compare, and convert',
      'On-device scanner: book spine split, A4 ID copies, whiteboard filter, and 5-script ML Kit OCR',
      'Apache-2.0 stack on phones, tablets, foldables, and Chromebooks with zero internet permission',
    ],
  },
  {
    id: 'gitaverse',
    name: 'GitaVerse',
    subdomain: 'gitaverse.virek.in',
    url: 'https://gitaverse.virek.in',
    category: 'Android App · Offline Bhagavad Gita Reader',
    availability: 'Free · Android 8.0+ · v2.0.1',
    image: '/images/work/gitaverse-01.webp',
    imageAlt: 'GitaVerse light and dark reader screens on Android showing Bhagavad Gita 2.47',
    headline: 'The Bhagavad Gita, offline with word-by-word meanings.',
    summary:
      'Read all 18 chapters and 700 verses in Sanskrit, transliteration, Hindi, and English. Tap any word for its meaning, keep private notes on your device, and study with no ads and no internet permission.',
    highlights: [
      'Four layers (Sanskrit, transliteration, Hindi, English) plus tap-any-word meanings',
      '18 chapters, 700 verses, chapter summaries, glossary, private notes, and streak widget',
      'Zero internet permission, zero ads, and Material 3 light, dark, and AMOLED themes',
      'Open source in Kotlin and Jetpack Compose (GPL v3+) for phones, tablets, and foldables',
    ],
  },
  {
    id: 'wanderhost',
    name: 'WanderHost',
    subdomain: 'wanderhost.virek.in',
    url: 'https://wanderhost.virek.in',
    category: 'Web App Demo · Stays & Booking UI',
    availability: 'Demo Build · Sample Data',
    image: '/images/work/wanderhost-home.webp',
    imageAlt: 'WanderHost web demo interface showing transparent all-in stay pricing and search filters',
    headline: 'Transparent stays search and all-in pricing demo build.',
    summary:
      'A full-stack demonstration platform built with sample property listings to test transparent GST-inclusive pricing, date availability filters, and host listing flows with public source code.',
    highlights: [
      'All-in nightly pricing showing cleaning fees, service fees, and GST upfront',
      'Filter sample listings by destination, dates, and guest count',
      'Host workflow prototype for listing rates and calendar blocks',
    ],
  },
];

export const VOFFICE_GALLERY = [
  {
    title: 'Your whole office, offline',
    src: '/images/work/voffice-01.webp',
    alt: 'Voffice home screen showing local files, full-text search, scan, and PDF tools',
  },
  {
    title: 'Word files that look right',
    src: '/images/work/voffice-02.webp',
    alt: 'Voffice document viewer showing formatted DOCX page, lists, table, and embedded picture',
  },
  {
    title: 'Edit, sign and convert PDFs',
    src: '/images/work/voffice-03.webp',
    alt: 'Voffice PDF tools workshop showing scan to PDF, merge, organize, split, and extract',
  },
  {
    title: 'Spreadsheets with real formulas',
    src: '/images/work/voffice-04.webp',
    alt: 'Voffice spreadsheet editor showing sales.xlsx grid, formula bar, and sums',
  },
  {
    title: 'Slides you can edit and present',
    src: '/images/work/voffice-05.webp',
    alt: 'Voffice presentation editor showing launch.pptx slides, shapes, and chart preview',
  },
  {
    title: 'Format like a desktop editor',
    src: '/images/work/voffice-06.webp',
    alt: 'Voffice rich formatting toolbar with fonts, colors, highlights, and lists',
  },
  {
    title: 'Mail merge from a sheet',
    src: '/images/work/voffice-07.webp',
    alt: 'Voffice mail merge dialog generating letters from CSV, Excel, or ODS rows',
  },
  {
    title: 'Scan paper into searchable PDFs',
    src: '/images/work/voffice-08.webp',
    alt: 'Voffice Scans view with camera edge detection, clean-paper filters, and import',
  },
] as const;

export const VOFFICE_SPEC_TABS = [
  {
    id: 'editors',
    label: '4 Editors',
    title: 'Documents, Sheets (Rust core), Slides, and PDF run offline in one Android app.',
    items: [
      'Documents (.docx, .doc, .odt, .fodt, .rtf, .md): tracked changes, footnotes, TOC, and mail merge.',
      'Spreadsheets (.xlsx, .xls, .ods, .fods, .csv): Rust formula engine (~80 functions), charts, filters.',
      'Presentations (.pptx, .ppt, .pps, .odp): presenter view with pen, laser pointer, and second screen.',
      'Files save cleanly to Documents/Voffice/ via Android MediaStore without storage permissions.',
    ],
  },
  {
    id: 'screens',
    label: 'App Screens (8)',
    title: 'Real Voffice v2.3.0 Android screens across Home, Docs, Sheets, Slides, PDF tools, and Scans.',
    items: [
      'Material 3 Expressive adaptive navigation across phones, foldables, tablets, and Chromebooks.',
      'Full keyboard and mouse support, desktop windowing, and instant in-file text search.',
    ],
  },
  {
    id: 'pdf',
    label: 'PDF Tools',
    title: 'View, annotate, sign, redact, organize, and convert PDFs on device.',
    items: [
      'Single-page, scroll, and book layouts plus reflow reading view, bookmarks, and text comments.',
      'Saved hand-drawn or imported signatures, form filling, redaction, watermarks, and page numbers.',
      'Merge, split, extract, rotate, crop, reorder, password lock/unlock, and compare two PDFs.',
      'Convert PDF to Word (.docx), Excel (.xlsx), or images without uploading files to any server.',
    ],
  },
  {
    id: 'scanner',
    label: 'Scanner & OCR',
    title: 'Live camera edge detection and 5-script text recognition on device.',
    items: [
      'Batch auto-capture waits for the next page so pages are not captured twice.',
      'Clean-paper and whiteboard filters plus two-up book spine splitting and A4 ID card copy sheets.',
      'ML Kit OCR extracts text in Latin, Chinese, Devanagari, Japanese, and Korean scripts offline.',
      'Output saves directly as searchable PDFs, Word (.docx), or plain text.',
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy & Stack',
    title: 'Zero internet permission enforced directly in AndroidManifest.xml.',
    items: [
      'Built in Kotlin, Jetpack Compose (Material 3 Expressive), and a Rust calculation core (Apache-2.0).',
      'Available in 7 languages: English, Hindi, Spanish, Portuguese (Brazil), German, French, Indonesian.',
      'Only CAMERA and optional USE_BIOMETRIC permissions; INTERNET is removed with tools:node="remove".',
      'Distributed exclusively on Google Play for Android 10 and above (v2.3.0).',
    ],
    codeSnippet: `<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />`,
  },
] as const;

export const GITAVERSE_VERSE_SAMPLE = {
  reference: 'Bhagavad Gita 2.47 · Path of Knowledge (साङ्ख्ययोग)',
  transliteration:
    'karmaṇy-evādhikāras te mā phaleṣhu kadāchana | mā karma-phala-hetur bhūr mā te saṅgo ’stvakarmaṇi ||',
  hindi:
    'कर्तव्य-कर्म करनेमें ही तेरा अधिकार है, फलोंमें कभी नहीं। अतः तू कर्मफलका हेतु भी मत बन और तेरी अकर्मण्यतामें भी आसक्ति न हो।',
  english:
    'Your right is only to work, but not to its results; do not let the results of action be your motive, nor let your attachment be to inaction.',
  sanskritWords: [
    { id: 'w1', word: 'कर्मणि', en: 'in prescribed duty / action', hi: 'कर्तव्य कर्म में' },
    { id: 'w2', word: 'एव', en: 'only', hi: 'ही' },
    { id: 'w3', word: 'अधिकारः', en: 'right / control', hi: 'अधिकार' },
    { id: 'w4', word: 'ते', en: 'your', hi: 'तेरा' },
    { id: 'w5', word: 'मा', en: 'never / do not', hi: 'कभी नहीं' },
    { id: 'w6', word: 'फलेषु', en: 'in the fruits / results', hi: 'फलों में' },
    { id: 'w7', word: 'कदाचन', en: 'at any time', hi: 'कभी भी' },
    { id: 'w8', word: 'कर्मफलहेतुः', en: 'motivated by fruit of action', hi: 'कर्मफल का हेतु' },
    { id: 'w9', word: 'भूः', en: 'become', hi: 'बन' },
    { id: 'w10', word: 'ते', en: 'your', hi: 'तेरी' },
    { id: 'w11', word: 'सङ्गः', en: 'attachment', hi: 'आसक्ति' },
    { id: 'w12', word: 'अस्तु', en: 'let there be', hi: 'हो' },
    { id: 'w13', word: 'अकर्मणि', en: 'in inaction', hi: 'अकर्मण्यता में' },
  ],
} as const;

export const GITAVERSE_GALLERY = [
  {
    title: 'The Gita in your pocket',
    src: '/images/work/gitaverse-01.webp',
    alt: 'GitaVerse light and dark reader screens showing Bhagavad Gita 2.47',
  },
  {
    title: 'Every word, explained',
    src: '/images/work/gitaverse-02.webp',
    alt: 'GitaVerse word-by-word Sanskrit tap view explaining कर्मफलहेतुः in Hindi and English',
  },
  {
    title: '18 chapters. 700 verses.',
    src: '/images/work/gitaverse-03.webp',
    alt: 'GitaVerse 18 chapters progress screen in dark and light Material 3 themes',
  },
  {
    title: 'A verse for every day',
    src: '/images/work/gitaverse-04.webp',
    alt: 'GitaVerse Home screen showing Verse of the Day and reading streak badge',
  },
  {
    title: 'Find any verse in seconds',
    src: '/images/work/gitaverse-05.webp',
    alt: 'GitaVerse instant search jumping directly to verse 2.47 and browsing topics',
  },
  {
    title: 'Build a daily reading habit',
    src: '/images/work/gitaverse-06.webp',
    alt: 'GitaVerse streak tracker, reading stats, and Android home screen widget',
  },
  {
    title: 'Three languages, one verse',
    src: '/images/work/gitaverse-07.webp',
    alt: 'GitaVerse Sanskrit, Hindi, and English side-by-side layout plus chapter summaries',
  },
  {
    title: 'Light or dark, your choice',
    src: '/images/work/gitaverse-08.webp',
    alt: 'GitaVerse Material 3 dynamic light theme, dark theme, and AMOLED black mode',
  },
] as const;

export function getDefaultProjectScreenshots(projectId: string) {
  const images = projectId === 'voffice'
    ? VOFFICE_GALLERY
    : projectId === 'gitaverse'
      ? GITAVERSE_GALLERY
      : [];
  return images.map((image, index) => ({
    id: `${projectId}-screen-${index + 1}`,
    title: image.title,
    src: image.src,
    alt: image.alt,
  }));
}

export const GITAVERSE_SPEC_TABS = [
  {
    id: 'reader',
    label: '4 Layers & Words',
    title: 'Try Bhagavad Gita 2.47 across all 4 reading layers and word-by-word meanings.',
    items: [
      'Toggle Sanskrit, transliteration, Hindi, and English individually as you read.',
      'Tap any Sanskrit word chip below to view its meaning in English, Hindi, or Both.',
    ],
  },
  {
    id: 'screens',
    label: 'App Screens (8)',
    title: 'Real GitaVerse v2.0.1 screenshots from Android phones.',
    items: [
      'All 18 chapters across Action (1-6), Devotion (7-12), and Knowledge (13-18).',
      'Instant number jumps like 2.47, topic filters (Karma, Detachment, Duty), and recent searches.',
    ],
  },
  {
    id: 'habits',
    label: 'Privacy & Habits',
    title: 'Zero internet permission, zero tracking, private notes, and reading streaks.',
    items: [
      'Manifest requests zero network access: no ads, no analytics, no accounts.',
      'Verse of the Day card plus Android home screen widget and quiet reading streaks.',
      'Bookmarks, personal verse notes, and one-tap plain-text export stored locally on device.',
      'Built-in key-terms glossary for words such as Dharma, Karma, Yoga, and Sthitaprajna.',
    ],
  },
  {
    id: 'design',
    label: 'Material 3 & Layout',
    title: 'Light, dark, system default, and true AMOLED black for comfortable study.',
    items: [
      'Material 3 dynamic color on Android 12+ and adaptive navigation on phones and tablets.',
      'Five font size choices with crisp Devanagari and Latin type pairing.',
    ],
  },
  {
    id: 'source',
    label: 'Open Source & Credits',
    title: 'Kotlin, Jetpack Compose, GPL v3+, and public-domain Ved Vyas Foundation text.',
    items: [
      'Free and open source on GitHub (github.com/vishesh0x/gitaverse) under GPL v3+.',
      'Sanskrit, transliteration, Hindi, and English verses from the public-domain Ved Vyas Foundation edition.',
      'Android 8.0 and up, current release Version 2.0.1.',
    ],
  },
] as const;

export const CONCEPT_BUILDS: ConceptBuild[] = [
  {
    id: 'clinic',
    index: '01',
    title: 'Clinic booking with WhatsApp reminders',
    sector: 'Clinics and diagnostic centres',
    typicalScope: '3 to 5 weeks',
    before: {
      label: 'The front desk today',
      painPoints: [
        'Staff call each patient to confirm the slot.',
        'A paper register makes double bookings across doctors.',
        'Patients get no reminder before the visit.',
      ],
    },
    after: {
      label: 'With a booking portal',
      outcomes: [
        'Patients pick an open slot from their phone browser.',
        'The system sends a WhatsApp confirmation and a reminder one day before.',
        'The front desk sees the full day for each doctor on one screen.',
      ],
    },
    stack: ['Booking calendar', 'WhatsApp alerts', 'Staff roles'],
  },
  {
    id: 'gst',
    index: '02',
    title: 'Stock and GST billing dashboard',
    sector: 'Wholesale and manufacturing',
    typicalScope: '5 to 8 weeks',
    before: {
      label: 'Spreadsheets today',
      painPoints: [
        'Dispatch counts and billing sheets do not agree.',
        'GST is calculated by hand, so invoices have mistakes.',
        'Unpaid bills are tracked slowly across many buyers.',
      ],
    },
    after: {
      label: 'With one operations ledger',
      outcomes: [
        'Stock counts update with each dispatch and flag low stock.',
        'The billing panel calculates CGST, SGST or IGST and exports a PDF invoice.',
        'Your accountant exports the monthly GST sheet in one click.',
      ],
    },
    stack: ['Inventory', 'GST invoices', 'Payment links'],
  },
  {
    id: 'storefront',
    index: '03',
    title: 'Fast direct-to-customer storefront',
    sector: 'D2C brands',
    typicalScope: '3 to 6 weeks',
    before: {
      label: 'A template store today',
      painPoints: [
        'Heavy scripts make product pages slow on mobile data.',
        'Delivery fees show late, so buyers leave the cart.',
        'Paid traffic lands on pages that do not load in time.',
      ],
    },
    after: {
      label: 'With an edge-hosted store',
      outcomes: [
        'Product pages are served from the edge, close to each buyer.',
        'Buyers see variants, bundles and the full price before checkout.',
        'You own the code and change the store without a page builder.',
      ],
    },
    stack: ['Edge hosting', 'Clear pricing', 'Razorpay checkout'],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Scope Review',
    duration: '1 to 2 Days',
    description:
      'We inspect your manual bottlenecks, define required pages or app features, and send a written milestone scope.',
    artifact: 'Written technical scope and quote',
  },
  {
    step: '02',
    title: 'Core Architecture',
    duration: 'Weeks 1 to 2',
    description:
      'We set up database tables, server APIs, authentication, and the clean interface layout on a private test link.',
    artifact: 'Live preview link',
  },
  {
    step: '03',
    title: 'Integration and Testing',
    duration: 'Weeks 2 to 4',
    description:
      'We connect payment links, WhatsApp alerts, and automated tests, then check performance across phone and desktop screens.',
    artifact: 'Verified staging build',
  },
  {
    step: '04',
    title: 'Handover and Launch',
    duration: 'Final Week',
    description:
      'We deploy to your domain or Google Play account and transfer the repository, keys, and setup guide to your team.',
    artifact: '100% source code ownership',
  },
];

export const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: 'fixed-scope',
    name: 'Focused Website or MVP Track',
    idealFor: 'Company sites, D2C storefronts, search optimization, and fast product launches.',
    timeline: '2 to 4 Weeks',
    quoteModel: 'Milestone Quote After Scope',
    billingNote: 'Split into agreed milestones after scope sign-off.',
    included: [
      'Clean architecture built for search and AI answer engines',
      'Mobile-first interface with direct WhatsApp and form routing',
      'Global edge deployment on your domain',
      'Full Git repository and setup ownership',
    ],
    ctaLabel: 'Request Website Quote',
  },
  {
    id: 'custom-system',
    name: 'Custom System and App Track',
    idealFor: 'Native Android apps, GST billing dashboards, booking platforms, and workflow tools.',
    timeline: '4 to 10 Weeks',
    quoteModel: 'Phased Milestone Schedule',
    billingNote: 'Issued via signed milestone invoice links.',
    included: [
      'Role-based staff permissions, SQL database, and API integrations',
      'Online invoice verification and automated WhatsApp alerts',
      'Offline Android storage or cloud backup support',
      'Zero recurring per-seat license fees',
    ],
    ctaLabel: 'Request Custom System Quote',
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'pricing-quotes',
    question: 'Why are project prices quoted after a scope review instead of fixed online?',
    answer:
      'Every website, mobile app, and internal system has different data tables, user roles, and third-party tools. Reviewing your scope first keeps your milestone quote accurate with zero surprise fees later.',
  },
  {
    id: 'how-billing-works',
    question: 'How do clients pay project milestones and invoices?',
    answer:
      'Once we agree on a milestone schedule, Virek generates an invoice with an assigned code and sends you a direct payment link. Each invoice link locks the verified amount and currency, or you can settle via bank transfer.',
  },
  {
    id: 'code-ownership',
    question: 'Do we own all source code and hosting accounts when the build finishes?',
    answer:
      'Yes. Once final milestones clear, your company owns the full Git repository, cloud hosting setup, and Android app signing keys with no ongoing software lock-in.',
  },
  {
    id: 'geo-regions',
    question: 'Do you work with clients outside India?',
    answer:
      'Yes. Virek operates from India and delivers software remotely for teams across India, the United States, Europe, Singapore, and the Middle East.',
  },
];

export const STUDIO_PRINCIPLES: StudioPrinciple[] = [
  {
    index: '01',
    title: 'Clear scope before code',
    summary:
      'Every project starts with a written list of screens, tables, and milestones so nobody guesses deadlines or cost.',
  },
  {
    index: '02',
    title: 'Fast by default on mobile networks',
    summary:
      'We avoid heavy page builders and unused scripts so pages and web apps respond quickly even on standard 4G phones.',
  },
  {
    index: '03',
    title: 'Search and answer engine clarity',
    summary:
      'Pages use direct headings, canonical metadata, Schema.org markup, and structured text so search crawlers and AI models cite your business accurately.',
  },
  {
    index: '04',
    title: 'Clean handover with zero lock-in',
    summary:
      'You receive the full source code, clear documentation, and full control over hosting and accounts after delivery.',
  },
];

/**
 * Older content in the database points at large PNG files.
 * Map them to the compressed WebP copies so pages load faster.
 */
const LEGACY_IMAGE_MAP: Record<string, string> = {
  ...Object.fromEntries(
    ['6e7ffd9f', '0522dec9', '13230fe2', 'e679484a', 'ba0eadf9', '5a64e2c0', '22725e5c', '39e43e54'].map(
      (hash, i) => [`/assets/aistudio/image_${hash}.png`, `/images/work/voffice-0${i + 1}.webp`]
    )
  ),
  ...Object.fromEntries(
    ['d7da953b', 'b0420853', '8a582e6b', '3f95c898', '8bfbc3cb', '0506718d', '3bbe9ec9', '4e15870e'].map(
      (hash, i) => [`/assets/aistudio/image_${hash}.png`, `/images/work/gitaverse-0${i + 1}.webp`]
    )
  ),
  '/assets/aistudio/image_cad1e525.png': '/images/work/wanderhost-home.webp',
  '/src/assets/images/virek_studio_workspace_1797225978373.jpg': '/images/studio-desk.webp',
};

export function resolveWorkImage(src: string | undefined | null): string {
  if (!src) return '';
  return LEGACY_IMAGE_MAP[src] ?? src;
}

export interface WebsiteEntry {
  id: string;
  name: string;
  url: string;
  host: string;
  kind: string;
  year: string;
  stack: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  /** Background tint for the cover when there is no screenshot. */
  tone: 'paper' | 'ink' | 'accent' | 'saffron';
}

export const WEBSITES: WebsiteEntry[] = [
  {
    id: 'voffice-web',
    name: 'Voffice',
    url: 'https://voffice.virek.in',
    host: 'voffice.virek.in',
    kind: 'Product website',
    year: '2026',
    stack: 'Astro · static, edge-hosted',
    summary: 'The launch site for the Voffice Android app, with features, privacy facts and the Google Play link.',
    image: '/images/work/voffice-home.webp',
    imageAlt: 'Voffice website home page with the headline Your whole office, offline and two phones',
    tone: 'paper',
  },
  {
    id: 'gitaverse-web',
    name: 'GitaVerse',
    url: 'https://gitaverse.virek.in',
    host: 'gitaverse.virek.in',
    kind: 'Product website',
    year: '2026',
    stack: 'Astro · static, edge-hosted',
    summary: 'The home of the GitaVerse reader, with screens, the reading layers and the download link.',
    image: '/images/work/gitaverse-home.webp',
    imageAlt: 'GitaVerse website home page with the headline The Gita, offline and two phones showing verse 2.47',
    tone: 'saffron',
  },
  {
    id: 'wanderhost-web',
    name: 'WanderHost',
    url: 'https://wanderhost.virek.in',
    host: 'wanderhost.virek.in',
    kind: 'Web app demo',
    year: '2026',
    stack: 'React · TypeScript',
    summary: 'A stays search with all-in pricing, date filters and a host flow, built on sample data.',
    image: '/images/work/wanderhost-home.webp',
    imageAlt: 'WanderHost home page with a stays search and all-in nightly prices',
    tone: 'ink',
  },
  {
    id: 'folio',
    name: 'Folio',
    url: 'https://visheshraghuvanshi.cv',
    host: 'visheshraghuvanshi.cv',
    kind: 'Personal portfolio',
    year: '2026',
    stack: 'Static site · light and dark themes',
    summary: 'The portfolio of Virek’s founder, with a bold mono type system, projects, a now page and a résumé.',
    image: '/images/work/folio-home.webp',
    imageAlt: 'Portfolio home page with a large mono headline in black and vermilion and an illustrated portrait',
    tone: 'paper',
  },
];

/** Default copy. The admin panel can change every field; text in *stars* shows in the accent italic. */
export const DEFAULT_SITE_COPY = {
  studioName: 'Virek',
  domain: 'Virek',
  contactEmail: 'hello@virek.in',
  whatsappNumber: '',
  heroEyebrow: 'Independent software studio',
  heroHeadline: 'Websites, apps and systems your business *owns*.',
  heroSubheadline:
    'Virek designs and builds fast websites, Android and web apps, and the internal tools that replace your spreadsheets. You get a clear scope before we start and the full source code when we finish.',
  heroImage: '/images/studio-desk.webp',
  heroImageAlt: 'A calm studio desk with a laptop, a notebook and a coffee cup in daylight',
  aboutHeadline: 'A small studio that builds software you *keep*.',
  aboutIntro:
    'Virek is an independent studio from Indore, India. We design and build websites, Android apps and business systems for founders and teams in India and abroad, and we hand over every line of code.',
  footerTagline: 'Fast websites, Android and web apps, and business systems. Built in India for teams everywhere.',
  locationNote: 'Indore, India · Working with teams worldwide',
  responseSla: 'We reply within one business day with a first plan and the next step.',
  heroPrimaryCta: 'Start a project',
  heroSecondaryCta: 'See our work',
  navCta: 'Start a project',
  workHeadline: 'Things we have *shipped*.',
  workIntro:
    'Two Android apps that run with zero internet permission, the websites that launch them, and web builds for real-world workflows.',
  footerCtaHeadline: 'Have a project in mind? Let’s make it *real*.',
  footerPrimaryCta: 'Start a project',
  footerSecondaryCta: 'See our work',
};
