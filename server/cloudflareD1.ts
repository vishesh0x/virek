export interface CloudflareD1Config {
  accountId?: string;
  databaseId?: string;
  apiToken?: string;
  binding?: CloudflareD1Binding;
}

export interface CloudflareD1Binding {
  prepare(sql: string): {
    bind(...values: Array<string | number | null>): {
      all<T = Record<string, unknown>>(): Promise<{ success: boolean; results?: T[]; error?: string }>;
    };
  };
}

let workerD1Binding: CloudflareD1Binding | null = null;

export function setCloudflareD1Binding(binding: CloudflareD1Binding): void {
  workerD1Binding = binding;
}

interface D1QueryResponse<T = Record<string, unknown>> {
  success: boolean;
  errors?: Array<{ code?: number; message?: string }>;
  result?: Array<{
    success: boolean;
    results?: T[];
    meta?: Record<string, unknown>;
  }>;
}

const VALID_CF_ID_REGEX = /^[a-fA-F0-9-]{16,64}$/;

export function getCloudflareD1Config(): CloudflareD1Config | null {
  if (workerD1Binding) return { binding: workerD1Binding };
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? '';
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() ?? '';
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim() ?? '';

  if (!accountId || !databaseId || !apiToken) {
    return null;
  }

  if (!VALID_CF_ID_REGEX.test(accountId) || !VALID_CF_ID_REGEX.test(databaseId)) {
    console.warn('Cloudflare D1 identifiers failed format validation; falling back to local store.');
    return null;
  }

  return { accountId, databaseId, apiToken };
}

export async function queryD1<T = Record<string, unknown>>(
  config: CloudflareD1Config,
  sql: string,
  params: Array<string | number | null> = []
): Promise<T[]> {
  if (config.binding) {
    const result = await config.binding.prepare(sql).bind(...params).all<T>();
    if (!result.success) throw new Error(result.error || 'Cloudflare D1 query failed');
    return result.results ?? [];
  }

  if (!config.accountId || !config.databaseId || !config.apiToken) {
    throw new Error('Cloudflare D1 configuration is incomplete.');
  }
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    config.accountId
  )}/d1/database/${encodeURIComponent(config.databaseId)}/query`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql, params }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Cloudflare D1 HTTP ${response.status}`);
  }

  const data = (await response.json()) as D1QueryResponse<T>;
  if (!data.success || !data.result?.[0]?.success) {
    const firstErr = data.errors?.[0]?.message || 'Cloudflare D1 query failed';
    throw new Error(firstErr);
  }

  return data.result[0].results ?? [];
}

export async function ensureD1Schema(config: CloudflareD1Config): Promise<void> {
  const statements = [
    `CREATE TABLE IF NOT EXISTS admin_auth (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS projects (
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
    )`,
    `CREATE TABLE IF NOT EXISTS capabilities (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      index_label TEXT NOT NULL,
      title TEXT NOT NULL,
      outcome TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverables_json TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS process_steps (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      step TEXT NOT NULL,
      title TEXT NOT NULL,
      duration TEXT NOT NULL,
      description TEXT NOT NULL,
      artifact TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      question TEXT NOT NULL,
      answer TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS studio_principles (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      index_label TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS contact_submissions (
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
    )`,
    `CREATE TABLE IF NOT EXISTS invoices (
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
    )`,
  ];

  for (const sql of statements) {
    await queryD1(config, sql, []);
  }

  try {
    await queryD1(config, 'ALTER TABLE projects ADD COLUMN gallery_json TEXT', []);
  } catch (error) {
    if (!(error instanceof Error) || !error.message.toLowerCase().includes('duplicate column')) {
      throw error;
    }
  }
}
