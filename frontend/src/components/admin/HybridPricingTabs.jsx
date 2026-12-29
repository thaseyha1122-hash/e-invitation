import {
  CheckCircle2,
  CreditCard,
  Edit3,
  ExternalLink,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";

const PRODUCT_TYPE_LABELS = {
  TEMPLATE: "Template",
  FEATURE: "Feature",
  ADDON: "Add-on",
  CUSTOM_SERVICE: "Custom Service",
};

const EMPTY_PRODUCT = {
  name: "",
  nameKm: "",
  type: "ADDON",
  price: "",
  discountedPrice: "",
  description: "",
  descriptionKm: "",
  bonusType: "",
  bonusValue: "",
  isAvailable: true,
  isFeatured: false,
};

export function IndividualProductsTab({ onNotice, onError }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/pricing/products");
      setProducts(res.data || []);
    } catch (err) {
      onError?.(err.message || "Failed to load individual products.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      nameKm: p.nameKm || "",
      type: p.type || "ADDON",
      price: p.price ?? "",
      discountedPrice: p.discountedPrice ?? "",
      description: p.description || "",
      descriptionKm: p.descriptionKm || "",
      bonusType: p.bonusType || "",
      bonusValue: p.bonusValue ?? "",
      isAvailable: p.isAvailable !== false,
      isFeatured: Boolean(p.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price || 0),
        discountedPrice: form.discountedPrice === "" ? null : Number(form.discountedPrice),
        bonusType: form.bonusType || null,
        bonusValue: form.bonusValue === "" ? 0 : Number(form.bonusValue),
      };
      if (editing) {
        await apiRequest(`/admin/pricing/products/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        onNotice?.(`Updated "${payload.name}".`);
      } else {
        await apiRequest("/admin/pricing/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onNotice?.(`Created "${payload.name}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    try {
      await apiRequest(`/admin/pricing/products/${p.id}`, { method: "DELETE" });
      onNotice?.(`Deleted "${p.name}".`);
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to delete product.");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] p-4">
        <div>
          <h2 className="text-base font-bold text-[#191919]">Individual Products &amp; Add-ons</h2>
          <p className="text-xs text-[#667085]">
            Sell templates, extra guests, publishing days, photos, or custom design services individually.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#E52D43] px-4 text-xs font-semibold text-white hover:bg-[#C91F35]"
        >
          <Plus size={14} /> Add Product
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Bonus</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#667085]">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#667085]">
                  No individual products yet.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F7F8FA]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#191919]">{p.name}</span>
                      {p.isFeatured && (
                        <span className="rounded-full bg-[#FFF0F1] px-2 py-0.5 text-[10px] font-bold text-[#BE123C]">
                          Featured
                        </span>
                      )}
                    </div>
                    {p.nameKm && <p className="text-[11px] text-[#667085]">{p.nameKm}</p>}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#344054]">
                    {PRODUCT_TYPE_LABELS[p.type] || p.type}
                  </td>
                  <td className="px-4 py-3 font-bold tabular-nums text-[#191919]">
                    ${Number(p.discountedPrice ?? p.price).toFixed(2)}
                    {p.discountedPrice !== null && p.discountedPrice !== undefined && (
                      <span className="ml-1.5 text-[11px] font-normal text-[#98A2B3] line-through">
                        ${Number(p.price).toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#667085]">
                    {p.bonusType && p.bonusValue > 0 ? `+${p.bonusValue} ${p.bonusType}` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.isAvailable
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.isAvailable ? "Available" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-rose-300 hover:text-rose-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3.5">
              <h3 className="text-base font-bold text-[#191919]">
                {editing ? `Edit ${editing.name}` : "Add Individual Product"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0]"
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Name (EN) *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Name (Khmer)</label>
                  <input
                    value={form.nameKm}
                    onChange={(e) => setForm((f) => ({ ...f, nameKm: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2 text-xs"
                  >
                    <option value="TEMPLATE">Template</option>
                    <option value="FEATURE">Feature</option>
                    <option value="ADDON">Add-on</option>
                    <option value="CUSTOM_SERVICE">Custom Service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Price ($) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Discount ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.discountedPrice}
                    onChange={(e) => setForm((f) => ({ ...f, discountedPrice: e.target.value }))}
                    placeholder="Optional"
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Bonus Type</label>
                  <select
                    value={form.bonusType}
                    onChange={(e) => setForm((f) => ({ ...f, bonusType: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2 text-xs"
                  >
                    <option value="">None</option>
                    <option value="GUESTS">Extra Guests</option>
                    <option value="DAYS">Extra Days</option>
                    <option value="IMAGES">Extra Photos</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Bonus Amount</label>
                  <input
                    type="number"
                    min="0"
                    value={form.bonusValue}
                    onChange={(e) => setForm((f) => ({ ...f, bonusValue: e.target.value }))}
                    placeholder="e.g. 100"
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] px-3 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Description (EN)</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#EAECF0] px-3 py-2 text-xs outline-none focus:border-[#E52D43]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#344054]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                    className="size-4 accent-[#E52D43]"
                  />
                  Available for purchase
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                    className="size-4 accent-[#E52D43]"
                  />
                  Featured
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-lg border border-[#EAECF0] px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-[#E52D43] px-5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function FeaturesTab({ onNotice, onError }) {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ name: "", nameKm: "", category: "Core" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/pricing/features");
      setFeatures(res.data || []);
    } catch (err) {
      onError?.(err.message || "Failed to load features.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    try {
      await apiRequest("/admin/pricing/features", {
        method: "POST",
        body: JSON.stringify(draft),
      });
      setDraft({ name: "", nameKm: "", category: "Core" });
      onNotice?.("Feature added.");
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to add feature.");
    }
  };

  const toggleEnabled = async (feat) => {
    try {
      await apiRequest(`/admin/pricing/features/${feat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled: !feat.enabled }),
      });
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to update feature.");
    }
  };

  const handleDelete = async (feat) => {
    try {
      await apiRequest(`/admin/pricing/features/${feat.id}`, { method: "DELETE" });
      onNotice?.("Feature removed.");
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to remove feature.");
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
      <div>
        <h2 className="text-base font-bold text-[#191919]">Feature Management</h2>
        <p className="text-xs text-[#667085]">
          Reusable feature catalog used across pricing packages.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          required
          value={draft.name}
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          placeholder="Feature name (EN)"
          className="h-9 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
        />
        <input
          value={draft.nameKm}
          onChange={(e) => setDraft((d) => ({ ...d, nameKm: e.target.value }))}
          placeholder="Feature name (Khmer)"
          className="h-9 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
        />
        <select
          value={draft.category}
          onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
          className="h-9 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs"
        >
          <option value="Core">Core</option>
          <option value="Design">Design</option>
          <option value="Media">Media</option>
          <option value="Planning">Planning</option>
        </select>
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white hover:bg-[#C91F35]"
        >
          <Plus size={14} /> Add Feature
        </button>
      </form>

      <div className="divide-y divide-[#EAECF0] rounded-xl border border-[#EAECF0]">
        {loading ? (
          <p className="p-6 text-center text-xs text-[#667085]">Loading features...</p>
        ) : (
          features.map((f) => (
            <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
              <div>
                <p className="font-bold text-[#191919]">
                  {f.name}{" "}
                  <span className="ml-1 rounded-full bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-semibold text-[#667085]">
                    {f.category}
                  </span>
                </p>
                {f.nameKm && <p className="text-[11px] text-[#667085]">{f.nameKm}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleEnabled(f)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    f.enabled ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {f.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(f)}
                  className="grid size-7 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:text-rose-600"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function TemplatePricingTab({ templates = [], onSaved, onNotice, onError }) {
  const [savingId, setSavingId] = useState("");
  const [draftPrices, setDraftPrices] = useState({});

  const updateTemplate = async (tpl, isPremium, price) => {
    setSavingId(tpl.id);
    try {
      await apiRequest(`/admin/pricing/templates/${tpl.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPremium, price: Number(price || 0) }),
      });
      onNotice?.(`Updated pricing for "${tpl.name}".`);
      await onSaved?.();
    } catch (err) {
      onError?.(err.message || "Failed to update template pricing.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
      <div className="border-b border-[#EAECF0] p-4">
        <h2 className="text-base font-bold text-[#191919]">Template Individual Pricing</h2>
        <p className="text-xs text-[#667085]">
          Toggle each template between Free and Premium and configure its standalone price.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Price (USD)</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {templates.map((tpl) => {
              const curPrice = draftPrices[tpl.id] ?? tpl.price ?? 0;
              return (
                <tr key={tpl.id} className="hover:bg-[#F7F8FA]/60">
                  <td className="px-4 py-3 font-bold text-[#191919]">{tpl.name}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={savingId === tpl.id}
                      onClick={() => updateTemplate(tpl, !tpl.isPremium, curPrice || 15)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        tpl.isPremium ? "bg-[#BE123C] text-white" : "bg-[#047857] text-white"
                      }`}
                    >
                      {tpl.isPremium ? "Premium" : "Free"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={!tpl.isPremium}
                      value={tpl.isPremium ? curPrice : 0}
                      onChange={(e) =>
                        setDraftPrices((d) => ({ ...d, [tpl.id]: e.target.value }))
                      }
                      className="h-8 w-24 rounded-lg border border-[#EAECF0] px-2.5 text-xs disabled:bg-[#F7F8FA] disabled:text-[#98A2B3]"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={!tpl.isPremium || savingId === tpl.id}
                      onClick={() => updateTemplate(tpl, true, curPrice)}
                      className="h-8 rounded-lg bg-[#E52D43] px-3 text-[11px] font-semibold text-white hover:bg-[#C91F35] disabled:opacity-40"
                    >
                      {savingId === tpl.id ? "Saving..." : "Save Price"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function OrdersTab({ onNotice, onError }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/pricing/orders");
      setOrders(res.data || []);
    } catch (err) {
      onError?.(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const verify = async (order, status) => {
    try {
      await apiRequest(`/admin/pricing/orders/${order.id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      onNotice?.(`Order ${order.id} marked as ${status}.`);
      await load();
    } catch (err) {
      onError?.(err.message || "Failed to verify order.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAECF0] bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[#FFF0F1] text-[#BE123C]">
            <ShoppingBag size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#191919]">Orders &amp; Purchases</h2>
            <p className="text-xs text-[#667085]">
              Entitlements are unlocked automatically only after payment verification.
            </p>
          </div>
        </div>
        <Link
          to="/admin/payments"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] hover:border-[#E52D43] hover:text-[#E52D43]"
        >
          <CreditCard size={14} />
          <span>Payment Management</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#667085]">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#667085]">
                    <Sparkles size={20} className="mx-auto mb-1.5 text-[#98A2B3]" />
                    No package or individual upgrade orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-[#191919]">
                      {ord.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#191919]">{ord.userName}</p>
                      <p className="text-[11px] text-[#667085]">{ord.userEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          ord.orderType === "PACKAGE"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-purple-50 text-purple-700"
                        }`}
                      >
                        {ord.orderType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#344054]">
                      {(ord.items || []).map((i) => i.name).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-[#191919]">
                      ${Number(ord.totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ord.status === "PAID"
                            ? "bg-emerald-50 text-emerald-700"
                            : ord.status === "PENDING"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ord.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => verify(ord, "PAID")}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#047857] px-3 text-[11px] font-semibold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={12} /> Verify &amp; Unlock
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
