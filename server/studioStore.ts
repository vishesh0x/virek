import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  CAPABILITIES,
  FAQ_ITEMS,
  getDefaultProjectScreenshots,
  PROCESS_STEPS,
  SHIPPED_PRODUCTS,
  STUDIO_PRINCIPLES,
} from '../src/data/virekData.ts';
import type {
  AdminDashboardBundle,
  ContactSubmissionRecord,
  InvoiceStatus,
  PublicStudioContent,
  SiteSettings,
  StudioCapability,
  StudioFaq,
  StudioInvoiceRecord,
  StudioPrincipleItem,
  StudioProcessStep,
  StudioProject,
  StudioProjectScreenshot,
  SubmissionStatus,
} from '../src/types/studio.ts';
import { validateInquiryForm, type EngagementModel } from '../src/utils/businessLogic.ts';
import {
  normalizeInvoiceId,
  validateInvoiceAmount,
  type PaymentCurrency,
} from '../src/utils/paymentUtils.ts';
import {
  isSafeDisplayImageUrl,
  isSafeExternalHttpUrl,
  isValidSlugId,
  isValidWhatsAppDigits,
  sanitizePlainText,
} from '../src/utils/securityValidation.ts';
import {
  constantTimeStringCompare,
  getEnvAdminPassword,
  hashPasswordScrypt,
  verifyPasswordScrypt,
} from './adminAuth.ts';
import {
  ensureD1Schema,
  getCloudflareD1Config,
  queryD1,
  type CloudflareD1Config,
} from './cloudflareD1.ts';
import { getCloudflareR2Config } from './cloudflareR2.ts';

