import {
  Archive,
  ArchiveRestore,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Edit3,
  Eye,
  FileEdit,
  FolderPlus,
  Gift,
  Globe,
  ImagePlus,
  LayoutTemplate,
  Music,
  Palette,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import KpiCard from "../ui/KpiCard";
import MultiCheckboxSelect from "../ui/MultiCheckboxSelect";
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

const TEMPLATE_THEME_PRESETS = [
  { name: "Emerald Palace", primary: "#063F32", accent: "#C5A45B", bg: "#063F32" },
  { name: "Olive Gold", primary: "#4B5637", accent: "#D5B16A", bg: "#4B5637" },
  { name: "Royal Lavender", primary: "#8F78A8", accent: "#C6A66B", bg: "#F5EFF8" },
  { name: "Crimson Angkor", primary: "#641C32", accent: "#D4AF37", bg: "#FAF6EE" },
  { name: "Blush Rose", primary: "#B86B77", accent: "#C9A46A", bg: "#FFF7F8" },
];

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
  groomImageUrl: "",
  brideImageUrl: "",
  borderStyle: "classic",
  openingStyle: "curtain",
  entranceType: "fadeIn",
  decorativeEffect: "none",
  animationSpeed: "normal",
  musicUrl: "",
  eventTitleKm: "",
  eventTitleEn: "",
  coupleKm: "",
  coupleEn: "",
  groomNameKm: "",
  groomNameEn: "",
  brideNameKm: "",
  brideNameEn: "",
  groomParentsKm: "",
  groomParentsEn: "",
  brideParentsKm: "",
  brideParentsEn: "",
  messageKm: "",
  messageEn: "",
  venueNameKm: "",
  venueNameEn: "",
  venueAddressKm: "",
  venueAddressEn: "",
  eventDate: "",
  startTime: "",
  mapUrl: "",
  mapQrImageUrl: "",
  khqrUsdUrl: "",
  khqrKhrUrl: "",
  contactPhone: "",
  contactTelegram: "",
  hostPrefixKm: "",
  hostPrefixEn: "",
  guestFallbackKm: "",
  guestFallbackEn: "",
  eventTypeIds: [],
  isFeatured: false,
  isPublished: false,
  displayOrder: 0,
};

