import { Check, Edit3, Plus, Power, Sparkles, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
  primaryColor: "#E52D43",
  accentColor: "#E52D43",
  sampleImageUrl: "",
};

function EventCategoryManager({ onSuccess, onError }) {
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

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

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: categories.length + 1 });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    const preset = cat.presetJson || {};
    const firstPalette = preset.palettes?.[0] || {};
    setEditingId(cat.id);
    setForm({
      slug: cat.slug || "",
      nameEn: cat.nameEn || "",
      nameKm: cat.nameKm || "",
      description: cat.description || "",
      coverImageUrl: cat.coverImageUrl || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive ?? true,
      recommendedTemplateIds: (cat.recommendedTemplates || []).map((t) => t.id),
      recommendedSections: preset.recommendedSections || EMPTY_FORM.recommendedSections,
      primaryColor: firstPalette.primary || "#E52D43",
      accentColor: firstPalette.accent || "#E52D43",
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
            background: "#F7F8FA",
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
        slug: form.slug,
        nameEn: form.nameEn,
        nameKm: form.nameKm,
        description: form.description,
        coverImageUrl: form.coverImageUrl,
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

  const handleDelete = async (cat) => {
    try {
      await apiRequest(`/admin/event-types/${cat.id}`, { method: "DELETE" });
      onSuccess?.(`${cat.nameEn} deleted.`);
      loadData();
    } catch (err) {
      onError?.(err.message);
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#191919]">Event Categories &amp; Presets</h2>
          <p className="text-[13px] text-[#667085]">
            Manage categories, cover images, default color presets, sections, and recommended templates.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C91F35]"
        >
          <Plus size={14} /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-[12px] bg-[#F7F8FA]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white"
            >
              <div>
                <div className="relative h-28 bg-[#FFF0F1]">
                  {cat.coverImageUrl ? (
                    <img
                      src={cat.coverImageUrl}
                      alt={cat.nameEn}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-[#E52D43]">
                      <Sparkles size={22} />
                    </div>
                  )}
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      cat.isActive
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-700/80 text-white"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Disabled"}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#191919]">{cat.nameEn}</h3>
                    <span className="text-xs font-medium text-[#E52D43]">{cat.nameKm}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[13px] text-[#667085]">{cat.description}</p>
                  <p className="mt-2 text-[13px] text-[#667085]">
                    {(cat.recommendedTemplates || []).length} templates · {cat._count?.events || 0} events
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#F7F8FA] px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EAECF0] px-2.5 py-1 text-xs font-semibold text-[#191919] hover:bg-[#F7F8FA]"
                >
                  <Edit3 size={12} /> Edit
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat)}
                    title={cat.isActive ? "Disable" : "Enable"}
                    className="rounded-lg border border-[#EAECF0] p-1.5 text-[#667085] hover:bg-[#F7F8FA]"
                  >
                    <Power size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    title="Delete"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-bold text-[#191919]">
                {editingId ? "Edit Event Category" : "New Event Category"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-[#667085]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">English Name *</label>
                  <input
                    type="text"
                    required
                    value={form.nameEn}
                    onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Khmer Name</label>
                  <input
                    type="text"
                    value={form.nameKm}
                    onChange={(e) => setForm((f) => ({ ...f, nameKm: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Cover Image URL</label>
                  <input
                    type="url"
                    value={form.coverImageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Sample Image URL</label>
                  <input
                    type="url"
                    value={form.sampleImageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, sampleImageUrl: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Default Primary Color</label>
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] p-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Default Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm((f) => ({ ...f, accentColor: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] p-1"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#344054]">Recommended Templates</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {templates.map((tpl) => {
                    const checked = form.recommendedTemplateIds.includes(tpl.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => toggleTemplateId(tpl.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${
                          checked
                            ? "border-[#E52D43] bg-[#FFF0F1] text-[#C91F35]"
                            : "border-[#EAECF0] text-[#667085]"
                        }`}
                      >
                        {checked && <Check size={12} />}
                        {tpl.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#344054]">Recommended Sections</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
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
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          active
                            ? "border-[#E52D43] bg-[#FFF0F1] text-[#C91F35]"
                            : "border-[#EAECF0] text-[#667085]"
                        }`}
                      >
                        {active ? "✓ " : ""}
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#E52D43] py-2.5 text-sm font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Category"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventCategoryManager;
