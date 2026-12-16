import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Razorpay from 'razorpay';
import {
  createRateLimiter,
  extractBearerToken,
  issueAdminToken,
  requireAdminAuth,
  verifyAdminToken,
} from './server/adminAuth.ts';
import {
  readStudioImageFromWorkerR2,
  resolveSafeLocalUpload,
  saveStudioImageUpload,
} from './server/cloudflareR2.ts';
import { StudioStore } from './server/studioStore.ts';
import {
  isValidInvoiceCode,
  normalizeInvoiceId,
  toMinorUnits,
  toPublicInvoiceSummary,
  verifyInvoiceOrderBinding,
} from './src/utils/paymentUtils.ts';
import { verifyRazorpaySignature } from './src/utils/razorpaySignature.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

function getRazorpayCredentials(): { keyId: string; keySecret: string } | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
  if (!keyId || !keySecret) {
    return null;
  }
  return { keyId, keySecret };
}

export async function createExpressApp(options: { serveAssets?: boolean; useLocalStorage?: boolean } = {}) {
  const app = express();
  const studioStore = new StudioStore(DATA_DIR, { useLocalStorage: options.useLocalStorage ?? true });

  const authRateLimit = createRateLimiter(15 * 60 * 1000, 25);
  const contactRateLimit = createRateLimiter(10 * 60 * 1000, 20);
  const paymentRateLimit = createRateLimiter(10 * 60 * 1000, 40);

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Protected image upload endpoint sits BEFORE global 64kb JSON cap,
  // enforcing admin Bearer verification prior to parsing larger image bodies.
  app.post(
    '/api/admin/upload',
    requireAdminAuth,
    express.json({ limit: '4mb' }),
    async (req: Request, res: Response) => {
      try {
        const body = (req.body ?? {}) as Record<string, unknown>;
        const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';
        const uploaded = await saveStudioImageUpload(UPLOADS_DIR, dataBase64);
        return res.json({
          success: true,
          url: uploaded.url,
          storage: uploaded.storage,
          mimeType: uploaded.mimeType,
        });
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error instanceof Error ? error.message : 'Image upload failed.',
        });
      }
    }
  );

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/.well-known/ai-catalog.json', (_req: Request, res: Response) => {
    return res.status(404).type('text/plain').send('This legacy manifest is no longer published.');
  });

  app.get('/favicon.ico', (_req: Request, res: Response) => {
    const faviconPath = path.resolve(__dirname, IS_PRODUCTION ? 'dist/favicon.ico' : 'public/favicon.ico');
    if (fs.existsSync(faviconPath)) {
      res.setHeader('Content-Type', 'image/x-icon');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(faviconPath);
    }
    return res.status(204).end();
  });

  // Safe local upload static delivery (when Cloudflare R2 env vars are not set)
  app.get('/uploads/studio/:filename', async (req: Request, res: Response) => {
    try {
      const filename = typeof req.params.filename === 'string' ? req.params.filename : '';
      const image = await readStudioImageFromWorkerR2(filename);
      if (image) {
        res.setHeader('Content-Type', image.contentType);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.send(Buffer.from(image.bytes));
      }
      const localImage = resolveSafeLocalUpload(UPLOADS_DIR, filename);
      if (!localImage) return res.status(404).send('Not found');
      res.setHeader('Content-Type', localImage.contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(localImage.filePath);
    } catch {
      return res.status(404).send('Not found');
    }
  });

  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = typeof req.params.filename === 'string' ? req.params.filename : '';
    const resolved = resolveSafeLocalUpload(UPLOADS_DIR, filename);
    if (!resolved) {
      return res.status(404).send('Not found');
    }
    res.setHeader('Content-Type', resolved.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(resolved.filePath);
  });

  // Public studio content (live edits saved from dashboard reflect immediately)
  app.get('/api/content', async (_req: Request, res: Response) => {
    try {
      const content = await studioStore.getPublicContent();
      res.setHeader('Cache-Control', 'no-store');
      return res.json({ success: true, content });
    } catch (error) {
      console.error('Failed to read studio content:', error instanceof Error ? error.message : 'Error');
      return res.status(500).json({
        success: false,
        message: 'Could not load studio content.',
      });
    }
  });

  // Public contact form persistence
  app.post('/api/contact', contactRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const saved = await studioStore.createSubmission({
        name: body.name,
        contact: body.contact,
        company: body.company,
        engagementModel: body.engagementModel,
        brief: body.brief,
      });
      return res.status(201).json({
        success: true,
        submissionId: saved.id,
        createdAt: saved.createdAt,
      });
    } catch (error) {
      const errWithValidation = error as Error & { validationErrors?: unknown };
      if (error instanceof Error && error.message === 'INVALID_SUBMISSION') {
        return res.status(400).json({
          success: false,
          errors: errWithValidation.validationErrors ?? {},
          message: 'Check the highlighted form fields and try again.',
        });
      }
      console.error('Contact save error:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({
        success: false,
        message: 'Could not save your project note. You can still use email or WhatsApp below.',
      });
    }
  });

  // Admin auth status & login/setup endpoints
  app.get('/api/admin/auth/status', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      const session = verifyAdminToken(token);
      const needsSetup = await studioStore.needsAdminSetup();
      // Name the storage services only to a signed-in admin.
      return res.json({
        needsSetup,
        authenticated: Boolean(session),
        ...(session
          ? {
              storageBackend: studioStore.getStorageBackend(),
              mediaBackend: studioStore.getMediaBackend(),
            }
          : {}),
      });
    } catch (error) {
      console.error('Auth status error:', error instanceof Error ? error.message : 'Error');
      return res.status(500).json({
        needsSetup: false,
        authenticated: false,
      });
    }
  });

  app.post('/api/admin/auth/setup', authRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.trim().length < 8 || password.length > 128) {
        return res.status(400).json({
          success: false,
          message: 'Password must contain at least 8 non-space characters.',
        });
      }

      await studioStore.claimInitialAdminPassword(password);
      const session = issueAdminToken('hello@virek.in');
      return res.status(201).json({
        success: true,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'ALREADY_CONFIGURED') {
        return res.status(409).json({
          success: false,
          message: 'Admin password is already configured. Sign in instead.',
        });
      }
      console.error('Admin setup error:', error instanceof Error ? error.message : 'Error');
      return res.status(500).json({
        success: false,
        message: 'Could not complete admin setup.',
      });
    }
  });

  app.post('/api/admin/auth/login', authRateLimit, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password || password.length > 128) {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin password.',
        });
      }

      const valid = await studioStore.verifyAdminLogin(password);
      if (!valid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin password.',
        });
      }

      const session = issueAdminToken('hello@virek.in');
      return res.json({
        success: true,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch (error) {
      console.error('Admin login error:', error instanceof Error ? error.message : 'Error');
      return res.status(500).json({
        success: false,
        message: 'Sign-in failed. Please try again.',
      });
    }
  });

  // Protected Admin Dashboard endpoints
  app.get('/api/admin/dashboard', requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      const dashboard = await studioStore.getAdminDashboardBundle();
      res.setHeader('Cache-Control', 'no-store');
      return res.json({ success: true, dashboard });
    } catch (error) {
      console.error('Admin dashboard read error:', error instanceof Error ? error.message : 'Error');
      return res.status(500).json({
        success: false,
        message: 'Could not load dashboard data.',
      });
    }
  });

  app.patch('/api/admin/submissions/:id', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id : '';
      const body = (req.body ?? {}) as Record<string, unknown>;
      const updated = await studioStore.updateSubmission(id, {
        status: body.status,
        adminNote: body.adminNote,
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Submission not found.' });
      }
      return res.json({ success: true, submission: updated });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Could not update submission.',
      });
    }
  });

  app.delete('/api/admin/submissions/:id', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id : '';
      const deleted = await studioStore.deleteSubmission(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Submission not found.' });
      }
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ success: false, message: 'Could not delete submission.' });
    }
  });

  app.put('/api/admin/site-settings', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const siteSettings = await studioStore.saveSiteSettings(body);
      return res.json({ success: true, siteSettings });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Could not save site settings.',
      });
    }
  });

  app.put('/api/admin/projects', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const projects = await studioStore.saveProjects(body.projects);
      return res.json({ success: true, projects });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Could not save projects.',
      });
    }
  });

  app.put('/api/admin/services-content', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const saved = await studioStore.saveServicesAndContent({
        capabilities: body.capabilities,
        processSteps: body.processSteps,
        faqs: body.faqs,
        studioPrinciples: body.studioPrinciples,
      });
      return res.json({ success: true, ...saved });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Could not save content.',
      });
    }
  });

  app.put('/api/admin/invoices', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const invoice = await studioStore.upsertInvoice({
        id: body.id,
        invoiceCode: body.invoiceCode,
        clientName: body.clientName,
        clientContact: body.clientContact,
        amount: body.amount,
        currency: body.currency,
        milestoneNote: body.milestoneNote,
        status: body.status,
      });
      return res.json({ success: true, invoice });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Could not save invoice.';
      const status = msg.includes('already exists') ? 409 : 400;
      return res.status(status).json({
        success: false,
        message: msg,
      });
    }
  });

  app.delete('/api/admin/invoices/:id', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const id = typeof req.params.id === 'string' ? req.params.id : '';
      const deleted = await studioStore.deleteInvoice(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Invoice not found.' });
      }
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ success: false, message: 'Could not delete invoice.' });
    }
  });

  // Payment endpoints
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const creds = getRazorpayCredentials();
    res.json({
      configured: Boolean(creds),
      keyId: creds ? creds.keyId : null,
      supportedCurrencies: ['INR', 'USD'],
    });
  });

  // Public invoice lookup (returns strictly non-PII summary fields)
  app.get('/api/payments/invoice/:code', paymentRateLimit, async (req: Request, res: Response) => {
    try {
      const rawCode = typeof req.params.code === 'string' ? req.params.code : '';
      const invoiceCode = normalizeInvoiceId(rawCode);
      if (!isValidInvoiceCode(invoiceCode)) {
        return res.json({
          success: false,
          found: false,
          code: 'INVALID_INVOICE_CODE',
          message: 'Check the invoice code. It looks like VRK-YYYY-XXXXXXXX.',
        });
      }

      const invoice = await studioStore.getInvoiceByCode(invoiceCode);
      res.setHeader('Cache-Control', 'no-store');
      if (!invoice) {
        return res.json({
          success: false,
          found: false,
          code: 'INVOICE_NOT_FOUND',
          message: `No invoice found with code ${invoiceCode}. Check your link or email hello@virek.in.`,
        });
      }

      return res.json({
        success: true,
        found: true,
        invoice: toPublicInvoiceSummary(invoice),
      });
    } catch (error) {
      console.error('Invoice lookup error:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({
        success: false,
        found: false,
        message: 'Could not look up invoice details.',
      });
    }
  });

  // Server-authoritative payment order creation (requires a studio-issued invoice record)
  app.post('/api/payments/create-order', paymentRateLimit, async (req: Request, res: Response) => {
    try {
      const creds = getRazorpayCredentials();
      if (!creds) {
        return res.status(503).json({
          success: false,
          code: 'CHECKOUT_NOT_CONFIGURED',
          message: 'Online payment is not available right now. Write to hello@virek.in and we will send other ways to pay.',
        });
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawInvoiceId = typeof body.invoiceId === 'string' ? body.invoiceId : '';
      const invoiceCode = normalizeInvoiceId(rawInvoiceId);

      if (!isValidInvoiceCode(invoiceCode)) {
        return res.status(400).json({
          success: false,
          code: 'INVALID_INVOICE_CODE',
          message: 'Enter a valid invoice code issued by Virek.',
        });
      }

      const invoice = await studioStore.getInvoiceByCode(invoiceCode);
      if (!invoice) {
        return res.status(404).json({
          success: false,
          code: 'INVOICE_NOT_FOUND',
          message: `Invoice ${invoiceCode} has not been issued. Ask Virek for your invoice link.`,
        });
      }

      if (invoice.status === 'paid') {
        return res.status(409).json({
          success: false,
          code: 'INVOICE_ALREADY_PAID',
          message: `Invoice ${invoiceCode} is already marked as paid.`,
        });
      }

      if (invoice.status === 'cancelled') {
        return res.status(409).json({
          success: false,
          code: 'INVOICE_CANCELLED',
          message: `Invoice ${invoiceCode} has been cancelled. Contact hello@virek.in.`,
        });
      }

      const razorpay = new Razorpay({
        key_id: creds.keyId,
        key_secret: creds.keySecret,
      });

      // Reuse the order that is already attached to this invoice. A second order would replace it,
      // so a payment on the first order could no longer be confirmed, and the client could pay twice.
      if (invoice.orderId) {
        try {
          const existing = await razorpay.orders.fetch(invoice.orderId);
          if (existing.status === 'paid') {
            return res.status(409).json({
              success: false,
              code: 'INVOICE_PAYMENT_PENDING_CONFIRMATION',
              message: `A payment for invoice ${invoiceCode} is already complete. Write to hello@virek.in with your order ID so we can confirm it.`,
            });
          }
          if (
            Number(existing.amount) === toMinorUnits(invoice.amount) &&
            existing.currency === invoice.currency
          ) {
            return res.json({
              success: true,
              keyId: creds.keyId,
              order: {
                id: existing.id,
                amount: existing.amount,
                currency: existing.currency,
                receipt: existing.receipt,
              },
            });
          }
        } catch (fetchError) {
          console.error(
            'Could not read the existing order:',
            fetchError instanceof Error ? fetchError.message : 'Unknown error'
          );
        }
      }

      const order = await razorpay.orders.create({
        amount: toMinorUnits(invoice.amount),
        currency: invoice.currency,
        receipt: invoice.invoiceCode,
        notes: {
          invoiceId: invoice.invoiceCode,
          clientName: invoice.clientName.trim().slice(0, 80),
          milestoneNote: invoice.milestoneNote.trim().slice(0, 120),
        },
      });

      await studioStore.attachInvoiceOrderId(invoice.invoiceCode, order.id);

      return res.json({
        success: true,
        keyId: creds.keyId,
        order: {
          id: order.id,
          amount: order.amount,
          currency: order.currency,
          receipt: order.receipt,
        },
      });
    } catch (error) {
      console.error('Order creation failed:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(502).json({
        success: false,
        code: 'PAYMENT_ORDER_FAILED',
        message: 'Could not start online checkout. Check your details or contact hello@virek.in.',
      });
    }
  });

  app.post('/api/payments/verify', paymentRateLimit, async (req: Request, res: Response) => {
    try {
      const creds = getRazorpayCredentials();
      if (!creds) {
        return res.status(503).json({
          success: false,
          code: 'CHECKOUT_NOT_CONFIGURED',
          message: 'Online payment is not available right now. Write to hello@virek.in and we will send other ways to pay.',
        });
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id : '';
      const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id : '';
      const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature : '';
      const invoiceId = typeof body.invoiceId === 'string' ? normalizeInvoiceId(body.invoiceId) : '';

      if (!orderId || !paymentId || !signature || !isValidInvoiceCode(invoiceId)) {
        return res.status(400).json({
          success: false,
          verified: false,
          message: 'Missing or invalid payment confirmation fields.',
        });
      }

      const isAuthentic = verifyRazorpaySignature({
        orderId,
        paymentId,
        signature,
        secret: creds.keySecret,
      });

      if (!isAuthentic) {
        return res.status(400).json({
          success: false,
          verified: false,
          message: 'We could not confirm this payment. Do not pay again. Write to hello@virek.in with your invoice code and we will check it.',
        });
      }

      const invoice = await studioStore.getInvoiceByCode(invoiceId);
      const bindingCheck = verifyInvoiceOrderBinding({ invoice, orderId, paymentId });
      if (!bindingCheck.ok) {
        return res.status(bindingCheck.status).json({
          success: false,
          verified: false,
          code: bindingCheck.code,
          message: bindingCheck.message,
        });
      }

      if (!bindingCheck.idempotent) {
        const updated = await studioStore.markInvoicePaid(invoiceId, orderId, paymentId);
        if (!updated) {
          return res.status(409).json({
            success: false,
            verified: false,
            code: 'ORDER_MISMATCH',
            message: `Could not confirm order ${orderId} for invoice ${invoiceId}.`,
          });
        }
      }

      return res.json({
        success: true,
        verified: true,
        orderId,
        paymentId,
        invoiceId,
        verifiedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Signature check error:', error instanceof Error ? error.message : 'Unknown error');
      return res.status(500).json({
        success: false,
        verified: false,
        message: 'Server error while checking payment confirmation.',
      });
    }
  });

  app.all('/api/*splat', (_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  if (options.serveAssets !== false && !IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (options.serveAssets !== false) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (/\.(png|jpg|jpeg|webp|svg|woff2)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
          }
        },
      })
    );
    app.get('/*splat', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(500).send('Application build files not found.');
      }
    });
  }

  return app;
}