function TemplateManager({ onSuccess, onError }) {
  const [templates, setTemplates] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, archived: 0, free: 0, premium: 0 });
  const [categories, setCategories] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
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
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingMapQr, setUploadingMapQr] = useState(false);
  const [uploadingKhqrUsd, setUploadingKhqrUsd] = useState(false);
  const [uploadingKhqrKhr, setUploadingKhqrKhr] = useState(false);
  const [audioLibrary, setAudioLibrary] = useState([]);
  const [loadingAudioLibrary, setLoadingAudioLibrary] = useState(false);

  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [demoLang, setDemoLang] = useState("km");
  const [editorTab, setEditorTab] = useState("info");
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");

  const notifyEditorError = (msg) => {
    setFormNotice("");
    setFormError(msg || "Something went wrong. Please try again.");
    onError?.(msg || "Something went wrong.");
  };

  const notifyEditorSuccess = (msg) => {
    setFormError("");
    setFormNotice(msg || "");
    onSuccess?.(msg || "");
  };

  const [showCategories, setShowCategories] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [editingCat, setEditingCat] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tplRes, catRes, evtRes] = await Promise.all([
        apiRequest("/templates/admin/all"),
        apiRequest("/templates/admin/categories"),
        apiRequest("/admin/event-types").catch(() => apiRequest("/events/types").catch(() => ({ data: [] }))),
      ]);
      setTemplates(tplRes.data?.templates || []);
      setStats(tplRes.data?.stats || { total: 0, published: 0, draft: 0, archived: 0, free: 0, premium: 0 });
      setCategories(catRes.data || []);
      setEventTypes(Array.isArray(evtRes?.data) ? evtRes.data : []);
    } catch (err) {
      onError?.(err.message || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  const loadAudioLibrary = useCallback(async () => {
    setLoadingAudioLibrary(true);
    try {
      const res = await apiRequest("/templates/audio-library");
      setAudioLibrary(Array.isArray(res?.data) ? res.data : []);
    } catch {
      // Non-blocking: admin can still upload or paste a URL
      setAudioLibrary([]);
    } finally {
      setLoadingAudioLibrary(false);
    }
  }, []);

  useEffect(() => {
    if (showFormModal) {
      loadAudioLibrary();
    }
  }, [showFormModal, loadAudioLibrary]);

  const handleUploadQrImage = async (file, field, label, setBusy) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest("/templates/upload-image", {
        method: "POST",
        body: fd,
      });
      if (res?.data?.url) {
        setForm((f) => ({ ...f, [field]: res.data.url }));
        notifyEditorSuccess(`${label} uploaded.`);
      }
    } catch (err) {
      notifyEditorError(err.message || `Failed to upload ${label}.`);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!showFormModal) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showFormModal]);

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
    setFormError("");
    setFormNotice("");
    setEditorTab("info");
    setShowFormModal(true);
  };

  const openEditModal = (tpl) => {
    const cfg = tpl.defaultConfigJson || {};
    const demo = sampleEmeraldPalaceData;
    const pick = (val, fallback = "") =>
      typeof val === "string" && val.trim() !== "" ? val : fallback;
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
      groomImageUrl: cfg.groomImageUrl || "",
      brideImageUrl: cfg.brideImageUrl || "",
      borderStyle: cfg.borderStyle || "classic",
      openingStyle: cfg.openingStyle || "curtain",
      entranceType: cfg.entranceType || "fadeIn",
      decorativeEffect: cfg.decorativeEffect || "none",
      animationSpeed: cfg.animationSpeed || "normal",
      musicUrl: cfg.musicUrl || "",
      eventTitleKm: pick(cfg.eventTitleKm, demo.eventTitleKm),
      eventTitleEn: pick(cfg.eventTitleEn, demo.eventTitleEn),
      coupleKm: pick(cfg.coupleKm, demo.coupleKm),
      coupleEn: pick(cfg.coupleEn, demo.coupleEn),
      groomNameKm: pick(cfg.groomNameKm, demo.groomNameKm),
      groomNameEn: pick(cfg.groomNameEn, demo.groomNameEn),
      brideNameKm: pick(cfg.brideNameKm, demo.brideNameKm),
      brideNameEn: pick(cfg.brideNameEn, demo.brideNameEn),
      groomParentsKm: pick(cfg.groomParentsKm, demo.groomParentsKm),
      groomParentsEn: pick(cfg.groomParentsEn, demo.groomParentsEn),
      brideParentsKm: pick(cfg.brideParentsKm, demo.brideParentsKm),
      brideParentsEn: pick(cfg.brideParentsEn, demo.brideParentsEn),
      messageKm: pick(cfg.messageKm, demo.messageKm),
      messageEn: pick(cfg.messageEn, demo.messageEn),
      venueNameKm: pick(cfg.venueNameKm, demo.venueNameKm),
      venueNameEn: pick(cfg.venueNameEn, demo.venueNameEn),
      venueAddressKm: pick(cfg.venueAddressKm, demo.venueAddressKm),
      venueAddressEn: pick(cfg.venueAddressEn, demo.venueAddressEn),
      eventDate: pick(cfg.eventDate, demo.eventDate),
      startTime: pick(cfg.startTime, demo.startTime),
      mapUrl: pick(cfg.mapUrl, demo.mapUrl),
      mapQrImageUrl: cfg.mapQrImageUrl || "",
      khqrUsdUrl: cfg.khqrUsdUrl || "",
      khqrKhrUrl: cfg.khqrKhrUrl || "",
      contactPhone: pick(cfg.contactPhone, demo.contactPhone),
      contactTelegram: pick(cfg.contactTelegram, demo.contactTelegram),
      hostPrefixKm: pick(cfg.hostPrefixKm, demo.hostPrefixKm || "សូមគោរពអញ្ជើញ"),
      hostPrefixEn: pick(cfg.hostPrefixEn, demo.hostPrefixEn || "Cordially Inviting"),
      guestFallbackKm: pick(cfg.guestFallbackKm, "ភ្ញៀវកិត្តិយស"),
      guestFallbackEn: pick(cfg.guestFallbackEn, "Honored Guest"),
      eventTypeIds: Array.isArray(tpl.eventTypes) ? tpl.eventTypes.map((et) => et.id) : [],
      isFeatured: Boolean(tpl.isFeatured),
      isPublished: Boolean(tpl.isPublished),
      displayOrder: tpl.displayOrder || 0,
    });
    setNewPreviewUrl("");
    setFormError("");
    setFormNotice("");
    setEditorTab("design");
    setShowFormModal(true);
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormNotice("");
    if (!String(form.name || "").trim() || String(form.name || "").trim().length < 2) {
      setEditorTab("info");
      notifyEditorError("Template name is required (at least 2 characters).");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug?.trim() || undefined,
        description: form.description,
        categoryId: form.categoryId || undefined,
        category: form.category,
        eventTypeIds: Array.isArray(form.eventTypeIds) ? form.eventTypeIds : [],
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
          groomImageUrl: form.groomImageUrl || null,
          brideImageUrl: form.brideImageUrl || null,
          borderStyle: form.borderStyle,
          openingStyle: form.openingStyle,
          entranceType: form.entranceType,
          decorativeEffect: form.decorativeEffect,
          animationSpeed: form.animationSpeed,
          musicUrl: form.musicUrl?.trim() || null,
          eventTitleKm: form.eventTitleKm?.trim() || null,
          eventTitleEn: form.eventTitleEn?.trim() || null,
          coupleKm: form.coupleKm?.trim() || null,
          coupleEn: form.coupleEn?.trim() || null,
          groomNameKm: form.groomNameKm?.trim() || null,
          groomNameEn: form.groomNameEn?.trim() || null,
          brideNameKm: form.brideNameKm?.trim() || null,
          brideNameEn: form.brideNameEn?.trim() || null,
          groomParentsKm: form.groomParentsKm?.trim() || null,
          groomParentsEn: form.groomParentsEn?.trim() || null,
          brideParentsKm: form.brideParentsKm?.trim() || null,
          brideParentsEn: form.brideParentsEn?.trim() || null,
          messageKm: form.messageKm?.trim() || null,
          messageEn: form.messageEn?.trim() || null,
          venueNameKm: form.venueNameKm?.trim() || null,
          venueNameEn: form.venueNameEn?.trim() || null,
          venueAddressKm: form.venueAddressKm?.trim() || null,
          venueAddressEn: form.venueAddressEn?.trim() || null,
          eventDate: form.eventDate?.trim() || null,
          startTime: form.startTime?.trim() || null,
          mapUrl: form.mapUrl?.trim() || null,
          mapQrImageUrl: form.mapQrImageUrl?.trim() || null,
          khqrUsdUrl: form.khqrUsdUrl?.trim() || null,
          khqrKhrUrl: form.khqrKhrUrl?.trim() || null,
          contactPhone: form.contactPhone?.trim() || null,
          contactTelegram: form.contactTelegram?.trim() || null,
          hostPrefixKm: form.hostPrefixKm?.trim() || null,
          hostPrefixEn: form.hostPrefixEn?.trim() || null,
          guestFallbackKm: form.guestFallbackKm?.trim() || null,
          guestFallbackEn: form.guestFallbackEn?.trim() || null,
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
      notifyEditorError(err.message || "Failed to save template changes.");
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
    setFormError("");
    setFormNotice("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest("/templates/upload-image", {
        method: "POST",
        body: fd,
      });
      setForm((f) => ({ ...f, coverImageUrl: res.data.url }));
      notifyEditorSuccess("Cover image uploaded.");
    } catch (err) {
      notifyEditorError(err.message || "Failed to upload cover image.");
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
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Total Templates", value: stats.total, bgColor: "#BE123C", icon: LayoutTemplate },
          { label: "Published", value: stats.published, bgColor: "#047857", icon: CheckCircle2 },
          { label: "Drafts", value: stats.draft, bgColor: "#C2410C", icon: FileEdit },
          { label: "Archived", value: stats.archived || 0, bgColor: "#334155", icon: Archive },
          { label: "Free", value: stats.free, bgColor: "#1D4ED8", icon: Gift },
          { label: "Premium", value: stats.premium, bgColor: "#7E22CE", icon: Crown },
        ].map(({ label, value, bgColor, icon }) => (
          <KpiCard key={label} label={label} value={value} bgColor={bgColor} icon={icon} />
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

                {Array.isArray(tpl.eventTypes) && tpl.eventTypes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {tpl.eventTypes.map((et) => (
                      <span
                        key={et.id}
                        className="rounded-md bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#344054]"
                      >
                        {et.nameEn}
                      </span>
                    ))}
                  </div>
                )}

                {tpl.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--color-text-body)]">
                    {tpl.description}
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-3">
                <div className="flex items-center gap-1.5">
                  {ADMIN_DEMO_ROUTES[tpl.slug] ? (
                    <Link
                      to={ADMIN_DEMO_ROUTES[tpl.slug]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold text-[var(--color-text)] transition hover:border-[#191919]"
                    >
                      <Eye size={13} /> Demo
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold text-[var(--color-text)] transition hover:border-[#191919]"
                    >
                      <Eye size={13} /> Demo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(tpl)}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-2.5 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {!tpl.isArchived ? (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(tpl.isPublished)}
                      aria-label={tpl.isPublished ? `Unpublish ${tpl.name}` : `Publish ${tpl.name}`}
                      title={tpl.isPublished ? "ON — Published (click to turn OFF)" : "OFF — Draft (click to turn ON)"}
                      onClick={() => handleTogglePublish(tpl)}
                      className={`relative inline-flex h-8 w-[64px] shrink-0 cursor-pointer items-center rounded-full p-1 shadow-inner transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00C853]/50 ${
                        tpl.isPublished ? "bg-[#00C853]" : "bg-[#E5E7EB]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none select-none text-[10px] font-extrabold tracking-wide transition-opacity duration-200 ${
                          tpl.isPublished
                            ? "ml-1.5 text-[#007B32] opacity-100"
                            : "ml-1.5 opacity-0"
                        }`}
                      >
                        ON
                      </span>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute right-2 select-none text-[10px] font-extrabold tracking-wide text-[#9CA3AF] transition-opacity duration-200 ${
                          tpl.isPublished ? "opacity-0" : "opacity-100"
                        }`}
                      >
                        OFF
                      </span>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-1 top-1 size-6 rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,0.2)] transition-transform duration-200 ease-out ${
                          tpl.isPublished ? "translate-x-[32px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-[#667085]">Archived</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDuplicateTemplate(tpl)}
                      title="Duplicate template as draft"
                      aria-label={`Duplicate ${tpl.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-[#191919] hover:text-[#191919]"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleArchive(tpl)}
                      title={tpl.isArchived ? "Restore to Drafts" : "Archive template"}
                      aria-label={tpl.isArchived ? `Restore ${tpl.name}` : `Archive ${tpl.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-[#191919] hover:text-[#191919]"
                    >
                      {tpl.isArchived ? <ArchiveRestore size={13} /> : <Archive size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tpl)}
                      title="Delete template"
                      aria-label={`Delete ${tpl.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Template Full-Screen Studio: Left Customize + Right Live Demo */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 flex h-screen w-screen flex-col overflow-hidden bg-white"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex h-full w-full flex-col overflow-hidden">
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-white px-5 py-3.5 sm:px-7">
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
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/60 px-3.5 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-white"
                aria-label="Close modal"
              >
                <X size={15} />
                <span>Close</span>
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(420px,44%)_1fr]">
              <form
                onSubmit={handleSaveTemplate}
                noValidate
                className="flex min-h-0 flex-col overflow-hidden border-r border-[var(--color-border)] bg-[var(--color-background)]/40"
              >
                {/* Clean 4-Tab Switcher */}
                <div className="grid grid-cols-4 gap-1 border-b border-[var(--color-border)] bg-white p-1.5">
                  {[
                    { id: "info", label: "Info", icon: Edit3 },
                    { id: "design", label: "Design", icon: Palette },
                    { id: "content", label: "KM / EN", icon: Globe },
                    { id: "effects", label: "Effects", icon: SlidersHorizontal },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = editorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setEditorTab(tab.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "bg-[var(--color-primary)] text-white shadow-xs"
                            : "text-[var(--color-text-secondary)] hover:bg-[var(--color-background)] hover:text-[var(--color-text)]"
                        }`}
                      >
                        <Icon size={13} />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Inline Error / Success Banner (always visible in full-screen editor) */}
                {(formError || formNotice) && (
                  <div className="shrink-0 px-4 pt-3">
                    {formError ? (
                      <div
                        role="alert"
                        className="flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                      >
                        <span className="break-words">{formError}</span>
                        <button
                          type="button"
                          onClick={() => setFormError("")}
                          aria-label="Dismiss error"
                          className="shrink-0 text-rose-500 hover:text-rose-800"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        role="status"
                        className="flex items-start justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
                      >
                        <span>{formNotice}</span>
                        <button
                          type="button"
                          onClick={() => setFormNotice("")}
                          aria-label="Dismiss message"
                          className="shrink-0 text-emerald-600 hover:text-emerald-900"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Scrollable Tab Content */}
                <div className="flex-1 space-y-4 overflow-y-auto p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {editorTab === "info" && (
                    <>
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
                            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                            Design Style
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

                      {eventTypes.length > 0 && (
                        <div>
                          <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                            Event Categories (for /templates filter)
                          </label>
                          <MultiCheckboxSelect
                            options={eventTypes.map((et) => ({
                              id: et.id,
                              label: et.nameEn,
                              sublabel: et.nameKm || "",
                            }))}
                            selectedIds={Array.isArray(form.eventTypeIds) ? form.eventTypeIds : []}
                            onChange={(nextIds) =>
                              setForm((f) => ({ ...f, eventTypeIds: nextIds }))
                            }
                            placeholder="Select event categories..."
                          />
                        </div>
                      )}

                      <div>
                        <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                          Template Slug (Engine Key)
                        </label>
                        <input
                          type="text"
                          value={form.slug}
                          onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                          placeholder="emerald-palace (leave blank to auto-generate)"
                          className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm font-mono"
                        />
                      </div>

                      <div>
                        <label className="type-label block uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          value={form.description}
                          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                          placeholder="Describe the aesthetic and ideal occasion..."
                          className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2 text-sm"
                        />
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
                            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm disabled:opacity-50"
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
                            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-5 rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                            className="size-4 accent-[var(--color-primary)]"
                          />
                          Featured on Homepage
                        </label>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.isPublished}
                            onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                            className="size-4 accent-[var(--color-primary)]"
                          />
                          Published on /templates
                        </label>
                      </div>
                    </>
                  )}

                  {editorTab === "design" && (
                    <>
                      {/* One-Tap Theme Presets */}
                      <div className="space-y-2 rounded-2xl border border-[var(--color-border)] bg-white p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                          Quick Color Presets
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {TEMPLATE_THEME_PRESETS.map((preset) => {
                            const active =
                              form.previewColor?.toLowerCase() === preset.primary.toLowerCase() &&
                              form.accentColor?.toLowerCase() === preset.accent.toLowerCase();
                            return (
                              <button
                                key={preset.name}
                                type="button"
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    previewColor: preset.primary,
                                    accentColor: preset.accent,
                                    backgroundColor: preset.bg,
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                  active
                                    ? "border-[var(--color-primary)] bg-[var(--color-background)] text-[var(--color-text)] shadow-xs"
                                    : "border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                                }`}
                              >
                                <span
                                  className="size-3 rounded-full border border-black/15"
                                  style={{ backgroundColor: preset.primary }}
                                />
                                <span
                                  className="size-3 -ml-2.5 rounded-full border border-white"
                                  style={{ backgroundColor: preset.accent }}
                                />
                                <span>{preset.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Primary / Accent / Background Colors with Hex Inputs */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {[
                          { key: "previewColor", label: "Primary" },
                          { key: "accentColor", label: "Accent" },
                          { key: "backgroundColor", label: "Background" },
                        ].map((field) => (
                          <div
                            key={field.key}
                            className="rounded-xl border border-[var(--color-border)] bg-white p-2.5"
                          >
                            <span className="block text-[11px] font-semibold text-[var(--color-text-muted)]">
                              {field.label}
                            </span>
                            <div className="mt-1.5 flex items-center gap-2">
                              <input
                                type="color"
                                value={form[field.key] || "#063F32"}
                                onChange={(e) =>
                                  setForm((f) => ({ ...f, [field.key]: e.target.value }))
                                }
                                className="size-8 shrink-0 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent p-0.5"
                              />
                              <input
                                type="text"
                                value={form[field.key] || ""}
                                onChange={(e) =>
                                  setForm((f) => ({ ...f, [field.key]: e.target.value }))
                                }
                                placeholder="#063F32"
                                className="w-full min-w-0 rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs font-mono uppercase text-[var(--color-text)]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Typography & Frame */}
                      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--color-border)] bg-white p-3.5 sm:grid-cols-3">
                        <div>
                          <label className="text-[11px] font-semibold text-[#667085]">Font Family</label>
                          <select
                            value={form.fontFamily}
                            onChange={(e) => setForm((f) => ({ ...f, fontFamily: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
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
                          <label className="text-[11px] font-semibold text-[#667085]">Frame Style</label>
                          <select
                            value={form.borderStyle}
                            onChange={(e) => setForm((f) => ({ ...f, borderStyle: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
                          >
                            <option value="classic">Classic</option>
                            <option value="double">Double Gold</option>
                            <option value="kbach">Khmer Kbach</option>
                            <option value="minimal">Minimal Clean</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-[#667085]">Background</label>
                          <select
                            value={form.backgroundStyle}
                            onChange={(e) => setForm((f) => ({ ...f, backgroundStyle: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
                          >
                            <option value="solid">Solid Color</option>
                            <option value="gradient">Soft Gradient</option>
                            <option value="pattern">Kbach Pattern</option>
                            <option value="image">Full Image</option>
                          </select>
                        </div>
                      </div>

                      {/* Cover & Reveal Photos (Clear Labels + Thumbnails + Uploads) */}
                      <div className="space-y-3.5 rounded-2xl border border-[var(--color-border)] bg-white p-3.5">
                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                            Before-Open Cover Photo (Cameo Portrait)
                          </label>
                          <div className="mt-1.5 flex items-center gap-3">
                            {form.coverImageUrl ? (
                              <img
                                src={form.coverImageUrl}
                                alt="Cover preview"
                                className="h-14 w-12 shrink-0 rounded-lg border border-[var(--color-border)] object-cover"
                              />
                            ) : null}
                            <div className="flex flex-1 gap-2">
                              <input
                                type="url"
                                value={form.coverImageUrl}
                                onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                                placeholder="Paste image URL or upload..."
                                className="w-full min-w-0 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                              />
                              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]">
                                <ImagePlus size={14} />
                                {uploadingCover ? "..." : "Upload"}
                                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-[var(--color-border)] pt-3">
                          <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                            Open Invite Background Photo (Optional)
                          </label>
                          <div className="mt-1.5 flex items-center gap-3">
                            {form.backgroundImageUrl ? (
                              <img
                                src={form.backgroundImageUrl}
                                alt="Background preview"
                                className="h-14 w-12 shrink-0 rounded-lg border border-[var(--color-border)] object-cover"
                              />
                            ) : null}
                            <div className="flex flex-1 gap-2">
                              <input
                                type="url"
                                value={form.backgroundImageUrl}
                                onChange={(e) => setForm((f) => ({ ...f, backgroundImageUrl: e.target.value }))}
                                placeholder="Paste backdrop URL or upload..."
                                className="w-full min-w-0 rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs"
                              />
                              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-[11px] font-semibold text-[#191919] hover:border-[var(--color-primary)]">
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
                                      notifyEditorSuccess("Background image uploaded.");
                                    } catch (err) {
                                      notifyEditorError(err.message || "Failed to upload background image.");
                                    }
                                  }}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-[var(--color-border)] pt-3">
                          <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                            Couple Portraits (Groom / Boy & Bride / Girl)
                          </label>
                          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {[
                              { key: "groomImageUrl", label: "Groom (Boy) Photo" },
                              { key: "brideImageUrl", label: "Bride (Girl) Photo" },
                            ].map((portrait) => (
                              <div
                                key={portrait.key}
                                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/40 p-2.5"
                              >
                                <span className="block text-[11px] font-semibold text-[#667085]">
                                  {portrait.label}
                                </span>
                                <div className="mt-1.5 flex items-center gap-2">
                                  {form[portrait.key] ? (
                                    <img
                                      src={form[portrait.key]}
                                      alt={portrait.label}
                                      className="h-12 w-10 shrink-0 rounded-md border border-[var(--color-border)] object-cover"
                                    />
                                  ) : null}
                                  <input
                                    type="url"
                                    value={form[portrait.key] || ""}
                                    onChange={(e) =>
                                      setForm((f) => ({ ...f, [portrait.key]: e.target.value }))
                                    }
                                    placeholder="Paste URL..."
                                    className="w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-xs"
                                  />
                                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]">
                                    <ImagePlus size={12} />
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
                                          setForm((f) => ({ ...f, [portrait.key]: res.data.url }));
                                          notifyEditorSuccess(`${portrait.label} uploaded.`);
                                        } catch (err) {
                                          notifyEditorError(err.message || `Failed to upload ${portrait.label}.`);
                                        } finally {
                                          event.target.value = "";
                                        }
                                      }}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-[var(--color-border)] pt-3">
                          <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                            Open Invite / Memory Photos ({form.previewImages.length})
                          </label>
                          <div className="mt-1.5 flex gap-2">
                            <input
                              type="url"
                              value={newPreviewUrl}
                              onChange={(e) => setNewPreviewUrl(e.target.value)}
                              placeholder="Paste memory photo URL..."
                              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                            <button
                              type="button"
                              onClick={handleAddPreviewImage}
                              className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--color-background)]"
                            >
                              Add
                            </button>
                            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]">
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
                                    setForm((f) => ({
                                      ...f,
                                      previewImages: [...f.previewImages, { url: res.data.url, caption: "" }],
                                    }));
                                    notifyEditorSuccess("Memory photo uploaded.");
                                  } catch (err) {
                                    notifyEditorError(err.message || "Failed to upload memory photo.");
                                  } finally {
                                    event.target.value = "";
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                          {form.previewImages.length > 0 && (
                            <div className="mt-2.5 grid grid-cols-4 gap-2">
                              {form.previewImages.map((img, i) => (
                                <div key={`${img.url}-${i}`} className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-[var(--color-border)]">
                                  <img
                                    src={img.url}
                                    alt={`Memory ${i + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setForm((f) => ({
                                        ...f,
                                        previewImages: f.previewImages.filter((_, idx) => idx !== i),
                                      }))
                                    }
                                    aria-label={`Remove memory photo ${i + 1}`}
                                    className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/65 text-white hover:bg-rose-600"
                                  >
                                    <X size={11} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {editorTab === "content" && (
                    <div
                      className="space-y-3.5"
                      style={{ fontFamily: '"Kantumruy Pro", "Battambang", "Inter", sans-serif' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] px-3.5 py-2.5">
                        <p className="text-[11px] leading-relaxed text-[#475467]">
                          Pre-filled with live demo text. Edit any field to update both the preview and published template.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const demo = sampleEmeraldPalaceData;
                            setForm((f) => ({
                              ...f,
                              eventTitleKm: demo.eventTitleKm || "",
                              eventTitleEn: demo.eventTitleEn || "",
                              coupleKm: demo.coupleKm || "",
                              coupleEn: demo.coupleEn || "",
                              groomNameKm: demo.groomNameKm || "",
                              groomNameEn: demo.groomNameEn || "",
                              brideNameKm: demo.brideNameKm || "",
                              brideNameEn: demo.brideNameEn || "",
                              groomParentsKm: demo.groomParentsKm || "",
                              groomParentsEn: demo.groomParentsEn || "",
                              brideParentsKm: demo.brideParentsKm || "",
                              brideParentsEn: demo.brideParentsEn || "",
                              messageKm: demo.messageKm || "",
                              messageEn: demo.messageEn || "",
                              venueNameKm: demo.venueNameKm || "",
                              venueNameEn: demo.venueNameEn || "",
                              venueAddressKm: demo.venueAddressKm || "",
                              venueAddressEn: demo.venueAddressEn || "",
                              eventDate: demo.eventDate || "",
                              startTime: demo.startTime || "",
                              mapUrl: demo.mapUrl || "",
                              contactPhone: demo.contactPhone || "",
                              contactTelegram: demo.contactTelegram || "",
                              hostPrefixKm: demo.hostPrefixKm || "សូមគោរពអញ្ជើញ",
                              hostPrefixEn: demo.hostPrefixEn || "Cordially Inviting",
                              guestFallbackKm: "ភ្ញៀវកិត្តិយស",
                              guestFallbackEn: "Honored Guest",
                            }));
                            notifyEditorSuccess("Demo content restored in the editor. Click Save to apply.");
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D0D5DD] bg-white px-3 py-1 text-[11px] font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                        >
                          <RotateCcw size={12} />
                          <span>Reset to Demo</span>
                        </button>
                      </div>

                      {/* Event Title & Couple Names */}
                      <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-white p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                          Title & Couple Names
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Event Title (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.eventTitleKm}
                              onChange={(e) => setForm((f) => ({ ...f, eventTitleKm: e.target.value }))}
                              placeholder="សិរីមង្គលអាពាហ៍ពិពាហ៍"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Event Title (EN)</label>
                            <input
                              type="text"
                              value={form.eventTitleEn}
                              onChange={(e) => setForm((f) => ({ ...f, eventTitleEn: e.target.value }))}
                              placeholder="Royal Wedding Invitation"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Couple Display (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.coupleKm}
                              onChange={(e) => setForm((f) => ({ ...f, coupleKm: e.target.value }))}
                              placeholder="ឧត្តម និង សុវណ្ណ"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Couple Display (EN)</label>
                            <input
                              type="text"
                              value={form.coupleEn}
                              onChange={(e) => setForm((f) => ({ ...f, coupleEn: e.target.value }))}
                              placeholder="Odom & Sowon"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Groom Name (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.groomNameKm}
                              onChange={(e) => setForm((f) => ({ ...f, groomNameKm: e.target.value }))}
                              placeholder="ឧត្តម"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Groom Name (EN)</label>
                            <input
                              type="text"
                              value={form.groomNameEn}
                              onChange={(e) => setForm((f) => ({ ...f, groomNameEn: e.target.value }))}
                              placeholder="Odom"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Bride Name (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.brideNameKm}
                              onChange={(e) => setForm((f) => ({ ...f, brideNameKm: e.target.value }))}
                              placeholder="សុវណ្ណ"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Bride Name (EN)</label>
                            <input
                              type="text"
                              value={form.brideNameEn}
                              onChange={(e) => setForm((f) => ({ ...f, brideNameEn: e.target.value }))}
                              placeholder="Sowon"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Parents & Greeting */}
                      <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-white p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                          Parents & Invitation Message
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Groom Parents (ខ្មែរ)</label>
                            <textarea
                              rows={2}
                              value={form.groomParentsKm}
                              onChange={(e) => setForm((f) => ({ ...f, groomParentsKm: e.target.value }))}
                              placeholder={"លោក គឹម សុខា\nលោកស្រី មាស ចន្ទ្រា"}
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Groom Parents (EN)</label>
                            <textarea
                              rows={2}
                              value={form.groomParentsEn}
                              onChange={(e) => setForm((f) => ({ ...f, groomParentsEn: e.target.value }))}
                              placeholder={"Mr. Sokha Kim\nMrs. Chantrea Meas"}
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Bride Parents (ខ្មែរ)</label>
                            <textarea
                              rows={2}
                              value={form.brideParentsKm}
                              onChange={(e) => setForm((f) => ({ ...f, brideParentsKm: e.target.value }))}
                              placeholder={"លោក លី ដារ៉ា\nលោកស្រី សុខ ម៉ាលី"}
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Bride Parents (EN)</label>
                            <textarea
                              rows={2}
                              value={form.brideParentsEn}
                              onChange={(e) => setForm((f) => ({ ...f, brideParentsEn: e.target.value }))}
                              placeholder={"Mr. Dara Ly\nMrs. Mali Sok"}
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold text-[#667085]">Greeting Message (ខ្មែរ)</label>
                            <textarea
                              rows={3}
                              value={form.messageKm}
                              onChange={(e) => setForm((f) => ({ ...f, messageKm: e.target.value }))}
                              placeholder="ឯកឧត្តម លោកឧកញ៉ា..."
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold text-[#667085]">Greeting Message (EN)</label>
                            <textarea
                              rows={2}
                              value={form.messageEn}
                              onChange={(e) => setForm((f) => ({ ...f, messageEn: e.target.value }))}
                              placeholder="With hearts full of gratitude and joy..."
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Date, Venue & Host Contact */}
                      <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-white p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                          Date, Venue & Contact
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Default Event Date</label>
                            <input
                              type="date"
                              value={form.eventDate ? String(form.eventDate).slice(0, 10) : ""}
                              onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Start Time</label>
                            <input
                              type="text"
                              value={form.startTime}
                              onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                              placeholder="05:00 PM"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Venue Name (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.venueNameKm}
                              onChange={(e) => setForm((f) => ({ ...f, venueNameKm: e.target.value }))}
                              placeholder="សាលមហោស្រពកោះពេជ្រ"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Venue Name (EN)</label>
                            <input
                              type="text"
                              value={form.venueNameEn}
                              onChange={(e) => setForm((f) => ({ ...f, venueNameEn: e.target.value }))}
                              placeholder="Emerald Grand Ballroom"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Address (ខ្មែរ)</label>
                            <input
                              type="text"
                              value={form.venueAddressKm}
                              onChange={(e) => setForm((f) => ({ ...f, venueAddressKm: e.target.value }))}
                              placeholder="កោះពេជ្រ រាជធានីភ្នំពេញ"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Address (EN)</label>
                            <input
                              type="text"
                              value={form.venueAddressEn}
                              onChange={(e) => setForm((f) => ({ ...f, venueAddressEn: e.target.value }))}
                              placeholder="Koh Pich, Phnom Penh"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold text-[#667085]">Google Maps URL</label>
                            <input
                              type="url"
                              value={form.mapUrl}
                              onChange={(e) => setForm((f) => ({ ...f, mapUrl: e.target.value }))}
                              placeholder="https://maps.google.com/?q=..."
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold text-[#667085]">
                              Map QR Image (Optional)
                            </label>
                            <div className="mt-1 flex items-center gap-2">
                              <input
                                type="url"
                                value={form.mapQrImageUrl}
                                onChange={(e) => setForm((f) => ({ ...f, mapQrImageUrl: e.target.value }))}
                                placeholder="https://... or upload QR image"
                                className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                              />
                              <label className={`inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition ${uploadingMapQr ? "cursor-wait opacity-60" : "cursor-pointer hover:border-[#E52D43] hover:text-[#E52D43]"}`}>
                                <ImagePlus size={13} />
                                <span>{uploadingMapQr ? "Uploading..." : "Upload"}</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif"
                                  disabled={uploadingMapQr}
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    await handleUploadQrImage(file, "mapQrImageUrl", "Map QR image", setUploadingMapQr);
                                    e.target.value = "";
                                  }}
                                />
                              </label>
                              {form.mapQrImageUrl && (
                                <button
                                  type="button"
                                  onClick={() => setForm((f) => ({ ...f, mapQrImageUrl: "" }))}
                                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--color-border)] text-[#667085] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                                  aria-label="Remove Map QR image"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                            {form.mapQrImageUrl && (
                              <div className="mt-2 inline-flex rounded-xl border border-[var(--color-border)] bg-white p-1.5">
                                <img
                                  src={form.mapQrImageUrl}
                                  alt="Map QR preview"
                                  className="h-20 w-20 rounded-lg object-contain"
                                />
                              </div>
                            )}
                          </div>
                          {[
                            { field: "khqrUsdUrl", label: "KHQR Gift QR — USD (Optional)", busy: uploadingKhqrUsd, setBusy: setUploadingKhqrUsd },
                            { field: "khqrKhrUrl", label: "KHQR Gift QR — KHR / រៀល (Optional)", busy: uploadingKhqrKhr, setBusy: setUploadingKhqrKhr },
                          ].map((qr) => (
                            <div key={qr.field} className="sm:col-span-2">
                              <label className="text-[11px] font-semibold text-[#667085]">
                                {qr.label}
                              </label>
                              <div className="mt-1 flex items-center gap-2">
                                <input
                                  type="url"
                                  value={form[qr.field]}
                                  onChange={(e) => setForm((f) => ({ ...f, [qr.field]: e.target.value }))}
                                  placeholder="https://... or upload KHQR image"
                                  className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                                />
                                <label className={`inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-semibold text-[#344054] transition ${qr.busy ? "cursor-wait opacity-60" : "cursor-pointer hover:border-[#E52D43] hover:text-[#E52D43]"}`}>
                                  <ImagePlus size={13} />
                                  <span>{qr.busy ? "Uploading..." : "Upload"}</span>
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    disabled={qr.busy}
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      await handleUploadQrImage(file, qr.field, qr.label, qr.setBusy);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                                {form[qr.field] && (
                                  <button
                                    type="button"
                                    onClick={() => setForm((f) => ({ ...f, [qr.field]: "" }))}
                                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--color-border)] text-[#667085] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                                    aria-label={`Remove ${qr.label}`}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                              {form[qr.field] && (
                                <div className="mt-2 inline-flex rounded-xl border border-[var(--color-border)] bg-white p-1.5">
                                  <img
                                    src={form[qr.field]}
                                    alt={`${qr.label} preview`}
                                    className="h-20 w-20 rounded-lg object-contain"
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Host Phone</label>
                            <input
                              type="tel"
                              value={form.contactPhone}
                              onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
                              placeholder="+855 12 345 678"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Host Telegram</label>
                            <input
                              type="text"
                              value={form.contactTelegram}
                              onChange={(e) => setForm((f) => ({ ...f, contactTelegram: e.target.value }))}
                              placeholder="@odom_sowon"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                          Guest Invite Greeting &amp; Default Name
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Greeting (KM)</label>
                            <input
                              type="text"
                              value={form.hostPrefixKm}
                              onChange={(e) => setForm((f) => ({ ...f, hostPrefixKm: e.target.value }))}
                              placeholder="សូមគោរពអញ្ជើញ"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Greeting (EN)</label>
                            <input
                              type="text"
                              value={form.hostPrefixEn}
                              onChange={(e) => setForm((f) => ({ ...f, hostPrefixEn: e.target.value }))}
                              placeholder="Cordially Inviting"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Default Guest Name (KM)</label>
                            <input
                              type="text"
                              value={form.guestFallbackKm}
                              onChange={(e) => setForm((f) => ({ ...f, guestFallbackKm: e.target.value }))}
                              placeholder="ភ្ញៀវកិត្តិយស"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-[#667085]">Default Guest Name (EN)</label>
                            <input
                              type="text"
                              value={form.guestFallbackEn}
                              onChange={(e) => setForm((f) => ({ ...f, guestFallbackEn: e.target.value }))}
                              placeholder="Honored Guest"
                              className="mt-1 w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {editorTab === "effects" && (
                    <div className="space-y-4">
                    <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                        <Sparkles size={12} /> Default Animation & Effects
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

                    {/* Default Background Song / Music Upload */}
                    <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-white p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-primary-dark)]">
                        <Music size={12} /> Default Background Song (MP3 / M4A / WAV)
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={form.musicUrl}
                          onChange={(e) => setForm((f) => ({ ...f, musicUrl: e.target.value }))}
                          placeholder="Paste audio URL or upload MP3..."
                          className="w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-xs"
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]">
                          <Music size={13} />
                          <span>{uploadingAudio ? "Uploading..." : "Upload"}</span>
                          <input
                            type="file"
                            accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                            disabled={uploadingAudio}
                            onChange={async (event) => {
                              const file = event.target.files?.[0];
                              if (!file) return;
                              if (file.size > 15 * 1024 * 1024) {
                                onError?.("Audio file must be 15 MB or smaller.");
                                event.target.value = "";
                                return;
                              }
                              setUploadingAudio(true);
                              try {
                                const fd = new FormData();
                                fd.append("file", file);
                                const res = await apiRequest("/templates/upload-audio", {
                                  method: "POST",
                                  body: fd,
                                });
                                setForm((f) => ({ ...f, musicUrl: res.data.url }));
                                setAudioLibrary((prev) => [
                                  {
                                    id: res.data.objectKey || res.data.url,
                                    url: res.data.url,
                                    fileName: res.data.fileName || file.name,
                                    objectKey: res.data.objectKey || null,
                                    sizeBytes: file.size || 0,
                                    source: "upload",
                                  },
                                  ...prev.filter((item) => item.url !== res.data.url),
                                ]);
                                notifyEditorSuccess("Background song uploaded.");
                              } catch (err) {
                                notifyEditorError(err.message || "Failed to upload song.");
                              } finally {
                                setUploadingAudio(false);
                                event.target.value = "";
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {form.musicUrl && (
                        <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/50 p-2.5">
                          <audio
                            controls
                            preload="none"
                            src={form.musicUrl}
                            className="h-9 w-full"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, musicUrl: "" }))}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
                          >
                            <X size={12} /> Remove song
                          </button>
                        </div>
                      )}
                      {audioLibrary.length > 0 || loadingAudioLibrary ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold text-[var(--color-text-secondary)]">
                              Select from uploaded songs
                            </p>
                            {loadingAudioLibrary && (
                              <span className="text-[10px] text-[var(--color-text-muted)]">Loading...</span>
                            )}
                          </div>
                          <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/40 p-1.5">
                            {audioLibrary.map((song) => {
                              const selected = form.musicUrl === song.url;
                              return (
                                <button
                                  key={song.id || song.url}
                                  type="button"
                                  onClick={() => setForm((f) => ({ ...f, musicUrl: song.url }))}
                                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                                    selected
                                      ? "bg-[var(--color-primary)] text-white"
                                      : "bg-white text-[var(--color-text)] hover:bg-[var(--color-background)]"
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    <Music size={12} className="shrink-0 opacity-80" />
                                    <span className="truncate font-medium">{song.fileName}</span>
                                  </span>
                                  {selected && <Check size={13} className="shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        Max 15 MB. Guests hear the song automatically after opening the invitation.
                      </p>
                    </div>
                    </div>
                  )}
                </div>

                {/* Sticky Save Bar */}
                <div className="border-t border-[var(--color-border)] bg-white p-3.5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="type-nav w-full rounded-full bg-[var(--color-primary)] py-2.5 font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : form.id ? "Save Template Changes" : "Create Template"}
                  </button>
                </div>
              </form>

              {/* RIGHT: Full-Height Live Demo */}
              <div className="flex min-h-0 flex-col overflow-hidden bg-[var(--color-background)]/65">
                <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-white px-5 py-2.5">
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

                <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-4">
                  <div className="mx-auto h-full max-h-[760px] w-full max-w-[390px] overflow-y-auto rounded-[28px] border-[6px] border-[#1F2421] bg-white shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                      data={{
                        ...sampleEmeraldPalaceData,
                        primaryColor: form.previewColor || "#063F32",
                        accentColor: form.accentColor || "#C5A45B",
                        eventTitleKm: form.eventTitleKm || sampleEmeraldPalaceData.eventTitleKm,
                        eventTitleEn: form.eventTitleEn || sampleEmeraldPalaceData.eventTitleEn,
                        coupleKm: form.coupleKm || sampleEmeraldPalaceData.coupleKm,
                        coupleEn: form.coupleEn || sampleEmeraldPalaceData.coupleEn,
                        groomNameKm: form.groomNameKm || sampleEmeraldPalaceData.groomNameKm,
                        groomNameEn: form.groomNameEn || sampleEmeraldPalaceData.groomNameEn,
                        brideNameKm: form.brideNameKm || sampleEmeraldPalaceData.brideNameKm,
                        brideNameEn: form.brideNameEn || sampleEmeraldPalaceData.brideNameEn,
                        groomParentsKm: form.groomParentsKm || sampleEmeraldPalaceData.groomParentsKm,
                        groomParentsEn: form.groomParentsEn || sampleEmeraldPalaceData.groomParentsEn,
                        brideParentsKm: form.brideParentsKm || sampleEmeraldPalaceData.brideParentsKm,
                        brideParentsEn: form.brideParentsEn || sampleEmeraldPalaceData.brideParentsEn,
                        messageKm: form.messageKm || sampleEmeraldPalaceData.messageKm,
                        messageEn: form.messageEn || sampleEmeraldPalaceData.messageEn,
                        venueNameKm: form.venueNameKm || sampleEmeraldPalaceData.venueNameKm,
                        venueNameEn: form.venueNameEn || sampleEmeraldPalaceData.venueNameEn,
                        venueAddressKm: form.venueAddressKm || sampleEmeraldPalaceData.venueAddressKm,
                        venueAddressEn: form.venueAddressEn || sampleEmeraldPalaceData.venueAddressEn,
                        eventDate: form.eventDate || sampleEmeraldPalaceData.eventDate,
                        startTime: form.startTime || sampleEmeraldPalaceData.startTime,
                        mapUrl: form.mapUrl || sampleEmeraldPalaceData.mapUrl,
                        mapQrImageUrl: form.mapQrImageUrl || "",
                        khqrUsdUrl: form.khqrUsdUrl || "",
                        khqrKhrUrl: form.khqrKhrUrl || "",
                        contactPhone: form.contactPhone || sampleEmeraldPalaceData.contactPhone,
                        contactTelegram: form.contactTelegram || sampleEmeraldPalaceData.contactTelegram,
                        hostPrefixKm: form.hostPrefixKm || sampleEmeraldPalaceData.hostPrefixKm,
                        hostPrefixEn: form.hostPrefixEn || sampleEmeraldPalaceData.hostPrefixEn,
                        guestFallbackKm: form.guestFallbackKm || undefined,
                        guestFallbackEn: form.guestFallbackEn || undefined,
                        coverImageUrl:
                          form.coverImageUrl || sampleEmeraldPalaceData.coverImageUrl,
                        groomImageUrl: form.groomImageUrl || undefined,
                        brideImageUrl: form.brideImageUrl || undefined,
                        gallery:
                          form.previewImages.length > 0
                            ? form.previewImages.map((img, i) => ({
                                id: `admin-prev-${i}`,
                                url: img.url,
                                caption: img.caption || `Memory ${i + 1}`,
                              }))
                            : sampleEmeraldPalaceData.gallery,
                      }}
                      musicUrl={form.musicUrl || ""}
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
