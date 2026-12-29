import {
  Archive,
  ArrowDown,
  ArrowUp,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Edit3,
  Eye,
  FileEdit,
  Globe,
  Layers,
  LayoutTemplate,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CustomQuotesTab from "../../components/admin/CustomQuotesTab";
import {
  FeaturesTab,
  IndividualProductsTab,
  OrdersTab,
  TemplatePricingTab,
} from "../../components/admin/HybridPricingTabs";
import KpiCard from "../../components/ui/KpiCard";
import TemplateAssignmentGallery from "../../components/admin/TemplateAssignmentGallery";
import { apiRequest } from "../../services/api";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const STATUS_BADGES = {
  PUBLISHED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DRAFT: "bg-amber-50 text-amber-700 border-amber-200",
  ARCHIVED: "bg-slate-100 text-slate-600 border-slate-200",
};

const ACCESS_MODE_LABELS = {
  SPECIFIC: { label: "Specific", cls: "bg-blue-50 text-blue-700" },
  INHERITED: { label: "Inherited", cls: "bg-purple-50 text-purple-700" },
  ALL: { label: "All Templates", cls: "bg-emerald-50 text-emerald-700" },
};

const EMPTY_FORM = {
  name: "",
  slug: "",
  price: "",
  currency: "USD",
  billingType: "ONE_TIME",
  badge: "",
  description: "",
  descriptionKm: "",
  status: "DRAFT",
  displayOrder: 1,
  featured: false,
  accessMode: "SPECIFIC",
  inheritFromSlug: "",
  includeFutureTemplates: false,
  templateIds: [],
  features: [],
};

function slugify(val) {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getTplCover(tpl) {
  return tpl?.coverImageUrl || getTemplateSampleMedia(tpl?.slug)?.cover || "";
}

function PricingManagementPage() {
  const [packages, setPackages] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [eventCategories, setEventCategories] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, archived: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [hubTab, setHubTab] = useState("packages");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState("basic");
  const [editingPkg, setEditingPkg] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [featureDraft, setFeatureDraft] = useState({ text: "", textKm: "", inherited: false });

  const [tplSearch, setTplSearch] = useState("");
  const [tplCategoryFilter, setTplCategoryFilter] = useState("ALL");
  const [tplStatusFilter, setTplStatusFilter] = useState("ALL");
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  const [viewingPkg, setViewingPkg] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const showNotice = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/admin/pricing/packages");
      setPackages(res.data?.packages || []);
      setStats(res.data?.stats || { total: 0, published: 0, draft: 0, archived: 0 });
      setTemplates(res.data?.templates || []);
      setEventCategories(res.data?.eventCategories || []);
    } catch (err) {
      setError(err.message || "Failed to load pricing packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (statusFilter !== "ALL" && pkg.status !== statusFilter) return false;
      if (q) {
        return (
          pkg.name.toLowerCase().includes(q) ||
          pkg.slug.toLowerCase().includes(q) ||
          (pkg.description || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [packages, search, statusFilter]);

  const templateCategories = useMemo(() => {
    const set = new Set();
    for (const tpl of templates) {
      const name = tpl.templateCategory?.name || tpl.category;
      if (name) set.add(name);
    }
    return Array.from(set).sort();
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (showSelectedOnly && !form.templateIds.includes(tpl.id)) return false;
      const cat = tpl.templateCategory?.name || tpl.category || "";
      if (tplCategoryFilter !== "ALL" && cat !== tplCategoryFilter) return false;
      if (tplStatusFilter === "PUBLISHED" && (!tpl.isPublished || tpl.isArchived)) return false;
      if (tplStatusFilter === "DRAFT" && (tpl.isPublished || tpl.isArchived)) return false;
      if (q && !tpl.name.toLowerCase().includes(q) && !tpl.slug.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [templates, tplSearch, tplCategoryFilter, tplStatusFilter, showSelectedOnly, form.templateIds]);

  const openCreateDrawer = () => {
    setEditingPkg(null);
    setForm({
      ...EMPTY_FORM,
      displayOrder: packages.length + 1,
    });
    setSlugTouched(false);
    setDrawerTab("basic");
    setFormError("");
    setTplSearch("");
    setTplCategoryFilter("ALL");
    setTplStatusFilter("ALL");
    setShowSelectedOnly(false);
    setDrawerOpen(true);
  };

  const openEditDrawer = (pkg, tab = "basic") => {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name || "",
      slug: pkg.slug || "",
      price: pkg.price ?? "",
      currency: pkg.currency || "USD",
      billingType: pkg.billingType || "ONE_TIME",
      badge: pkg.badge || "",
      description: pkg.description || "",
      descriptionKm: pkg.descriptionKm || "",
      status: pkg.status || "DRAFT",
      displayOrder: pkg.displayOrder ?? 1,
      featured: Boolean(pkg.featured),
      accessMode: pkg.accessMode || "SPECIFIC",
      inheritFromSlug: pkg.inheritFromSlug || "",
      includeFutureTemplates: Boolean(pkg.includeFutureTemplates),
      templateIds: Array.isArray(pkg.templateIds) ? [...pkg.templateIds] : [],
      features: Array.isArray(pkg.features) ? pkg.features.map((f) => ({ ...f })) : [],
    });
    setSlugTouched(true);
    setDrawerTab(tab);
    setFormError("");
    setTplSearch("");
    setTplCategoryFilter("ALL");
    setTplStatusFilter("ALL");
    setShowSelectedOnly(false);
    setDrawerOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Package name is required.");
      setDrawerTab("basic");
      return;
    }
    const priceNum = Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError("Price must be a valid non-negative number.");
      setDrawerTab("basic");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        slug: slugify(form.slug || form.name),
        price: priceNum,
        displayOrder: Number(form.displayOrder) || 1,
      };
      if (editingPkg) {
        await apiRequest(`/admin/pricing/packages/${editingPkg.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showNotice(`Updated "${payload.name}" package.`);
      } else {
        await apiRequest("/admin/pricing/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice(`Created "${payload.name}" package.`);
      }
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || "Failed to save package.");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (pkg) => {
    try {
      await apiRequest(`/admin/pricing/packages/${pkg.id}/duplicate`, { method: "POST" });
      showNotice(`Duplicated "${pkg.name}" as Draft.`);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to duplicate package.");
    }
  };

  const handleStatusChange = async (pkg, nextStatus) => {
    try {
      await apiRequest(`/admin/pricing/packages/${pkg.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      showNotice(`"${pkg.name}" marked as ${nextStatus.toLowerCase()}.`);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update status.");
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, pkg } = confirmAction;
    setConfirmAction(null);
    if (type === "archive") {
      await handleStatusChange(pkg, "ARCHIVED");
    } else if (type === "delete") {
      try {
        await apiRequest(`/admin/pricing/packages/${pkg.id}`, { method: "DELETE" });
        showNotice(`Deleted "${pkg.name}".`);
        await loadData();
      } catch (err) {
        setError(err.message || "Failed to delete package.");
      }
    }
  };

  // Features helpers
  const addFeature = () => {
    if (!featureDraft.text.trim()) return;
    setForm((f) => ({
      ...f,
      features: [
        ...f.features,
        {
          id: `feat-${Date.now()}`,
          text: featureDraft.text.trim(),
          textKm: featureDraft.textKm.trim(),
          included: true,
          inherited: Boolean(featureDraft.inherited),
        },
      ],
    }));
    setFeatureDraft({ text: "", textKm: "", inherited: false });
  };

  const moveFeature = (idx, dir) => {
    setForm((f) => {
      const next = [...f.features];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return f;
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...f, features: next };
    });
  };

  // Template selection helpers
  const selectedByCategory = useMemo(() => {
    const counts = new Map();
    const selSet = new Set(form.templateIds);
    for (const tpl of templates) {
      if (!selSet.has(tpl.id)) continue;
      if (Array.isArray(tpl.eventTypes) && tpl.eventTypes.length > 0) {
        for (const et of tpl.eventTypes) {
          counts.set(et.nameEn, (counts.get(et.nameEn) || 0) + 1);
        }
      } else {
        const label = tpl.templateCategory?.name || tpl.category || "Other";
        counts.set(label, (counts.get(label) || 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [templates, form.templateIds]);

  const toggleTemplateId = (id) => {
    setForm((f) => ({
      ...f,
      templateIds: f.templateIds.includes(id)
        ? f.templateIds.filter((x) => x !== id)
        : [...f.templateIds, id],
    }));
  };

  const selectAllEligibleTemplates = () => {
    const eligibleIds = templates
      .filter((t) => t.isPublished && !t.isArchived)
      .map((t) => t.id);
    setForm((f) => ({
      ...f,
      templateIds: Array.from(new Set([...f.templateIds, ...eligibleIds])),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#191919] sm:text-2xl">
            Pricing Management
          </h1>
          <p className="mt-0.5 text-xs text-[#667085] sm:text-sm">
            Manage packages, features, and cumulative invitation template access.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35]"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add Package</span>
        </button>
      </div>

      {/* Pricing Hub Sub-Navigation */}
      <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
        {[
          { id: "packages", label: "Package Management", icon: Package },
          { id: "products", label: "Individual Products", icon: Sparkles },
          { id: "features", label: "Feature Management", icon: Layers },
          { id: "template-pricing", label: "Template Pricing", icon: LayoutTemplate },
          { id: "custom-quotes", label: "Custom / Quotes", icon: Building2 },
          { id: "orders", label: "Orders & Purchases", icon: ShoppingBag },
        ].map((item) => {
          const Icon = item.icon;
          const active = hubTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setHubTab(item.id)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#191919] text-white shadow-xs"
                  : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
              }`}
            >
              <Icon size={13} />
              <span>{item.label}</span>
            </button>
          );
        })}
        <Link
          to="/admin/payments"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
        >
          <CreditCard size={13} />
          <span>Payment Management</span>
        </Link>
      </div>

      {/* Inline Toast */}
      {toast && (
        <div className="rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white shadow-sm">
          {toast}
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadData}
            className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {hubTab === "products" && (
        <IndividualProductsTab onNotice={showNotice} onError={setError} />
      )}
      {hubTab === "features" && (
        <FeaturesTab onNotice={showNotice} onError={setError} />
      )}
      {hubTab === "template-pricing" && (
        <TemplatePricingTab
          templates={templates}
          onSaved={loadData}
          onNotice={showNotice}
          onError={setError}
        />
      )}
      {hubTab === "custom-quotes" && (
        <CustomQuotesTab onNotice={showNotice} onError={setError} />
      )}
      {hubTab === "orders" && (
        <OrdersTab onNotice={showNotice} onError={setError} />
      )}

      {hubTab === "packages" && (
      <>
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="Total Packages" value={stats.total} icon={Package} bgColor="#BE123C" />
        <KpiCard label="Published" value={stats.published} icon={CheckCircle2} bgColor="#047857" />
        <KpiCard label="Draft" value={stats.draft} icon={FileEdit} bgColor="#C2410C" />
        <KpiCard label="Archived" value={stats.archived} icon={Archive} bgColor="#334155" />
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
        <div className="flex flex-col gap-3 border-b border-[#EAECF0] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packages..."
              className="h-9 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3 text-xs outline-none focus:border-[#E52D43] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-[#E52D43] text-white"
                    : "border border-[#EAECF0] bg-white text-[#667085] hover:text-[#191919]"
                }`}
              >
                {st === "ALL" ? "All" : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="px-4 py-3">Package Name</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Billing Type</th>
                <th className="px-4 py-3">Assigned Templates</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Order</th>
                <th className="px-4 py-3">Created Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#667085]">
                    Loading pricing packages...
                  </td>
                </tr>
              ) : filteredPackages.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-xs text-[#667085]">
                    No packages found.
                  </td>
                </tr>
              ) : (
                filteredPackages.map((pkg) => {
                  const statusCls = STATUS_BADGES[pkg.status] || STATUS_BADGES.DRAFT;
                  const modeMeta = ACCESS_MODE_LABELS[pkg.accessMode] || ACCESS_MODE_LABELS.SPECIFIC;
                  return (
                    <tr key={pkg.id} className="hover:bg-[#F7F8FA]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#191919]">{pkg.name}</span>
                          {pkg.badge && (
                            <span className="rounded-full bg-[#FFF0F1] px-2 py-0.5 text-[10px] font-bold text-[#BE123C]">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#667085]">{pkg.slug}</p>
                      </td>
                      <td className="px-4 py-3.5 font-bold tabular-nums text-[#191919]">
                        ${Number(pkg.price || 0).toFixed(pkg.price % 1 === 0 ? 0 : 2)}{" "}
                        <span className="text-[11px] font-medium text-[#667085]">{pkg.currency}</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#344054]">
                        {pkg.billingType === "SUBSCRIPTION" ? "Subscription" : "One-time"}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => openEditDrawer(pkg, "templates")}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-2.5 py-1 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43]"
                        >
                          <LayoutTemplate size={12} className="text-[#E52D43]" />
                          <span className="tabular-nums">{pkg.resolvedTemplateCount ?? 0}</span>
                          <span className={`rounded-full px-1.5 py-px text-[10px] font-bold ${modeMeta.cls}`}>
                            {modeMeta.label}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusCls}`}
                        >
                          {pkg.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-semibold tabular-nums text-[#344054]">
                        #{pkg.displayOrder}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#667085]">
                        {pkg.createdAt ? new Date(pkg.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingPkg(pkg)}
                            title="View"
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-[#191919] hover:text-[#191919]"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditDrawer(pkg, "basic")}
                            title="Edit"
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(pkg)}
                            title="Duplicate"
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-[#7E22CE] hover:text-[#7E22CE]"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                pkg,
                                pkg.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                              )
                            }
                            title={pkg.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-emerald-500 hover:text-emerald-600"
                          >
                            <Globe size={14} />
                          </button>
                          {pkg.status !== "ARCHIVED" && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: "archive", pkg })}
                              title="Archive"
                              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-amber-500 hover:text-amber-600"
                            >
                              <Archive size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* Create / Edit Package Centered Modal */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-3 backdrop-blur-xs sm:p-5"
          role="dialog"
          aria-modal="true"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl transition-all ${
              drawerTab === "templates" ? "max-w-5xl" : "max-w-2xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#191919]">
                  {editingPkg ? `Edit Package: ${editingPkg.name}` : "Create Pricing Package"}
                </h2>
                <p className="text-xs text-[#667085]">
                  Configure details, features, and assigned invitation templates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAECF0] text-[#667085] hover:text-[#191919]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 border-b border-[#EAECF0] bg-[#FAFAFB] px-5 py-2">
              {[
                { id: "basic", label: "Basic Info", icon: Tag },
                { id: "features", label: `Features (${form.features.length})`, icon: Sparkles },
                {
                  id: "templates",
                  label: `Templates (${form.accessMode === "ALL" ? "All" : form.templateIds.length})`,
                  icon: Layers,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = drawerTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#E52D43] text-white shadow-xs"
                        : "text-[#667085] hover:bg-white hover:text-[#191919]"
                    }`}
                  >
                    <Icon size={13} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSavePackage} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {formError && (
                  <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
                    {formError}
                  </div>
                )}

                {drawerTab === "basic" && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Package Name *</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((f) => ({
                              ...f,
                              name: val,
                              slug: slugTouched ? f.slug : slugify(val),
                            }));
                          }}
                          placeholder="Celebration"
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Package Slug *</label>
                        <input
                          type="text"
                          required
                          value={form.slug}
                          onChange={(e) => {
                            setSlugTouched(true);
                            setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
                          }}
                          placeholder="celebration"
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 font-mono text-sm outline-none focus:border-[#E52D43]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Price (USD) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          value={form.price}
                          onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                          placeholder="25"
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Billing Type</label>
                        <select
                          value={form.billingType}
                          onChange={(e) => setForm((f) => ({ ...f, billingType: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] bg-white px-3 text-sm outline-none focus:border-[#E52D43]"
                        >
                          <option value="ONE_TIME">One-time</option>
                          <option value="SUBSCRIPTION">Subscription</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Display Order</label>
                        <input
                          type="number"
                          min="1"
                          value={form.displayOrder}
                          onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Badge (optional)</label>
                        <input
                          type="text"
                          value={form.badge}
                          onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                          placeholder="Most Popular"
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#344054]">Status</label>
                        <select
                          value={form.status}
                          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-[#EAECF0] bg-white px-3 text-sm outline-none focus:border-[#E52D43]"
                        >
                          <option value="PUBLISHED">Published</option>
                          <option value="DRAFT">Draft</option>
                          <option value="ARCHIVED">Archived</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#344054]">Short Description (EN)</label>
                      <textarea
                        rows={2}
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder="Our most popular complete wedding and event suite."
                        className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2 text-sm outline-none focus:border-[#E52D43]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#344054]">Short Description (Khmer)</label>
                      <textarea
                        rows={2}
                        value={form.descriptionKm}
                        onChange={(e) => setForm((f) => ({ ...f, descriptionKm: e.target.value }))}
                        placeholder="កញ្ចប់ពេញនិយមបំផុតសម្រាប់ពិធីមង្គលការ..."
                        className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2 text-sm outline-none focus:border-[#E52D43]"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-2.5 text-xs font-semibold text-[#191919]">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                        className="size-4 accent-[#E52D43]"
                      />
                      Highlight as featured dark card on public pricing page
                    </label>
                  </div>
                )}

                {drawerTab === "features" && (
                  <div className="space-y-3.5">
                    <div className="rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3.5 space-y-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={featureDraft.text}
                          onChange={(e) => setFeatureDraft((d) => ({ ...d, text: e.target.value }))}
                          placeholder="Feature (English)"
                          className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs outline-none focus:border-[#E52D43]"
                        />
                        <input
                          type="text"
                          value={featureDraft.textKm}
                          onChange={(e) => setFeatureDraft((d) => ({ ...d, textKm: e.target.value }))}
                          placeholder="Feature (Khmer)"
                          className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs outline-none focus:border-[#E52D43]"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#344054]">
                          <input
                            type="checkbox"
                            checked={featureDraft.inherited}
                            onChange={(e) =>
                              setFeatureDraft((d) => ({ ...d, inherited: e.target.checked }))
                            }
                            className="size-3.5 accent-[#E52D43]"
                          />
                          Mark as inherited feature
                        </label>
                        <button
                          type="button"
                          onClick={addFeature}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white hover:bg-[#C91F35]"
                        >
                          <Plus size={13} /> Add Feature
                        </button>
                      </div>
                    </div>

                    {form.features.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#667085]">
                        No features added yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {form.features.map((feat, idx) => (
                          <div
                            key={feat.id || idx}
                            className="flex flex-col gap-2 rounded-xl border border-[#EAECF0] bg-white p-2.5 sm:flex-row sm:items-center"
                          >
                            <div className="grid flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2">
                              <input
                                type="text"
                                value={feat.text}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setForm((f) => ({
                                    ...f,
                                    features: f.features.map((item, i) =>
                                      i === idx ? { ...item, text: v } : item
                                    ),
                                  }));
                                }}
                                className="h-8 rounded-lg border border-[#EAECF0] px-2.5 text-xs outline-none focus:border-[#E52D43]"
                              />
                              <input
                                type="text"
                                value={feat.textKm || ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setForm((f) => ({
                                    ...f,
                                    features: f.features.map((item, i) =>
                                      i === idx ? { ...item, textKm: v } : item
                                    ),
                                  }));
                                }}
                                placeholder="Khmer text..."
                                className="h-8 rounded-lg border border-[#EAECF0] px-2.5 text-xs outline-none focus:border-[#E52D43]"
                              />
                            </div>
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    features: f.features.map((item, i) =>
                                      i === idx ? { ...item, included: !item.included } : item
                                    ),
                                  }))
                                }
                                title="Toggle included"
                                className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                                  feat.included !== false
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-500 line-through"
                                }`}
                              >
                                {feat.included !== false ? "On" : "Off"}
                              </button>
                              <button
                                type="button"
                                onClick={() => moveFeature(idx, -1)}
                                disabled={idx === 0}
                                className="grid size-7 place-items-center rounded-md text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveFeature(idx, 1)}
                                disabled={idx === form.features.length - 1}
                                className="grid size-7 place-items-center rounded-md text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    features: f.features.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="grid size-7 place-items-center rounded-md text-[#667085] hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {drawerTab === "templates" && (
                  <TemplateAssignmentGallery
                    templates={templates}
                    eventCategories={eventCategories}
                    selectedIds={form.templateIds}
                    onChangeSelectedIds={(nextIds) =>
                      setForm((f) => ({ ...f, templateIds: nextIds }))
                    }
                    accessMode={form.accessMode}
                    onChangeAccessMode={(mode) =>
                      setForm((f) => ({ ...f, accessMode: mode }))
                    }
                    packages={packages}
                    currentSlug={form.slug}
                    inheritFromSlug={form.inheritFromSlug}
                    onChangeInheritFromSlug={(slug) =>
                      setForm((f) => ({ ...f, inheritFromSlug: slug }))
                    }
                    includeFutureTemplates={form.includeFutureTemplates}
                    onChangeIncludeFutureTemplates={(val) =>
                      setForm((f) => ({ ...f, includeFutureTemplates: val }))
                    }
                  />
                )}
              </div>

              <div className="flex flex-col gap-2.5 border-t border-[#EAECF0] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
                {drawerTab === "templates" ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-2.5 py-1 font-bold text-[#BE123C]">
                      <Check size={12} strokeWidth={3} />
                      {form.templateIds.length} selected
                    </span>
                    {selectedByCategory.slice(0, 3).map(([catName, count]) => (
                      <span
                        key={catName}
                        className="hidden rounded-full bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-medium text-[#344054] sm:inline-flex"
                      >
                        {catName}: {count}
                      </span>
                    ))}
                    {form.templateIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, templateIds: [] }))}
                        className="font-semibold text-rose-600 hover:underline"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                ) : (
                  <div />
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="h-10 flex-1 rounded-xl border border-[#EAECF0] px-4 text-xs font-semibold text-[#344054] sm:flex-none"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-10 flex-1 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60 sm:flex-none"
                  >
                    {saving ? "Saving..." : editingPkg ? "Save Changes" : "Create Package"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Package Details Modal */}
      {viewingPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setViewingPkg(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-[#191919]">{viewingPkg.name}</h3>
                  {viewingPkg.badge && (
                    <span className="rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-[10px] font-bold text-[#BE123C]">
                      {viewingPkg.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-2xl font-extrabold text-[#191919]">
                  ${viewingPkg.price}
                  <span className="ml-1 text-xs font-medium text-[#667085]">
                    / {viewingPkg.billingType === "SUBSCRIPTION" ? "subscription" : "one-time"}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPkg(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0]"
              >
                <X size={15} />
              </button>
            </div>
            <p className="mt-3 text-xs text-[#667085]">{viewingPkg.description}</p>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                Included Features
              </p>
              {(viewingPkg.features || []).map((f, i) => (
                <div key={f.id || i} className="flex items-center gap-2 text-xs text-[#191919]">
                  <Check size={13} className="shrink-0 text-emerald-600" />
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-[#FAFAFB] px-3 py-2 text-xs font-semibold text-[#344054]">
              Template access: {viewingPkg.resolvedTemplateCount ?? 0} templates ({viewingPkg.accessMode})
            </p>
          </div>
        </div>
      )}

      {/* Confirm Archive / Delete Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#191919]">
              {confirmAction.type === "archive" ? "Archive Package?" : "Delete Package?"}
            </h3>
            <p className="mt-2 text-xs text-[#667085]">
              Are you sure you want to {confirmAction.type}{" "}
              <strong>{confirmAction.pkg.name}</strong>? Existing customer invitations and past
              payments will not be affected.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="h-9 rounded-lg border border-[#EAECF0] px-4 text-xs font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="h-9 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white hover:bg-[#C91F35]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PricingManagementPage;
