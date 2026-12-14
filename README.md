# Virek (`virek.in`)

Virek is a software engineering studio in India building fast websites, offline-first Android applications, and custom internal business systems for teams worldwide.

Live studio site: `https://virek.in`  
Contact: `hello@virek.in`

---

## Key Features

- **Public Studio Showcase (`/`, `/services`, `/work`, `/labs`, `/about`, `/process`)**:
  - **Shipped Products Showcase**: Detailed views for `Voffice` (`voffice.virek.in`), `GitaVerse` (`gitaverse.virek.in`), and `WanderHost` (`wanderhost.virek.in`), including interactive multi-tab specifications and app screenshot galleries.
  - **GitaVerse Interactive Reader**: Live Bhagavad Gita 2.47 reader on `/work` with layer toggles (Sanskrit, transliteration, Hindi, English) and word-by-word meanings in English, Hindi, or both.
  - **Interactive Labs (`/labs`)**: Live browser workbench featuring a clinic slot + WhatsApp alert preview, real-time CGST/SGST ledger calculations, and Voffice file format specifications.
  - **Before and After Systems**: Side-by-side comparisons of manual front-desk, spreadsheet, and template store bottlenecks against custom Virek systems.
- **Locked Milestone Billing (`/pay`)**:
  - Supports private invoice links (`/pay?invoice=VRK-2026-041`) and invoice code lookup.
  - Server-authoritative Razorpay order creation (`POST /api/payments/create-order`) locked strictly to the invoice amount and currency stored in the studio database.
  - HMAC-SHA256 payment signature verification (`POST /api/payments/verify`) with printable verified receipts.
- **Protected Studio Admin Dashboard (`/admin`)**:
  - Protected by scrypt-hashed password authentication and short-lived signed bearer tokens held only in browser memory.
  - Five management tabs: Lead Inbox (status updates, internal notes, CSV export with formula-injection protection), Projects and Image Uploads, Site Copy and Settings, Services/Process/FAQs, and Client Invoices (with one-click copyable payment links).
