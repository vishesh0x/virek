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
    title: 'Websites',
    outcome: 'A site that loads fast on a phone and says clearly what you do.',
    description:
      'Company sites, product pages and landing pages. We write clean HTML with structured data, so search engines can read every page.',
    deliverables: [
      'A design made for your content, not a template',
      'Fast loading on mobile networks',
      'Contact forms that reach your inbox',
      'Hosting on Cloudflare with clean URLs',
    ],
  },
  {
    index: '02',
    title: 'Android and web apps',
    outcome: 'Apps that people can use every day without trouble.',
    description:
      'Android apps like Voffice and GitaVerse, and web apps like the WanderHost demo, with a database and an API behind them.',
    deliverables: [
      'Android apps ready for Google Play',
      'Customer accounts and booking flows',
      'Offline storage on the phone',
      'Layouts for phones and desktops',
    ],
  },
  {
    index: '03',
    title: 'Business systems',
    outcome: 'One tool in place of the spreadsheets your team sends around.',
    description:
      'CRMs, GST billing, stock tracking, payment links and WhatsApp alerts, built around how your team works now.',
    deliverables: [
      'Stock, GST billing and CRM screens',
      'Invoice links and milestone payments',
      'WhatsApp alerts and staff roles',
      'The full source code, with no fee per user',
    ],
  },
];

export const SHIPPED_PRODUCTS: ShippedProduct[] = [
  {
    id: 'voffice',
    name: 'Voffice',
    subdomain: 'voffice.virek.in',
    url: 'https://voffice.virek.in',
    category: 'Offline office suite for Android',
    availability: 'Android 10 or later, version 2.3.0, on Google Play',
    image: '/images/work/voffice-01.webp',
    imageAlt: 'Voffice home screen on Android with search, scanner, PDF tools and local files',
    headline: 'Word, Excel, PowerPoint and PDF files on Android, fully offline.',
    summary:
      'Open, edit and create documents, spreadsheets, slides and PDFs on an Android phone. Scan paper into searchable PDFs and run mail merge. The app has no ads, needs no account and does not ask for internet permission.',
    highlights: [
      'Four editors: documents with mail merge, spreadsheets with 80+ functions, slides and PDF',
      'PDF tools: merge, split, redact, sign, watermark, compare and convert',
      'A scanner with page splitting, ID copies, a whiteboard filter and text recognition in 5 scripts',
      'Runs on phones, tablets, foldables and Chromebooks, under the Apache-2.0 licence',
    ],
  },
  {
    id: 'gitaverse',
    name: 'GitaVerse',
    subdomain: 'gitaverse.virek.in',
    url: 'https://gitaverse.virek.in',
    category: 'Bhagavad Gita reader for Android',
    availability: 'Free on Android 8 or later, version 2.0.1',
    image: '/images/work/gitaverse-01.webp',
    imageAlt: 'GitaVerse reader screens in light and dark themes, showing Bhagavad Gita 2.47',
    headline: 'The Bhagavad Gita, offline, with the meaning of every word.',
    summary:
      'Read all 18 chapters and 700 verses in Sanskrit, transliteration, Hindi and English. Tap a word to see its meaning and keep private notes on your phone. No ads and no internet permission.',
    highlights: [
      'Sanskrit, transliteration, Hindi and English, with a meaning for every word',
      'All 18 chapters and 700 verses, with summaries, a glossary, notes and a reading streak widget',
      'No ads, no internet permission, and light, dark and AMOLED themes',
      'Open source under GPL v3+, built with Kotlin and Jetpack Compose',
    ],
  },
  {
    id: 'wanderhost',
    name: 'WanderHost',
    subdomain: 'wanderhost.virek.in',
    url: 'https://wanderhost.virek.in',
    category: 'Web app demo for booking stays',
    availability: 'A demo that uses sample data',
    image: '/images/work/wanderhost-home.webp',
    imageAlt: 'WanderHost demo home page with a stays search and a price that includes all fees',
    headline: 'A stays search where the price you see includes every fee.',
    summary:
      'A demo web app with sample listings. Every nightly price includes the cleaning fee, the service fee and GST. You can filter by place, dates and guests, and the source code is public.',
    highlights: [
      'Nightly prices that show the cleaning fee, service fee and GST up front',
      'Filters for place, dates and number of guests',
      'A first version of the host flow for prices and blocked dates',
    ],
  },
];

