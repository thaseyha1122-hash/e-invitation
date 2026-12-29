import { ArrowRightCircle, Building2, Edit3, Save, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

const QUOTE_BADGES = {
  PENDING: "bg-amber-50 text-amber-700",
  SENT: "bg-blue-50 text-blue-700",
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
  EXPIRED: "bg-slate-100 text-slate-600",
};

function CustomQuotesTab({ onNotice, onError }) {
  const [quotes, setQuotes] = useState([]);
  const [config, setConfig] = useState({
    enabled: true,
    name: "Custom / Enterprise",
    nameKm: "",
    description: "",
    descriptionKm: "",
    telegramUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [savingCfg, setSavingCfg] = useState(false);

  const [editingQuote, setEditingQuote] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    status: "PENDING",
    quotedPrice: "",
    paymentTerms: "",
    adminNotes: "",
  });
  const [savingQuote, setSavingQuote] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/pricing/quotes");
      setQuotes(res.data?.quotes || []);
      if (res.data?.config) setConfig(res.data.config);
    } catch (err) {
      onError?.(err.message || "Failed to load custom package and quotations.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingCfg(true);
    try {
      const res = await apiRequest("/admin/pricing/custom-package", {
        method: "PUT",
        body: JSON.stringify(config),
      });
      if (res.data) setConfig(res.data);
      onNotice?.("Custom / Enterprise package settings saved.");
    } catch (err) {
      onError?.(err.message || "Failed to save configuration.");
    } finally {
      setSavingCfg(false);
    }
  };

  const openEditQuote = (q) => {
    setEditingQuote(q);
    setQuoteForm({
      status: q.status || "PENDING",
      quotedPrice: q.quotedPrice ?? "",
      paymentTerms: q.paymentTerms || "",
      adminNotes: q.adminNotes || "",
    });
  };

  const handleSaveQuote = async (e) => {
    e.preventDefault();
    if (!editingQuote) return;
    setSavingQuote(true);
    try {
      await apiRequest(`/admin/pricing/quotes/${editingQuote.id}`, {
        method: "PATCH",
        body: JSON.stringify(quoteForm),
      });
      setEditingQuote(null);
      onNotice?.("Quotation updated.");
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to update quotation.");
    } finally {
      setSavingQuote(false);
    }
  };

  const handleConvertToOrder = async (q) => {
    try {
      await apiRequest(`/admin/pricing/quotes/${q.id}/convert-order`, { method: "POST" });
      onNotice?.(`Converted quotation ${q.id} into an order.`);
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to convert quotation.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Custom / Enterprise Configuration Card */}
      <form
        onSubmit={handleSaveConfig}
        className="space-y-3.5 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-[#FFF0F1] text-[#BE123C]">
              <Building2 size={17} />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#191919]">Custom / Enterprise Package</h2>
              <p className="text-xs text-[#667085]">
                Shown as the 4th card on the public pricing page with &ldquo;Contact for Pricing&rdquo;.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EAECF0] bg-[#FAFAFB] px-3 py-1.5 text-xs font-semibold text-[#191919]">
            <input
              type="checkbox"
              checked={Boolean(config.enabled)}
              onChange={(e) => setConfig((c) => ({ ...c, enabled: e.target.checked }))}
              className="size-4 accent-[#E52D43]"
            />
            {config.enabled ? "Enabled" : "Disabled"}
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#344054]">Name (EN)</label>
            <input
              value={config.name || ""}
              onChange={(e) => setConfig((c) => ({ ...c, name: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Name (Khmer)</label>
            <input
              value={config.nameKm || ""}
              onChange={(e) => setConfig((c) => ({ ...c, nameKm: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#344054]">Description (EN)</label>
            <input
              value={config.description || ""}
              onChange={(e) => setConfig((c) => ({ ...c, description: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Description (Khmer)</label>
            <input
              value={config.descriptionKm || ""}
              onChange={(e) => setConfig((c) => ({ ...c, descriptionKm: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <label className="text-xs font-semibold text-[#344054]">Telegram Contact URL (optional)</label>
            <input
              value={config.telegramUrl || ""}
              onChange={(e) => setConfig((c) => ({ ...c, telegramUrl: e.target.value }))}
              placeholder="https://t.me/yourhandle"
              className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
            />
          </div>
          <button
            type="submit"
            disabled={savingCfg}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#E52D43] px-4 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
          >
            <Save size={14} /> {savingCfg ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      {/* Quotations Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
        <div className="border-b border-[#EAECF0] px-4 py-3.5">
          <h3 className="text-base font-bold text-[#191919]">Custom Quotations</h3>
          <p className="text-xs text-[#667085]">
            Only Accepted quotations can be converted into an order.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Guests / Duration</th>
                <th className="px-4 py-3">Negotiated Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#667085]">
                    Loading quotations...
                  </td>
                </tr>
              ) : quotes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#667085]">
                    No quotation requests received yet.
                  </td>
                </tr>
              ) : (
                quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#191919]">{q.customerName}</p>
                      <p className="text-[11px] text-[#667085]">{q.contact}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#344054]">{q.eventType}</td>
                    <td className="px-4 py-3 text-[#667085]">
                      {q.expectedGuests || "—"} · {q.duration || "—"}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-[#191919]">
                      {q.quotedPrice !== null && q.quotedPrice !== undefined
                        ? `$${Number(q.quotedPrice).toFixed(2)}`
                        : "Pending quote"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          QUOTE_BADGES[q.status] || QUOTE_BADGES.PENDING
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditQuote(q)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#EAECF0] px-2.5 text-[11px] font-semibold text-[#344054] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                        >
                          <Edit3 size={12} /> Quote
                        </button>
                        {q.status === "ACCEPTED" && !q.convertedOrderId && (
                          <button
                            type="button"
                            onClick={() => handleConvertToOrder(q)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#047857] px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                          >
                            <ArrowRightCircle size={12} /> Convert
                          </button>
                        )}
                        {q.convertedOrderId && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Ordered
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Quotation Modal */}
      {editingQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setEditingQuote(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3.5">
              <div>
                <h3 className="text-base font-bold text-[#191919]">Manage Quotation</h3>
                <p className="text-xs text-[#667085]">{editingQuote.customerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0]"
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSaveQuote} className="mt-4 space-y-3">
              {editingQuote.requirements && (
                <div className="rounded-lg bg-[#FAFAFB] p-3 text-xs text-[#344054]">
                  <p className="font-semibold text-[#191919]">Customer Requirements:</p>
                  <p className="mt-1 whitespace-pre-wrap">{editingQuote.requirements}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Status</label>
                  <select
                    value={quoteForm.status}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, status: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2 text-xs"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="SENT">Sent</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="EXPIRED">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Quoted Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={quoteForm.quotedPrice}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, quotedPrice: e.target.value }))}
                    placeholder="e.g. 120"
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Payment Terms</label>
                <input
                  value={quoteForm.paymentTerms}
                  onChange={(e) => setQuoteForm((f) => ({ ...f, paymentTerms: e.target.value }))}
                  placeholder="e.g. 50% deposit, 50% before launch"
                  className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Admin Notes</label>
                <textarea
                  rows={2}
                  value={quoteForm.adminNotes}
                  onChange={(e) => setQuoteForm((f) => ({ ...f, adminNotes: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#EAECF0] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingQuote(null)}
                  className="h-9 rounded-lg border border-[#EAECF0] px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuote}
                  className="h-9 rounded-lg bg-[#E52D43] px-5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {savingQuote ? "Saving..." : "Save Quotation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomQuotesTab;