interface LocalStudioDatabase extends PublicStudioContent {
  adminAuth: {
    email: string;
    passwordHash: string;
    createdAt: string;
  } | null;
  submissions: ContactSubmissionRecord[];
  invoices: StudioInvoiceRecord[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  studioName: 'Virek',
  domain: 'Virek',
  contactEmail: 'hello@virek.in',
  whatsappNumber: '',
  heroEyebrow: 'Virek Studio · Websites, Mobile Apps, and Custom Systems',
  heroHeadline: 'We build fast websites, mobile apps, and business systems.',
  heroSubheadline:
    'We replace slow websites and manual spreadsheets with fast software that your team owns outright.',
  heroImage: '/src/assets/images/virek_studio_workspace_1797225978373.jpg',
  heroImageAlt: 'Minimalist Virek studio desk in natural daylight',
  aboutHeadline: 'We build reliable software that teams own without recurring lock-in',
  aboutIntro:
    'Virek operates from India and delivers websites, Android utilities, and internal operations software for teams worldwide.',
  footerTagline:
    'Virek builds fast websites, Android apps, and internal business systems for teams in India and globally.',
  locationNote: 'Built in India · Serving teams worldwide',
  responseSla:
    'We reply within one business day with a clear technical plan and milestone schedule.',
  heroPrimaryCta: 'Start a Project',
  heroSecondaryCta: 'Explore Shipped Work',
  navCta: 'Start a Project',
  workHeadline: 'Live Android apps, web platforms, and operational case studies',
  workIntro: 'Explore our shipped products and compare manual workflows before and after custom software.',
  footerCtaHeadline: 'Let’s make your next idea real.',
  footerPrimaryCta: 'Start a project',
  footerSecondaryCta: 'Explore our work',
};

function buildDefaultContent(): PublicStudioContent {
  return {
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
    projects: SHIPPED_PRODUCTS.map((p, idx) => ({
      ...p,
      screenshots: getDefaultProjectScreenshots(p.id),
      isFeatured: idx === 0,
    })),
    capabilities: CAPABILITIES.map((c, idx) => ({
      id: `cap-${idx + 1}`,
      ...c,
    })),
    processSteps: PROCESS_STEPS.map((s, idx) => ({
      id: `step-${idx + 1}`,
      ...s,
    })),
    faqs: FAQ_ITEMS.map((f) => ({ ...f })),
    studioPrinciples: STUDIO_PRINCIPLES.map((p, idx) => ({
      id: `principle-${idx + 1}`,
      ...p,
    })),
  };
}

function parseJsonField<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class StudioStore {
  private readonly dataFilePath: string;
  private readonly useLocalStorage: boolean;
  private d1Initialized = false;

  constructor(dataDir: string, options: { useLocalStorage?: boolean } = {}) {
    const resolvedDir = path.resolve(dataDir);
    this.useLocalStorage = options.useLocalStorage ?? true;
    if (this.useLocalStorage) fs.mkdirSync(resolvedDir, { recursive: true });
    this.dataFilePath = path.resolve(resolvedDir, 'studio-db.json');
  }

  getStorageBackend(): 'cloudflare-d1' | 'local-store' {
    return getCloudflareD1Config() ? 'cloudflare-d1' : 'local-store';
  }

  getMediaBackend(): 'cloudflare-r2' | 'local-uploads' {
    return getCloudflareR2Config() ? 'cloudflare-r2' : 'local-uploads';
  }

  private readLocalDb(): LocalStudioDatabase {
    if (!this.useLocalStorage) throw new Error('Cloudflare D1 is required in this runtime.');
    const defaults = buildDefaultContent();
    if (!fs.existsSync(this.dataFilePath)) {
      const initial: LocalStudioDatabase = {
        ...defaults,
        adminAuth: null,
        submissions: [],
        invoices: [],
      };
      this.writeLocalDb(initial);
      return initial;
    }

    try {
      const raw = fs.readFileSync(this.dataFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalStudioDatabase>;
      return {
        siteSettings: { ...defaults.siteSettings, ...(parsed.siteSettings ?? {}), domain: 'Virek' },
        projects: Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects.map((project) => ({
              ...project,
              screenshots: Array.isArray(project.screenshots)
                ? project.screenshots
                : getDefaultProjectScreenshots(project.id),
            }))
          : defaults.projects,
        capabilities:
          Array.isArray(parsed.capabilities) && parsed.capabilities.length > 0
            ? parsed.capabilities
            : defaults.capabilities,
        processSteps:
          Array.isArray(parsed.processSteps) && parsed.processSteps.length > 0
            ? parsed.processSteps
            : defaults.processSteps,
        faqs: Array.isArray(parsed.faqs) && parsed.faqs.length > 0 ? parsed.faqs : defaults.faqs,
        studioPrinciples:
          Array.isArray(parsed.studioPrinciples) && parsed.studioPrinciples.length > 0
            ? parsed.studioPrinciples
            : defaults.studioPrinciples,
        adminAuth: parsed.adminAuth ?? null,
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
        invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      };
    } catch {
      return {
        ...defaults,
        adminAuth: null,
        submissions: [],
        invoices: [],
      };
    }
  }

  private writeLocalDb(next: LocalStudioDatabase): void {
    if (!this.useLocalStorage) throw new Error('Cloudflare D1 is required in this runtime.');
    const dir = path.dirname(this.dataFilePath);
    fs.mkdirSync(dir, { recursive: true });
    const tempPath = path.resolve(dir, `.studio-db-${crypto.randomUUID()}.tmp`);
    fs.writeFileSync(tempPath, JSON.stringify(next, null, 2), { mode: 0o600 });
    fs.renameSync(tempPath, this.dataFilePath);
  }

  private async getD1(): Promise<CloudflareD1Config | null> {
    const cfg = getCloudflareD1Config();
    if (!cfg) {
      if (!this.useLocalStorage) throw new Error('Cloudflare D1 is not configured for this Worker.');
      return null;
    }
    if (!this.d1Initialized) {
      await ensureD1Schema(cfg);
      await this.seedD1IfEmpty(cfg);
      this.d1Initialized = true;
    }
    return cfg;
  }

  private async seedD1IfEmpty(cfg: CloudflareD1Config): Promise<void> {
    const defaults = buildDefaultContent();
    const now = new Date().toISOString();

    const existingSettings = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM site_settings LIMIT 1',
      []
    );
    if (existingSettings.length === 0) {
      await queryD1(
        cfg,
        'INSERT OR IGNORE INTO site_settings (id, data_json, updated_at) VALUES (?, ?, ?)',
        ['default', JSON.stringify(defaults.siteSettings), now]
      );
    }

    const existingProjects = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM projects LIMIT 1',
      []
    );
    if (existingProjects.length === 0) {
      for (let i = 0; i < defaults.projects.length; i += 1) {
        const p = defaults.projects[i];
        await queryD1(
          cfg,
          `INSERT OR IGNORE INTO projects
           (id, sort_order, name, subdomain, url, category, availability, image, image_alt, headline, summary, highlights_json, gallery_json, is_featured, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            i,
            p.name,
            p.subdomain,
            p.url,
            p.category,
            p.availability,
            p.image,
            p.imageAlt,
            p.headline,
            p.summary,
            JSON.stringify(p.highlights),
            JSON.stringify(p.screenshots),
            p.isFeatured ? 1 : 0,
            now,
          ]
        );
      }
    }

    const existingCaps = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM capabilities LIMIT 1',
      []
    );
    if (existingCaps.length === 0) {
      for (let i = 0; i < defaults.capabilities.length; i += 1) {
        const c = defaults.capabilities[i];
        await queryD1(
          cfg,
          `INSERT OR IGNORE INTO capabilities
           (id, sort_order, index_label, title, outcome, description, deliverables_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [c.id, i, c.index, c.title, c.outcome, c.description, JSON.stringify(c.deliverables)]
        );
      }
    }

    const existingSteps = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM process_steps LIMIT 1',
      []
    );
    if (existingSteps.length === 0) {
      for (let i = 0; i < defaults.processSteps.length; i += 1) {
        const s = defaults.processSteps[i];
        await queryD1(
          cfg,
          `INSERT OR IGNORE INTO process_steps
           (id, sort_order, step, title, duration, description, artifact)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [s.id, i, s.step, s.title, s.duration, s.description, s.artifact]
        );
      }
    }

    const existingFaqs = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM faqs LIMIT 1',
      []
    );
    if (existingFaqs.length === 0) {
      for (let i = 0; i < defaults.faqs.length; i += 1) {
        const f = defaults.faqs[i];
        await queryD1(
          cfg,
          'INSERT OR IGNORE INTO faqs (id, sort_order, question, answer) VALUES (?, ?, ?, ?)',
          [f.id, i, f.question, f.answer]
        );
      }
    }

    const existingPrinciples = await queryD1<{ id: string }>(
      cfg,
      'SELECT id FROM studio_principles LIMIT 1',
      []
    );
    if (existingPrinciples.length === 0) {
      for (let i = 0; i < defaults.studioPrinciples.length; i += 1) {
        const p = defaults.studioPrinciples[i];
        await queryD1(
          cfg,
          `INSERT OR IGNORE INTO studio_principles
           (id, sort_order, index_label, title, summary)
           VALUES (?, ?, ?, ?, ?)`,
          [p.id, i, p.index, p.title, p.summary]
        );
      }
    }
  }

  async needsAdminSetup(): Promise<boolean> {
    if (getEnvAdminPassword()) {
      return false;
    }

    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{ id: string }>(d1, 'SELECT id FROM admin_auth LIMIT 1', []);
      return rows.length === 0;
    }

    const db = this.readLocalDb();
    return !db.adminAuth?.passwordHash;
  }

  async claimInitialAdminPassword(password: string, email = 'hello@virek.in'): Promise<void> {
    if (getEnvAdminPassword()) {
      throw new Error('ALREADY_CONFIGURED');
    }

    const hashed = hashPasswordScrypt(password);
    const now = new Date().toISOString();

    const d1 = await this.getD1();
    if (d1) {
      const existing = await queryD1<{ id: string }>(d1, 'SELECT id FROM admin_auth LIMIT 1', []);
      if (existing.length > 0) {
        throw new Error('ALREADY_CONFIGURED');
      }
      try {
        await queryD1(
          d1,
          'INSERT INTO admin_auth (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)',
          ['primary', email, hashed, now]
        );
      } catch {
        throw new Error('ALREADY_CONFIGURED');
      }
      return;
    }

    const db = this.readLocalDb();
    if (db.adminAuth?.passwordHash) {
      throw new Error('ALREADY_CONFIGURED');
    }
    db.adminAuth = { email, passwordHash: hashed, createdAt: now };
    this.writeLocalDb(db);
  }

  async verifyAdminLogin(password: string): Promise<boolean> {
    const envPw = getEnvAdminPassword();
    if (envPw) {
      return constantTimeStringCompare(password, envPw);
    }

    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{ password_hash: string }>(
        d1,
        'SELECT password_hash FROM admin_auth WHERE id = ? LIMIT 1',
        ['primary']
      );
      if (rows.length === 0) return false;
      return verifyPasswordScrypt(password, rows[0].password_hash);
    }

    const db = this.readLocalDb();
    if (!db.adminAuth?.passwordHash) return false;
    return verifyPasswordScrypt(password, db.adminAuth.passwordHash);
  }

  async getPublicContent(): Promise<PublicStudioContent> {
    const defaults = buildDefaultContent();
    const d1 = await this.getD1();

    if (d1) {
      const [settingsRows, projectRows, capRows, stepRows, faqRows, principleRows] =
        await Promise.all([
          queryD1<{ data_json: string }>(
            d1,
            'SELECT data_json FROM site_settings WHERE id = ? LIMIT 1',
            ['default']
          ),
          queryD1<{
            id: string;
            name: string;
            subdomain: string;
            url: string;
            category: string;
            availability: string;
            image: string;
            image_alt: string;
            headline: string;
            summary: string;
            highlights_json: string;
            gallery_json: string | null;
            is_featured: number;
          }>(d1, 'SELECT * FROM projects ORDER BY sort_order ASC', []),
          queryD1<{
            id: string;
            index_label: string;
            title: string;
            outcome: string;
            description: string;
            deliverables_json: string;
          }>(d1, 'SELECT * FROM capabilities ORDER BY sort_order ASC', []),
          queryD1<{
            id: string;
            step: string;
            title: string;
            duration: string;
            description: string;
            artifact: string;
          }>(d1, 'SELECT * FROM process_steps ORDER BY sort_order ASC', []),
          queryD1<{ id: string; question: string; answer: string }>(
            d1,
            'SELECT * FROM faqs ORDER BY sort_order ASC',
            []
          ),
          queryD1<{
            id: string;
            index_label: string;
            title: string;
            summary: string;
          }>(d1, 'SELECT * FROM studio_principles ORDER BY sort_order ASC', []),
        ]);

      const parsedSettings = settingsRows[0]?.data_json
        ? {
            ...defaults.siteSettings,
            ...parseJsonField<Partial<SiteSettings>>(settingsRows[0].data_json, {}),
            domain: 'Virek',
          }
        : defaults.siteSettings;

      return {
        siteSettings: parsedSettings,
        projects:
          projectRows.length > 0
            ? projectRows.map((r) => ({
                id: r.id,
                name: r.name,
                subdomain: r.subdomain,
                url: r.url,
                category: r.category,
                availability: r.availability,
                image: r.image,
                imageAlt: r.image_alt,
                headline: r.headline,
                summary: r.summary,
                highlights: parseJsonField<string[]>(r.highlights_json, []),
                screenshots: r.gallery_json === null
                  ? getDefaultProjectScreenshots(r.id)
                  : parseJsonField(r.gallery_json, []),
                isFeatured: r.is_featured === 1,
              }))
            : defaults.projects,
        capabilities:
          capRows.length > 0
            ? capRows.map((c) => ({
                id: c.id,
                index: c.index_label,
                title: c.title,
                outcome: c.outcome,
                description: c.description,
                deliverables: parseJsonField<string[]>(c.deliverables_json, []),
              }))
            : defaults.capabilities,
        processSteps: stepRows.length > 0 ? stepRows : defaults.processSteps,
        faqs: faqRows.length > 0 ? faqRows : defaults.faqs,
        studioPrinciples:
          principleRows.length > 0
            ? principleRows.map((p) => ({
                id: p.id,
                index: p.index_label,
                title: p.title,
                summary: p.summary,
              }))
            : defaults.studioPrinciples,
      };
    }

    const db = this.readLocalDb();
    return {
      siteSettings: db.siteSettings,
      projects: db.projects,
      capabilities: db.capabilities,
      processSteps: db.processSteps,
      faqs: db.faqs,
      studioPrinciples: db.studioPrinciples,
    };
  }

  async createSubmission(rawInput: {
    name: unknown;
    contact: unknown;
    company: unknown;
    engagementModel: unknown;
    brief: unknown;
  }): Promise<ContactSubmissionRecord> {
    const model: EngagementModel =
      rawInput.engagementModel === 'custom-system' || rawInput.engagementModel === 'app-build'
        ? rawInput.engagementModel
        : 'fixed-scope';

    const sanitized = {
      name: sanitizePlainText(rawInput.name, 100),
      contact: sanitizePlainText(rawInput.contact, 120),
      company: sanitizePlainText(rawInput.company, 120),
      engagementModel: model,
      brief: sanitizePlainText(rawInput.brief, 2000),
    };

    const errors = validateInquiryForm(sanitized);
    if (Object.keys(errors).length > 0) {
      const err = new Error('INVALID_SUBMISSION');
      (err as Error & { validationErrors?: unknown }).validationErrors = errors;
      throw err;
    }

    const now = new Date().toISOString();
    const record: ContactSubmissionRecord = {
      id: `sub-${crypto.randomUUID().slice(0, 12)}`,
      ...sanitized,
      status: 'new',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    };

    const d1 = await this.getD1();
    if (d1) {
      await queryD1(
        d1,
        `INSERT INTO contact_submissions
         (id, name, contact, company, engagement_model, brief, status, admin_note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.id,
          record.name,
          record.contact,
          record.company,
          record.engagementModel,
          record.brief,
          record.status,
          record.adminNote,
          record.createdAt,
          record.updatedAt,
        ]
      );
      return record;
    }

    const db = this.readLocalDb();
    db.submissions = [record, ...db.submissions].slice(0, 500);
    this.writeLocalDb(db);
    return record;
  }

  async listSubmissions(): Promise<ContactSubmissionRecord[]> {
    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{
        id: string;
        name: string;
        contact: string;
        company: string;
        engagement_model: EngagementModel;
        brief: string;
        status: SubmissionStatus;
        admin_note: string;
        created_at: string;
        updated_at: string;
      }>(d1, 'SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 300', []);

      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        contact: r.contact,
        company: r.company,
        engagementModel: r.engagement_model,
        brief: r.brief,
        status: r.status,
        adminNote: r.admin_note,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    }

    return this.readLocalDb().submissions;
  }