export interface CaseStudy {
  /** The problem the product solves, in two or three sentences. */
  problem: string;
  /** One line above "What we built". */
  builtIntro: string;
  /** Spec tabs to leave out on the case study, because the decisions list covers them. */
  hideSpecTabs?: string[];
  decisions: { title: string; text: string }[];
}

/** Case study copy for each product. Every fact here also appears in the product data above or below. */
export const PROJECT_CASE_STUDIES: Record<ShippedProduct['id'], CaseStudy> = {
  voffice: {
    problem:
      'People get Word, Excel, PowerPoint and PDF files on their phones. Voffice lets them open, edit and create those files on Android, and scan paper into searchable PDFs, with no account, no ads and no internet connection.',
    builtIntro: 'Four editors, PDF tools and a scanner in one app. Pick a part to see what it does.',
    hideSpecTabs: ['privacy'],
    decisions: [
      {
        title: 'No internet permission',
        text: 'The manifest removes the INTERNET permission, so files stay on the phone. The app asks only for the camera and, if you turn it on, biometric unlock. Files save to Documents/Voffice with no storage permission.',
      },
      {
        title: 'A Rust core for spreadsheets',
        text: 'The formula engine is written in Rust and has about 80 functions. The rest of the app uses Kotlin and Jetpack Compose with Material 3 Expressive.',
      },
      {
        title: 'One app for every screen',
        text: 'Adaptive layouts for phones, tablets, foldables and Chromebooks, with full keyboard and mouse support.',
      },
      {
        title: 'Seven languages, open licence',
        text: 'English, Hindi, Spanish, Portuguese (Brazil), German, French and Indonesian. The code is under the Apache-2.0 licence.',
      },
    ],
  },
  gitaverse: {
    problem:
      'To follow a Sanskrit verse, many readers need a transliteration, a translation and the meaning of each word. GitaVerse puts all of them on one screen for all 18 chapters and 700 verses, and works with no internet connection.',
    builtIntro: 'The reading view from the app, rebuilt for the web. Switch layers on and off, then tap any Sanskrit word.',
    hideSpecTabs: ['source'],
    decisions: [
      {
        title: 'Public-domain text',
        text: 'The Sanskrit, transliteration, Hindi and English verses come from the public-domain Ved Vyas Foundation edition.',
      },
      {
        title: 'Open source',
        text: 'The code is public on GitHub under GPL v3 or later.',
      },
      {
        title: 'Kotlin and Jetpack Compose',
        text: 'A native Android app for Android 8 and later, with Material 3 dynamic colour on Android 12 and later.',
      },
    ],
  },
  wanderhost: {
    problem:
      'Fees that show up only at checkout make stays hard to compare. WanderHost is a demo of a stays search where the nightly price already includes the cleaning fee, the service fee and GST.',
    builtIntro: 'A first version of the guest and host flows, built on sample listings.',
    decisions: [
      {
        title: 'Sample data',
        text: 'The demo uses sample listings, not real stays or bookings.',
      },
      {
        title: 'React and TypeScript',
        text: 'The web app is built with React and TypeScript.',
      },
      {
        title: 'Public source code',
        text: 'The source code is public.',
      },
    ],
  },
};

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
    label: 'Four editors',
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
    label: 'App screens',
    title: 'Real Voffice v2.3.0 Android screens across Home, Docs, Sheets, Slides, PDF tools, and Scans.',
    items: [
      'Material 3 Expressive adaptive navigation across phones, foldables, tablets, and Chromebooks.',
      'Full keyboard and mouse support, desktop windowing, and instant in-file text search.',
    ],
  },
  {
    id: 'pdf',
    label: 'PDF tools',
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
    label: 'Scanner and text recognition',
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
    label: 'Privacy and stack',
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
  reference: 'Bhagavad Gita 2.47, Path of Knowledge (साङ्ख्ययोग)',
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
    label: 'Four layers and word meanings',
    title: 'Try Bhagavad Gita 2.47 across all 4 reading layers and word-by-word meanings.',
    items: [
      'Toggle Sanskrit, transliteration, Hindi, and English individually as you read.',
      'Tap any Sanskrit word chip below to view its meaning in English, Hindi, or Both.',
    ],
  },
  {
    id: 'screens',
    label: 'App screens',
    title: 'Real GitaVerse v2.0.1 screenshots from Android phones.',
    items: [
      'All 18 chapters across Action (1-6), Devotion (7-12), and Knowledge (13-18).',
      'Instant number jumps like 2.47, topic filters (Karma, Detachment, Duty), and recent searches.',
    ],
  },
  {
    id: 'habits',
    label: 'Privacy and reading habit',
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
    label: 'Themes and layout',
    title: 'Light, dark, system default, and true AMOLED black for comfortable study.',
    items: [
      'Material 3 dynamic color on Android 12+ and adaptive navigation on phones and tablets.',
      'Five font size choices with crisp Devanagari and Latin type pairing.',
    ],
  },
  {
    id: 'source',
    label: 'Open source and credits',
    title: 'Kotlin, Jetpack Compose, GPL v3+, and public-domain Ved Vyas Foundation text.',
    items: [
      'Free and open source on GitHub (github.com/vishesh0x/gitaverse) under GPL v3+.',
      'Sanskrit, transliteration, Hindi, and English verses from the public-domain Ved Vyas Foundation edition.',
      'Android 8.0 and up, current release Version 2.0.1.',
    ],
  },
] as const;


