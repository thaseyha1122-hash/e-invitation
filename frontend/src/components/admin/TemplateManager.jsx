import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  Edit3,
  Eye,
  FolderPlus,
  Globe,
  ImagePlus,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import {
  DECORATIVE_ANIMATIONS,
  ENTRANCE_ANIMATIONS,
  OPENING_ANIMATIONS,
} from "../animations/invitationAnimations";
import InvitationRenderer from "../invitation/InvitationRenderer";
import EmeraldPalaceTemplate from "../templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../templates/emerald-palace/emeraldPalaceCopy";
import RoyalAngkorTemplate from "../templates/royal-angkor/RoyalAngkorTemplate";
import { sampleRoyalAngkorData } from "../templates/royal-angkor/royalAngkorCopy";
import RoyalLavenderTemplate from "../templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../templates/royal-lavender/royalLavenderCopy";
import ScratchOfLoveTemplate from "../templates/scratch-of-love/ScratchOfLoveTemplate";
import { sampleScratchOfLoveData } from "../templates/scratch-of-love/scratchOfLoveCopy";
import TrifoldCardTemplate from "../templates/wedding-trifold-card/TrifoldCardTemplate";
import { sampleTrifoldCardData } from "../templates/wedding-trifold-card/trifoldCardCopy";

const ADMIN_DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

const emptyTemplateForm = {
  id: null,
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  category: "Modern",
  coverImageUrl: "",
  previewImages: [],
  isPremium: false,
  price: "0",
  previewColor: "#E52D43",
  accentColor: "#E52D43",
  fontFamily: "Cormorant Garamond",
  backgroundColor: "#FAF6EE",
  backgroundStyle: "gradient",
  backgroundImageUrl: "",
  borderStyle: "classic",
  openingStyle: "curtain",
  entranceType: "fadeIn",
  decorativeEffect: "none",
  animationSpeed: "normal",
  isFeatured: false,
  isPublished: false,
  displayOrder: 0,
};

