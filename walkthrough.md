# Security Summary

**Reviewed Files**: 26 (across `server.ts`, `server/`, `migrations/`, `src/utils/`, `src/components/`, `src/pages/`, and `package.json`)  
**Issues Resolved**: 10  

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unbound Payment Verification | `server.ts` / `src/utils/paymentUtils.ts` | 563 / 111 | Payment verification checked the gateway signature and marked an invoice paid without verifying that the confirmed order ID actually belonged to that invoice or that the invoice was still `pending`. | High | Fixed | Added `verifyInvoiceOrderBinding()` requiring `invoiceId` lookup, rejecting missing (`404`), cancelled, or already-paid conflicting records (`409`), enforcing `invoice.orderId === orderId`, and restricting `markInvoicePaid()` to `status = 'pending' AND order_id = ?`. |
| Duplicate & Paid Invoice Mutations | `server/studioStore.ts` / `server.ts` | 1039 / 349 | Admin invoice saves used SQLite `INSERT OR REPLACE` without duplicate code guards on create or immutability checks on settled invoices, allowing a settled invoice amount or code to be altered or replaced. | Medium | Fixed | Added `validateInvoiceAmount()`, rejected duplicate `invoiceCode` on create and cross-record code collisions on edit with `409 Conflict`, switched D1 writes to explicit `INSERT` and `UPDATE`, locked `invoiceCode`, `currency`, and `amount` once `paid`, and cleared stale `orderId` when a `pending` invoice amount changes. |
| Whitespace Admin Passwords | `server.ts` | 194 | Initial admin setup checked raw string length (`>= 8`), allowing whitespace-only strings during initial password claim. | Medium | Fixed | Enforced `password.trim().length >= 8` on `/api/admin/auth/setup` alongside `scrypt` salted hashing and matching client validation. |
| Admin Identity Claim Cleanup | `server.ts` / `server/studioStore.ts` | 202 / 334 | Initial admin token issuance and default setup record used a personal student email string instead of the studio address. | Low | Fixed | Standardized studio admin identity defaults in `claimInitialAdminPassword()` and `issueAdminToken()` to `hello@virek.in`. |
| D1 JSON Parse & Services CMS Validation | `server/studioStore.ts` | 106 / 850 | Reading malformed JSON columns from D1 could throw an unhandled parse error, and admin services/process/FAQ/principle saves skipped non-empty required field checks. | Low | Fixed | Added `parseJsonField()` safe fallbacks across D1 reads and enforced non-empty required fields (`title`, `outcome`, `description`, `question`, `answer`, `summary`) in `saveServicesAndContent()`. |
| Production Error Detail Suppression | `src/components/ErrorBoundary.tsx` | 19 | React error boundary rendered raw internal exception messages to visitors in production builds. | Low | Fixed | Masked `error.message` in `import.meta.env.PROD` behind a neutral fallback reload prompt while preserving dev diagnostics. |
| Paid Invoice Overwrite on Checkout | `server.ts` / `server/studioStore.ts` | 469 / 1347 | Starting a new payment order for an already settled invoice code could overwrite its status back to `pending`. | Medium | Fixed | Enforced invoice `status === 'paid'` and `'cancelled'` guards before creating a checkout order so paid invoices return `409 Conflict` and stay intact. |
| D1 Setup Race Handling | `server/studioStore.ts` | 348 | Concurrent initial setup writes against Cloudflare D1 could raise an unhandled constraint exception instead of a clean conflict response. | Low | Fixed | Wrapped the single-row `INSERT` in D1 to normalize duplicate setup attempts to `ALREADY_CONFIGURED` (`409`). |
| Outbound Request Timeouts | `server/cloudflareD1.ts` / `server/cloudflareR2.ts` | 52 / 122 | Upstream requests to Cloudflare D1 and R2 had no abort signal timeout, risking stalled request handlers on network hangs. | Low | Fixed | Added `AbortSignal.timeout(10_000)` on D1 queries and `AbortSignal.timeout(15_000)` on R2 uploads, plus `isFile()` checks on local uploads. |
| JSON-LD Script Escaping | `src/components/SeoHead.tsx` | 113 | Structured schema strings containing `<` were serialized verbatim inside JSON-LD `<script>` tags. | Low | Fixed | Escaped `<` as `\u003c` during serialization so edited CMS fields cannot break out of script tags. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Admin Auth & Sessions | `server/adminAuth.ts` | Admin passwords use `scrypt` with 16-byte random salts (`ADMIN_PASSWORD` env override uses constant-time comparison). Signed bearer tokens stay only in React state memory, never `localStorage` or `sessionStorage`. |
| Parameterized Database Queries | `server/cloudflareD1.ts` | All Cloudflare D1 SQL queries pass bound `params` arrays with strict ID format validation (`^[a-fA-F0-9-]{16,64}$`). |
| Upload & Image URL Safety | `server/cloudflareR2.ts` / `src/utils/securityValidation.ts` | Binary uploads are gated behind `requireAdminAuth`, inspected by PNG/JPEG/WebP magic bytes (blocking SVG/HTML script payloads), and confined via `path.resolve` boundary checks. Rendered URLs reject `javascript:` and `data:` schemes. |
| Dependency Audit | `package.json` / `bun.lock` | `bun audit` checked all 273 packages and returned zero known advisories. |
| Secret Isolation | `server.ts` / `.env.example` | Razorpay secrets, Cloudflare API tokens, R2 keys, and `ADMIN_PASSWORD` stay strictly on the server via `process.env`. |