  async updateSubmission(
    id: string,
    updates: { status?: unknown; adminNote?: unknown }
  ): Promise<ContactSubmissionRecord | null> {
    if (!isValidSlugId(id)) return null;

    const validStatus: SubmissionStatus | undefined =
      updates.status === 'new' ||
      updates.status === 'reviewed' ||
      updates.status === 'replied' ||
      updates.status === 'archived'
        ? updates.status
        : undefined;

    const cleanNote =
      updates.adminNote !== undefined ? sanitizePlainText(updates.adminNote, 1000) : undefined;
    const now = new Date().toISOString();

    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{
        id: string;
        name: string;
        contact: string;
        company: string;
        engagement_model: EngagementModel;
        brief: string;
        status: SubmissionStatus;
        admin_note: string;
        created_at: string;
      }>(d1, 'SELECT * FROM contact_submissions WHERE id = ? LIMIT 1', [id]);

      if (rows.length === 0) return null;
      const current = rows[0];
      const nextStatus = validStatus ?? current.status;
      const nextNote = cleanNote !== undefined ? cleanNote : current.admin_note;

      await queryD1(
        d1,
        'UPDATE contact_submissions SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?',
        [nextStatus, nextNote, now, id]
      );

      return {
        id: current.id,
        name: current.name,
        contact: current.contact,
        company: current.company,
        engagementModel: current.engagement_model,
        brief: current.brief,
        status: nextStatus,
        adminNote: nextNote,
        createdAt: current.created_at,
        updatedAt: now,
      };
    }

