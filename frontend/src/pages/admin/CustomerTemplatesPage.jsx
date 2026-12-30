import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  List,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import KpiCard from "../../components/ui/KpiCard";
import { apiRequest } from "../../services/api";

function CustomerTemplatesPage() {
  const { customerId } = useParams();
  const outlet = useOutletContext() || {};
  const showToast = outlet.showToast;
  const setParentError = outlet.setError;

  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [stats, setStats] = useState({
    totalTemplates: 0,
    usedCount: 0,
    assignedCount: 0,
    unassignedCount: 0,
  });

  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [accessFilter, setAccessFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedToAssign, setSelectedToAssign] = useState([]);
  const [assigning, setAssigning] = useState(false);
  const [quickAssignId, setQuickAssignId] = useState(null);
  const [assignSearch, setAssignSearch] = useState("");

  const [previewTarget, setPreviewTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/admin/customers/${customerId}/templates`);
      setCustomer(res.data?.customer || null);
      setTemplates(res.data?.templates || []);
      setStats(
        res.data?.stats || {
          totalTemplates: 0,
          usedCount: 0,
          assignedCount: 0,
          unassignedCount: 0,
        }
      );
    } catch (err) {
      setParentError?.(err.message || "Failed to load customer template access");
    } finally {
      setLoading(false);
    }
  }, [customerId, setParentError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = useMemo(() => {
    const names = new Set();
    for (const tpl of templates) {
      const catName = tpl.templateCategory?.name || tpl.category;
      if (catName) names.add(catName);
    }
    return Array.from(names).sort();
  }, [templates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (accessFilter === "ASSIGNED" && !tpl.isAssigned) return false;
      if (accessFilter === "UNASSIGNED" && tpl.isAssigned) return false;
      if (accessFilter === "USED" && !tpl.isUsed) return false;
      if (categoryFilter !== "ALL") {
        const catName = tpl.templateCategory?.name || tpl.category;
        if (catName !== categoryFilter) return false;
      }
      if (q) {
        const hay = [tpl.name, tpl.slug, tpl.category, tpl.templateCategory?.name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [templates, accessFilter, categoryFilter, search]);

  const assignableTemplates = useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (tpl.isAssigned) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        (tpl.category || "").toLowerCase().includes(q) ||
        (tpl.templateCategory?.name || "").toLowerCase().includes(q)
      );
    });
  }, [templates, assignSearch]);

  const toggleAssignSelect = (id) => {
    setSelectedToAssign((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyAssignedIds = useCallback((assignedIds) => {
    const assignedSet = new Set(Array.isArray(assignedIds) ? assignedIds : []);
    setTemplates((prev) => {
      const next = prev.map((tpl) => ({
        ...tpl,
        isAssigned: assignedSet.has(tpl.id),
      }));
      setStats({
        totalTemplates: next.length,
        usedCount: next.filter((t) => t.isUsed).length,
        assignedCount: next.filter((t) => t.isAssigned).length,
        unassignedCount: next.filter((t) => !t.isAssigned).length,
      });
      return next;
    });
  }, []);

  const handleAssignSubmit = async () => {
    if (selectedToAssign.length === 0) return;
    setAssigning(true);
    try {
      const res = await apiRequest(`/admin/customers/${customerId}/templates`, {
        method: "POST",
        body: JSON.stringify({ templateIds: selectedToAssign }),
      });
      if (Array.isArray(res.data?.assignedTemplateIds)) {
        applyAssignedIds(res.data.assignedTemplateIds);
      } else {
        await loadData();
      }
      showToast?.(res.message || "Templates assigned.");
      setSelectedToAssign([]);
      setAssignModalOpen(false);
      setAssignSearch("");
    } catch (err) {
      setParentError?.(err.message || "Failed to assign templates");
    } finally {
      setAssigning(false);
    }
  };

  const handleQuickAssign = async (tpl) => {
    setQuickAssignId(tpl.id);
    try {
      const res = await apiRequest(`/admin/customers/${customerId}/templates`, {
        method: "POST",
        body: JSON.stringify({ templateIds: [tpl.id] }),
      });
      if (Array.isArray(res.data?.assignedTemplateIds)) {
        applyAssignedIds(res.data.assignedTemplateIds);
      } else {
        await loadData();
      }
      showToast?.(res.message || `Assigned ${tpl.name}.`);
    } catch (err) {
      setParentError?.(err.message || "Failed to assign template");
    } finally {
      setQuickAssignId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      const res = await apiRequest(
        `/admin/customers/${customerId}/templates/${removeTarget.id}`,
        { method: "DELETE" }
      );
      if (Array.isArray(res.data?.assignedTemplateIds)) {
        applyAssignedIds(res.data.assignedTemplateIds);
      } else {
        await loadData();
      }
      showToast?.(res.message || "Template access removed.");
      setRemoveTarget(null);
    } catch (err) {
      setParentError?.(err.message || "Failed to remove template access");
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl border border-[#EAECF0] bg-white" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl border border-[#EAECF0] bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-[#EAECF0] bg-white" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="rounded-xl border border-[#EAECF0] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#191919]">Customer not found.</p>
        <Link
          to="/admin/customers"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft size={14} /> Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <Link
              to="/admin/customers"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085] transition hover:text-[#E52D43]"
            >
              <ArrowLeft size={13} /> Back to Customers
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-[-0.02em] text-[#191919]">
                {customer.fullName} — Template Access
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  customer.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {customer.isActive ? "Active" : "Suspended"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#667085]">
              {customer.email || "No email"}
              {customer.phone ? ` · ${customer.phone}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedToAssign([]);
              setAssignModalOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Plus size={15} /> Assign Templates
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="Total Templates" value={stats.totalTemplates} icon={LayoutTemplate} />
        <KpiCard
          label="Currently Used"
          value={stats.usedCount}
          icon={Sparkles}
          valueClass="text-sky-700"
          iconClass="bg-sky-50 text-sky-600"
        />
        <KpiCard
          label="Assigned"
          value={stats.assignedCount}
          icon={CheckCircle2}
          valueClass="text-emerald-700"
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Unassigned"
          value={stats.unassignedCount}
          icon={Layers}
          valueClass="text-[#667085]"
          iconClass="bg-[#F7F8FA] text-[#667085]"
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by name or category..."
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-[#F7F8FA]/60 pl-9 pr-3 text-xs outline-none focus:border-[#E52D43] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919]"
          >
            <option value="ALL">All Templates ({stats.totalTemplates})</option>
            <option value="ASSIGNED">Assigned ({stats.assignedCount})</option>
            <option value="UNASSIGNED">Unassigned ({stats.unassignedCount})</option>
            <option value="USED">Used by Customer ({stats.usedCount})</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="inline-flex h-9 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                viewMode === "grid" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
              }`}
            >
              <LayoutGrid size={13} /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                viewMode === "list" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
              }`}
            >
              <List size={13} /> List
            </button>
          </div>
        </div>
      </div>

      {/* Templates Grid / List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#EAECF0] bg-white px-6 py-12 text-center text-sm text-[#667085]">
          No templates match your current filters.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white transition hover:border-[#E52D43]/40 hover:shadow-sm"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F7F8FA]">
                {tpl.coverImageUrl ? (
                  <img
                    src={tpl.coverImageUrl}
                    alt={tpl.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="grid h-full w-full place-items-center text-white"
                    style={{ backgroundColor: tpl.previewColor || "#191919" }}
                  >
                    <LayoutTemplate size={24} />
                  </div>
                )}

                <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${
                      tpl.isGloballyPublished
                        ? "bg-white/95 text-[#191919]"
                        : "bg-amber-500 text-white"
                    }`}
                  >
                    {tpl.isGloballyPublished ? "Published" : "Draft"}
                  </span>
                  {tpl.isUsed && (
                    <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                      Used ({tpl.usageCount})
                    </span>
                  )}
                </div>

                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${
                    tpl.isAssigned ? "bg-emerald-600 text-white" : "bg-slate-800/80 text-white"
                  }`}
                >
                  {tpl.isAssigned ? "Assigned" : "Available"}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E52D43]">
                  {tpl.templateCategory?.name || tpl.category}
                </p>
                <h3 className="mt-0.5 truncate text-sm font-bold text-[#191919]">{tpl.name}</h3>

                <div className="mt-auto flex items-center gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setPreviewTarget(tpl)}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] px-2.5 text-xs font-semibold text-[#191919] hover:border-[#191919]"
                  >
                    <Eye size={12} /> Preview
                  </button>
                  {tpl.isAssigned ? (
                    <button
                      type="button"
                      onClick={() => setRemoveTarget(tpl)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={quickAssignId === tpl.id}
                      onClick={() => handleQuickAssign(tpl)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#E52D43] px-2.5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                    >
                      <Plus size={12} /> {quickAssignId === tpl.id ? "Assigning..." : "Assign"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Global Status</th>
                  <th className="px-4 py-3">Access</th>
                  <th className="px-4 py-3 text-center">Usage</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {filtered.map((tpl) => (
                  <tr key={tpl.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-[#EAECF0] bg-[#F7F8FA]">
                          {tpl.coverImageUrl ? (
                            <img
                              src={tpl.coverImageUrl}
                              alt={tpl.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{ backgroundColor: tpl.previewColor || "#191919" }}
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#191919]">{tpl.name}</p>
                          <p className="font-mono text-[10px] text-[#667085]">{tpl.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#667085]">
                      {tpl.templateCategory?.name || tpl.category}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tpl.isGloballyPublished
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {tpl.isGloballyPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tpl.isAssigned
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tpl.isAssigned ? "Assigned" : "Unassigned"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-[#191919]">
                      {tpl.usageCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewTarget(tpl)}
                          className="rounded-lg border border-[#EAECF0] px-2.5 py-1.5 font-semibold text-[#191919]"
                        >
                          Preview
                        </button>
                        {tpl.isAssigned ? (
                          <button
                            type="button"
                            onClick={() => setRemoveTarget(tpl)}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAssign(tpl)}
                            className="rounded-lg bg-[#E52D43] px-2.5 py-1.5 font-semibold text-white"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assign Templates Modal (Multi-select) */}
      {assignModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => !assigning && setAssignModalOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-[#191919]">
                  Assign Templates to {customer.fullName}
                </h3>
                <p className="text-xs text-[#667085]">
                  Select one or more templates to grant individual access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="grid size-8 place-items-center rounded-lg text-[#667085] hover:bg-[#F7F8FA]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="border-b border-[#EAECF0] bg-[#FAFAFB] px-5 py-3">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
                />
                <input
                  type="text"
                  value={assignSearch}
                  onChange={(e) => setAssignSearch(e.target.value)}
                  placeholder="Filter unassigned templates..."
                  className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white pl-9 pr-3 text-xs outline-none focus:border-[#E52D43]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {assignableTemplates.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#667085]">
                  All active templates are already assigned to this customer.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {assignableTemplates.map((tpl) => {
                    const checked = selectedToAssign.includes(tpl.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => toggleAssignSelect(tpl.id)}
                        className={`flex flex-col overflow-hidden rounded-xl border text-left transition ${
                          checked
                            ? "border-[#E52D43] ring-2 ring-[#E52D43]/20"
                            : "border-[#EAECF0] hover:border-[#191919]/30"
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#F7F8FA]">
                          {tpl.coverImageUrl ? (
                            <img
                              src={tpl.coverImageUrl}
                              alt={tpl.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-full w-full"
                              style={{ backgroundColor: tpl.previewColor || "#191919" }}
                            />
                          )}
                          <span
                            className={`absolute right-2 top-2 grid size-5 place-items-center rounded border ${
                              checked
                                ? "border-[#E52D43] bg-[#E52D43] text-white"
                                : "border-white/90 bg-white/80"
                            }`}
                          >
                            {checked && <Check size={12} />}
                          </span>
                        </div>
                        <div className="p-2.5">
                          <p className="truncate text-xs font-bold text-[#191919]">{tpl.name}</p>
                          <p className="truncate text-[10px] text-[#667085]">
                            {tpl.templateCategory?.name || tpl.category} ·{" "}
                            {tpl.isGloballyPublished ? "Published" : "Draft"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#EAECF0] bg-white px-5 py-3.5">
              <span className="text-xs font-semibold text-[#667085]">
                {selectedToAssign.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={selectedToAssign.length === 0 || assigning}
                  onClick={handleAssignSubmit}
                  className="rounded-lg bg-[#E52D43] px-5 py-2 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Confirm Assignment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/5] bg-[#F7F8FA]">
              {previewTarget.coverImageUrl ? (
                <img
                  src={previewTarget.coverImageUrl}
                  alt={previewTarget.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="grid h-full w-full place-items-center text-white"
                  style={{ backgroundColor: previewTarget.previewColor || "#191919" }}
                >
                  <LayoutTemplate size={40} />
                </div>
              )}
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/90 text-[#191919]"
              >
                <X size={15} />
              </button>
            </div>
            <div className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E52D43]">
                {previewTarget.templateCategory?.name || previewTarget.category}
              </p>
              <h3 className="mt-0.5 text-base font-bold text-[#191919]">{previewTarget.name}</h3>
              {previewTarget.description && (
                <p className="mt-1 text-xs text-[#667085]">{previewTarget.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Remove Access Confirmation Modal */}
      {removeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => !removing && setRemoveTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#191919]">Remove Template Access?</h3>
            <p className="mt-2 text-sm text-[#667085]">
              Remove <strong>{removeTarget.name}</strong> from {customer.fullName}&apos;s assigned
              templates? The original template and any existing customer invitations will remain
              completely untouched.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={removing}
                onClick={() => setRemoveTarget(null)}
                className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={handleConfirmRemove}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {removing ? "Removing..." : "Remove Access"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerTemplatesPage;