function TemplateManager({ onSuccess, onError }) {
  const [templates, setTemplates] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, archived: 0, free: 0, premium: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [pricingFilter, setPricingFilter] = useState("ALL");

  const [showFormModal, setShowFormModal] = useState(false);
  const [form, setForm] = useState(emptyTemplateForm);
  const [newPreviewUrl, setNewPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [demoLang, setDemoLang] = useState("km");

  const [showCategories, setShowCategories] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [editingCat, setEditingCat] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tplRes, catRes] = await Promise.all([
        apiRequest("/templates/admin/all"),
        apiRequest("/templates/admin/categories"),
      ]);
      setTemplates(tplRes.data?.templates || []);
      setStats(tplRes.data?.stats || { total: 0, published: 0, draft: 0, archived: 0, free: 0, premium: 0 });
      setCategories(catRes.data || []);
    } catch (err) {
      onError?.(err.message || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (statusFilter === "PUBLISHED" && (!t.isPublished || t.isArchived)) return false;
      if (statusFilter === "DRAFT" && (t.isPublished || t.isArchived)) return false;
      if (statusFilter === "ARCHIVED" && !t.isArchived) return false;
      if (pricingFilter === "FREE" && t.isPremium) return false;
      if (pricingFilter === "PREMIUM" && !t.isPremium) return false;
      if (categoryFilter !== "ALL" && t.categoryId !== categoryFilter && t.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const matchName = t.name.toLowerCase().includes(q);
        const matchDesc = (t.description || "").toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [templates, search, statusFilter, categoryFilter, pricingFilter]);

  const openCreateModal = () => {
    setForm({
      ...emptyTemplateForm,
      categoryId: categories[0]?.id || "",
      category: categories[0]?.name || "Modern",
    });
    setNewPreviewUrl("");
    setShowFormModal(true);
  };

  const openEditModal = (tpl) => {
    const cfg = tpl.defaultConfigJson || {};
    setForm({
      id: tpl.id,
      name: tpl.name,
      slug: tpl.slug || "",
      description: tpl.description || "",
      categoryId: tpl.categoryId || "",
      category: tpl.category || "Modern",
      coverImageUrl: tpl.coverImageUrl || "",
      previewImages: (tpl.images || []).map((img) => ({ url: img.url, caption: img.caption || "" })),
      isPremium: Boolean(tpl.isPremium),
      price: String(Number(tpl.price || 0)),
      previewColor: tpl.previewColor || "#E52D43",
      accentColor: tpl.accentColor || "#E52D43",
      fontFamily: tpl.fontFamily || "Cormorant Garamond",
      backgroundColor: cfg.backgroundColor || "#FAF6EE",
      backgroundStyle: cfg.backgroundStyle || "gradient",
      backgroundImageUrl: cfg.backgroundImageUrl || "",
      borderStyle: cfg.borderStyle || "classic",
      openingStyle: cfg.openingStyle || "curtain",
      entranceType: cfg.entranceType || "fadeIn",
      decorativeEffect: cfg.decorativeEffect || "none",
      animationSpeed: cfg.animationSpeed || "normal",
      isFeatured: Boolean(tpl.isFeatured),
      isPublished: Boolean(tpl.isPublished),
      displayOrder: tpl.displayOrder || 0,
    });
    setNewPreviewUrl("");
    setShowFormModal(true);
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug?.trim() || undefined,
        description: form.description,
        categoryId: form.categoryId || undefined,
        category: form.category,
        coverImageUrl: form.coverImageUrl || null,
        previewImages: form.previewImages,
        isPremium: form.isPremium,
        price: form.isPremium ? Number(form.price || 0) : 0,
        previewColor: form.previewColor,
        accentColor: form.accentColor,
        fontFamily: form.fontFamily,
        defaultConfigJson: {
          backgroundColor: form.backgroundColor,
          backgroundStyle: form.backgroundStyle,
          backgroundImageUrl: form.backgroundImageUrl || null,
          borderStyle: form.borderStyle,
          openingStyle: form.openingStyle,
          entranceType: form.entranceType,
          decorativeEffect: form.decorativeEffect,
          animationSpeed: form.animationSpeed,
        },
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        displayOrder: Number(form.displayOrder) || 0,
      };

      if (form.id) {
        await apiRequest(`/templates/${form.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        onSuccess?.("Template updated.");
      } else {
        await apiRequest("/templates", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onSuccess?.("Template created.");
      }
      setShowFormModal(false);
      loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (tpl) => {
    try {
      const endpoint = tpl.isPublished
        ? `/templates/${tpl.id}/unpublish`
        : `/templates/${tpl.id}/publish`;
      await apiRequest(endpoint, { method: "POST" });
      onSuccess?.(tpl.isPublished ? "Template unpublished." : "Template published to /templates!");
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleDuplicateTemplate = async (tpl) => {
    try {
      await apiRequest(`/templates/${tpl.id}/duplicate`, { method: "POST" });
      onSuccess?.(`Duplicated "${tpl.name}" as a new draft.`);
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleToggleArchive = async (tpl) => {
    try {
      const endpoint = tpl.isArchived
        ? `/templates/${tpl.id}/restore`
        : `/templates/${tpl.id}/archive`;
      await apiRequest(endpoint, { method: "POST" });
      onSuccess?.(
        tpl.isArchived
          ? `"${tpl.name}" restored to Drafts.`
          : `"${tpl.name}" archived. Existing customer invitations remain unchanged.`
      );
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/templates/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      onSuccess?.("Template deleted.");
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleCoverUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest("/templates/upload-image", {
        method: "POST",
        body: fd,
      });
      setForm((f) => ({ ...f, coverImageUrl: res.data.url }));
      onSuccess?.("Cover image uploaded.");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAddPreviewImage = () => {
    if (!newPreviewUrl.trim()) return;
    setForm((f) => ({
      ...f,
      previewImages: [...f.previewImages, { url: newPreviewUrl.trim(), caption: "" }],
    }));
    setNewPreviewUrl("");
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/templates/categories", {
        method: "POST",
        body: JSON.stringify(newCat),
      });
      setNewCat({ name: "", description: "" });
      onSuccess?.("Category created.");
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      await apiRequest(`/templates/categories/${editingCat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: editingCat.name, description: editingCat.description }),
      });
      setEditingCat(null);
      onSuccess?.("Category updated.");
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await apiRequest(`/templates/categories/${catId}`, { method: "DELETE" });
      onSuccess?.("Category deleted.");
      loadData();
    } catch (err) {
      onError?.(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Template Dashboard Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Total Templates", value: stats.total, tone: "text-[var(--color-text)]" },
          { label: "Published", value: stats.published, tone: "text-emerald-700" },
          { label: "Drafts", value: stats.draft, tone: "text-amber-700" },
          { label: "Archived", value: stats.archived || 0, tone: "text-[#667085]" },
          { label: "Free", value: stats.free, tone: "text-[var(--color-primary-dark)]" },
          { label: "Premium", value: stats.premium, tone: "text-[var(--color-gold-dark)]" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)]/55 p-4"
          >
            <p className="type-label text-[var(--color-text-muted)]">{item.label}</p>
            <p className={`mt-1 font-serif text-3xl font-semibold ${item.tone}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Header Actions & Search/Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/40 py-2 pl-9 pr-4 text-xs outline-none focus:border-[var(--color-primary)] focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[var(--color-border)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--color-text)]"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-full border border-[var(--color-border)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--color-text)]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value)}
            className="rounded-full border border-[var(--color-border)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--color-text)]"
          >
            <option value="ALL">All Pricing</option>
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCategories((v) => !v)}
            className="type-label inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-[var(--color-text)] hover:border-[var(--color-primary)]"
          >
            <FolderPlus size={14} /> Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="type-label inline-flex items-center gap-1.5 rounded-full bg-[#E52D43] px-4 py-2 text-white shadow-[0_6px_16px_rgba(118,83,154,0.24)] transition hover:brightness-105"
          >
            <Plus size={14} /> New Template
          </button>
        </div>
      </div>

      {/* Category Management Panel */}
      {showCategories && (
        <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)]/60 p-5">
          <h3 className="type-card text-[var(--color-text)]">Manage Template Categories</h3>
          <form onSubmit={handleCreateCategory} className="mt-3 flex flex-wrap gap-2.5">
            <input
              type="text"
              required
              placeholder="Category name (e.g. Minimalist)"
              value={newCat.name}
              onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
              className="flex-1 rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newCat.description}
              onChange={(e) => setNewCat((c) => ({ ...c, description: e.target.value }))}
              className="flex-1 rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="type-label rounded-full bg-[#E52D43] px-5 py-2 text-white shadow-xs transition hover:brightness-105"
            >
              Add Category
            </button>
          </form>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 text-sm"
              >
                {editingCat?.id === cat.id ? (
                  <form onSubmit={handleUpdateCategory} className="flex w-full items-center gap-2">
                    <input
                      type="text"
                      value={editingCat.name}
                      onChange={(e) => setEditingCat((c) => ({ ...c, name: e.target.value }))}
                      className="w-full rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs"
                    />
                    <button type="submit" className="text-emerald-700" aria-label="Save category">
                      <Check size={15} />
                    </button>
                    <button type="button" onClick={() => setEditingCat(null)} className="text-gray-500">
                      <X size={15} />
                    </button>
                  </form>
                ) : (
                  <>
                    <div>
                      <p className="font-semibold text-[var(--color-text)]">{cat.name}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {cat._count?.templates || 0} templates
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCat({ id: cat.id, name: cat.name, description: cat.description || "" })}
                        className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-[var(--color-text-muted)] hover:text-rose-600"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Templates Grid */}
      {loading ? (
        <p className="py-10 text-center text-sm text-[var(--color-text-muted)]">Loading templates...</p>
      ) : filteredTemplates.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-[var(--color-border)] p-10 text-center text-sm text-[var(--color-text-muted)]">
          No templates match your filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-4 shadow-xs"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--color-border)]">
                  {tpl.coverImageUrl ? (
                    <img
                      src={tpl.coverImageUrl}
                      alt={tpl.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full flex-col items-center justify-center p-4 text-center text-white"
                      style={{ backgroundColor: tpl.previewColor || "#E52D43" }}
                    >
                      <p className="font-serif text-xl font-semibold">{tpl.name}</p>
                      <p className="mt-1 text-xs opacity-85">{tpl.templateCategory?.name || tpl.category}</p>
                    </div>
                  )}

                  <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        tpl.isArchived
                          ? "bg-[#475467] text-white"
                          : tpl.isPublished
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-500 text-white"
                      }`}
                    >
                      {tpl.isArchived ? "Archived" : tpl.isPublished ? "Published" : "Draft"}
                    </span>
                    <span className="rounded-full bg-[#191919]/80 px-2 py-0.5 text-xs font-semibold text-white">
                      v{tpl.version || 1}
                    </span>
                    {tpl.isFeatured && !tpl.isArchived && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-text)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-gold)]">
                        <Star size={10} /> Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="type-card text-[var(--color-text)]">{tpl.name}</h3>
                    <p className="type-label mt-0.5 font-normal text-[var(--color-text-muted)]">
                      {tpl.templateCategory?.name || tpl.category} · Order #{tpl.displayOrder}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--color-background)] px-3 py-1 text-xs font-semibold text-[var(--color-text)]">
                    {tpl.isPremium ? `$${Number(tpl.price || 0)}` : "Free"}
                  </span>
                </div>

                {tpl.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--color-text-body)]">
                    {tpl.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                <div className="flex items-center gap-1.5">
                  {ADMIN_DEMO_ROUTES[tpl.slug] ? (
                    <Link
                      to={ADMIN_DEMO_ROUTES[tpl.slug]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-background)]"
                    >
                      <Eye size={13} /> Demo
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-background)]"
                    >
                      <Eye size={13} /> Demo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(tpl)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-background)]"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateTemplate(tpl)}
                    title="Duplicate template as draft"
                    aria-label={`Duplicate ${tpl.name}`}
                    className="rounded-full border border-[var(--color-border)] p-1.5 text-[var(--color-text-muted)] hover:border-[#191919] hover:text-[#191919]"
                  >
                    <Copy size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {!tpl.isArchived && (
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(tpl)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        tpl.isPublished
                          ? "bg-[var(--color-background)] text-[var(--color-text-secondary)]"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      <Globe size={12} />
                      {tpl.isPublished ? "Unpublish" : "Publish"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(tpl)}
                    title={tpl.isArchived ? "Restore to Drafts" : "Archive template"}
                    aria-label={tpl.isArchived ? `Restore ${tpl.name}` : `Archive ${tpl.name}`}
                    className="rounded-full p-1.5 text-[var(--color-text-muted)] hover:bg-[#F2F4F7] hover:text-[#191919]"
                  >
                    {tpl.isArchived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(tpl)}
                    className="rounded-full p-1.5 text-[var(--color-text-muted)] hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${tpl.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Template Modal: Left Customize + Right Live Demo */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--color-text)]/55 p-3 sm:p-5 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFormModal(false)}
        >
          <div
            className="my-4 w-full max-w-6xl rounded-3xl border border-[var(--color-border)] bg-white p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <div>
                <h2 className="type-subheading text-[var(--color-text)]">
                  {form.id ? "Edit Template" : "Create New Template"}
                </h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Customize template details on the left and view the live demo on the right.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleSaveTemplate}
                className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
              >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                    Template Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Royal Lavender"
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                    Category
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.id === e.target.value);
                      setForm((f) => ({
                        ...f,
                        categoryId: e.target.value,
                        category: cat?.name || f.category,
                      }));
                    }}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                  Template Slug (Engine Key)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="wedding-trifold-card (leave blank to auto-generate)"
                  className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the aesthetic and ideal occasion..."
                  className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                  Cover Image URL or Upload
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    value={form.coverImageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2 text-sm"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]">
                    <ImagePlus size={14} />
                    {uploadingCover ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                  Preview Images ({form.previewImages.length})
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    value={newPreviewUrl}
                    onChange={(e) => setNewPreviewUrl(e.target.value)}
                    placeholder="Paste preview image URL..."
                    className="w-full rounded-xl border border-[var(--color-border)] px-3.5 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddPreviewImage}
                    className="rounded-xl border border-[var(--color-border)] px-3.5 py-2 text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
                {form.previewImages.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.previewImages.map((img, i) => (
                      <span
                        key={`${img.url}-${i}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background)] px-3 py-1 text-xs"
                      >
                        Preview {i + 1}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              previewImages: f.previewImages.filter((_, idx) => idx !== i),
                            }))
                          }
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                    Pricing Tier
                  </label>
                  <select
                    value={form.isPremium ? "PREMIUM" : "FREE"}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        isPremium: e.target.value === "PREMIUM",
                        price: e.target.value === "FREE" ? "0" : f.price,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
                  >
                    <option value="FREE">Free</option>
                    <option value="PREMIUM">Premium</option>
                  </select>
                </div>

                <div>
                  <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled={!form.isPremium}
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                    Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="type-label flex items-center justify-between rounded-xl border border-[var(--color-border)] px-3 py-2">
                  Primary Color
                  <input
                    type="color"
                    value={form.previewColor}
                    onChange={(e) => setForm((f) => ({ ...f, previewColor: e.target.value }))}
                    className="size-7 cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="type-label flex items-center justify-between rounded-xl border border-[var(--color-border)] px-3 py-2">
                  Accent Color
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm((f) => ({ ...f, accentColor: e.target.value }))}
                    className="size-7 cursor-pointer border-0 bg-transparent"
                  />
                </label>
              </div>

              {/* Style, Background & Typography */}
              <div className="space-y-3 rounded-2xl border border-[#EAECF0] bg-[#F7F8FA]/80 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E52D43]">
                  Style & Background
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Font Family</label>
                    <select
                      value={form.fontFamily}
                      onChange={(e) => setForm((f) => ({ ...f, fontFamily: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      <option value="Cormorant Garamond">Cormorant Garamond</option>
                      <option value="Playfair Display">Playfair Display</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Kantumruy Pro">Kantumruy Pro (Khmer)</option>
                      <option value="Bokor">Bokor (Khmer Royal)</option>
                      <option value="Moul">Moul (Khmer Display)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Frame / Border Style</label>
                    <select
                      value={form.borderStyle}
                      onChange={(e) => setForm((f) => ({ ...f, borderStyle: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      <option value="classic">Classic</option>
                      <option value="double">Double Gold</option>
                      <option value="kbach">Khmer Kbach</option>
                      <option value="minimal">Minimal Clean</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Background Style</label>
                    <select
                      value={form.backgroundStyle}
                      onChange={(e) => setForm((f) => ({ ...f, backgroundStyle: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      <option value="solid">Solid Color</option>
                      <option value="gradient">Soft Gradient</option>
                      <option value="pattern">Kbach Pattern</option>
                      <option value="image">Full Background Image</option>
                    </select>
                  </div>
                  <label className="flex items-center justify-between rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs font-semibold text-[#667085] sm:mt-5">
                    Background Color
                    <input
                      type="color"
                      value={form.backgroundColor}
                      onChange={(e) => setForm((f) => ({ ...f, backgroundColor: e.target.value }))}
                      className="size-6 cursor-pointer border-0 bg-transparent"
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#667085]">
                    Background Image URL (optional)
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="url"
                      value={form.backgroundImageUrl}
                      onChange={(e) => setForm((f) => ({ ...f, backgroundImageUrl: e.target.value }))}
                      placeholder="https://... (pattern or hero backdrop)"
                      className="w-full min-w-0 rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    />
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-[11px] font-semibold text-[#191919] hover:border-[#E52D43]">
                      <ImagePlus size={13} />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          try {
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await apiRequest("/templates/upload-image", {
                              method: "POST",
                              body: fd,
                            });
                            setForm((f) => ({ ...f, backgroundImageUrl: res.data.url }));
                            onSuccess?.("Background image uploaded.");
                          } catch (err) {
                            onError?.(err.message);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Animation & Effects */}
              <div className="space-y-3 rounded-2xl border border-[#EAECF0] bg-[#F7F8FA]/80 p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#E52D43]">
                  <Sparkles size={12} /> Default Animation & Effects
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Opening Style</label>
                    <select
                      value={form.openingStyle}
                      onChange={(e) => setForm((f) => ({ ...f, openingStyle: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      {OPENING_ANIMATIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Entrance Effect</label>
                    <select
                      value={form.entranceType}
                      onChange={(e) => setForm((f) => ({ ...f, entranceType: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      {ENTRANCE_ANIMATIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Decorative Effect</label>
                    <select
                      value={form.decorativeEffect}
                      onChange={(e) => setForm((f) => ({ ...f, decorativeEffect: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      {DECORATIVE_ANIMATIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#667085]">Animation Speed</label>
                    <select
                      value={form.animationSpeed}
                      onChange={(e) => setForm((f) => ({ ...f, animationSpeed: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                    >
                      <option value="slow">Slow & Graceful</option>
                      <option value="normal">Normal</option>
                      <option value="fast">Fast & Crisp</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                    className="size-4 accent-[var(--color-text)]"
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    className="size-4 accent-[var(--color-text)]"
                  />
                  Published (Visible on /templates)
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="type-nav w-full rounded-full bg-[#E52D43] py-3 font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105 disabled:opacity-60"
              >
                {saving ? "Saving..." : form.id ? "Save Template Changes" : "Create Template"}
              </button>
              </form>

              {/* RIGHT: Live Demo */}
              <div className="flex flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)]">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-white px-4 py-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                    Live Demo
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setDemoLang("km")}
                        className={`rounded-md px-2 py-0.5 ${
                          demoLang === "km"
                            ? "bg-white text-[var(--color-text)] shadow-xs"
                            : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        ខ្មែរ
                      </button>
                      <button
                        type="button"
                        onClick={() => setDemoLang("en")}
                        className={`rounded-md px-2 py-0.5 ${
                          demoLang === "en"
                            ? "bg-white text-[var(--color-text)] shadow-xs"
                            : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        EN
                      </button>
                    </div>
                    {ADMIN_DEMO_ROUTES[form.slug?.trim()] ? (
                      <Link
                        to={ADMIN_DEMO_ROUTES[form.slug.trim()]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-background)]"
                      >
                        <Eye size={12} /> Full Demo
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div className="h-[68vh] overflow-y-auto">
                  {form.slug?.trim() === "wedding-trifold-card" ? (
                    <TrifoldCardTemplate
                      embedded
                      data={sampleTrifoldCardData}
                      defaultLanguage={demoLang}
                      showCountdown
                      showGallery
                      showRsvp
                    />
                  ) : form.slug?.trim() === "emerald-palace" ? (
                    <EmeraldPalaceTemplate
                      embedded
                      data={sampleEmeraldPalaceData}
                      defaultLanguage={demoLang}
                      showCountdown
                      showGallery
                      showRsvp
                    />
                  ) : form.slug?.trim() === "royal-angkor" ? (
                    <RoyalAngkorTemplate
                      embedded
                      data={sampleRoyalAngkorData}
                      defaultLanguage={demoLang}
                      showGallery
                      showRsvp
                    />
                  ) : form.slug?.trim() === "scratch-of-love" ? (
                    <ScratchOfLoveTemplate
                      embedded
                      data={sampleScratchOfLoveData}
                      defaultLanguage={demoLang}
                      showCountdown
                      showGallery
                      showRsvp
                    />
                  ) : form.slug?.trim() === "royal-lavender" ? (
                    <RoyalLavenderTemplate
                      embedded
                      data={sampleRoyalLavenderData}
                      defaultLanguage={demoLang}
                      showCountdown
                      showGallery
                      showRsvp
                    />
                  ) : (
                    <InvitationRenderer
                      previewMode
                      language={demoLang}
                      template={{
                        slug: form.slug || "lavender-promise",
                        name: form.name || "Template Demo",
                        previewColor: form.previewColor,
                        accentColor: form.accentColor,
                        coverImageUrl: form.coverImageUrl,
                      }}
                      theme={{
                        primaryColor: form.previewColor,
                        accentColor: form.accentColor,
                      }}
                      event={{
                        title: form.name || "Sokha & Dara Wedding",
                        titleKm: "ពិធីមង្គលការ សុខា និង មុន្នីនាថ",
                        hostNames: "Sokha & Monneath",
                        eventDate: "2026-12-26T08:00:00",
                        venueName: "Chroy Changvar Grand Hall",
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="type-subheading text-[var(--color-text)]">{previewTemplate.name}</h3>
                <p className="type-label text-[var(--color-text-muted)]">
                  {previewTemplate.templateCategory?.name || previewTemplate.category} ·{" "}
                  {previewTemplate.isPremium ? `$${Number(previewTemplate.price)}` : "Free"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="grid size-8 place-items-center rounded-full border border-[var(--color-border)]"
              >
                <X size={16} />
              </button>
            </div>
            <div
              className="flex aspect-[4/5] flex-col items-center justify-between rounded-[12px] p-7 text-center text-white"
              style={{ backgroundColor: previewTemplate.previewColor || "#E52D43" }}
            >
              <span className="text-xs uppercase tracking-[0.24em] text-white/85">
                <Sparkles size={14} className="mx-auto mb-2" />
                {previewTemplate.isPublished ? "Published" : "Draft Preview"}
              </span>
              <div className="w-full border-y border-white/25 py-7">
                <p className="font-serif text-3xl font-semibold">Sokha &amp; Dara</p>
                <p className="mt-2 text-xs text-white/80">{previewTemplate.name}</p>
              </div>
              <p className="text-xs text-white/90">Sunday, 20 December 2026</p>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="type-subheading text-[var(--color-text)]">Delete Template?</h3>
            <p className="type-body mt-2 text-[var(--color-text-body)]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="type-label rounded-full border border-[var(--color-border)] px-4 py-2 text-[var(--color-text)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="type-label rounded-full bg-rose-600 px-5 py-2 text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TemplateManager;
