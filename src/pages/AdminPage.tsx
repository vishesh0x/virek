import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutTemplate,
  Lock,
  LogOut,
  Plus,
  ReceiptText,
  RefreshCw,
  Save,
  Search,
  Settings2,
  Trash2,
} from 'lucide-react';
import { AdminImageField } from '../components/admin/AdminImageField';
import { SeoHead } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import type {
  AdminDashboardBundle,
  ContactSubmissionRecord,
  InvoiceStatus,
  SiteSettings,
  StudioCapability,
  StudioFaq,
  StudioInvoiceRecord,
  StudioPrincipleItem,
  StudioProcessStep,
  StudioProject,
  SubmissionStatus,
} from '../types/studio';
import { getEngagementLabel } from '../utils/businessLogic';
import {
  buildInvoicePayPath,
  generateInvoiceCode,
  formatCurrencyAmount,
  type PaymentCurrency,
} from '../utils/paymentUtils';
import { escapeCsvCell, toSafeExternalHttpUrl } from '../utils/securityValidation';

type AdminTab = 'inbox' | 'projects' | 'site' | 'services' | 'invoices';

interface AuthStatusResponse {
  needsSetup: boolean;
  authenticated: boolean;
  storageBackend: 'cloudflare-d1' | 'local-store';
  mediaBackend: 'cloudflare-r2' | 'local-uploads';
}

