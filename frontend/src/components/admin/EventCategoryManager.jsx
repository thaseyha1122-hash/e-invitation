import {
  CalendarHeart,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Layers,
  LayoutGrid,
  Palette,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../services/api";

const SECTION_KEYS = [
  { key: "countdown", label: "Countdown" },
  { key: "agenda", label: "Agenda" },
  { key: "dressCode", label: "Dress Code" },
  { key: "gallery", label: "Gallery" },
  { key: "map", label: "Map" },
  { key: "rsvp", label: "RSVP" },
  { key: "khqr", label: "KHQR" },
];

const EMPTY_FORM = {
  slug: "",
  nameEn: "",
  nameKm: "",
  description: "",
  coverImageUrl: "",
  sortOrder: 0,
  isActive: true,
  recommendedTemplateIds: [],
  recommendedSections: {
    countdown: true,
    agenda: true,
    dressCode: false,
    gallery: true,
    map: true,
    rsvp: true,
    khqr: false,
  },
  primaryColor: "#8F78A8",
  accentColor: "#C6A66B",
  sampleImageUrl: "",
};

function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function EventCategoryManager({ onSuccess, onError }) {
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, tplRes] = await Promise.all([
        apiRequest("/admin/event-types"),
        apiRequest("/templates"),
      ]);
      setCategories(catRes.data || []);
      setTemplates(tplRes.data || []);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const active = categories.filter((c) => c.isActive).length;
    const totalEvents = categories.reduce((sum, c) => sum + (c._count?.events || 0), 0);
    return {
      total: categories.length,
      active,
      disabled: categories.length - active,
      totalEvents,
    };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter === "ACTIVE" && !cat.isActive) return false;
      if (statusFilter === "DISABLED" && cat.isActive) return false;
      if (q) {
        const hay = [cat.nameEn, cat.nameKm, cat.slug, cat.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [categories, search, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm({ ...EMPTY_FORM, sortOrder: categories.length + 1 });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    const preset = cat.presetJson || {};
    const firstPalette = preset.palettes?.[0] || {};
    setEditingId(cat.id);
    setSlugTouched(true);
    setForm({
      slug: cat.slug || "",
      nameEn: cat.nameEn || "",
      nameKm: cat.nameKm || "",
      description: cat.description || "",
      coverImageUrl: cat.coverImageUrl || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive ?? true,
      recommendedTemplateIds: (cat.recommendedTemplates || []).map((t) => t.id),
      recommendedSections: {
        ...EMPTY_FORM.recommendedSections,
        ...(preset.recommendedSections || {}),
      },
      primaryColor: firstPalette.primary || "#8F78A8",
      accentColor: firstPalette.accent || "#C6A66B",
      sampleImageUrl: preset.sampleImages?.[0]?.url || "",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const existingCat = categories.find((c) => c.id === editingId);
      const existingPreset = existingCat?.presetJson || {};
      const nextPreset = {
        ...existingPreset,
        recommendedSections: form.recommendedSections,
        palettes: [
          {
            name: "Category Default",
            primary: form.primaryColor,
            accent: form.accentColor,
            background: "#F5EFF8",
          },
          ...(existingPreset.palettes?.slice(1) || []),
        ],
        ...(form.sampleImageUrl.trim()
          ? {
              sampleImages: [
                { url: form.sampleImageUrl.trim(), caption: `${form.nameEn} sample`, isSample: true },
                ...(existingPreset.sampleImages?.slice(1) || []),
              ],
            }
          : {}),
      };

      const payload = {
        slug: form.slug.trim(),
        nameEn: form.nameEn.trim(),
        nameKm: form.nameKm.trim(),
        description: form.description.trim(),
        coverImageUrl: form.coverImageUrl.trim(),
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
        recommendedTemplateIds: form.recommendedTemplateIds,
        presetJson: nextPreset,
      };

      if (editingId) {
        await apiRequest(`/admin/event-types/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        onSuccess?.("Event category updated.");
      } else {
        await apiRequest("/admin/event-types", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onSuccess?.("Event category created.");
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await apiRequest(`/admin/event-types/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      onSuccess?.(`${cat.nameEn} ${!cat.isActive ? "enabled" : "disabled"}.`);
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/admin/event-types/${deleteTarget.id}`, { method: "DELETE" });
      onSuccess?.(`${deleteTarget.nameEn} deleted.`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const toggleTemplateId = (id) => {
    setForm((f) => ({
      ...f,
      recommendedTemplateIds: f.recommendedTemplateIds.includes(id)
        ? f.recommendedTemplateIds.filter((t) => t !== id)
        : [...f.recommendedTemplateIds, id],
    }));
  };

  const enabledSectionsCount = Object.values(form.recommendedSections || {}).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text)]">
            Event Categories &amp; Presets
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            Configure occasion categories, default palettes, invitation sections, and recommended templates.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
        >
          <Plus size={15} />
          Add Category
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total Categories", value: stats.total, icon: Layers, tone: "text-[var(--color-text)]" },
          { label: "Active", value: stats.active, icon: Eye, tone: "text-emerald-700" },
          { label: "Disabled", value: stats.disabled, icon: EyeOff, tone: "text-amber-700" },
          { label: "Linked Events", value: stats.totalEvents, icon: CalendarHeart, tone: "text-[var(--color-primary)]" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3.5"
          >
            <div>
              <p className="text-xs font-medium text-[var(--color-text-muted)]">{label}</p>
              <p className={`mt-1 text-2xl font-bold tracking-tight ${tone}`}>{value}</p>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-background)] text-[var(--color-primary)]">
              <Icon size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, Khmer title, or slug..."
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/40 py-2 pl-9 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="inline-flex items-center gap-1 rounded-xl bg-[var(--color-background)] p-1">
          {[
            { id: "ALL", label: `All (${stats.total})` },
            { id: "ACTIVE", label: `Active (${stats.active})` },
            { id: "DISABLED", label: `Disabled (${stats.disabled})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? "bg-white text-[var(--color-text)] shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white"
            >
              <div className="h-32 animate-pulse bg-[var(--color-background)]" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--color-background)]" />
                <div className="h-3 w-full animate-pulse rounded bg-[var(--color-background)]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--color-background)]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-white px-6 py-14 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-background)] text-[var(--color-primary)]">
            <LayoutGrid size={22} />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
            No event categories found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-[var(--color-text-muted)]">
            {search || statusFilter !== "ALL"
              ? "Try clearing your search or switching the status filter."
              : "Create your first event category to start organizing templates and presets."}
          </p>
          {search || statusFilter !== "ALL" ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-4 rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-background)]"
            >
              Reset filters
            </button>
          ) : (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:brightness-105"
            >
              <Plus size={14} /> Add Category
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((cat) => {
            const preset = cat.presetJson || {};
            const palette = preset.palettes?.[0] || {};
            const primary = palette.primary || "#8F78A8";
            const accent = palette.accent || "#C6A66B";
            const sections = SECTION_KEYS.filter(({ key }) => preset.recommendedSections?.[key]);
            const templateCount = (cat.recommendedTemplates || []).length;
            const eventCount = cat._count?.events || 0;

            return (
              <div
                key={cat.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white transition hover:border-[var(--color-primary)]/40 hover:shadow-sm"
              >
                {/* Cover */}
                <div className="relative h-32 overflow-hidden bg-[var(--color-background)]">
                  {cat.coverImageUrl ? (
                    <img
                      src={cat.coverImageUrl}
                      alt={cat.nameEn}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="grid h-full w-full place-items-center"
                      style={{ backgroundColor: `${primary}18` }}
                    >
                      <Sparkles size={24} style={{ color: primary }} />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/30 to-transparent" />

                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <span className="rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text)] shadow-xs">
                      #{cat.sortOrder ?? 0}
                    </span>
                  </div>

                  <span
                    className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                      cat.isActive
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800/85 text-white"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        cat.isActive ? "bg-emerald-200" : "bg-slate-300"
                      }`}
                    />
                    {cat.isActive ? "Active" : "Disabled"}
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[var(--color-text)]">
                        {cat.nameEn}
                      </h3>
                      {cat.nameKm && (
                        <p className="truncate text-xs font-medium text-[var(--color-primary)]">
                          {cat.nameKm}
                        </p>
                      )}
                    </div>
                    <div
                      className="flex shrink-0 items-center -space-x-1 pt-0.5"
                      title={`Palette: ${primary} / ${accent}`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border-2 border-white shadow-xs"
                        style={{ backgroundColor: primary }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border-2 border-white shadow-xs"
                        style={{ backgroundColor: accent }}
                      />
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {cat.description || "No description provided yet."}
                  </p>

                  {/* Preset section chips */}
                  {sections.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {sections.slice(0, 4).map((s) => (
                        <span
                          key={s.key}
                          className="rounded-md bg-[var(--color-background)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text)]"
                        >
                          {s.label}
                        </span>
                      ))}
                      {sections.length > 4 && (
                        <span className="rounded-md bg-[var(--color-background)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                          +{sections.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Meta counts */}
                  <div className="mt-3 flex items-center gap-3 text-[11px] font-medium text-[var(--color-text-muted)]">
                    <span>{templateCount} {templateCount === 1 ? "template" : "templates"}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--color-border)]" />
                    <span>{eventCount} {eventCount === 1 ? "event" : "events"}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--color-border)]" />
                    <span className="truncate font-mono text-[10px]">{cat.slug}</span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)]/70 bg-[var(--color-background)]/30 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <Edit3 size={12} />
                    Edit
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(cat)}
                      title={cat.isActive ? "Disable category" : "Enable category"}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
                    >
                      {cat.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span className="hidden sm:inline">{cat.isActive ? "Hide" : "Show"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      title="Delete category"
                      className="grid h-7 w-7 place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                      aria-label={`Delete ${cat.nameEn}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-[var(--color-text)]">
                  {editingId ? "Edit Event Category" : "New Event Category"}
                </h3>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Define display details, default color preset, sections, and templates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-background)] hover:text-[var(--color-text)]"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
              {/* Scrollable Body */}
              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                {/* Basic Info */}
                <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/25 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                      Basic Details
                    </h4>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--color-text)]">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                        className="h-4 w-4 rounded accent-[var(--color-primary)]"
                      />
                      Active
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        English Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.nameEn}
                        onChange={(e) => {
                          const nextName = e.target.value;
                          setForm((f) => ({
                            ...f,
                            nameEn: nextName,
                            ...(!slugTouched ? { slug: toSlug(nextName) } : {}),
                          }));
                        }}
                        placeholder="e.g. Wedding Ceremony"
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        Khmer Name
                      </label>
                      <input
                        type="text"
                        value={form.nameKm}
                        onChange={(e) => setForm((f) => ({ ...f, nameKm: e.target.value }))}
                        placeholder="ឧ. ពិធីមង្គលការ"
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setForm((f) => ({ ...f, slug: toSlug(e.target.value) }));
                        }}
                        placeholder="wedding-ceremony"
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={form.sortOrder}
                        onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[var(--color-text)]">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="Short description shown when customers choose an occasion..."
                      className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </section>

                {/* Visuals & Palette */}
                <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/25 p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                    <Palette size={13} className="text-[var(--color-primary)]" />
                    Visuals &amp; Color Preset
                  </h4>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        Cover Image URL
                      </label>
                      <input
                        type="url"
                        value={form.coverImageUrl}
                        onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                        placeholder="https://..."
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                      {form.coverImageUrl && (
                        <div className="mt-2 h-20 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
                          <img
                            src={form.coverImageUrl}
                            alt="Cover preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[var(--color-text)]">
                        Sample Image URL
                      </label>
                      <input
                        type="url"
                        value={form.sampleImageUrl}
                        onChange={(e) => setForm((f) => ({ ...f, sampleImageUrl: e.target.value }))}
                        placeholder="https://..."
                        className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                      />
                      {form.sampleImageUrl && (
                        <div className="mt-2 h-20 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
                          <img
                            src={form.sampleImageUrl}
                            alt="Sample preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { field: "primaryColor", label: "Default Primary Color" },
                      { field: "accentColor", label: "Default Accent Color" },
                    ].map(({ field, label }) => (
                      <div key={field}>
                        <label className="text-xs font-semibold text-[var(--color-text)]">
                          {label}
                        </label>
                        <div className="mt-1 flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white p-1.5">
                          <input
                            type="color"
                            value={form[field]}
                            onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                            className="h-8 w-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                          />
                          <input
                            type="text"
                            value={form[field]}
                            onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                            className="min-w-0 flex-1 font-mono text-xs uppercase text-[var(--color-text)] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recommended Templates */}
                <section className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/25 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                      Recommended Templates
                    </h4>
                    <span className="text-[11px] font-semibold text-[var(--color-primary)]">
                      {form.recommendedTemplateIds.length} selected
                    </span>
                  </div>
                  {templates.length === 0 ? (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      No published templates available yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {templates.map((tpl) => {
                        const checked = form.recommendedTemplateIds.includes(tpl.id);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => toggleTemplateId(tpl.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                              checked
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]/50"
                            }`}
                          >
                            {checked && <Check size={12} />}
                            {tpl.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Recommended Sections */}
                <section className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/25 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                      Default Invitation Sections
                    </h4>
                    <span className="text-[11px] font-semibold text-[var(--color-primary)]">
                      {enabledSectionsCount} of {SECTION_KEYS.length} enabled
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {SECTION_KEYS.map(({ key, label }) => {
                      const active = Boolean(form.recommendedSections[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              recommendedSections: {
                                ...f.recommendedSections,
                                [key]: !active,
                              },
                            }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "border-[var(--color-primary)] bg-[var(--color-background)] text-[var(--color-text)]"
                              : "border-[var(--color-border)] bg-white text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/40"
                          }`}
                        >
                          <span>{label}</span>
                          <span
                            className={`grid h-4 w-4 place-items-center rounded-full ${
                              active
                                ? "bg-[var(--color-primary)] text-white"
                                : "border border-[var(--color-border)]"
                            }`}
                          >
                            {active && <Check size={10} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Sticky Footer */}
              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--color-border)] bg-white px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-background)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[var(--color-text)]">Delete category?</h3>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[var(--color-text)]">{deleteTarget.nameEn}</span>?
              This action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-background)] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventCategoryManager;
