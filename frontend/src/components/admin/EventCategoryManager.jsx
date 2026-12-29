import {
  Baby,
  Building2,
  Cake,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Gem,
  Gift,
  GraduationCap,
  GripVertical,
  Heart,
  Layers,
  LayoutGrid,
  List,
  MoreVertical,
  Palette,
  PartyPopper,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import KpiCard from "../ui/KpiCard";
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

const ICON_OPTIONS = [
  { id: "Sparkles", label: "Sparkles", Icon: Sparkles },
  { id: "Heart", label: "Wedding", Icon: Heart },
  { id: "Gem", label: "Engagement", Icon: Gem },
  { id: "Cake", label: "Birthday", Icon: Cake },
  { id: "Baby", label: "Baby Shower", Icon: Baby },
  { id: "CalendarHeart", label: "Anniversary", Icon: CalendarHeart },
  { id: "PartyPopper", label: "Party", Icon: PartyPopper },
  { id: "Crown", label: "Royal", Icon: Crown },
  { id: "GraduationCap", label: "Graduation", Icon: GraduationCap },
  { id: "Building2", label: "Corporate", Icon: Building2 },
  { id: "Gift", label: "Celebration", Icon: Gift },
  { id: "Star", label: "Special", Icon: Star },
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((o) => [o.id, o.Icon]));

const EMPTY_FORM = {
  slug: "",
  nameEn: "",
  nameKm: "",
  description: "",
  icon: "Sparkles",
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

function CategoryActionMenu({ cat, onEdit, onView, onDuplicate, onToggleActive, onDelete }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={`Actions for ${cat.nameEn}`}
        className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
      >
        <MoreVertical size={15} />
      </button>

      {open && (
        <div
          className="absolute right-0 z-30 mt-1.5 w-44 overflow-hidden rounded-xl border border-[#EAECF0] bg-white py-1 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEdit(cat);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#191919] hover:bg-[#F7F8FA]"
          >
            <Edit3 size={13} className="text-[#667085]" /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onView(cat);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#191919] hover:bg-[#F7F8FA]"
          >
            <Eye size={13} className="text-[#667085]" /> View Details
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDuplicate(cat);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#191919] hover:bg-[#F7F8FA]"
          >
            <Copy size={13} className="text-[#667085]" /> Duplicate
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onToggleActive(cat);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#191919] hover:bg-[#F7F8FA]"
          >
            {cat.isActive ? (
              <>
                <EyeOff size={13} className="text-amber-600" /> Deactivate
              </>
            ) : (
              <>
                <Eye size={13} className="text-emerald-600" /> Activate
              </>
            )}
          </button>
          <div className="my-1 border-t border-[#EAECF0]" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete(cat);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

function EventCategoryManager({ onSuccess, onError }) {
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("order_asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkWorking, setBulkWorking] = useState(false);

  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const [reordering, setReordering] = useState(false);

  const [showDrawer, setShowDrawer] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [detailTarget, setDetailTarget] = useState(null);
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
    const totalLinkedTemplates = categories.reduce(
      (sum, c) => sum + (c.recommendedTemplates?.length || 0),
      0
    );
    return {
      total: categories.length,
      active,
      inactive: categories.length - active,
      totalEvents,
      totalLinkedTemplates,
    };
  }, [categories]);

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "ALL" || sortBy !== "order_asc";
  const canDragReorder = sortBy === "order_asc" && !search.trim() && statusFilter === "ALL";

  const processedCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = categories.filter((cat) => {
      if (statusFilter === "ACTIVE" && !cat.isActive) return false;
      if (statusFilter === "INACTIVE" && cat.isActive) return false;
      if (q) {
        const hay = [cat.nameEn, cat.nameKm, cat.slug, cat.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return (a.nameEn || "").localeCompare(b.nameEn || "");
        case "name_desc":
          return (b.nameEn || "").localeCompare(a.nameEn || "");
        case "date_desc":
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case "date_asc":
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case "order_desc":
          return (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
        case "order_asc":
        default:
          return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      }
    });
    return sorted;
  }, [categories, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(processedCategories.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sortBy, pageSize, viewMode]);

  const paginatedCategories = useMemo(() => {
    if (viewMode === "grid") return processedCategories;
    const start = (safePage - 1) * pageSize;
    return processedCategories.slice(start, start + pageSize);
  }, [processedCategories, viewMode, safePage, pageSize]);

  const visibleIds = useMemo(() => paginatedCategories.map((c) => c.id), [paginatedCategories]);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setSortBy("order_asc");
  };

  const openCreate = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm({ ...EMPTY_FORM, sortOrder: categories.length + 1 });
    setShowDrawer(true);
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
      icon: cat.icon || "Sparkles",
      coverImageUrl: cat.coverImageUrl || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive ?? true,
      recommendedTemplateIds: (cat.recommendedTemplates || []).map((t) => t.id),
      recommendedSections: {
        ...EMPTY_FORM.recommendedSections,
        ...(preset.recommendedSections || {}),
      },
      primaryColor: firstPalette.primary || "#E52D43",
      accentColor: firstPalette.accent || "#C6A66B",
      sampleImageUrl: preset.sampleImages?.[0]?.url || "",
    });
    setShowDrawer(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nameEn.trim() || !form.slug.trim()) {
      onError?.("English name and slug are required.");
      return;
    }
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
                {
                  url: form.sampleImageUrl.trim(),
                  caption: `${form.nameEn} sample`,
                  isSample: true,
                },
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
        icon: form.icon || "Sparkles",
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
      setShowDrawer(false);
      await loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (cat) => {
    try {
      const suffix = Math.random().toString(36).slice(2, 6);
      await apiRequest("/admin/event-types", {
        method: "POST",
        body: JSON.stringify({
          slug: `${cat.slug}-copy-${suffix}`,
          nameEn: `${cat.nameEn} (Copy)`,
          nameKm: cat.nameKm ? `${cat.nameKm} (ចម្លង)` : "",
          description: cat.description || "",
          icon: cat.icon || "Sparkles",
          coverImageUrl: cat.coverImageUrl || "",
          sortOrder: categories.length + 1,
          isActive: false,
          presetJson: cat.presetJson || null,
          recommendedTemplateIds: (cat.recommendedTemplates || []).map((t) => t.id),
        }),
      });
      onSuccess?.(`Duplicated "${cat.nameEn}" as inactive draft.`);
      await loadData();
    } catch (err) {
      onError?.(err.message || "Failed to duplicate category");
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await apiRequest(`/admin/event-types/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      onSuccess?.(`${cat.nameEn} ${!cat.isActive ? "activated" : "deactivated"}.`);
      await loadData();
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
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatus = async (nextActive) => {
    if (selectedIds.length === 0) return;
    setBulkWorking(true);
    try {
      await Promise.all(
        selectedIds.map((id) =>
          apiRequest(`/admin/event-types/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ isActive: nextActive }),
          })
        )
      );
      onSuccess?.(
        `${selectedIds.length} ${selectedIds.length === 1 ? "category" : "categories"} ${
          nextActive ? "activated" : "deactivated"
        }.`
      );
      setSelectedIds([]);
      await loadData();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBulkWorking(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkWorking(true);
    const failed = [];
    for (const id of selectedIds) {
      try {
        await apiRequest(`/admin/event-types/${id}`, { method: "DELETE" });
      } catch {
        const cat = categories.find((c) => c.id === id);
        failed.push(cat?.nameEn || id);
      }
    }
    if (failed.length > 0) {
      onError?.(
        `Could not delete: ${failed.join(", ")} (linked events exist — deactivate instead).`
      );
    } else {
      onSuccess?.(`Deleted ${selectedIds.length} categories.`);
    }
    setSelectedIds([]);
    setBulkWorking(false);
    await loadData();
  };

  const handleDropReorder = async (targetId) => {
    if (!canDragReorder || !draggingId || draggingId === targetId) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }

    const ordered = [...processedCategories];
    const fromIdx = ordered.findIndex((c) => c.id === draggingId);
    const toIdx = ordered.findIndex((c) => c.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = ordered.splice(fromIdx, 1);
    ordered.splice(toIdx, 0, moved);

    const updatedList = ordered.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    setCategories(updatedList);
    setDraggingId(null);
    setDragOverId(null);

    setReordering(true);
    try {
      await Promise.all(
        updatedList.map((item) =>
          apiRequest(`/admin/event-types/${item.id}`, {
            method: "PATCH",
            body: JSON.stringify({ sortOrder: item.sortOrder }),
          })
        )
      );
      onSuccess?.("Display order saved.");
    } catch (err) {
      onError?.(err.message || "Failed to save new display order");
      await loadData();
    } finally {
      setReordering(false);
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

  const toggleColumnSort = (field) => {
    if (field === "name") {
      setSortBy((s) => (s === "name_asc" ? "name_desc" : "name_asc"));
    } else if (field === "order") {
      setSortBy((s) => (s === "order_asc" ? "order_desc" : "order_asc"));
    } else if (field === "date") {
      setSortBy((s) => (s === "date_desc" ? "date_asc" : "date_desc"));
    }
  };

  const enabledSectionsCount = Object.values(form.recommendedSections || {}).filter(Boolean).length;

  return (
    <div className="space-y-3">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-[-0.02em] text-[#191919]">
            Event Categories
          </h2>
          <p className="mt-0.5 text-sm text-[#667085]">
            Manage event types and organize invitation categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#C91F35]"
        >
          <Plus size={15} />
          Add Category
        </button>
      </div>

      {/* Category Statistics */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="Total Categories" value={stats.total} icon={Layers} />
        <KpiCard
          label="Active"
          value={stats.active}
          icon={Eye}
          valueClass="text-emerald-700"
          iconClass="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Inactive"
          value={stats.inactive}
          icon={EyeOff}
          valueClass="text-amber-700"
          iconClass="bg-amber-50 text-amber-600"
        />
        <KpiCard
          label="Linked Events"
          value={stats.totalEvents}
          icon={CalendarHeart}
          valueClass="text-[#E52D43]"
          iconClass="bg-[#FFF0F1] text-[#E52D43]"
        />
      </div>

      {/* Search, Filter, Sort & Grid/List Toggle */}
      <div className="flex flex-col gap-2 rounded-xl border border-[#EAECF0] bg-white p-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search English name, Khmer name, or slug..."
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-[#F7F8FA]/60 pl-9 pr-3 text-xs text-[#191919] placeholder:text-[#667085] focus:border-[#E52D43] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Status ({stats.total})</option>
            <option value="ACTIVE">Active ({stats.active})</option>
            <option value="INACTIVE">Inactive ({stats.inactive})</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort categories"
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="order_asc">Display Order (Low → High)</option>
            <option value="order_desc">Display Order (High → Low)</option>
            <option value="name_asc">Name (A → Z)</option>
            <option value="name_desc">Name (Z → A)</option>
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#EAECF0] px-2.5 text-xs font-semibold text-[#667085] hover:bg-[#F7F8FA] hover:text-[#191919]"
            >
              <RotateCcw size={12} /> Clear
            </button>
          )}

          {/* Grid / List Toggle */}
          <div className="inline-flex h-9 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid View"
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition ${
                viewMode === "grid"
                  ? "bg-white text-[#191919] shadow-xs"
                  : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              <LayoutGrid size={14} />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-white text-[#191919] shadow-xs"
                  : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              <List size={14} />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drag & Drop Hint */}
      {canDragReorder && processedCategories.length > 1 && (
        <div className="flex items-center justify-between text-[11px] text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <GripVertical size={13} />
            Drag and drop {viewMode === "grid" ? "cards" : "rows"} to reorder display order.
          </span>
          {reordering && <span className="font-semibold text-[#E52D43]">Saving order...</span>}
        </div>
      )}

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E52D43]/25 bg-[#FFF0F1] px-4 py-2.5">
          <span className="text-xs font-semibold text-[#191919]">
            {selectedIds.length} {selectedIds.length === 1 ? "category" : "categories"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkWorking}
              onClick={() => handleBulkStatus(true)}
              className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            >
              Activate
            </button>
            <button
              type="button"
              disabled={bulkWorking}
              onClick={() => handleBulkStatus(false)}
              className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
            >
              Deactivate
            </button>
            <button
              type="button"
              disabled={bulkWorking}
              onClick={handleBulkDelete}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Delete Selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-semibold text-[#667085] hover:text-[#191919]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white"
            >
              <div className="h-32 animate-pulse bg-[#F7F8FA]" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#F7F8FA]" />
                <div className="h-3 w-full animate-pulse rounded bg-[#F7F8FA]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#F7F8FA]" />
              </div>
            </div>
          ))}
        </div>
      ) : processedCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EAECF0] bg-white px-6 py-14 text-center">
          <div className="grid size-12 place-items-center rounded-xl bg-[#F7F8FA] text-[#E52D43]">
            <LayoutGrid size={22} />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#191919]">
            No event categories found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-[#667085]">
            {hasActiveFilters
              ? "Try clearing your search or switching the status filter."
              : "Create your first event category to start organizing templates and presets."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919] hover:bg-[#F7F8FA]"
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C91F35]"
            >
              <Plus size={14} /> Add Category
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedCategories.map((cat) => {
            const preset = cat.presetJson || {};
            const palette = preset.palettes?.[0] || {};
            const primary = palette.primary || "#E52D43";
            const IconComp = ICON_MAP[cat.icon] || Sparkles;
            const templateCount = (cat.recommendedTemplates || []).length;
            const eventCount = cat._count?.events || 0;
            const isDragOver = dragOverId === cat.id && draggingId !== cat.id;

            return (
              <div
                key={cat.id}
                draggable={canDragReorder}
                onDragStart={() => setDraggingId(cat.id)}
                onDragOver={(e) => {
                  if (!canDragReorder) return;
                  e.preventDefault();
                  setDragOverId(cat.id);
                }}
                onDragLeave={() => setDragOverId(null)}
                onDrop={() => handleDropReorder(cat.id)}
                onDragEnd={() => {
                  setDraggingId(null);
                  setDragOverId(null);
                }}
                className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition ${
                  isDragOver
                    ? "border-[#E52D43] ring-2 ring-[#E52D43]/25"
                    : "border-[#EAECF0] hover:border-[#E52D43]/40 hover:shadow-sm"
                } ${draggingId === cat.id ? "opacity-55" : ""}`}
              >
                {/* Cover Thumbnail */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F8FA]">
                  {cat.coverImageUrl ? (
                    <img
                      src={cat.coverImageUrl}
                      alt={cat.nameEn}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="grid h-full w-full place-items-center"
                      style={{ backgroundColor: `${primary}14` }}
                    >
                      <IconComp size={28} style={{ color: primary }} />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/30 to-transparent" />

                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    {canDragReorder && (
                      <span
                        title="Drag to reorder"
                        className="grid size-6 cursor-grab place-items-center rounded-md bg-white/95 text-[#667085] shadow-xs active:cursor-grabbing"
                      >
                        <GripVertical size={13} />
                      </span>
                    )}
                    <span className="rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#191919] shadow-xs">
                      #{cat.sortOrder ?? 0}
                    </span>
                  </div>

                  <span
                    className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                      cat.isActive ? "bg-emerald-600 text-white" : "bg-slate-800/85 text-white"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#191919]">{cat.nameEn}</h3>
                      {cat.nameKm && (
                        <p className="mt-0.5 truncate text-xs font-medium text-[#E52D43]">
                          {cat.nameKm}
                        </p>
                      )}
                    </div>
                    <CategoryActionMenu
                      cat={cat}
                      onEdit={openEdit}
                      onView={setDetailTarget}
                      onDuplicate={handleDuplicate}
                      onToggleActive={handleToggleActive}
                      onDelete={setDeleteTarget}
                    />
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-[#667085]">
                    {cat.description || "No description provided."}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#EAECF0] pt-3 text-[11px] font-medium text-[#667085]">
                    <span className="truncate font-mono text-[10px]">{cat.slug}</span>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span>{templateCount} tpl</span>
                      <span>{eventCount} ev</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW (Table + Sorting + Bulk Selection + Pagination) */
        <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                  <th className="w-10 px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAllVisible}
                      aria-label="Select all visible categories"
                      className="size-4 rounded accent-[#E52D43]"
                    />
                  </th>
                  <th className="w-16 px-3 py-3">Image</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort("name")}
                      className="inline-flex items-center gap-1 hover:text-[#191919]"
                    >
                      Category Name
                    </button>
                  </th>
                  <th className="px-3 py-3">Slug</th>
                  <th className="px-3 py-3 text-center">Templates</th>
                  <th className="px-3 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort("order")}
                      className="inline-flex items-center gap-1 hover:text-[#191919]"
                    >
                      Order
                    </button>
                  </th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleColumnSort("date")}
                      className="inline-flex items-center gap-1 hover:text-[#191919]"
                    >
                      Created
                    </button>
                  </th>
                  <th className="w-24 px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {paginatedCategories.map((cat) => {
                  const IconComp = ICON_MAP[cat.icon] || Sparkles;
                  const templateCount = (cat.recommendedTemplates || []).length;
                  const isSelected = selectedIds.includes(cat.id);
                  const isDragOver = dragOverId === cat.id && draggingId !== cat.id;

                  return (
                    <tr
                      key={cat.id}
                      draggable={canDragReorder}
                      onDragStart={() => setDraggingId(cat.id)}
                      onDragOver={(e) => {
                        if (!canDragReorder) return;
                        e.preventDefault();
                        setDragOverId(cat.id);
                      }}
                      onDragLeave={() => setDragOverId(null)}
                      onDrop={() => handleDropReorder(cat.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverId(null);
                      }}
                      className={`transition ${
                        isDragOver
                          ? "bg-[#FFF0F1]"
                          : isSelected
                          ? "bg-[#FFF0F1]/45"
                          : "hover:bg-[#F7F8FA]/70"
                      }`}
                    >
                      <td className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(cat.id)}
                          aria-label={`Select ${cat.nameEn}`}
                          className="size-4 rounded accent-[#E52D43]"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <div className="grid size-9 place-items-center overflow-hidden rounded-lg border border-[#EAECF0] bg-[#F7F8FA]">
                          {cat.coverImageUrl ? (
                            <img
                              src={cat.coverImageUrl}
                              alt={cat.nameEn}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <IconComp size={15} className="text-[#E52D43]" />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <p className="font-semibold text-[#191919]">{cat.nameEn}</p>
                        {cat.nameKm && (
                          <p className="text-[11px] font-medium text-[#E52D43]">{cat.nameKm}</p>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#667085]">{cat.slug}</td>
                      <td className="px-3 py-2 text-center font-semibold text-[#191919]">
                        {templateCount}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F8FA] px-2 py-0.5 font-semibold text-[#191919]">
                          {canDragReorder && (
                            <GripVertical size={11} className="cursor-grab text-[#9CA3AF]" />
                          )}
                          {cat.sortOrder ?? 0}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            cat.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-[#667085]">
                        {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(cat)}
                            title="Edit"
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] hover:border-[#E52D43] hover:text-[#E52D43]"
                          >
                            <Edit3 size={13} />
                          </button>
                          <CategoryActionMenu
                            cat={cat}
                            onEdit={openEdit}
                            onView={setDetailTarget}
                            onDuplicate={handleDuplicate}
                            onToggleActive={handleToggleActive}
                            onDelete={setDeleteTarget}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] bg-[#FAFAFB] px-4 py-3 text-xs text-[#667085]">
            <div className="flex items-center gap-2">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, processedCategories.length)} of{" "}
                {processedCategories.length}
              </span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="h-7 rounded border border-[#EAECF0] bg-white px-2 text-xs text-[#191919]"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2.5 font-semibold text-[#191919] disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="px-2 font-semibold text-[#191919]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2.5 font-semibold text-[#191919] disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Centered Modal */}
      {showDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-3 backdrop-blur-xs sm:p-5"
          role="dialog"
          aria-modal="true"
          onClick={() => !saving && setShowDrawer(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#EAECF0] px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-[#191919]">
                  {editingId ? "Edit Event Category" : "Add Event Category"}
                </h3>
                <p className="text-xs text-[#667085]">
                  Configure details, icon, cover photo, order, and template presets.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="grid size-8 place-items-center rounded-lg text-[#667085] hover:bg-[#F7F8FA] hover:text-[#191919]"
                aria-label="Close drawer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto p-5">
                <section className="space-y-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#191919]">
                      Basic Information
                    </h4>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#191919]">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                        className="size-4 rounded accent-[#E52D43]"
                      />
                      Active
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[#344054]">English Name *</label>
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
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs focus:border-[#E52D43] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#344054]">Khmer Name</label>
                      <input
                        type="text"
                        value={form.nameKm}
                        onChange={(e) => setForm((f) => ({ ...f, nameKm: e.target.value }))}
                        placeholder="ឧ. ពិធីមង្គលការ"
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs focus:border-[#E52D43] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-[#344054]">Slug *</label>
                      <input
                        type="text"
                        required
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setForm((f) => ({ ...f, slug: toSlug(e.target.value) }));
                        }}
                        placeholder="wedding-ceremony"
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 font-mono text-xs focus:border-[#E52D43] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#344054]">Display Order</label>
                      <input
                        type="number"
                        value={form.sortOrder}
                        onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                        className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs focus:border-[#E52D43] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#344054]">Description</label>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="Short description shown when customers choose an occasion..."
                      className="mt-1 w-full rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs focus:border-[#E52D43] focus:outline-none"
                    />
                  </div>
                </section>

                {/* Icon Picker */}
                <section className="space-y-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#191919]">
                    Category Icon
                  </h4>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {ICON_OPTIONS.map(({ id, label, Icon }) => {
                      const active = form.icon === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, icon: id }))}
                          title={label}
                          className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[10px] font-medium transition ${
                            active
                              ? "border-[#E52D43] bg-[#FFF0F1] text-[#E52D43]"
                              : "border-[#EAECF0] bg-white text-[#667085] hover:border-[#191919]/30"
                          }`}
                        >
                          <Icon size={16} />
                          <span className="max-w-full truncate px-1">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Cover & Palette */}
                <section className="space-y-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#191919]">
                    <Palette size={13} className="text-[#E52D43]" />
                    Thumbnail &amp; Color Preset
                  </h4>

                  <div>
                    <label className="text-xs font-semibold text-[#344054]">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={form.coverImageUrl}
                      onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                      placeholder="https://..."
                      className="mt-1 h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs focus:border-[#E52D43] focus:outline-none"
                    />
                    {form.coverImageUrl && (
                      <div className="mt-2 h-24 w-full overflow-hidden rounded-lg border border-[#EAECF0] bg-white">
                        <img
                          src={form.coverImageUrl}
                          alt="Cover preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { field: "primaryColor", label: "Primary Color" },
                      { field: "accentColor", label: "Accent Color" },
                    ].map(({ field, label }) => (
                      <div key={field}>
                        <label className="text-xs font-semibold text-[#344054]">{label}</label>
                        <div className="mt-1 flex items-center gap-2 rounded-lg border border-[#EAECF0] bg-white p-1.5">
                          <input
                            type="color"
                            value={form[field]}
                            onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                            className="h-6 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                          />
                          <input
                            type="text"
                            value={form[field]}
                            onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                            className="min-w-0 flex-1 font-mono text-xs uppercase text-[#191919] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recommended Templates */}
                <section className="space-y-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#191919]">
                      Linked Templates
                    </h4>
                    <span className="text-[11px] font-semibold text-[#E52D43]">
                      {form.recommendedTemplateIds.length} selected
                    </span>
                  </div>
                  {templates.length === 0 ? (
                    <p className="text-xs text-[#667085]">No templates available yet.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {templates.map((tpl) => {
                        const checked = form.recommendedTemplateIds.includes(tpl.id);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => toggleTemplateId(tpl.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                              checked
                                ? "border-[#E52D43] bg-[#E52D43] text-white"
                                : "border-[#EAECF0] bg-white text-[#191919] hover:border-[#E52D43]/40"
                            }`}
                          >
                            {checked && <Check size={11} />}
                            {tpl.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Recommended Sections */}
                <section className="space-y-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#191919]">
                      Default Sections
                    </h4>
                    <span className="text-[11px] font-semibold text-[#E52D43]">
                      {enabledSectionsCount} / {SECTION_KEYS.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                          className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "border-[#E52D43] bg-[#FFF0F1] text-[#191919]"
                              : "border-[#EAECF0] bg-white text-[#667085]"
                          }`}
                        >
                          <span>{label}</span>
                          {active && <Check size={12} className="text-[#E52D43]" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#EAECF0] bg-white px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919] hover:bg-[#F7F8FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#E52D43] px-5 py-2 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {detailTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          onClick={() => setDetailTarget(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-36 bg-[#F7F8FA]">
              {detailTarget.coverImageUrl ? (
                <img
                  src={detailTarget.coverImageUrl}
                  alt={detailTarget.nameEn}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-[#E52D43]">
                  {(() => {
                    const IconComp = ICON_MAP[detailTarget.icon] || Sparkles;
                    return <IconComp size={36} />;
                  })()}
                </div>
              )}
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/90 text-[#191919] shadow-xs"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#191919]">{detailTarget.nameEn}</h3>
                  {detailTarget.nameKm && (
                    <p className="text-sm font-medium text-[#E52D43]">{detailTarget.nameKm}</p>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    detailTarget.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {detailTarget.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#667085]">
                {detailTarget.description || "No description provided."}
              </p>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3 text-xs">
                <div>
                  <span className="text-[#667085]">Slug</span>
                  <p className="font-mono font-semibold text-[#191919]">{detailTarget.slug}</p>
                </div>
                <div>
                  <span className="text-[#667085]">Display Order</span>
                  <p className="font-semibold text-[#191919]">#{detailTarget.sortOrder ?? 0}</p>
                </div>
                <div>
                  <span className="text-[#667085]">Linked Templates</span>
                  <p className="font-semibold text-[#191919]">
                    {(detailTarget.recommendedTemplates || []).length}
                  </p>
                </div>
                <div>
                  <span className="text-[#667085]">Linked Events</span>
                  <p className="font-semibold text-[#191919]">{detailTarget._count?.events || 0}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDetailTarget(null)}
                  className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailTarget;
                    setDetailTarget(null);
                    openEdit(target);
                  }}
                  className="rounded-lg bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C91F35]"
                >
                  Edit Category
                </button>
              </div>
            </div>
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
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#191919]">Delete category?</h3>
            <p className="mt-1.5 text-sm text-[#667085]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#191919]">{deleteTarget.nameEn}</span>? This
              action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919] hover:bg-[#F7F8FA] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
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
