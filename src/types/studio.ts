import type { EngagementModel } from '../utils/businessLogic';
import type { PaymentCurrency } from '../utils/paymentUtils';

export interface SiteSettings {
  studioName: string;
  domain: string;
  contactEmail: string;
  whatsappNumber: string;
  /** Instagram user name without the @. Empty hides the link. */
  instagramHandle: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  heroImageAlt: string;
  aboutHeadline: string;
  aboutIntro: string;
  footerTagline: string;
  locationNote: string;
  responseSla: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  navCta: string;
  workHeadline: string;
  workIntro: string;
  footerCtaHeadline: string;
  footerPrimaryCta: string;
  footerSecondaryCta: string;
}

export interface StudioProject {
  id: string;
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
  screenshots: StudioProjectScreenshot[];
  isFeatured?: boolean;
}

export interface StudioProjectScreenshot {
  id: string;
  title: string;
  src: string;
  alt: string;
}

export interface StudioCapability {
  id: string;
  index: string;
  title: string;
  outcome: string;
  description: string;
  deliverables: string[];
}

export interface StudioProcessStep {
  id: string;
  step: string;
  title: string;
  duration: string;
  description: string;
  artifact: string;
}

export interface StudioFaq {
  id: string;
  question: string;
  answer: string;
}

export interface StudioPrincipleItem {
  id: string;
  index: string;
  title: string;
  summary: string;
}

export type SubmissionStatus = 'new' | 'reviewed' | 'replied' | 'archived';

export interface ContactSubmissionRecord {
  id: string;
  name: string;
  contact: string;
  company: string;
  engagementModel: EngagementModel;
  brief: string;
  status: SubmissionStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'pending' | 'paid' | 'cancelled';

export interface StudioInvoiceRecord {
  id: string;
  invoiceCode: string;
  clientName: string;
  clientContact: string;
  amount: number;
  currency: PaymentCurrency;
  milestoneNote: string;
  status: InvoiceStatus;
  orderId: string;
  paymentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicInvoiceSummary {
  invoiceCode: string;
  clientName: string;
  amount: number;
  currency: PaymentCurrency;
  milestoneNote: string;
  status: InvoiceStatus;
  updatedAt: string;
}

export interface PublicStudioContent {
  siteSettings: SiteSettings;
  projects: StudioProject[];
  capabilities: StudioCapability[];
  processSteps: StudioProcessStep[];
  faqs: StudioFaq[];
  studioPrinciples: StudioPrincipleItem[];
}

export interface AdminDashboardBundle extends PublicStudioContent {
  submissions: ContactSubmissionRecord[];
  invoices: StudioInvoiceRecord[];
  storageBackend: 'cloudflare-d1' | 'local-store';
  mediaBackend: 'cloudflare-r2' | 'local-uploads';
}
