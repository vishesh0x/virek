// Deploys the Worker with `cf deploy`.
//
// Razorpay keys can be saved in two places in the Cloudflare dashboard:
//   1. Worker > Settings > Variables and Secrets (the Worker reads them at runtime), or
//   2. Worker > Settings > Build > Variables and secrets (only the build sees them).
// When the keys are in place 2, the Worker cannot see them. This script finds them
// in the build environment and uploads them as encrypted Worker secrets during the
// deploy, so both places work. Values are written to a private temporary file that
// is deleted at once, and are never printed.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const FORWARDED_SECRETS = ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'];

function normalizeName(name) {
  return name.trim().toUpperCase().replace(/[\s-]+/g, '_');
}

const found = {};
for (const [name, value] of Object.entries(process.env)) {
  const normalized = normalizeName(name);
  if (FORWARDED_SECRETS.includes(normalized) && value && value.trim() && !found[normalized]) {
    found[normalized] = value.trim();
  }
}

const args = ['deploy', ...process.argv.slice(2)];
let tempDir;
try {
  const names = Object.keys(found);
  if (names.length > 0) {
    tempDir = mkdtempSync(path.join(tmpdir(), 'virek-secrets-'));
    const file = path.join(tempDir, 'secrets.json');
    writeFileSync(file, JSON.stringify(found), { mode: 0o600 });
    args.push('--secrets-file', file);
    console.log(`Uploading build secrets to the Worker: ${names.join(', ')}`);
  } else {
    console.log('No Razorpay keys in the build environment. Worker secrets stay as they are.');
  }

  const result = spawnSync('cf', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  process.exitCode = result.status ?? 1;
} finally {
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
}
