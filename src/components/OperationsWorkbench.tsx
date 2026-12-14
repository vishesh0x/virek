import { useState } from 'react';
import { Calendar, CheckCircle2, FileText, Minus, Plus, Receipt, Sun, Moon } from 'lucide-react';
import { CLINIC_SLOTS, INITIAL_GST_ITEMS } from '../data/virekData';
import { calculateGstInvoice, formatInr, type GstLineItem } from '../utils/businessLogic';

interface OperationsWorkbenchProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

type WorkbenchTab = 'clinic' | 'gst' | 'voffice';

export function OperationsWorkbench({ theme, onToggleTheme }: OperationsWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('clinic');

  const [selectedSlotId, setSelectedSlotId] = useState(CLINIC_SLOTS[0].id);
  const [patientName, setPatientName] = useState('Rohan Kulkarni');
  const [reminderQueued, setReminderQueued] = useState(false);

  const [gstItems, setGstItems] = useState<GstLineItem[]>(INITIAL_GST_ITEMS);

  const selectedSlot = CLINIC_SLOTS.find((s) => s.id === selectedSlotId) ?? CLINIC_SLOTS[0];
  const invoiceSummary = calculateGstInvoice(gstItems);

  const updateItemQty = (id: string, delta: number) => {
    setGstItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
      )
    );
  };

  return (
    <section
      aria-label="Interactive System Preview"
      className="bg-[#111113] text-[#F5F5F2] border-y border-[#232327] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-8">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#232327]">
          <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
            <span className="font-mono text-xs text-[#9E9E98]">
              Interactive Preview
            </span>

            <div
              role="tablist"
              aria-label="System preview modules"
              className="flex flex-wrap items-center gap-1 p-1 max-w-full rounded-[4px] bg-[#1A1A1E] border border-[#2A2A2F]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'clinic'}
                onClick={() => setActiveTab('clinic')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'clinic'
                    ? 'bg-[#F5F5F2] text-[#111113]'
                    : 'text-[#A0A09A] hover:text-[#F5F5F2]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Clinic Scheduler
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'gst'}
                onClick={() => setActiveTab('gst')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'gst'
                    ? 'bg-[#F5F5F2] text-[#111113]'
                    : 'text-[#A0A09A] hover:text-[#F5F5F2]'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                GST Ledger
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'voffice'}
                onClick={() => setActiveTab('voffice')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'voffice'
                    ? 'bg-[#F5F5F2] text-[#111113]'
                    : 'text-[#A0A09A] hover:text-[#F5F5F2]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Voffice Spec
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="Color theme"
            className="inline-flex items-center gap-1 p-1 rounded-[4px] bg-[#1A1A1E] border border-[#2A2A2F]"
          >
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'light'
                  ? 'bg-[#F5F5F2] text-[#111113]'
                  : 'text-[#A0A09A] hover:text-[#F5F5F2]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#F5F5F2] text-[#111113]'
                  : 'text-[#A0A09A] hover:text-[#F5F5F2]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
          </div>
        </div>

        {/* Tab 1: Clinic Booking */}
        {activeTab === 'clinic' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-medium text-[#F5F5F2]">
                  Select a clinic slot to test WhatsApp alerts
                </h2>
                <p className="text-sm text-[#A0A09A]">
                  Enter a patient name and select a doctor time. Click the button to queue alerts.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="preview-patient-name"
                  className="block text-xs font-medium text-[#D4D4CE]"
                >
                  Patient Name
                </label>
                <input
                  id="preview-patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    setReminderQueued(false);
                  }}
                  className="w-full sm:max-w-xs px-3 py-2 text-sm rounded-[4px] border border-[#2E2E33] bg-[#0B0B0D] text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F5F5F2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CLINIC_SLOTS.map((slot) => {
                  const selected = slot.id === selectedSlotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setReminderQueued(false);
                      }}
                      className={`text-left p-4 rounded-[4px] border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#F5F5F2] bg-[#1C1C21]'
                          : 'border-[#27272C] bg-[#141417] hover:border-[#4A4A52]'
                      }`}
                    >
                      <p className="font-mono text-sm font-medium text-[#F5F5F2] tabular-nums">
                        {slot.time}
                      </p>
                      <p className="text-xs text-[#A0A09A] mt-1">
                        {slot.doctor} · {slot.room}
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setReminderQueued(true)}
                className="px-4 py-2.5 text-xs font-medium text-[#111113] bg-[#F5F5F2] hover:bg-[#E0E0DC] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Queue WhatsApp Alert
              </button>
            </div>

            <div className="lg:col-span-5 rounded-[4px] border border-[#27272C] bg-[#0B0B0D] p-5 space-y-4">
              <div className="flex items-center justify-between font-mono text-xs text-[#8E8E88]">
                <span>WhatsApp Message</span>
                <span>Webhook Ready</span>
              </div>

              <div className="border-t border-[#232327] pt-4 space-y-2 text-sm">
                <p className="font-medium text-[#F5F5F2]">
                  Hello {patientName.trim() || 'Patient'},
                </p>
                <p className="text-[#B4B4AE] leading-relaxed">
                  {selectedSlot.doctor} confirmed your visit at{' '}
                  <span className="font-mono text-[#F5F5F2]">{selectedSlot.time}</span> in{' '}
                  {selectedSlot.room}. The system sends reminders 24 hours and 2 hours before your visit.
                </p>
              </div>

              {reminderQueued && (
                <div className="flex items-center gap-2 text-xs font-medium text-[#4ADE80]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    System queued {selectedSlot.time} alerts for {patientName.trim() || 'Patient'}.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: GST Ledger */}
        {activeTab === 'gst' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 min-w-0 space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-medium text-[#F5F5F2]">
                  Change item counts to see live GST totals
                </h2>
                <p className="text-sm text-[#A0A09A]">
                  Click plus or minus on each SKU row. The ledger calculates CGST and SGST splits immediately.
                </p>
              </div>

              <div className="overflow-x-auto rounded-[4px] border border-[#27272C]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#27272C] bg-[#16161A] text-xs text-[#A0A09A]">
                      <th className="py-2.5 px-3 font-medium">SKU / Item</th>
                      <th className="py-2.5 px-3 font-medium">Rate</th>
                      <th className="py-2.5 px-3 font-medium">GST</th>
                      <th className="py-2.5 px-3 font-medium">Qty</th>
                      <th className="py-2.5 px-3 font-medium text-right">Base Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232327]">
                    {gstItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 px-3">
                          <p className="font-medium text-[#F5F5F2]">{item.name}</p>
                          <p className="font-mono text-xs text-[#8E8E88]">{item.sku}</p>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-[#D4D4CE]">
                          {formatInr(item.unitPriceInr)}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-[#A0A09A]">
                          {item.gstRatePercent}%
                        </td>
                        <td className="py-3 px-3">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => updateItemQty(item.id, -1)}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-[#34343A] hover:bg-[#232327] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono tabular-nums w-6 text-center text-[#F5F5F2]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateItemQty(item.id, 1)}
                              className="w-10 h-10 inline-flex items-center justify-center rounded-[3px] border border-[#34343A] hover:bg-[#232327] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#F5F5F2]">
                          {formatInr(item.unitPriceInr * item.qty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-[4px] border border-[#27272C] bg-[#0B0B0D] p-5 space-y-3">
              <p className="font-mono text-xs text-[#8E8E88]">Tax Summary</p>
              <div className="space-y-2 text-sm border-b border-[#232327] pb-3">
                <div className="flex justify-between">
                  <span className="text-[#A0A09A]">Subtotal ({invoiceSummary.totalUnits} units)</span>
                  <span className="font-mono tabular-nums text-[#F5F5F2]">{formatInr(invoiceSummary.subtotalInr)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A0A09A]">CGST</span>
                  <span className="font-mono tabular-nums text-[#F5F5F2]">{formatInr(invoiceSummary.cgstInr)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A0A09A]">SGST</span>
                  <span className="font-mono tabular-nums text-[#F5F5F2]">{formatInr(invoiceSummary.sgstInr)}</span>
                </div>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="font-medium text-[#F5F5F2]">Grand Total</span>
                <span className="font-mono text-xl font-medium tabular-nums text-[#F5F5F2]">
                  {formatInr(invoiceSummary.grandTotalInr)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Voffice Spec */}
        {activeTab === 'voffice' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-medium text-[#F5F5F2]">
                  Voffice v2.3.0 opens and saves office files offline
                </h2>
                <p className="text-sm text-[#A0A09A]">
                  Built with Kotlin, Jetpack Compose, and a Rust core for spreadsheets, PDFs, and scanner imaging.
                </p>
              </div>

              <div className="overflow-x-auto rounded-[4px] border border-[#27272C]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#27272C] bg-[#16161A] text-[#A0A09A]">
                      <th className="py-2.5 px-3 font-medium">Module</th>
                      <th className="py-2.5 px-3 font-medium">Opens</th>
                      <th className="py-2.5 px-3 font-medium">Saves</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232327] font-mono text-xs">
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#F5F5F2]">Documents</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.docx .doc .odt .fodt .rtf .md .txt</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.docx .odt .rtf .html .txt .md .pdf</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#F5F5F2]">Spreadsheets</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.xlsx .xls .ods .fods .csv</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.xlsx .ods .csv .pdf</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#F5F5F2]">Presentations</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.pptx .ppt .pps .pot .odp .fodp</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.pptx .odp .pdf</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-sans font-medium text-[#F5F5F2]">PDF and Scan</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.pdf .jpg .jpeg .png .webp .heic</td>
                      <td className="py-2.5 px-3 text-[#A0A09A]">.pdf .docx .xlsx .jpg .txt</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 rounded-[4px] border border-[#27272C] bg-[#0B0B0D] p-5 space-y-3">
              <p className="font-mono text-xs text-[#8E8E88]">AndroidManifest.xml</p>
              <pre className="text-xs font-mono leading-relaxed overflow-x-auto text-[#D4D4CE] p-3 rounded-[4px] bg-[#141417] border border-[#27272C]">
{`<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
<uses-permission android:name="android.permission.INTERNET"
    tools:node="remove" />`}
              </pre>
              <p className="text-xs text-[#A0A09A]">
                Open{' '}
                <a
                  href="https://voffice.virek.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#F5F5F2] underline underline-offset-4"
                >
                  voffice.virek.in
                </a>{' '}
                for full details.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