- **Cloudflare D1, R2, and Image Transformations**:
  - Automatic persistence switch between **Cloudflare D1** (remote SQL REST API) and local file-backed storage (`data/studio-db.json`) when D1 variables are not set.
  - Image uploads routed directly to **Cloudflare R2** using AWS SigV4 S3 requests (or `data/uploads/` locally) with magic-byte validation for PNG, JPEG, and WebP.
  - Automatic edge resizing and format negotiation (`format=auto`) via Cloudflare Image Transformations (`/cdn-cgi/image/...`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, Lucide Icons
- **Backend**: Express, Node.js, `tsx` runtime, Razorpay SDK
- **Database & Storage**: Cloudflare D1 (`migrations/0001_virek_d1.sql`), Cloudflare R2, local JSON fallback for development
- **Testing**: Node built-in test runner (`node:test`) with `tsx`, Playwright CLI verification

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the credentials you need:

```bash
cp .env.example .env
```

See [Environment Variables](#environment-variables) below for details. All Cloudflare and Razorpay variables are optional during local UI development.

### 3. Run in development

```bash
npm run dev
```

The Express + Vite server runs on `http://localhost:3000`.

### 4. Build and run for production

```bash
npm run build
npm start
```

### 5. Lint and run unit tests

```bash
npm run lint
npx --yes tsx --test src/utils/businessLogic.test.ts
```

---

## Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No | Server port (defaults to `3000`) |
| `ADMIN_PASSWORD` | Optional | Initial password for `/admin`. If omitted, set via first-visit setup on `/admin` |
| `RAZORPAY_KEY_ID` | For live billing | Razorpay public key ID used during `/pay` checkout |
| `RAZORPAY_KEY_SECRET` | For live billing | Server-side Razorpay secret for order creation and HMAC verification |
| `CLOUDFLARE_ACCOUNT_ID` | For D1 | Cloudflare account ID (32-character hex) |
| `CLOUDFLARE_D1_DATABASE_ID` | For D1 | Target Cloudflare D1 database UUID |
| `CLOUDFLARE_API_TOKEN` | For D1 | API token with D1 edit permissions |
| `CLOUDFLARE_R2_ACCOUNT_ID` | For R2 | R2 account ID (falls back to `CLOUDFLARE_ACCOUNT_ID`) |
| `CLOUDFLARE_R2_ACCESS_KEY_ID` | For R2 | R2 S3-compatible access key |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | For R2 | R2 S3-compatible secret key |
| `CLOUDFLARE_R2_BUCKET` | For R2 | Bucket name for uploaded studio images |
| `CLOUDFLARE_R2_PUBLIC_URL` | For R2 | Public HTTPS base URL for serving uploaded R2 objects |
| `VITE_CLOUDFLARE_IMAGE_OPTIMIZATION` | Optional | `auto` (default), `enabled`, or `disabled` for `/cdn-cgi/image/` transforms |
| `VITE_CLOUDFLARE_IMAGE_ORIGIN` | Optional | Explicit HTTPS Cloudflare zone origin for image transforms (for example `https://virek.in`) |

---

## Cloudflare Setup

### Cloudflare D1 Database

Apply the initial SQL schema in `migrations/0001_virek_d1.sql` using Wrangler or allow the server to initialize tables automatically on first D1 connection:

```bash
wrangler d1 execute virek-db --remote --file=./migrations/0001_virek_d1.sql
```

Tables created: `admin_auth`, `site_settings`, `projects`, `capabilities`, `process_steps`, `faqs`, `studio_principles`, `contact_submissions`, and `invoices`.

### Cloudflare R2 Media Uploads

1. Create an R2 bucket and bind a custom HTTPS domain (for example `https://media.virek.in`).
2. Create an R2 API token with Object Read & Write access and set `CLOUDFLARE_R2_*` variables.
3. Images uploaded in `/admin` are validated by binary header bytes (PNG/JPEG/WebP, max 2 MB) before upload.

### Cloudflare Image Optimization

`<OptimizedImage />` (`src/components/OptimizedImage.tsx`) routes images through Cloudflare Image Transformations (`/cdn-cgi/image/format=auto,fit=...,width=...,quality=82/...`) with responsive `srcSet` candidates:

1. In **Cloudflare Dashboard -> Images -> Transformations**, enable **Transformations** on your zone (`virek.in`).
2. If transforming images stored on a separate R2 subdomain, allow remote origins or host R2 under the same Cloudflare zone.
3. With `VITE_CLOUDFLARE_IMAGE_OPTIMIZATION=auto`, transformations stay disabled on `localhost` and preview hosts (`.run.app`) to avoid `404` errors, and activate automatically on custom Cloudflare domains with an automatic `onError` fallback to the raw image URL.

---

## Brand Assets (`VirekLogo`, `logo.svg`, `favicon.svg`)

- Built on a strict `32x32` integer coordinate grid (`128x128` for `public/logo.svg`) so horizontal and diagonal strokes snap cleanly at `16x16` browser tab size without sub-pixel blurring.
- Combines a monolithic architectural **V** with a centered modular keystone block representing structural clarity and complete code handover.
- High-contrast monochrome palette (`#111111` / `#F7F7F5` in light mode; `#F5F5F2` / `#0D0D0F` in dark mode), with automatic `@media (prefers-color-scheme: dark)` adaptation in `public/favicon.svg`.

---

## Project Structure

```text
.
├── migrations/
│   └── 0001_virek_d1.sql          # Cloudflare D1 SQLite schema
├── public/
│   ├── favicon.svg                # Adaptive integer-grid browser favicon
│   ├── logo.svg                   # 128x128 monochrome brand mark
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── llms.txt                   # Concise AI crawler index
│   └── llms-full.txt              # Detailed product & engineering reference
├── server/
│   ├── adminAuth.ts               # Scrypt hashing, bearer tokens, rate limiting
│   ├── cloudflareD1.ts            # D1 REST query client & schema bootstrap
│   ├── cloudflareR2.ts            # R2 SigV4 uploader & safe local upload delivery
│   └── studioStore.ts             # Unified D1 / local JSON repository
├── src/
│   ├── components/
│   │   ├── admin/AdminImageField.tsx
│   │   ├── HeroSection.tsx
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── OptimizedImage.tsx     # Cloudflare /cdn-cgi/image/ wrapper + fallback
│   │   ├── OperationsWorkbench.tsx
│   │   ├── ShippedProductsSection.tsx
│   │   └── VirekLogo.tsx
│   ├── context/StudioDataContext.tsx
│   ├── data/virekData.ts
│   ├── pages/                     # Route views (Home, Services, Work, Labs, About, Process, Contact, Pay, Admin, Legal)
│   ├── types/studio.ts
│   └── utils/
│       ├── businessLogic.ts
│       ├── businessLogic.test.ts
│       ├── imageOptimization.ts
│       ├── paymentUtils.ts
│       ├── razorpaySignature.ts
│       └── securityValidation.ts
├── server.ts                      # Express API + Vite dev / production SPA host
└── package.json
```

---

## Security Model

- **Server-Locked Billing**: `/pay` cannot invent or alter invoice prices or currencies; `POST /api/payments/create-order` enforces the server-stored invoice amount and checks `pending` status before creating a Razorpay order.
- **Public PII Minimization**: Public invoice lookup returns only `invoiceCode`, `clientName`, `amount`, `currency`, `milestoneNote`, `status`, and `updatedAt` (email/phone and internal order IDs stay private to `/admin`).
- **Admin Auth Hygiene**: Passwords use random salts with `crypto.scryptSync`; tokens live strictly in React memory (`never` stored in `localStorage` or cookies); `/api/admin/*` endpoints verify signed HMAC bearer tokens and apply rate limits.
- **Upload & Output Safety**: File uploads inspect PNG/JPEG/WebP magic bytes (blocking SVG/HTML script payloads), external URLs block non-HTTP(S) schemes, and CSV exports sanitize formula prefixes (`=`, `+`, `-`, `@`).
