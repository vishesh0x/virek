-- Virek Studio Cloudflare D1 Schema
-- Apply locally or remotely with:
--   wrangler d1 execute virek-db --remote --file=./migrations/0001_virek_d1.sql

CREATE TABLE IF NOT EXISTS admin_auth (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL,
  subdomain TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL,
  availability TEXT NOT NULL,
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  highlights_json TEXT NOT NULL,
  gallery_json TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS capabilities (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  index_label TEXT NOT NULL,
  title TEXT NOT NULL,
  outcome TEXT NOT NULL,
  description TEXT NOT NULL,
  deliverables_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS process_steps (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  step TEXT NOT NULL,
  title TEXT NOT NULL,
  duration TEXT NOT NULL,
  description TEXT NOT NULL,
  artifact TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  question TEXT NOT NULL,
  answer TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS studio_principles (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  index_label TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  company TEXT NOT NULL,
  engagement_model TEXT NOT NULL,
  brief TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at
  ON contact_submissions (created_at DESC);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  invoice_code TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  client_contact TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT NOT NULL,
  milestone_note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  order_id TEXT NOT NULL DEFAULT '',
  payment_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_created_at
  ON invoices (created_at DESC);