export function AdminPage() {
  const { refreshContent } = useStudioData();

  // Bearer token lives strictly in React memory (never persisted to browser storage)
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('inbox');
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  // Editable dashboard state
  const [submissions, setSubmissions] = useState<ContactSubmissionRecord[]>([]);
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [capabilities, setCapabilities] = useState<StudioCapability[]>([]);
  const [processSteps, setProcessSteps] = useState<StudioProcessStep[]>([]);
  const [faqs, setFaqs] = useState<StudioFaq[]>([]);
  const [studioPrinciples, setStudioPrinciples] = useState<StudioPrincipleItem[]>([]);
  const [invoices, setInvoices] = useState<StudioInvoiceRecord[]>([]);

  const [storageBackend, setStorageBackend] = useState<'cloudflare-d1' | 'local-store'>('local-store');
  const [mediaBackend, setMediaBackend] = useState<'cloudflare-r2' | 'local-uploads'>('local-uploads');
  const [copiedInvoiceId, setCopiedInvoiceId] = useState<string | null>(null);

  // Inbox filters & inline notes draft
  const [statusFilter, setStatusFilter] = useState<'all' | SubmissionStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingAction, setSavingAction] = useState<string | null>(null);

  // New/Edit invoice draft
  const [invoiceForm, setInvoiceForm] = useState<{
    id?: string;
    invoiceCode: string;
    clientName: string;
    clientContact: string;
    amount: string;
    currency: PaymentCurrency;
    milestoneNote: string;
    status: InvoiceStatus;
  }>({
    invoiceCode: generateInvoiceCode(),
    clientName: '',
    clientContact: '',
    amount: '',
    currency: 'INR',
    milestoneNote: '',
    status: 'pending',
  });

  const checkAuthStatus = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch('/api/admin/auth/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as AuthStatusResponse;
        setAuthStatus(data);
        setStorageBackend(data.storageBackend);
        setMediaBackend(data.mediaBackend);
      }
    } catch {
      // Keep default state
    } finally {
      setCheckingAuth(false);
    }
  }, [token]);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const loadDashboard = useCallback(async (activeToken: string) => {
    if (!activeToken) return;
    setLoadingDashboard(true);
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setToken('');
        return;
      }
      const data = (await res.json()) as {
        success?: boolean;
        dashboard?: AdminDashboardBundle;
        message?: string;
      };
      if (!res.ok || !data.success || !data.dashboard) {
        setDashboardError(data.message || 'Could not load dashboard data.');
        return;
      }

      const d = data.dashboard;
      setSubmissions(d.submissions);
      setProjects(d.projects);
      setSiteSettings(d.siteSettings);
      setCapabilities(d.capabilities);
      setProcessSteps(d.processSteps);
      setFaqs(d.faqs);
      setStudioPrinciples(d.studioPrinciples);
      setInvoices(d.invoices);
      setStorageBackend(d.storageBackend);
      setMediaBackend(d.mediaBackend);

      const drafts: Record<string, string> = {};
      for (const s of d.submissions) {
        drafts[s.id] = s.adminNote || '';
      }
      setNoteDrafts(drafts);
    } catch {
      setDashboardError('Network error while loading studio data.');
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadDashboard(token);
    }
  }, [token, loadDashboard]);

  const showToast = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => {
      setSaveMessage((current) => (current === msg ? '' : current));
    }, 3500);
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const isSetup = Boolean(authStatus?.needsSetup);
    if (isSetup) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Password must contain at least 8 non-space characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput) {
      setAuthError('Enter your admin password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = isSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const result = (await res.json()) as {
        success?: boolean;
        token?: string;
        message?: string;
      };

      if (!res.ok || !result.success || !result.token) {
        setAuthError(result.message || 'Sign-in failed.');
        if (res.status === 409) {
          void checkAuthStatus();
        }
        return;
      }

      setPasswordInput('');
      setConfirmPasswordInput('');
      setToken(result.token);
      setAuthStatus((prev) => (prev ? { ...prev, needsSetup: false, authenticated: true } : prev));
    } catch {
      setAuthError('Could not reach the studio server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = () => {
    setToken('');
    setPasswordInput('');
    setConfirmPasswordInput('');
    setSubmissions([]);
    setInvoices([]);
  };

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.contact.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.brief.toLowerCase().includes(q)
      );
    });
  }, [submissions, statusFilter, searchQuery]);

  const newSubmissionsCount = useMemo(
    () => submissions.filter((s) => s.status === 'new').length,
    [submissions]
  );

  const paidInvoicesCount = useMemo(
    () => invoices.filter((i) => i.status === 'paid').length,
    [invoices]
  );

  const handleUpdateSubmission = async (
    id: string,
    updates: { status?: SubmissionStatus; adminNote?: string }
  ) => {
    setSavingAction(`sub-${id}`);
    setDashboardError('');
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const result = (await res.json()) as {
        success?: boolean;
        submission?: ContactSubmissionRecord;
        message?: string;
      };
      if (!res.ok || !result.success || !result.submission) {
        setDashboardError(result.message || 'Could not update submission.');
        return;
      }
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? result.submission! : item))
      );
      showToast('Submission updated.');
    } catch {
      setDashboardError('Failed to update submission.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    setSavingAction(`del-sub-${id}`);
    setDashboardError('');
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setDashboardError('Could not delete submission.');
        return;
      }
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      showToast('Submission removed.');
    } catch {
      setDashboardError('Failed to delete submission.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Name', 'Contact', 'Company', 'Track', 'Status', 'Created', 'Brief', 'Notes'];
    const rows = filteredSubmissions.map((s) =>
      [
        escapeCsvCell(s.id),
        escapeCsvCell(s.name),
        escapeCsvCell(s.contact),
        escapeCsvCell(s.company),
        escapeCsvCell(getEngagementLabel(s.engagementModel)),
        escapeCsvCell(s.status),
        escapeCsvCell(s.createdAt),
        escapeCsvCell(s.brief),
        escapeCsvCell(s.adminNote),
      ].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `virek-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveProjects = async () => {
    setSavingAction('projects');
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projects }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        projects?: StudioProject[];
        message?: string;
      };
      if (!res.ok || !data.success || !data.projects) {
        setDashboardError(data.message || 'Could not save projects.');
        return;
      }
      setProjects(data.projects);
      await refreshContent();
      showToast('Projects and images saved.');
    } catch {
      setDashboardError('Failed to save projects.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleSaveSiteSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    setSavingAction('site-settings');
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(siteSettings),
      });
      const data = (await res.json()) as {
        success?: boolean;
        siteSettings?: SiteSettings;
        message?: string;
      };
      if (!res.ok || !data.success || !data.siteSettings) {
        setDashboardError(data.message || 'Could not save site settings.');
        return;
      }
      setSiteSettings(data.siteSettings);
      await refreshContent();
      showToast('Site copy and settings saved.');
    } catch {
      setDashboardError('Failed to save site settings.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleSaveServicesContent = async () => {
    setSavingAction('services-content');
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/services-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          capabilities,
          processSteps,
          faqs,
          studioPrinciples,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        capabilities?: StudioCapability[];
        processSteps?: StudioProcessStep[];
        faqs?: StudioFaq[];
        studioPrinciples?: StudioPrincipleItem[];
        message?: string;
      };
      if (!res.ok || !data.success) {
        setDashboardError(data.message || 'Could not save services and FAQs.');
        return;
      }
      if (data.capabilities) setCapabilities(data.capabilities);
      if (data.processSteps) setProcessSteps(data.processSteps);
      if (data.faqs) setFaqs(data.faqs);
      if (data.studioPrinciples) setStudioPrinciples(data.studioPrinciples);
      await refreshContent();
      showToast('Services, process steps, and FAQs saved.');
    } catch {
      setDashboardError('Failed to save content.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleSaveInvoice = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAction('invoice-save');
    setDashboardError('');
    try {
      const res = await fetch('/api/admin/invoices', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: invoiceForm.id,
          invoiceCode: invoiceForm.invoiceCode,
          clientName: invoiceForm.clientName,
          clientContact: invoiceForm.clientContact,
          amount: Number(invoiceForm.amount),
          currency: invoiceForm.currency,
          milestoneNote: invoiceForm.milestoneNote,
          status: invoiceForm.status,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        invoice?: StudioInvoiceRecord;
        message?: string;
      };
      if (!res.ok || !data.success || !data.invoice) {
        setDashboardError(data.message || 'Could not save invoice.');
        return;
      }

      setInvoices((prev) => {
        const exists = prev.some((i) => i.id === data.invoice!.id);
        return exists
          ? prev.map((i) => (i.id === data.invoice!.id ? data.invoice! : i))
          : [data.invoice!, ...prev];
      });
      setInvoiceForm({
        invoiceCode: generateInvoiceCode(),
        clientName: '',
        clientContact: '',
        amount: '',
        currency: 'INR',
        milestoneNote: '',
        status: 'pending',
      });
      showToast('Invoice record saved.');
    } catch {
      setDashboardError('Failed to save invoice.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    setSavingAction(`del-inv-${id}`);
    setDashboardError('');
    try {
      const res = await fetch(`/api/admin/invoices/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setDashboardError('Could not delete invoice.');
        return;
      }
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      showToast('Invoice deleted.');
    } catch {
      setDashboardError('Failed to delete invoice.');
    } finally {
      setSavingAction(null);
    }
  };

  const moveProject = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= projects.length) return;
    setProjects((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy.map((p, i) => ({ ...p, isFeatured: i === 0 }));
    });
  };

  const addProject = () => {
    const num = projects.length + 1;
    setProjects((prev) => [
      ...prev,
      {
        id: `project-${Date.now().toString(36)}`,
        name: `New Project ${num}`,
        subdomain: `app${num}`,
        url: 'https://virek.in',
        category: 'Web Platform',
        availability: 'Live',
        image: '/images/studio-desk.webp',
        imageAlt: 'Studio software interface preview',
        headline: 'Short outcome headline for this project.',
        summary: 'Concise overview of what this system builds and operates.',
        highlights: ['Fast page load and reliable server API'],
        screenshots: [],
        isFeatured: prev.length === 0,
      },
    ]);
  };

  if (!token) {
    return (
      <>
        <SeoHead
          title="Studio Admin | Virek"
          description="Protected management dashboard for Virek studio operations."
          canonicalPath="/admin"
          noindex
        />

        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-md px-5 sm:px-8">
            <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-7 sm:p-8 space-y-6">
              <div className="space-y-2 text-center">
                <div className="mx-auto w-10 h-10 rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                </div>
                <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2]">
                  {authStatus?.needsSetup ? 'Set Studio Admin Password' : 'Studio Admin Sign-In'}
                </h1>
                <p className="text-xs leading-relaxed text-[#555550] dark:text-[#A0A09A]">
                  {authStatus?.needsSetup
                    ? 'First-time setup: choose a strong password (8+ characters) to protect the studio dashboard.'
                    : 'Sign in to view contact briefs, edit projects and images, and manage studio content.'}
                </p>
              </div>

              {checkingAuth ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#666660]">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Checking server access...
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authError && (
                    <div
                      role="alert"
                      className="p-3 rounded-[4px] border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300"
                    >
                      {authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                    >
                      {authStatus?.needsSetup ? 'Create Password *' : 'Admin Password *'}
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      autoComplete={authStatus?.needsSetup ? 'new-password' : 'current-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>

                  {authStatus?.needsSetup && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-password-confirm"
                        className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                      >
                        Confirm Password *
                      </label>
                      <input
                        id="admin-password-confirm"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px] cursor-pointer disabled:opacity-60"
                  >
                    {authSubmitting
                      ? 'Verifying...'
                      : authStatus?.needsSetup
                      ? 'Save Password and Open Dashboard'
                      : 'Sign In to Dashboard'}
                  </button>
                </form>
              )}

              <div className="pt-4 border-t border-[#E2E2DC] dark:border-[#232327] flex items-center justify-between text-[11px] font-mono text-[#666660] dark:text-[#8E8E88]">
                <span>DB: {storageBackend === 'cloudflare-d1' ? 'Cloudflare D1' : 'Server Store (D1 Ready)'}</span>
                <span>Media: {mediaBackend === 'cloudflare-r2' ? 'Cloudflare R2' : 'Server Uploads'}</span>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Studio Dashboard | Virek"
        description="Manage Virek projects, images, contact form submissions, site copy, and invoices."
        canonicalPath="/admin"
        noindex
      />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-8">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E2DC] dark:border-[#232327] pb-6">
            <div className="space-y-1">
              <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                Studio Control · {storageBackend === 'cloudflare-d1' ? 'Cloudflare D1' : 'Server Store'} ·{' '}
                {mediaBackend === 'cloudflare-r2' ? 'Cloudflare R2' : 'Local Uploads'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#111111] dark:text-[#F5F5F2]">
                Virek Studio Dashboard
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void loadDashboard(token)}
                disabled={loadingDashboard}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDashboard ? 'animate-spin' : ''}`} />
                Refresh
              </button>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111]"
              >
                View Live Site
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-1">
              <p className="text-xs text-[#666660] dark:text-[#8E8E88]">Contact Briefs</p>
              <p className="font-display text-2xl font-medium tabular-nums text-[#111111] dark:text-[#F5F5F2]">
                {submissions.length}{' '}
                <span className="text-xs font-mono text-[#15803D] dark:text-[#4ADE80]">
                  ({newSubmissionsCount} new)
                </span>
              </p>
            </div>

            <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-1">
              <p className="text-xs text-[#666660] dark:text-[#8E8E88]">Studio Projects</p>
              <p className="font-display text-2xl font-medium tabular-nums text-[#111111] dark:text-[#F5F5F2]">
                {projects.length}
              </p>
            </div>

            <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-1">
              <p className="text-xs text-[#666660] dark:text-[#8E8E88]">Invoices Tracked</p>
              <p className="font-display text-2xl font-medium tabular-nums text-[#111111] dark:text-[#F5F5F2]">
                {invoices.length}{' '}
                <span className="text-xs font-mono text-[#666660] dark:text-[#8E8E88]">
                  ({paidInvoicesCount} paid)
                </span>
              </p>
            </div>

            <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-1">
              <p className="text-xs text-[#666660] dark:text-[#8E8E88]">Services & FAQs</p>
              <p className="font-display text-2xl font-medium tabular-nums text-[#111111] dark:text-[#F5F5F2]">
                {capabilities.length} / {faqs.length}
              </p>
            </div>
          </div>

          {saveMessage && (
            <div className="p-3.5 rounded-[4px] border border-[#15803D]/30 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-2 text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          {dashboardError && (
            <div
              role="alert"
              className="p-3.5 rounded-[4px] border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300"
            >
              {dashboardError}
            </div>
          )}

          {/* Tab Bar */}
          <div
            role="tablist"
            aria-label="Dashboard sections"
            className="flex flex-wrap items-center gap-1.5 border-b border-[#E2E2DC] dark:border-[#232327] pb-3"
          >
            {(
              [
                { id: 'inbox', label: `Inbox (${submissions.length})`, icon: Inbox },
                { id: 'projects', label: `Projects & Images (${projects.length})`, icon: FolderKanban },
                { id: 'site', label: 'Site & Copy', icon: LayoutTemplate },
                { id: 'services', label: 'Services & FAQs', icon: Settings2 },
                { id: 'invoices', label: `Invoices (${invoices.length})`, icon: ReceiptText },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                      : 'border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] text-[#555550] dark:text-[#A0A09A] hover:text-[#111111]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: INBOX */}
          {activeTab === 'inbox' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'new', 'reviewed', 'replied', 'archived'] as const).map((statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setStatusFilter(statusKey)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-[3px] capitalize cursor-pointer ${
                        statusFilter === statusKey
                          ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                          : 'border border-[#D4D4CE] dark:border-[#2E2E33] text-[#555550] dark:text-[#A0A09A]'
                      }`}
                    >
                      {statusKey}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E8E88]" />
                    <input
                      type="search"
                      aria-label="Search contact submissions"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search leads..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-white dark:bg-[#141417] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredSubmissions.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-white dark:bg-[#141417] text-[#111111] dark:text-[#F5F5F2] disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {filteredSubmissions.length === 0 ? (
                <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-10 text-center space-y-2">
                  <p className="font-display text-base font-medium text-[#111111] dark:text-[#F5F5F2]">
                    No contact submissions match this filter
                  </p>
                  <p className="text-xs text-[#666660] dark:text-[#8E8E88]">
                    Submissions sent from the Start a Project page appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSubmissions.map((sub) => (
                    <article
                      key={sub.id}
                      className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                              {sub.name}
                            </h2>
                            {sub.company && (
                              <span className="text-xs font-mono text-[#666660] dark:text-[#8E8E88]">
                                · {sub.company}
                              </span>
                            )}
                            <span
                              className={`text-xs font-mono font-medium capitalize ${
                                sub.status === 'new'
                                  ? 'text-[#15803D] dark:text-[#4ADE80]'
                                  : sub.status === 'replied'
                                  ? 'text-[#111111] dark:text-[#F5F5F2]'
                                  : 'text-[#666660] dark:text-[#8E8E88]'
                              }`}
                            >
                              {sub.status}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-[#555550] dark:text-[#A0A09A]">
                            {sub.contact} · {getEngagementLabel(sub.engagementModel)} ·{' '}
                            {new Date(sub.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${sub.name}`}
                            value={sub.status}
                            onChange={(e) =>
                              void handleUpdateSubmission(sub.id, {
                                status: e.target.value as SubmissionStatus,
                              })
                            }
                            className="px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => void handleDeleteSubmission(sub.id)}
                            disabled={savingAction === `del-sub-${sub.id}`}
                            aria-label={`Delete submission from ${sub.name}`}
                            className="p-2 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#666660] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#333330] dark:text-[#D4D4CE] bg-[#F7F7F5] dark:bg-[#0D0D0F] p-3.5 rounded-[4px] border border-[#E2E2DC] dark:border-[#232327]">
                        {sub.brief}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-end">
                        <div className="space-y-1">
                          <label
                            htmlFor={`sub-note-${sub.id}`}
                            className="text-[11px] font-medium text-[#666660] dark:text-[#8E8E88]"
                          >
                            Internal Studio Note
                          </label>
                          <input
                            id={`sub-note-${sub.id}`}
                            type="text"
                            value={noteDrafts[sub.id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            placeholder="Add quote follow-up, milestone notes, or link..."
                            className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateSubmission(sub.id, {
                              adminNote: noteDrafts[sub.id] ?? '',
                            })
                          }
                          disabled={savingAction === `sub-${sub.id}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] border border-[#111111] dark:border-[#F5F5F2] text-[#111111] dark:text-[#F5F5F2] hover:bg-[#111111] hover:text-[#F7F7F5] dark:hover:bg-[#F5F5F2] dark:hover:text-[#0D0D0F] cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save Note
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROJECTS & IMAGES */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#555550] dark:text-[#A0A09A]">
                  Edit shipped apps and projects shown on Home and Work. The first project appears as the featured spread.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={addProject}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-white dark:bg-[#141417] text-[#111111] dark:text-[#F5F5F2] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Project
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveProjects()}
                    disabled={savingAction === 'projects'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F] cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingAction === 'projects' ? 'Saving...' : 'Save All Projects'}
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {projects.map((proj, idx) => (
                  <article
                    key={proj.id}
                    className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E2DC] dark:border-[#232327] pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-[#666660]">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                          {proj.name}
                        </h3>
                        {idx === 0 && (
                          <span className="text-[11px] font-mono font-medium text-[#15803D] dark:text-[#4ADE80]">
                            · Lead Spread
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveProject(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move project up"
                          className="p-1.5 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveProject(idx, 1)}
                          disabled={idx === projects.length - 1}
                          aria-label="Move project down"
                          className="p-1.5 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setProjects((prev) => prev.filter((item) => item.id !== proj.id))
                            }
                            aria-label={`Remove ${proj.name}`}
                            className="p-1.5 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#666660] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-name-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Project Name
                        </label>
                        <input
                          id={`proj-name-${proj.id}`}
                          type="text"
                          value={proj.name}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, name: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-subdomain-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Subdomain Label
                        </label>
                        <input
                          id={`proj-subdomain-${proj.id}`}
                          type="text"
                          value={proj.subdomain}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, subdomain: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-url-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Live URL (https://...)
                        </label>
                        <input
                          id={`proj-url-${proj.id}`}
                          type="url"
                          value={proj.url}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, url: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-cat-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Category
                        </label>
                        <input
                          id={`proj-cat-${proj.id}`}
                          type="text"
                          value={proj.category}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, category: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-avail-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Availability Label
                        </label>
                        <input
                          id={`proj-avail-${proj.id}`}
                          type="text"
                          value={proj.availability}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, availability: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                    </div>

                    <AdminImageField
                      label="Showcase Image"
                      value={proj.image}
                      token={token}
                      onChange={(nextUrl) =>
                        setProjects((prev) =>
                          prev.map((item) =>
                            item.id === proj.id ? { ...item, image: nextUrl } : item
                          )
                        )
                      }
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-alt-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Image Alt Text
                        </label>
                        <input
                          id={`proj-alt-${proj.id}`}
                          type="text"
                          value={proj.imageAlt}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, imageAlt: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-headline-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Card Headline
                        </label>
                        <input
                          id={`proj-headline-${proj.id}`}
                          type="text"
                          value={proj.headline}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, headline: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-summary-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Summary
                        </label>
                        <textarea
                          id={`proj-summary-${proj.id}`}
                          rows={3}
                          value={proj.summary}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id ? { ...item, summary: e.target.value } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`proj-highlights-${proj.id}`}
                          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                        >
                          Highlights (one per line)
                        </label>
                        <textarea
                          id={`proj-highlights-${proj.id}`}
                          rows={3}
                          value={proj.highlights.join('\n')}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((item) =>
                                item.id === proj.id
                                  ? { ...item, highlights: e.target.value.split('\n') }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-[#E2E2DC] pt-5 dark:border-[#232327]">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-medium text-[#111111] dark:text-[#F5F5F2]">Project screenshots</h4>
                          <p className="mt-1 text-xs text-[#666660] dark:text-[#8E8E88]">Manage the screenshots shown in this project’s gallery. Images you upload are saved with the project.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProjects((prev) => prev.map((item) => item.id === proj.id ? {
                            ...item,
                            screenshots: [...item.screenshots, {
                              id: `${item.id}-screen-${Date.now().toString(36)}`,
                              title: 'New screenshot',
                              src: '',
                              alt: `${item.name} screenshot`,
                            }],
                          } : item))}
                          disabled={proj.screenshots.length >= 16}
                          className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D4D4CE] px-3 py-2 text-xs font-medium text-[#333330] disabled:opacity-50 dark:border-[#2E2E33] dark:text-[#D4D4CE]"
                        >
                          <Plus className="h-3.5 w-3.5" />Add screenshot
                        </button>
                      </div>

                      {proj.screenshots.length === 0 ? (
                        <p className="rounded-[4px] border border-dashed border-[#D4D4CE] px-4 py-6 text-center text-xs text-[#666660] dark:border-[#2E2E33] dark:text-[#8E8E88]">No gallery screenshots yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          {proj.screenshots.map((screenshot, screenshotIdx) => (
                            <div key={screenshot.id} className="space-y-3 rounded-[4px] border border-[#E2E2DC] p-4 dark:border-[#232327]">
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Screenshot {screenshotIdx + 1}</p>
                                <button type="button" onClick={() => setProjects((prev) => prev.map((item) => item.id === proj.id ? { ...item, screenshots: item.screenshots.filter((entry) => entry.id !== screenshot.id) } : item))} aria-label={`Remove screenshot ${screenshotIdx + 1} from ${proj.name}`} className="rounded-[3px] border border-[#D4D4CE] p-1.5 text-[#666660] hover:text-red-600 dark:border-[#2E2E33]">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <AdminImageField
                                label="Screenshot image"
                                value={screenshot.src}
                                token={token}
                                onChange={(src) => setProjects((prev) => prev.map((item) => item.id === proj.id ? { ...item, screenshots: item.screenshots.map((entry) => entry.id === screenshot.id ? { ...entry, src } : entry) } : item))}
                              />
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <label className="space-y-1 text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Caption<input value={screenshot.title} onChange={(e) => setProjects((prev) => prev.map((item) => item.id === proj.id ? { ...item, screenshots: item.screenshots.map((entry) => entry.id === screenshot.id ? { ...entry, title: e.target.value } : entry) } : item))} className="mt-1 w-full rounded-[4px] border border-[#D4D4CE] bg-[#F7F7F5] px-3 py-2 text-xs font-normal text-[#111111] dark:border-[#2E2E33] dark:bg-[#0D0D0F] dark:text-[#F5F5F2]" /></label>
                                <label className="space-y-1 text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Alt text<input value={screenshot.alt} onChange={(e) => setProjects((prev) => prev.map((item) => item.id === proj.id ? { ...item, screenshots: item.screenshots.map((entry) => entry.id === screenshot.id ? { ...entry, alt: e.target.value } : entry) } : item))} className="mt-1 w-full rounded-[4px] border border-[#D4D4CE] bg-[#F7F7F5] px-3 py-2 text-xs font-normal text-[#111111] dark:border-[#2E2E33] dark:bg-[#0D0D0F] dark:text-[#F5F5F2]" /></label>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SITE & COPY */}
          {activeTab === 'site' && siteSettings && (
            <form onSubmit={handleSaveSiteSettings} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#555550] dark:text-[#A0A09A]">
                  Update studio details, hero copy, hero workspace image, and contact channels live across all pages.
                </p>
                <button
                  type="submit"
                  disabled={savingAction === 'site-settings'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F] cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingAction === 'site-settings' ? 'Saving...' : 'Save Site & Copy'}
                </button>
              </div>

              <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="site-studio-name" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Studio Name
                    </label>
                    <input
                      id="site-studio-name"
                      type="text"
                      value={siteSettings.studioName}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, studioName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-domain" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Brand Display Name
                    </label>
                    <input
                      id="site-domain"
                      type="text"
                      value={siteSettings.domain}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, domain: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-email" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Contact Email
                    </label>
                    <input
                      id="site-email"
                      type="email"
                      value={siteSettings.contactEmail}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, contactEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-whatsapp" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      WhatsApp Number (Optional)
                    </label>
                    <input
                      id="site-whatsapp"
                      type="text"
                      value={siteSettings.whatsappNumber}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, whatsappNumber: e.target.value })
                      }
                      placeholder="9198XXXXXXXX"
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="site-hero-meta-label" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Hero Eyebrow
                  </label>
                  <input
                    id="site-hero-meta-label"
                    type="text"
                    value={siteSettings.heroEyebrow}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, heroEyebrow: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="site-hero-headline" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Hero Headline
                  </label>
                  <input
                    id="site-hero-headline"
                    type="text"
                    value={siteSettings.heroHeadline}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, heroHeadline: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="site-hero-sub" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Hero Subheadline
                  </label>
                  <textarea
                    id="site-hero-sub"
                    rows={2}
                    value={siteSettings.heroSubheadline}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, heroSubheadline: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1"><label htmlFor="site-hero-cta" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Hero Main Button</label><input id="site-hero-cta" value={siteSettings.heroPrimaryCta} onChange={(e) => setSiteSettings({ ...siteSettings, heroPrimaryCta: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-hero-secondary-cta" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Hero Secondary Button</label><input id="site-hero-secondary-cta" value={siteSettings.heroSecondaryCta} onChange={(e) => setSiteSettings({ ...siteSettings, heroSecondaryCta: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-nav-cta" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Navbar Button</label><input id="site-nav-cta" value={siteSettings.navCta} onChange={(e) => setSiteSettings({ ...siteSettings, navCta: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-footer-cta" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Footer Main Headline</label><input id="site-footer-cta" value={siteSettings.footerCtaHeadline} onChange={(e) => setSiteSettings({ ...siteSettings, footerCtaHeadline: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-footer-primary" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Footer Main Button</label><input id="site-footer-primary" value={siteSettings.footerPrimaryCta} onChange={(e) => setSiteSettings({ ...siteSettings, footerPrimaryCta: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-footer-secondary" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Footer Secondary Button</label><input id="site-footer-secondary" value={siteSettings.footerSecondaryCta} onChange={(e) => setSiteSettings({ ...siteSettings, footerSecondaryCta: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-work-headline" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Work Page Headline</label><input id="site-work-headline" value={siteSettings.workHeadline} onChange={(e) => setSiteSettings({ ...siteSettings, workHeadline: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                  <div className="space-y-1"><label htmlFor="site-work-intro" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">Work Page Intro</label><textarea id="site-work-intro" rows={2} value={siteSettings.workIntro} onChange={(e) => setSiteSettings({ ...siteSettings, workIntro: e.target.value })} className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2]" /></div>
                </div>

                <AdminImageField
                  label="Hero Workspace Image"
                  value={siteSettings.heroImage}
                  token={token}
                  onChange={(nextUrl) =>
                    setSiteSettings({ ...siteSettings, heroImage: nextUrl })
                  }
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="site-hero-alt" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Hero Image Alt Text
                    </label>
                    <input
                      id="site-hero-alt"
                      type="text"
                      value={siteSettings.heroImageAlt}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, heroImageAlt: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-location" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Footer Location Note
                    </label>
                    <input
                      id="site-location"
                      type="text"
                      value={siteSettings.locationNote}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, locationNote: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="site-about-headline" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      About Page Headline
                    </label>
                    <input
                      id="site-about-headline"
                      type="text"
                      value={siteSettings.aboutHeadline}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, aboutHeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-response-sla" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Response Time Note
                    </label>
                    <input
                      id="site-response-sla"
                      type="text"
                      value={siteSettings.responseSla}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, responseSla: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="site-about-intro" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      About Page Intro
                    </label>
                    <textarea
                      id="site-about-intro"
                      rows={2}
                      value={siteSettings.aboutIntro}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, aboutIntro: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="site-footer-tagline" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Footer Studio Summary
                    </label>
                    <textarea
                      id="site-footer-tagline"
                      rows={2}
                      value={siteSettings.footerTagline}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, footerTagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* TAB 4: SERVICES & FAQS */}
          {activeTab === 'services' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#555550] dark:text-[#A0A09A]">
                  Edit your Core Services, Delivery Process Steps, Studio Principles, and FAQ entries live across all pages.
                </p>
                <button
                  type="button"
                  onClick={() => void handleSaveServicesContent()}
                  disabled={savingAction === 'services-content'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F] cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingAction === 'services-content' ? 'Saving...' : 'Save Content Changes'}
                </button>
              </div>

              {/* Capabilities */}
              <div className="space-y-4">
                <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                  Core Services
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {capabilities.map((cap) => (
                    <div
                      key={cap.id}
                      className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#666660]">{cap.index}</span>
                        <input
                          type="text"
                          aria-label={`Service ${cap.index} title`}
                          value={cap.title}
                          onChange={(e) =>
                            setCapabilities((prev) =>
                              prev.map((c) =>
                                c.id === cap.id ? { ...c, title: e.target.value } : c
                              )
                            )
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                      <input
                        type="text"
                        aria-label={`Service ${cap.index} outcome`}
                        value={cap.outcome}
                        onChange={(e) =>
                          setCapabilities((prev) =>
                            prev.map((c) =>
                              c.id === cap.id ? { ...c, outcome: e.target.value } : c
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                      <textarea
                        rows={3}
                        aria-label={`Service ${cap.index} description`}
                        value={cap.description}
                        onChange={(e) =>
                          setCapabilities((prev) =>
                            prev.map((c) =>
                              c.id === cap.id ? { ...c, description: e.target.value } : c
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                      <textarea
                        rows={3}
                        aria-label={`Service ${cap.index} deliverables`}
                        value={cap.deliverables.join('\n')}
                        onChange={(e) =>
                          setCapabilities((prev) =>
                            prev.map((c) =>
                              c.id === cap.id
                                ? { ...c, deliverables: e.target.value.split('\n') }
                                : c
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Process Steps */}
              <div className="space-y-4">
                <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                  Delivery Process Steps
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {processSteps.map((step) => (
                    <div
                      key={step.id}
                      className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-2.5"
                    >
                      <div className="grid grid-cols-[1fr_110px] gap-2 items-center">
                        <input
                          type="text"
                          aria-label={`Process step ${step.step} title`}
                          value={step.title}
                          onChange={(e) =>
                            setProcessSteps((prev) =>
                              prev.map((s) =>
                                s.id === step.id ? { ...s, title: e.target.value } : s
                              )
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                        <input
                          type="text"
                          aria-label={`Process step ${step.step} duration`}
                          value={step.duration}
                          onChange={(e) =>
                            setProcessSteps((prev) =>
                              prev.map((s) =>
                                s.id === step.id ? { ...s, duration: e.target.value } : s
                              )
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-mono rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        aria-label={`Process step ${step.step} description`}
                        value={step.description}
                        onChange={(e) =>
                          setProcessSteps((prev) =>
                            prev.map((s) =>
                              s.id === step.id ? { ...s, description: e.target.value } : s
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                      <input
                        type="text"
                        aria-label={`Process step ${step.step} artifact`}
                        value={step.artifact}
                        onChange={(e) =>
                          setProcessSteps((prev) =>
                            prev.map((s) =>
                              s.id === step.id ? { ...s, artifact: e.target.value } : s
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Studio Principles */}
              <div className="space-y-4">
                <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                  Studio Principles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {studioPrinciples.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#666660]">{item.index}</span>
                        <input
                          type="text"
                          aria-label={`Principle ${item.index} title`}
                          value={item.title}
                          onChange={(e) =>
                            setStudioPrinciples((prev) =>
                              prev.map((p) =>
                                p.id === item.id ? { ...p, title: e.target.value } : p
                              )
                            )
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        aria-label={`Principle ${item.index} summary`}
                        value={item.summary}
                        onChange={(e) =>
                          setStudioPrinciples((prev) =>
                            prev.map((p) =>
                              p.id === item.id ? { ...p, summary: e.target.value } : p
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQs */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                    FAQ Entries
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs((prev) => [
                        ...prev,
                        {
                          id: `faq-${Date.now().toString(36)}`,
                          question: 'New question',
                          answer: 'Clear plain-language answer.',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-white dark:bg-[#141417] text-[#111111] dark:text-[#F5F5F2] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add FAQ
                  </button>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, idx) => (
                    <div
                      key={faq.id}
                      className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          aria-label={`FAQ ${idx + 1} question`}
                          value={faq.question}
                          onChange={(e) =>
                            setFaqs((prev) =>
                              prev.map((f) =>
                                f.id === faq.id ? { ...f, question: e.target.value } : f
                              )
                            )
                          }
                          className="flex-1 px-3 py-1.5 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                        />
                        {faqs.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFaqs((prev) => prev.filter((f) => f.id !== faq.id))
                            }
                            aria-label={`Delete FAQ ${idx + 1}`}
                            className="p-1.5 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#666660] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        aria-label={`FAQ ${idx + 1} answer`}
                        value={faq.answer}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((f) =>
                              f.id === faq.id ? { ...f, answer: e.target.value } : f
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INVOICES */}
          {activeTab === 'invoices' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveInvoice}
                className="lg:col-span-5 border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {invoiceForm.id ? 'Update Invoice' : 'Log Client Invoice'}
                </h2>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="inv-code" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Invoice Code *
                    </label>
                    <input
                      id="inv-code"
                      type="text"
                      value={invoiceForm.invoiceCode}
                      disabled={Boolean(invoiceForm.id && invoiceForm.status === 'paid')}
                      onChange={(e) =>
                        setInvoiceForm({ ...invoiceForm, invoiceCode: e.target.value })
                      }
                      placeholder="VRK-2026-7KQ4MX9T"
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="inv-currency" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Currency
                    </label>
                    <select
                      id="inv-currency"
                      value={invoiceForm.currency}
                      disabled={Boolean(invoiceForm.id && invoiceForm.status === 'paid')}
                      onChange={(e) =>
                        setInvoiceForm({
                          ...invoiceForm,
                          currency: e.target.value === 'USD' ? 'USD' : 'INR',
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="inv-amount" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Amount *
                    </label>
                    <input
                      id="inv-amount"
                      type="number"
                      min={invoiceForm.currency === 'USD' ? 5 : 100}
                      step="1"
                      value={invoiceForm.amount}
                      disabled={Boolean(invoiceForm.id && invoiceForm.status === 'paid')}
                      onChange={(e) =>
                        setInvoiceForm({ ...invoiceForm, amount: e.target.value })
                      }
                      placeholder={invoiceForm.currency === 'USD' ? '450' : '25000'}
                      className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="inv-status" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                      Status
                    </label>
                    <select
                      id="inv-status"
                      value={invoiceForm.status}
                      onChange={(e) =>
                        setInvoiceForm({
                          ...invoiceForm,
                          status: e.target.value as InvoiceStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {invoiceForm.id && invoiceForm.status === 'paid' && (
                  <p className="text-[11px] text-[#666660] dark:text-[#8E8E88]">
                    Code, currency, and amount are locked on paid invoices to protect billing history.
                  </p>
                )}

                <div className="space-y-1">
                  <label htmlFor="inv-client-name" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Client Name *
                  </label>
                  <input
                    id="inv-client-name"
                    type="text"
                    value={invoiceForm.clientName}
                    onChange={(e) =>
                      setInvoiceForm({ ...invoiceForm, clientName: e.target.value })
                    }
                    placeholder="Client or company name"
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-client-contact" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Client Email or Phone
                  </label>
                  <input
                    id="inv-client-contact"
                    type="text"
                    value={invoiceForm.clientContact}
                    onChange={(e) =>
                      setInvoiceForm({ ...invoiceForm, clientContact: e.target.value })
                    }
                    placeholder="accounts@client.in"
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-milestone" className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">
                    Milestone Note
                  </label>
                  <input
                    id="inv-milestone"
                    type="text"
                    value={invoiceForm.milestoneNote}
                    onChange={(e) =>
                      setInvoiceForm({ ...invoiceForm, milestoneNote: e.target.value })
                    }
                    placeholder="Milestone 1 deposit"
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={savingAction === 'invoice-save'}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-[4px] bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Invoice
                  </button>
                  {invoiceForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setInvoiceForm({
                          invoiceCode: generateInvoiceCode(),
                          clientName: '',
                          clientContact: '',
                          amount: '',
                          currency: 'INR',
                          milestoneNote: '',
                          status: 'pending',
                        })
                      }
                      className="px-3 py-2.5 text-xs rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {invoices.length === 0 ? (
                  <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-10 text-center space-y-2">
                    <p className="font-display text-base font-medium text-[#111111] dark:text-[#F5F5F2]">
                      No invoices logged yet
                    </p>
                    <p className="text-xs text-[#666660] dark:text-[#8E8E88]">
                      Create a client invoice on the left, then copy its private payment link to share with the client.
                    </p>
                  </div>
                ) : (
                  invoices.map((inv) => {
                    const payPath = buildInvoicePayPath(inv.invoiceCode);
                    return (
                      <article
                        key={inv.id}
                        className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-medium text-[#111111] dark:text-[#F5F5F2]">
                              {inv.invoiceCode}
                            </span>
                            <span
                              className={`text-xs font-mono font-medium capitalize ${
                                inv.status === 'paid'
                                  ? 'text-[#15803D] dark:text-[#4ADE80]'
                                  : inv.status === 'cancelled'
                                  ? 'text-red-700 dark:text-red-400'
                                  : 'text-[#555550] dark:text-[#A0A09A]'
                              }`}
                            >
                              · {inv.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#555550] dark:text-[#A0A09A]">
                            {inv.clientName}
                            {inv.clientContact ? ` · ${inv.clientContact}` : ''}
                            {inv.milestoneNote ? ` · ${inv.milestoneNote}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-medium tabular-nums text-[#111111] dark:text-[#F5F5F2] mr-1">
                            {formatCurrencyAmount(inv.amount, inv.currency)}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const url = `${window.location.origin}${payPath}`;
                                await navigator.clipboard.writeText(url);
                                setCopiedInvoiceId(inv.id);
                                setTimeout(() => setCopiedInvoiceId((cur) => (cur === inv.id ? null : cur)), 2000);
                              } catch {
                                setSaveMessage(`Payment link: ${payPath}`);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] cursor-pointer hover:border-[#111111]"
                          >
                            {copiedInvoiceId === inv.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#15803D]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy Pay Link
                              </>
                            )}
                          </button>
                          <Link
                            to={payPath}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open payment page for ${inv.invoiceCode}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] hover:border-[#111111]"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setInvoiceForm({
                                id: inv.id,
                                invoiceCode: inv.invoiceCode,
                                clientName: inv.clientName,
                                clientContact: inv.clientContact,
                                amount: String(inv.amount),
                                currency: inv.currency,
                                milestoneNote: inv.milestoneNote,
                                status: inv.status,
                              })
                            }
                            className="px-2.5 py-1 text-xs rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInvoice(inv.id)}
                            aria-label={`Delete invoice ${inv.invoiceCode}`}
                            className="p-1.5 rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#666660] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Quick check of safe links */}
          {projects.length > 0 && activeTab === 'projects' && (
            <div className="text-[11px] text-[#666660] dark:text-[#8E8E88]">
              Live links validated:{' '}
              {projects.map((p) => toSafeExternalHttpUrl(p.url)).join(' · ')}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
