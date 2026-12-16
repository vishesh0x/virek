import { SHIPPED_PRODUCTS } from './virekData';

export interface RouteMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

/**
 * Title and description for each page. The pages use these in the browser, and
 * the build writes them into a separate HTML file for each page, so search
 * engines and link previews get the right text before any script runs.
 */
export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Virek Studio | Websites, Android apps and business systems you own',
    description:
      'Virek Studio is an independent studio from India. We design and build fast websites, Android and web apps, and internal business systems, and hand over the full source code.',
  },
  '/work': {
    title: 'Work: Android apps, websites and web builds | Virek Studio',
    description:
      'Voffice, an offline office suite for Android; GitaVerse, an offline Bhagavad Gita reader; the websites for both; and the WanderHost stays demo.',
  },
  '/services': {
    title: 'Services: websites, Android apps and business systems | Virek Studio',
    description:
      'Websites, Android and web apps, and business systems that replace spreadsheets. Priced after a short scope call, with the full source code at the end.',
  },
  '/process': {
    title: 'How a project runs, from scope to handover | Virek Studio',
    description:
      'Four steps: a written scope and price, a first build on a preview link, testing on phones and desktops, then launch and a full handover of the code.',
  },
  '/about': {
    title: 'About Virek Studio: an independent software studio from India',
    description:
      'Virek Studio is an independent studio from Indore, India that builds fast websites, offline-first Android apps and business systems, and hands over the full source code.',
  },
  '/contact': {
    title: 'Start a project | Virek Studio',
    description:
      'Tell Virek Studio what you want to build: a website, an Android or web app, or a business system. We reply within one business day. Email hello@virek.in.',
  },
  '/pay': {
    title: 'Pay an invoice | Virek Studio',
    description: 'Look up a Virek Studio invoice by its code, check the milestone and pay online.',
    noindex: true,
  },
  '/privacy': {
    title: 'Privacy policy | Virek Studio',
    description:
      'What virek.in collects through the contact form and invoice payments, where it is kept, and how to ask for a copy or deletion.',
  },
  '/terms': {
    title: 'Terms of service | Virek Studio',
    description:
      'Project scope, custom milestone quotes, code ownership, and billing terms for Virek Studio software engineering services.',
  },
  '/refund-policy': {
    title: 'Cancellation and refund policy | Virek Studio',
    description: 'Cancellation, milestone dispute resolution, and duplicate payment refund rules for Virek Studio.',
  },
  ...Object.fromEntries(
    SHIPPED_PRODUCTS.map((p) => [
      `/work/${p.id}`,
      { title: `${p.name}: ${p.category} | Virek Studio`, description: p.summary },
    ])
  ),
};