export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Scope',
    duration: '1 to 2 days',
    description:
      'We talk through what you need, list the pages or features, and send you a written scope with a price.',
    artifact: 'A written scope and quote',
  },
  {
    step: '02',
    title: 'First build',
    duration: 'Weeks 1 to 2',
    description:
      'We set up the database, the API, sign-in and the main screens on a private preview link.',
    artifact: 'A preview link you can open',
  },
  {
    step: '03',
    title: 'Finish and test',
    duration: 'Weeks 2 to 4',
    description:
      'We add payments, alerts and tests, and check every screen on phones and desktops.',
    artifact: 'A tested build',
  },
  {
    step: '04',
    title: 'Launch and handover',
    duration: 'Last week',
    description:
      'We publish to your domain or your Google Play account, then hand over the code, the keys and a setup guide.',
    artifact: 'The source code and keys',
  },
];

export const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: 'fixed-scope',
    name: 'A website or a first version of a product',
    idealFor: 'Company websites, online shops, product launch pages and small web apps.',
    timeline: '2 to 4 weeks',
    quoteModel: 'quoted after a scope call',
    billingNote: 'Paid in milestones that we agree before we start.',
    included: [
      'Pages that search engines can read, with structured data',
      'Designed for phones first, with forms and WhatsApp links that reach you',
      'Hosted on Cloudflare, on your own domain',
      'The Git repository and every account in your name',
    ],
    ctaLabel: 'Ask for a website quote',
  },
  {
    id: 'custom-system',
    name: 'An Android app or a custom business system',
    idealFor: 'Android apps, GST billing, booking systems and the internal tools your staff use every day.',
    timeline: '4 to 10 weeks',
    quoteModel: 'quoted per phase',
    billingNote: 'Each milestone is billed with an online invoice link.',
    included: [
      'Staff roles and permissions, a proper database and the integrations you need',
      'Online invoices and WhatsApp alerts where they help',
      'Offline storage on Android, or cloud backup',
      'No monthly fee per user',
    ],
    ctaLabel: 'Ask for a system quote',
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: 'pricing-quotes',
    question: 'Why do you give a price after a scope call and not online?',
    answer:
      'Each project needs different screens, data and services. When we know the scope, we can give you a price that does not change later.',
  },
  {
    id: 'how-billing-works',
    question: 'How do I pay for a project?',
    answer:
      'We agree on milestones first. For each milestone, we send an invoice with a payment link for the agreed amount. You can also pay by bank transfer.',
  },
  {
    id: 'code-ownership',
    question: 'Do we own the code and the accounts at the end?',
    answer:
      'Yes. When the last milestone is paid, you get the Git repository, the hosting setup and the Android signing keys. You do not pay us to keep using them.',
  },
  {
    id: 'geo-regions',
    question: 'Do you work with clients outside India?',
    answer: 'Yes. We work remotely with teams in India and in other countries.',
  },
];

