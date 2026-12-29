import {
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  LayoutTemplate,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

function getTplCover(tpl) {
  return tpl?.coverImageUrl || getTemplateSampleMedia(tpl?.slug)?.cover || "";
}

function getTplPrimaryCategories(tpl, allEventCategories) {
  if (Array.isArray(tpl?.eventTypes) && tpl.eventTypes.length > 0) {
    return tpl.eventTypes.map((et) => ({
      id: et.id,
      nameEn: et.nameEn,
      nameKm: et.nameKm || "",
      slug: et.slug,
    }));
  }
  const fallbackName = tpl?.templateCategory?.name || tpl?.category || "Uncategorized";
  const matched = allEventCategories.find(
    (c) =>
      c.slug?.toLowerCase() === fallbackName.toLowerCase() ||
      c.nameEn?.toLowerCase() === fallbackName.toLowerCase()
  );
  if (matched) {
    return [{ id: matched.id, nameEn: matched.nameEn, nameKm: matched.nameKm || "", slug: matched.slug }];
  }
  return [{ id: "other", nameEn: "Other Templates", nameKm: "គំរូផ្សេងៗ", slug: "other" }];
}

function TemplateAssignmentGallery({
  templates = [],
  eventCategories = [],
  selectedIds = [],
  onChangeSelectedIds,
  accessMode = "SPECIFIC",
  onChangeAccessMode,
  packages = [],
  currentSlug = "",
  inheritFromSlug = "",
  onChangeInheritFromSlug,
  includeFutureTemplates = false,
  onChangeIncludeFutureTemplates,
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (statusFilter === "PUBLISHED" && (!tpl.isPublished || tpl.isArchived)) return false;
      if (statusFilter === "DRAFT" && (tpl.isPublished || tpl.isArchived)) return false;
      if (q) {
        const hitName = (tpl.name || "").toLowerCase().includes(q);
        const hitSlug = (tpl.slug || "").toLowerCase().includes(q);
        const hitCat = (tpl.eventTypes || []).some((et) =>
          `${et.nameEn} ${et.nameKm}`.toLowerCase().includes(q)
        );
        if (!hitName && !hitSlug && !hitCat) return false;
      }
      return true;
    });
  }, [templates, search, statusFilter]);

  const groupedSections = useMemo(() => {
    const groupMap = new Map();

    // Pre-seed sections in existing Event Categories order
    for (const cat of eventCategories) {
      groupMap.set(cat.id, {
        id: cat.id,
        nameEn: cat.nameEn,
        nameKm: cat.nameKm || "",
        slug: cat.slug,
        sortOrder: cat.sortOrder ?? 999,
        templates: [],
      });
    }

    for (const tpl of filteredTemplates) {
      const cats = getTplPrimaryCategories(tpl, eventCategories);
      for (const cat of cats) {
        if (!groupMap.has(cat.id)) {
          groupMap.set(cat.id, {
            id: cat.id,
            nameEn: cat.nameEn,
            nameKm: cat.nameKm || "",
            slug: cat.slug,
            sortOrder: 1000,
            templates: [],
          });
        }
        const entry = groupMap.get(cat.id);
        if (!entry.templates.some((existing) => existing.id === tpl.id)) {
          entry.templates.push(tpl);
        }
      }
    }

    let list = Array.from(groupMap.values()).filter((g) => g.templates.length > 0);
    if (categoryFilter !== "ALL") {
      list = list.filter((g) => g.id === categoryFilter);
    }
    return list.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [eventCategories, filteredTemplates, categoryFilter]);

  const filterCategoryOptions = useMemo(() => {
    const seen = new Map();
    for (const cat of eventCategories) {
      seen.set(cat.id, cat.nameEn);
    }
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  }, [eventCategories]);

  const toggleTemplate = (tpl) => {
    if (tpl.isArchived) return;
    const next = selectedSet.has(tpl.id)
      ? selectedIds.filter((id) => id !== tpl.id)
      : [...selectedIds, tpl.id];
    onChangeSelectedIds?.(next);
  };

  const toggleGroupSelectAll = (group) => {
    const selectableIds = group.templates.filter((t) => !t.isArchived).map((t) => t.id);
    if (selectableIds.length === 0) return;
    const allSelected = selectableIds.every((id) => selectedSet.has(id));
    if (allSelected) {
      const removeSet = new Set(selectableIds);
      onChangeSelectedIds?.(selectedIds.filter((id) => !removeSet.has(id)));
    } else {
      onChangeSelectedIds?.(Array.from(new Set([...selectedIds, ...selectableIds])));
    }
  };

  const toggleCollapse = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <div className="space-y-4">
      {/* Assignment Mode Selector */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          {
            id: "SPECIFIC",
            title: "Specific Templates",
            desc: "Manually choose templates for this package.",
          },
          {
            id: "INHERITED",
            title: "Inherited Access",
            desc: "Include templates from a lower package.",
          },
          {
            id: "ALL",
            title: "All Templates",
            desc: "Access all published eligible templates.",
          },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onChangeAccessMode?.(m.id)}
            className={`rounded-xl border p-3 text-left transition ${
              accessMode === m.id
                ? "border-[#E52D43] bg-[#FFF0F1]/60 ring-1 ring-[#E52D43]/20"
                : "border-[#EAECF0] bg-white hover:border-[#D0D5DD]"
            }`}
          >
            <p className="text-xs font-bold text-[#191919]">{m.title}</p>
            <p className="mt-0.5 text-[11px] text-[#667085]">{m.desc}</p>
          </button>
        ))}
      </div>

      {accessMode === "INHERITED" && (
        <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3">
          <label className="text-xs font-semibold text-purple-900">
            Inherit Templates From Package
          </label>
          <select
            value={inheritFromSlug}
            onChange={(e) => onChangeInheritFromSlug?.(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-purple-200 bg-white px-3 text-xs font-medium outline-none focus:border-[#E52D43]"
          >
            <option value="">Select lower package...</option>
            {packages
              .filter((p) => p.slug !== currentSlug)
              .map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} (${p.price})
                </option>
              ))}
          </select>
        </div>
      )}

      {accessMode === "ALL" && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
          <input
            type="checkbox"
            checked={includeFutureTemplates}
            onChange={(e) => onChangeIncludeFutureTemplates?.(e.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Automatically include future published templates
        </label>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-2 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by name or category..."
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white pl-9 pr-8 text-xs outline-none focus:border-[#E52D43]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#191919]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Event Categories</option>
            {filterCategoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      {/* Grouped Collapsible Category Sections */}
      {groupedSections.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EAECF0] bg-[#FAFAFB] px-6 py-12 text-center">
          <LayoutTemplate size={24} className="text-[#98A2B3]" />
          <p className="mt-2.5 text-sm font-bold text-[#191919]">No matching templates</p>
          <p className="mt-0.5 text-xs text-[#667085]">
            Try clearing your search or switching category/status filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="mt-3 rounded-lg border border-[#EAECF0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#344054] hover:border-[#E52D43] hover:text-[#E52D43]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {groupedSections.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.id]);
            const selectableTemplates = group.templates.filter((t) => !t.isArchived);
            const selectedInGroup = group.templates.filter((t) => selectedSet.has(t.id)).length;
            const allGroupSelected =
              selectableTemplates.length > 0 &&
              selectableTemplates.every((t) => selectedSet.has(t.id));

            return (
              <section
                key={group.id}
                className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white"
              >
                {/* Category Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFB] px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCollapse(group.id)}
                    className="flex min-w-0 items-center gap-2 text-left"
                  >
                    {isCollapsed ? (
                      <ChevronRight size={16} className="shrink-0 text-[#667085]" />
                    ) : (
                      <ChevronDown size={16} className="shrink-0 text-[#667085]" />
                    )}
                    <span className="truncate text-sm font-bold text-[#191919]">
                      {group.nameEn}
                    </span>
                    {group.nameKm && (
                      <span className="hidden truncate text-xs text-[#667085] sm:inline">
                        {group.nameKm}
                      </span>
                    )}
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        selectedInGroup > 0
                          ? "bg-[#FFF0F1] text-[#BE123C]"
                          : "bg-[#EAECF0]/80 text-[#344054]"
                      }`}
                    >
                      {selectedInGroup} / {group.templates.length}
                    </span>
                  </button>

                  {selectableTemplates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleGroupSelectAll(group)}
                      className="rounded-lg border border-[#EAECF0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                    >
                      {allGroupSelected ? "Deselect All" : "Select All"}
                    </button>
                  )}
                </div>

                {/* Responsive 4:5 Portrait Card Grid */}
                {!isCollapsed && (
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[#EAECF0] p-3 md:grid-cols-3 lg:grid-cols-4">
                    {group.templates.map((tpl) => {
                      const isSelected = selectedSet.has(tpl.id);
                      const isDisabled = Boolean(tpl.isArchived);
                      const cover = getTplCover(tpl);
                      return (
                        <div
                          key={`${group.id}-${tpl.id}`}
                          role="button"
                          tabIndex={isDisabled ? -1 : 0}
                          onClick={() => toggleTemplate(tpl)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              toggleTemplate(tpl);
                            }
                          }}
                          className={`group flex flex-col overflow-hidden rounded-xl border bg-white text-left transition ${
                            isDisabled
                              ? "cursor-not-allowed border-[#EAECF0] opacity-55"
                              : isSelected
                                ? "cursor-pointer border-[#E52D43] ring-2 ring-[#E52D43]/25 shadow-sm"
                                : "cursor-pointer border-[#EAECF0] hover:-translate-y-0.5 hover:border-[#D0D5DD] hover:shadow-md"
                          }`}
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#191919]">
                            {cover && (
                              <img
                                src={cover}
                                alt={tpl.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            )}
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                            {/* Status Badge */}
                            <span
                              className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs ${
                                tpl.isArchived
                                  ? "bg-slate-800/90 text-slate-200"
                                  : tpl.isPublished
                                    ? "bg-emerald-600 text-white"
                                    : "bg-amber-500 text-white"
                              }`}
                            >
                              {tpl.isArchived
                                ? "Archived"
                                : tpl.isPublished
                                  ? "Published"
                                  : "Draft"}
                            </span>

                            {/* Selection Checkbox */}
                            <span
                              className={`absolute right-2 top-2 grid size-5 place-items-center rounded border shadow-xs transition ${
                                isSelected
                                  ? "border-[#E52D43] bg-[#E52D43] text-white"
                                  : "border-white/90 bg-white/90 text-transparent"
                              }`}
                            >
                              <Check size={12} strokeWidth={3} />
                            </span>

                            {/* Preview Action (does not toggle selection) */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewTemplate(tpl);
                              }}
                              title="Preview template"
                              aria-label={`Preview ${tpl.name}`}
                              className="absolute bottom-2 right-2 inline-flex h-7 items-center gap-1 rounded-lg bg-[#191919]/80 px-2 text-[10px] font-semibold text-white backdrop-blur-xs transition hover:bg-[#E52D43]"
                            >
                              <Eye size={12} />
                              <span>Preview</span>
                            </button>
                          </div>

                          <div className="p-2.5">
                            <p className="truncate text-xs font-bold text-[#191919]">{tpl.name}</p>
                            <p className="mt-0.5 truncate text-[11px] text-[#667085]">
                              {group.nameEn}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#191919]/65 p-4 backdrop-blur-xs"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/5] w-full bg-[#191919]">
              {getTplCover(previewTemplate) && (
                <img
                  src={getTplCover(previewTemplate)}
                  alt={previewTemplate.name}
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close preview"
                className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-[#191919]/75 text-white hover:bg-[#191919]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h4 className="truncate text-base font-bold text-[#191919]">
                  {previewTemplate.name}
                </h4>
                <p className="text-xs text-[#667085]">
                  {previewTemplate.isPublished ? "Published" : "Draft"} ·{" "}
                  {previewTemplate.isPremium ? `$${Number(previewTemplate.price || 0)}` : "Free"}
                </p>
              </div>
              {DEMO_ROUTES[previewTemplate.slug] && (
                <a
                  href={DEMO_ROUTES[previewTemplate.slug]}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#E52D43] px-3.5 text-xs font-semibold text-white hover:bg-[#C91F35]"
                >
                  <span>Live Demo</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TemplateAssignmentGallery;