    const db = this.readLocalDb();
    const idx = db.submissions.findIndex((s) => s.id === id);
    if (idx === -1) return null;

    db.submissions[idx] = {
      ...db.submissions[idx],
      status: validStatus ?? db.submissions[idx].status,
      adminNote: cleanNote !== undefined ? cleanNote : db.submissions[idx].adminNote,
      updatedAt: now,
    };
    this.writeLocalDb(db);
    return db.submissions[idx];
  }

  async deleteSubmission(id: string): Promise<boolean> {
    if (!isValidSlugId(id)) return false;

    const d1 = await this.getD1();
    if (d1) {
      const existing = await queryD1<{ id: string }>(
        d1,
        'SELECT id FROM contact_submissions WHERE id = ? LIMIT 1',
        [id]
      );
      if (existing.length === 0) return false;
      await queryD1(d1, 'DELETE FROM contact_submissions WHERE id = ?', [id]);
      return true;
    }

    const db = this.readLocalDb();
    const before = db.submissions.length;
    db.submissions = db.submissions.filter((s) => s.id !== id);
    if (db.submissions.length === before) return false;
    this.writeLocalDb(db);
    return true;
  }

  async saveSiteSettings(raw: Partial<SiteSettings>): Promise<SiteSettings> {
    const current = (await this.getPublicContent()).siteSettings;

    const cleanEmail = sanitizePlainText(raw.contactEmail ?? current.contactEmail, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      throw new Error('Enter a valid studio email address.');
    }

    const cleanWhatsApp = sanitizePlainText(raw.whatsappNumber ?? current.whatsappNumber, 30);
    if (!isValidWhatsAppDigits(cleanWhatsApp)) {
      throw new Error('WhatsApp number must contain 10 to 15 digits.');
    }

    const nextHeroImage = sanitizePlainText(raw.heroImage ?? current.heroImage, 600);
    if (!isSafeDisplayImageUrl(nextHeroImage)) {
      throw new Error('Hero image URL must be a valid HTTPS link or studio asset path.');
    }

    const next: SiteSettings = {
      studioName: sanitizePlainText(raw.studioName ?? current.studioName, 60) || current.studioName,
      domain: sanitizePlainText(raw.domain ?? current.domain, 80) || current.domain,
      contactEmail: cleanEmail,
      whatsappNumber: cleanWhatsApp.replace(/[\s\-()+]/g, ''),
      heroEyebrow: sanitizePlainText(raw.heroEyebrow ?? current.heroEyebrow, 160),
      heroHeadline: sanitizePlainText(raw.heroHeadline ?? current.heroHeadline, 200),
      heroSubheadline: sanitizePlainText(raw.heroSubheadline ?? current.heroSubheadline, 360),
      heroImage: nextHeroImage,
      heroImageAlt: sanitizePlainText(raw.heroImageAlt ?? current.heroImageAlt, 200),
      aboutHeadline: sanitizePlainText(raw.aboutHeadline ?? current.aboutHeadline, 200),
      aboutIntro: sanitizePlainText(raw.aboutIntro ?? current.aboutIntro, 500),
      footerTagline: sanitizePlainText(raw.footerTagline ?? current.footerTagline, 260),
      locationNote: sanitizePlainText(raw.locationNote ?? current.locationNote, 120),
      responseSla: sanitizePlainText(raw.responseSla ?? current.responseSla, 220),
      heroPrimaryCta: sanitizePlainText(raw.heroPrimaryCta ?? current.heroPrimaryCta, 60),
      heroSecondaryCta: sanitizePlainText(raw.heroSecondaryCta ?? current.heroSecondaryCta, 60),
      navCta: sanitizePlainText(raw.navCta ?? current.navCta, 60),
      workHeadline: sanitizePlainText(raw.workHeadline ?? current.workHeadline, 200),
      workIntro: sanitizePlainText(raw.workIntro ?? current.workIntro, 360),
      footerCtaHeadline: sanitizePlainText(raw.footerCtaHeadline ?? current.footerCtaHeadline, 140),
      footerPrimaryCta: sanitizePlainText(raw.footerPrimaryCta ?? current.footerPrimaryCta, 60),
      footerSecondaryCta: sanitizePlainText(raw.footerSecondaryCta ?? current.footerSecondaryCta, 60),
    };

    const now = new Date().toISOString();
    const d1 = await this.getD1();
    if (d1) {
      await queryD1(
        d1,
        'INSERT OR REPLACE INTO site_settings (id, data_json, updated_at) VALUES (?, ?, ?)',
        ['default', JSON.stringify(next), now]
      );
      return next;
    }

    const db = this.readLocalDb();
    db.siteSettings = next;
    this.writeLocalDb(db);
    return next;
  }

  async saveProjects(rawProjects: unknown): Promise<StudioProject[]> {
    if (!Array.isArray(rawProjects) || rawProjects.length === 0 || rawProjects.length > 30) {
      throw new Error('Provide between 1 and 30 studio projects.');
    }

    const validated: StudioProject[] = rawProjects.map((item, idx) => {
      const p = (item ?? {}) as Record<string, unknown>;
      const id = isValidSlugId(p.id) ? p.id : `project-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`;
      const name = sanitizePlainText(p.name, 80);
      const subdomain = sanitizePlainText(p.subdomain, 120);
      const url = sanitizePlainText(p.url, 500);
      const category = sanitizePlainText(p.category, 100);
      const availability = sanitizePlainText(p.availability, 100);
      const image = sanitizePlainText(p.image, 600);
      const imageAlt = sanitizePlainText(p.imageAlt, 200);
      const headline = sanitizePlainText(p.headline, 200);
      const summary = sanitizePlainText(p.summary, 600);
      const highlights = Array.isArray(p.highlights)
        ? p.highlights
            .map((h) => sanitizePlainText(h, 220))
            .filter(Boolean)
            .slice(0, 8)
        : [];
      if (Array.isArray(p.screenshots) && p.screenshots.length > 16) {
        throw new Error(`Project "${name || idx + 1}" can have at most 16 screenshots.`);
      }
      const screenshots = Array.isArray(p.screenshots)
        ? p.screenshots.slice(0, 16).map((rawScreenshot, screenshotIdx) => {
            const screenshot = (rawScreenshot ?? {}) as Record<string, unknown>;
            const src = sanitizePlainText(screenshot.src, 600);
            if (!src) return null;
            if (!isSafeDisplayImageUrl(src)) {
              throw new Error(`Project "${name || idx + 1}" screenshot #${screenshotIdx + 1} needs a valid image URL or asset path.`);
            }
            return {
              id: isValidSlugId(screenshot.id) ? screenshot.id : `${id}-screen-${screenshotIdx + 1}`,
              title: sanitizePlainText(screenshot.title, 120) || `Screenshot ${screenshotIdx + 1}`,
              src,
              alt: sanitizePlainText(screenshot.alt, 200) || `${name} screenshot ${screenshotIdx + 1}`,
            };
          }).filter((screenshot): screenshot is StudioProjectScreenshot => screenshot !== null)
        : [];

      if (!name || !headline || !summary) {
        throw new Error(`Project #${idx + 1} requires a name, headline, and summary.`);
      }
      if (!isSafeExternalHttpUrl(url)) {
        throw new Error(`Project "${name}" must use a valid http:// or https:// link.`);
      }
      if (!isSafeDisplayImageUrl(image)) {
        throw new Error(
          `Project "${name}" must use an uploaded image path or a valid https:// image URL.`
        );
      }

      return {
        id,
        name,
        subdomain: subdomain || `${id}.virek.in`,
        url,
        category: category || 'Software Product',
        availability: availability || 'Live',
        image,
        imageAlt: imageAlt || `${name} showcase`,
        headline,
        summary,
        highlights,
        screenshots,
        isFeatured: idx === 0 ? true : Boolean(p.isFeatured),
      };
    });

    const now = new Date().toISOString();
    const d1 = await this.getD1();
    if (d1) {
      await queryD1(d1, 'DELETE FROM projects', []);
      for (let i = 0; i < validated.length; i += 1) {
        const p = validated[i];
        await queryD1(
          d1,
          `INSERT INTO projects
           (id, sort_order, name, subdomain, url, category, availability, image, image_alt, headline, summary, highlights_json, gallery_json, is_featured, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.id,
            i,
            p.name,
            p.subdomain,
            p.url,
            p.category,
            p.availability,
            p.image,
            p.imageAlt,
            p.headline,
            p.summary,
            JSON.stringify(p.highlights),
            JSON.stringify(p.screenshots),
            p.isFeatured ? 1 : 0,
            now,
          ]
        );
      }
      return validated;
    }

    const db = this.readLocalDb();
    db.projects = validated;
    this.writeLocalDb(db);
    return validated;
  }

  async saveServicesAndContent(raw: {
    capabilities?: unknown;
    processSteps?: unknown;
    faqs?: unknown;
    studioPrinciples?: unknown;
  }): Promise<Pick<PublicStudioContent, 'capabilities' | 'processSteps' | 'faqs' | 'studioPrinciples'>> {
    const current = await this.getPublicContent();

    let nextCaps: StudioCapability[] = current.capabilities;
    if (Array.isArray(raw.capabilities) && raw.capabilities.length > 0 && raw.capabilities.length <= 12) {
      nextCaps = raw.capabilities.map((c, idx) => {
        const item = (c ?? {}) as Record<string, unknown>;
        const title = sanitizePlainText(item.title, 100);
        const outcome = sanitizePlainText(item.outcome, 240);
        const description = sanitizePlainText(item.description, 600);
        if (!title || !outcome) {
          throw new Error(`Service #${idx + 1} requires a title and outcome.`);
        }
        return {
          id: isValidSlugId(item.id) ? item.id : `cap-${idx + 1}`,
          index: sanitizePlainText(item.index, 10) || String(idx + 1).padStart(2, '0'),
          title,
          outcome,
          description,
          deliverables: Array.isArray(item.deliverables)
            ? item.deliverables.map((d) => sanitizePlainText(d, 200)).filter(Boolean).slice(0, 8)
            : [],
        };
      });
    }

    let nextSteps: StudioProcessStep[] = current.processSteps;
    if (Array.isArray(raw.processSteps) && raw.processSteps.length > 0 && raw.processSteps.length <= 10) {
      nextSteps = raw.processSteps.map((s, idx) => {
        const item = (s ?? {}) as Record<string, unknown>;
        const title = sanitizePlainText(item.title, 100);
        const description = sanitizePlainText(item.description, 400);
        if (!title || !description) {
          throw new Error(`Process step #${idx + 1} requires a title and description.`);
        }
        return {
          id: isValidSlugId(item.id) ? item.id : `step-${idx + 1}`,
          step: sanitizePlainText(item.step, 10) || String(idx + 1).padStart(2, '0'),
          title,
          duration: sanitizePlainText(item.duration, 40),
          description,
          artifact: sanitizePlainText(item.artifact, 140),
        };
      });
    }

    let nextFaqs: StudioFaq[] = current.faqs;
    if (Array.isArray(raw.faqs) && raw.faqs.length > 0 && raw.faqs.length <= 20) {
      nextFaqs = raw.faqs.map((f, idx) => {
        const item = (f ?? {}) as Record<string, unknown>;
        const question = sanitizePlainText(item.question, 220);
        const answer = sanitizePlainText(item.answer, 800);
        if (!question || !answer) {
          throw new Error(`FAQ #${idx + 1} requires both a question and an answer.`);
        }
        return {
          id: isValidSlugId(item.id) ? item.id : `faq-${idx + 1}`,
          question,
          answer,
        };
      });
    }

    let nextPrinciples: StudioPrincipleItem[] = current.studioPrinciples;
    if (
      Array.isArray(raw.studioPrinciples) &&
      raw.studioPrinciples.length > 0 &&
      raw.studioPrinciples.length <= 10
    ) {
      nextPrinciples = raw.studioPrinciples.map((p, idx) => {
        const item = (p ?? {}) as Record<string, unknown>;
        const title = sanitizePlainText(item.title, 100);
        const summary = sanitizePlainText(item.summary, 400);
        if (!title || !summary) {
          throw new Error(`Studio principle #${idx + 1} requires a title and summary.`);
        }
        return {
          id: isValidSlugId(item.id) ? item.id : `principle-${idx + 1}`,
          index: sanitizePlainText(item.index, 10) || String(idx + 1).padStart(2, '0'),
          title,
          summary,
        };
      });
    }

    const d1 = await this.getD1();
    if (d1) {
      await queryD1(d1, 'DELETE FROM capabilities', []);
      for (let i = 0; i < nextCaps.length; i += 1) {
        const c = nextCaps[i];
        await queryD1(
          d1,
          `INSERT INTO capabilities
           (id, sort_order, index_label, title, outcome, description, deliverables_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [c.id, i, c.index, c.title, c.outcome, c.description, JSON.stringify(c.deliverables)]
        );
      }

      await queryD1(d1, 'DELETE FROM process_steps', []);
      for (let i = 0; i < nextSteps.length; i += 1) {
        const s = nextSteps[i];
        await queryD1(
          d1,
          `INSERT INTO process_steps
           (id, sort_order, step, title, duration, description, artifact)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [s.id, i, s.step, s.title, s.duration, s.description, s.artifact]
        );
      }

      await queryD1(d1, 'DELETE FROM faqs', []);
      for (let i = 0; i < nextFaqs.length; i += 1) {
        const f = nextFaqs[i];
        await queryD1(
          d1,
          'INSERT INTO faqs (id, sort_order, question, answer) VALUES (?, ?, ?, ?)',
          [f.id, i, f.question, f.answer]
        );
      }

      await queryD1(d1, 'DELETE FROM studio_principles', []);
      for (let i = 0; i < nextPrinciples.length; i += 1) {
        const p = nextPrinciples[i];
        await queryD1(
          d1,
          `INSERT INTO studio_principles
           (id, sort_order, index_label, title, summary)
           VALUES (?, ?, ?, ?, ?)`,
          [p.id, i, p.index, p.title, p.summary]
        );
      }

      return {
        capabilities: nextCaps,
        processSteps: nextSteps,
        faqs: nextFaqs,
        studioPrinciples: nextPrinciples,
      };
    }

    const db = this.readLocalDb();
    db.capabilities = nextCaps;
    db.processSteps = nextSteps;
    db.faqs = nextFaqs;
    db.studioPrinciples = nextPrinciples;
    this.writeLocalDb(db);
    return {
      capabilities: nextCaps,
      processSteps: nextSteps,
      faqs: nextFaqs,
      studioPrinciples: nextPrinciples,
    };
  }

  async listInvoices(): Promise<StudioInvoiceRecord[]> {
    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{
        id: string;
        invoice_code: string;
        client_name: string;
        client_contact: string;
        amount: number;
        currency: PaymentCurrency;
        milestone_note: string;
        status: InvoiceStatus;
        order_id: string;
        payment_id: string;
        created_at: string;
        updated_at: string;
      }>(d1, 'SELECT * FROM invoices ORDER BY created_at DESC LIMIT 300', []);

      return rows.map((r) => ({
        id: r.id,
        invoiceCode: r.invoice_code,
        clientName: r.client_name,
        clientContact: r.client_contact,
        amount: r.amount,
        currency: r.currency,
        milestoneNote: r.milestone_note,
        status: r.status,
        orderId: r.order_id,
        paymentId: r.payment_id,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    }

    return this.readLocalDb().invoices;
  }

  async upsertInvoice(raw: {
    id?: unknown;
    invoiceCode: unknown;
    clientName: unknown;
    clientContact: unknown;
    amount: unknown;
    currency: unknown;
    milestoneNote?: unknown;
    status?: unknown;
    orderId?: unknown;
    paymentId?: unknown;
  }): Promise<StudioInvoiceRecord> {
    const invoiceCode = normalizeInvoiceId(sanitizePlainText(raw.invoiceCode, 32));
    if (!/^[A-Z0-9][A-Z0-9\-_]{2,31}$/.test(invoiceCode)) {
      throw new Error('Enter a valid invoice code (for example, VRK-2026-041).');
    }

    const currency: PaymentCurrency = raw.currency === 'USD' ? 'USD' : 'INR';
    const amount = Number(raw.amount);
    const amountError = validateInvoiceAmount(amount, currency);
    if (amountError) {
      throw new Error(amountError);
    }

    const clientName = sanitizePlainText(raw.clientName, 100);
    const clientContact = sanitizePlainText(raw.clientContact, 120);
    if (clientName.length < 2) {
      throw new Error('Enter the client name.');
    }

    const status: InvoiceStatus =
      raw.status === 'paid' || raw.status === 'cancelled' ? raw.status : 'pending';
    const milestoneNote = sanitizePlainText(raw.milestoneNote, 200);
    const hasExplicitOrderId = raw.orderId !== undefined;
    const hasExplicitPaymentId = raw.paymentId !== undefined;
    const explicitOrderId = sanitizePlainText(raw.orderId, 80);
    const explicitPaymentId = sanitizePlainText(raw.paymentId, 80);
    const editId = isValidSlugId(raw.id) ? raw.id : '';
    const now = new Date().toISOString();

    const d1 = await this.getD1();
    if (d1) {
      const codeMatches = await queryD1<{
        id: string;
        invoice_code: string;
        amount: number;
        currency: PaymentCurrency;
        status: InvoiceStatus;
        created_at: string;
        order_id: string;
        payment_id: string;
      }>(
        d1,
        'SELECT id, invoice_code, amount, currency, status, created_at, order_id, payment_id FROM invoices WHERE invoice_code = ? LIMIT 1',
        [invoiceCode]
      );

      if (!editId) {
        if (codeMatches.length > 0) {
          throw new Error(`Invoice code ${invoiceCode} already exists. Edit the existing record instead.`);
        }
        const newId = `inv-${crypto.randomUUID().slice(0, 10)}`;
        const orderId = hasExplicitOrderId ? explicitOrderId : '';
        const paymentId = hasExplicitPaymentId ? explicitPaymentId : '';
        await queryD1(
          d1,
          `INSERT INTO invoices
           (id, invoice_code, client_name, client_contact, amount, currency, milestone_note, status, order_id, payment_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newId,
            invoiceCode,
            clientName,
            clientContact,
            amount,
            currency,
            milestoneNote,
            status,
            orderId,
            paymentId,
            now,
            now,
          ]
        );
        return {
          id: newId,
          invoiceCode,
          clientName,
          clientContact,
          amount,
          currency,
          milestoneNote,
          status,
          orderId,
          paymentId,
          createdAt: now,
          updatedAt: now,
        };
      }

      if (codeMatches[0] && codeMatches[0].id !== editId) {
        throw new Error(`Invoice code ${invoiceCode} already exists on another record.`);
      }

      const byIdRows = await queryD1<{
        id: string;
        invoice_code: string;
        amount: number;
        currency: PaymentCurrency;
        status: InvoiceStatus;
        created_at: string;
        order_id: string;
        payment_id: string;
      }>(
        d1,
        'SELECT id, invoice_code, amount, currency, status, created_at, order_id, payment_id FROM invoices WHERE id = ? LIMIT 1',
        [editId]
      );

      const prev = byIdRows[0];
      if (!prev) {
        throw new Error('Invoice record not found.');
      }

      if (
        prev.status === 'paid' &&
        (prev.invoice_code !== invoiceCode || prev.amount !== amount || prev.currency !== currency)
      ) {
        throw new Error('Paid invoices cannot change invoice code, amount, or currency.');
      }

      const amountOrCurrencyChanged = prev.amount !== amount || prev.currency !== currency;
      const orderId = hasExplicitOrderId
        ? explicitOrderId
        : amountOrCurrencyChanged
        ? ''
        : prev.order_id;
      const paymentId = hasExplicitPaymentId ? explicitPaymentId : prev.payment_id;

      await queryD1(
        d1,
        `UPDATE invoices
         SET invoice_code = ?, client_name = ?, client_contact = ?, amount = ?, currency = ?, milestone_note = ?, status = ?, order_id = ?, payment_id = ?, updated_at = ?
         WHERE id = ?`,
        [
          invoiceCode,
          clientName,
          clientContact,
          amount,
          currency,
          milestoneNote,
          status,
          orderId,
          paymentId,
          now,
          editId,
        ]
      );

      return {
        id: editId,
        invoiceCode,
        clientName,
        clientContact,
        amount,
        currency,
        milestoneNote,
        status,
        orderId,
        paymentId,
        createdAt: prev.created_at,
        updatedAt: now,
      };
    }

    const db = this.readLocalDb();
    const duplicateCodeIdx = db.invoices.findIndex((i) => i.invoiceCode === invoiceCode);

    if (!editId) {
      if (duplicateCodeIdx >= 0) {
        throw new Error(`Invoice code ${invoiceCode} already exists. Edit the existing record instead.`);
      }
      const record: StudioInvoiceRecord = {
        id: `inv-${crypto.randomUUID().slice(0, 10)}`,
        invoiceCode,
        clientName,
        clientContact,
        amount,
        currency,
        milestoneNote,
        status,
        orderId: hasExplicitOrderId ? explicitOrderId : '',
        paymentId: hasExplicitPaymentId ? explicitPaymentId : '',
        createdAt: now,
        updatedAt: now,
      };
      db.invoices = [record, ...db.invoices].slice(0, 300);
      this.writeLocalDb(db);
      return record;
    }

    const existingIdx = db.invoices.findIndex((i) => i.id === editId);
    if (existingIdx < 0) {
      throw new Error('Invoice record not found.');
    }
    if (duplicateCodeIdx >= 0 && db.invoices[duplicateCodeIdx].id !== editId) {
      throw new Error(`Invoice code ${invoiceCode} already exists on another record.`);
    }

    const prev = db.invoices[existingIdx];
    if (
      prev.status === 'paid' &&
      (prev.invoiceCode !== invoiceCode || prev.amount !== amount || prev.currency !== currency)
    ) {
      throw new Error('Paid invoices cannot change invoice code, amount, or currency.');
    }

    const amountOrCurrencyChanged = prev.amount !== amount || prev.currency !== currency;
    const record: StudioInvoiceRecord = {
      id: prev.id,
      invoiceCode,
      clientName,
      clientContact,
      amount,
      currency,
      milestoneNote,
      status,
      orderId: hasExplicitOrderId ? explicitOrderId : amountOrCurrencyChanged ? '' : prev.orderId,
      paymentId: hasExplicitPaymentId ? explicitPaymentId : prev.paymentId,
      createdAt: prev.createdAt,
      updatedAt: now,
    };

    db.invoices[existingIdx] = record;
    this.writeLocalDb(db);
    return record;
  }

  async getInvoiceByCode(invoiceCodeRaw: string): Promise<StudioInvoiceRecord | null> {
    const invoiceCode = normalizeInvoiceId(sanitizePlainText(invoiceCodeRaw, 32));
    if (!invoiceCode) return null;

    const d1 = await this.getD1();
    if (d1) {
      const rows = await queryD1<{
        id: string;
        invoice_code: string;
        client_name: string;
        client_contact: string;
        amount: number;
        currency: PaymentCurrency;
        milestone_note: string;
        status: InvoiceStatus;
        order_id: string;
        payment_id: string;
        created_at: string;
        updated_at: string;
      }>(d1, 'SELECT * FROM invoices WHERE invoice_code = ? LIMIT 1', [invoiceCode]);

      const r = rows[0];
      if (!r) return null;
      return {
        id: r.id,
        invoiceCode: r.invoice_code,
        clientName: r.client_name,
        clientContact: r.client_contact,
        amount: r.amount,
        currency: r.currency,
        milestoneNote: r.milestone_note,
        status: r.status,
        orderId: r.order_id,
        paymentId: r.payment_id,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    }

    const db = this.readLocalDb();
    return db.invoices.find((i) => i.invoiceCode === invoiceCode) ?? null;
  }

  async attachInvoiceOrderId(invoiceCodeRaw: string, orderId: string): Promise<void> {
    const invoiceCode = normalizeInvoiceId(sanitizePlainText(invoiceCodeRaw, 32));
    if (!invoiceCode || !orderId) return;
    const now = new Date().toISOString();

    const d1 = await this.getD1();
    if (d1) {
      await queryD1(
        d1,
        'UPDATE invoices SET order_id = ?, updated_at = ? WHERE invoice_code = ?',
        [orderId, now, invoiceCode]
      );
      return;
    }

    const db = this.readLocalDb();
    const idx = db.invoices.findIndex((i) => i.invoiceCode === invoiceCode);
    if (idx >= 0) {
      db.invoices[idx] = {
        ...db.invoices[idx],
        orderId,
        updatedAt: now,
      };
      this.writeLocalDb(db);
    }
  }

  async isInvoicePaid(invoiceCodeRaw: string): Promise<boolean> {
    const found = await this.getInvoiceByCode(invoiceCodeRaw);
    return found?.status === 'paid';
  }

  async markInvoicePaid(invoiceCodeRaw: string, orderId: string, paymentId: string): Promise<boolean> {
    const invoiceCode = normalizeInvoiceId(sanitizePlainText(invoiceCodeRaw, 32));
    if (!invoiceCode || !orderId || !paymentId) return false;
    const now = new Date().toISOString();

    const d1 = await this.getD1();
    if (d1) {
      const current = await queryD1<{ status: InvoiceStatus; order_id: string }>(
        d1,
        'SELECT status, order_id FROM invoices WHERE invoice_code = ? LIMIT 1',
        [invoiceCode]
      );
      if (!current[0] || current[0].status !== 'pending' || current[0].order_id !== orderId) {
        return false;
      }
      await queryD1(
        d1,
        `UPDATE invoices
         SET status = 'paid', order_id = ?, payment_id = ?, updated_at = ?
         WHERE invoice_code = ? AND order_id = ? AND status = 'pending'`,
        [orderId, paymentId, now, invoiceCode, orderId]
      );
      return true;
    }

    const db = this.readLocalDb();
    const idx = db.invoices.findIndex((i) => i.invoiceCode === invoiceCode);
    if (idx < 0) return false;
    const prev = db.invoices[idx];
    if (prev.status !== 'pending' || prev.orderId !== orderId) {
      return false;
    }
    db.invoices[idx] = {
      ...prev,
      status: 'paid',
      orderId,
      paymentId,
      updatedAt: now,
    };
    this.writeLocalDb(db);
    return true;
  }

  async deleteInvoice(id: string): Promise<boolean> {
    if (!isValidSlugId(id)) return false;

    const d1 = await this.getD1();
    if (d1) {
      const existing = await queryD1<{ id: string }>(
        d1,
        'SELECT id FROM invoices WHERE id = ? LIMIT 1',
        [id]
      );
      if (existing.length === 0) return false;
      await queryD1(d1, 'DELETE FROM invoices WHERE id = ?', [id]);
      return true;
    }

    const db = this.readLocalDb();
    const before = db.invoices.length;
    db.invoices = db.invoices.filter((i) => i.id !== id);
    if (db.invoices.length === before) return false;
    this.writeLocalDb(db);
    return true;
  }

  async getAdminDashboardBundle(): Promise<AdminDashboardBundle> {
    const [publicContent, submissions, invoices] = await Promise.all([
      this.getPublicContent(),
      this.listSubmissions(),
      this.listInvoices(),
    ]);

    return {
      ...publicContent,
      submissions,
      invoices,
      storageBackend: this.getStorageBackend(),
      mediaBackend: this.getMediaBackend(),
    };
  }
}