export const STUDIO_PRINCIPLES: StudioPrinciple[] = [
  {
    index: '01',
    title: 'A written scope before code',
    summary:
      'Every project starts with a list of screens, data and milestones, so you know the cost and the dates before we start.',
  },
  {
    index: '02',
    title: 'Fast on ordinary phones',
    summary:
      'No heavy page builders and no unused scripts, so pages work well on a normal 4G connection.',
  },
  {
    index: '03',
    title: 'Pages that search engines can read',
    summary: 'Clear headings, correct metadata and structured data on every page.',
  },
  {
    index: '04',
    title: 'A full handover',
    summary:
      'You get the source code, the documentation and control of the hosting and the accounts.',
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
    stack: 'Static site built with Astro',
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
    stack: 'Static site built with Astro',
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
    stack: 'React and TypeScript',
    summary: 'A stays search with all-in pricing, date filters and a host flow, built on sample data.',
    image: '/images/work/wanderhost-home.webp',
    imageAlt: 'WanderHost home page with a stays search and all-in nightly prices',
    tone: 'ink',
  },
];

/** Default copy. The admin panel can change every field; text in *stars* shows in the accent colour. */
export const DEFAULT_SITE_COPY = {
  studioName: 'Virek Studio',
  domain: 'Virek',
  contactEmail: 'hello@virek.in',
  whatsappNumber: '',
  instagramHandle: 'virekstudio',
  heroEyebrow: 'Independent software studio',
  heroHeadline: 'Websites, Android apps and the software your business runs on.',
  heroSubheadline:
    'Virek Studio designs and builds fast websites, Android and web apps, and the internal tools that replace your spreadsheets. You get a clear scope before we start and the full source code when we finish.',
  heroImage: '/images/studio-desk.webp',
  heroImageAlt: 'A calm studio desk with a laptop, a notebook and a coffee cup in daylight',
  aboutHeadline: 'A small studio in Indore that builds software and hands it over.',
  aboutIntro:
    'Virek Studio is an independent studio from Indore, India. We design and build websites, Android apps and business systems for founders and teams in India and abroad, and we hand over every line of code.',
  footerTagline: 'Fast websites, Android and web apps, and business systems. Built in India for teams everywhere.',
  locationNote: 'Based in Indore, India. We work with teams worldwide.',
  responseSla: 'We reply within one business day with a first plan and the next step.',
  heroPrimaryCta: 'Start a project',
  heroSecondaryCta: 'See our work',
  navCta: 'Start a project',
  workHeadline: 'Apps and websites we have built.',
  workIntro:
    'Two Android apps on Google Play, the websites for them, and a web app demo built on sample data.',
  footerCtaHeadline: 'Tell us what you need built.',
  footerPrimaryCta: 'Start a project',
  footerSecondaryCta: 'See our work',
};