## PoC Verification

### Unbound Order-to-Invoice Payment Verification
#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-invoice order replay on payment confirmation |
| Impact | High |
| Affected File | `server.ts:563-584` & `src/utils/paymentUtils.ts:111-162` |
| Test Scenario | `POST /api/payments/verify` with a valid HMAC signature from Order A (`order_small`) submitted against Invoice B (`VRK-2026-041`) whose stored `orderId` is `order_large`. |

#### How It Was Fixed
Added `verifyInvoiceOrderBinding()` in `src/utils/paymentUtils.ts` and enforced both order binding checks and atomic `status = 'pending' AND order_id = ?` updates inside `studioStore.markInvoicePaid()`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Signed payload `{ invoiceId: "VRK-2026-041", razorpay_order_id: "order_small", ... }` passes `verifyRazorpaySignature()` at `server.ts:548`. | Signature matches Razorpay secret |
| 2 | `studioStore.getInvoiceByCode("VRK-2026-041")` loads the stored invoice with `orderId: "order_large"` and passes it to `verifyInvoiceOrderBinding()` at `server.ts:563-564`. | `invoice.orderId !== orderId` triggers `ORDER_MISMATCH` |
| 3 | Handler immediately returns HTTP `409 Conflict` at `server.ts:565-572` without updating the invoice row; even direct store updates require `WHERE invoice_code = ? AND order_id = ? AND status = 'pending'` (`server/studioStore.ts:1371`). | **Handled Safely** |

#### Conclusion
**Fix Verified** - Valid Razorpay order signatures from lower-value or unrelated invoices can no longer settle a different studio invoice.

### Paid Invoice Status Integrity & Mutation Locks
#### Summary
| Field | Value |
|---|---|
| Issue Type | Paid invoice overwrite or post-settlement tampering |
| Impact | Medium |
| Affected File | `server.ts:469` & `server/studioStore.ts:1163-1168` |
| Test Scenario | `POST /api/payments/create-order` or `PUT /api/admin/invoices` attempting to re-open or change the amount/code of already paid invoice `"VRK-2026-041"`. |

#### How It Was Fixed
Blocked checkout order creation for `paid` or `cancelled` invoices in `server.ts`, enforced duplicate-code rejection and `INSERT`/`UPDATE` separation in `upsertInvoice()`, and rejected code, currency, or amount edits once `status === 'paid'`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payment request arrives with `{ invoiceId: "VRK-2026-041" }` at `server.ts:450` and loads invoice at `server.ts:460`. | Loaded invoice has `status: "paid"` |
| 2 | Handler evaluates `invoice.status === 'paid'` at `server.ts:469`. | Returns HTTP `409` (`INVOICE_ALREADY_PAID`) |
| 3 | Admin update modifying `amount` or `invoiceCode` reaches `studioStore.upsertInvoice()` at `server/studioStore.ts:1163` (`1250` on local JSON). | Throws validation error before DB write |

#### Conclusion
**Fix Verified** - Paid invoice amounts, currencies, codes, and payment statuses remain immutable across both public checkout and admin edit routes.

### Uploaded File & Dynamic Image URL Filtering
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe file payload / script-scheme URL injection |
| Impact | High |
| Affected File | `server/cloudflareR2.ts:154` & `src/utils/securityValidation.ts:25` |
| Test Scenario | Uploading `<svg onload=alert(1)></svg>` to `/api/admin/upload` or saving `javascript:alert(1)` as a project image URL |

#### How It Was Fixed
Binary uploads verify raw PNG/JPEG/WebP magic bytes via `detectRasterImageMime()` before writing to R2 or local disk, and project saves validate every image URL through `isSafeDisplayImageUrl()`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Authenticated upload payload reaches `saveStudioImageUpload()` in `server/cloudflareR2.ts:144` | Decoded under 2 MB limit |
| 2 | `detectRasterImageMime(buffer)` checks magic bytes at `src/utils/securityValidation.ts:81` | Returns `null` for `<svg>` payload and throws `'Only PNG, JPEG, or WebP images are allowed.'` |
| 3 | Any manual URL edit passes through `isSafeDisplayImageUrl()` (`server/studioStore.ts:624`) | Rejects `javascript:` and `data:` schemes |

#### Conclusion
**Fix Verified** - Neither binary file uploads nor external image URL fields can introduce executable browser scripts.
