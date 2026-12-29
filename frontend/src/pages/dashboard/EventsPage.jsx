import {
  Archive,
  ArrowUpDown,
  CalendarDays,
  CheckCircle2,
  FileEdit,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import FilterSelect from "../../components/ui/FilterSelect";
import KpiCard from "../../components/ui/KpiCard";
import { useDashboard } from "../../contexts/DashboardContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

function getEventCoverImage(ev) {
  const customCover = ev?.invitation?.customDataJson?.coverImageUrl;
  const mediaCover = ev?.media?.find((m) => m.purpose === "COVER")?.url;
  const templateCover = ev?.invitation?.template?.coverImageUrl;
  const templateSample = getTemplateSampleMedia(ev?.invitation?.template?.slug)?.cover;
  return customCover || mediaCover || templateCover || templateSample || "";
}

const STATUS_BADGE = {
  PUBLISHED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DRAFT: "bg-amber-50 text-amber-700 border-amber-200",
  ARCHIVED: "bg-[#F7F8FA] text-[#667085] border-[#EAECF0]",
};

function EventsPage() {
  const { language } = useLanguage();
  const isKm = language === "km";
  const {
    t,
    events,
    eventTypes,
    setShowCreateEvent,
    setDeleteConfirmEvent,
    openEventWorkspace,
    handleRenameEvent,
    handleArchiveEvent,
  } = useDashboard();

  const [eventSearch, setEventSearch] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("ALL");
  const [eventStatusFilter, setEventStatusFilter] = useState("ALL");
  const [eventSort, setEventSort] = useState("dateAsc");
  const [viewMode, setViewMode] = useState("grid");
  const [editingEvent, setEditingEvent] = useState(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [savingRename, setSavingRename] = useState(false);

  const openRenameModal = (ev) => {
    setEditingEvent(ev);
    setRenameTitle(ev.title || "");
  };

  const handleSubmitRename = async (e) => {
    e.preventDefault();
    if (!editingEvent || !renameTitle.trim()) return;
    setSavingRename(true);
    try {
      const ok = await handleRenameEvent(editingEvent, renameTitle);
      if (ok) {
        setEditingEvent(null);
        setRenameTitle("");
      }
    } finally {
      setSavingRename(false);
    }
  };

  const stats = useMemo(() => {
    const published = events.filter((e) => e.status === "PUBLISHED").length;
    const draft = events.filter((e) => e.status === "DRAFT").length;
    const archived = events.filter((e) => e.status === "ARCHIVED").length;
    return { total: events.length, published, draft, archived };
  }, [events]);

  const filteredMyEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events
      .filter((e) => {
        if (eventStatusFilter !== "ALL" && e.status !== eventStatusFilter) return false;
        if (eventTypeFilter !== "ALL" && e.eventTypeId !== eventTypeFilter) return false;
        if (q) {
          return (
            e.title.toLowerCase().includes(q) ||
            (e.hostNames || "").toLowerCase().includes(q) ||
            (e.venueName || "").toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) =>
        eventSort === "dateAsc"
          ? new Date(a.eventDate) - new Date(b.eventDate)
          : new Date(b.createdAt) - new Date(a.createdAt)
      );
  }, [events, eventSearch, eventTypeFilter, eventStatusFilter, eventSort]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="hidden sm:block">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#191919]">
            {t.myEvents}
          </h1>
          <p className="mt-0.5 text-sm text-[#667085]">
            Manage your invitations, event details, and guest workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35] active:scale-[0.99] sm:w-auto"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>{t.newEvent}</span>
        </button>
      </div>

      {/* Real KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="Total Events" value={stats.total} icon={CalendarDays} bgColor="#BE123C" />
        <KpiCard label="Published" value={stats.published} icon={CheckCircle2} bgColor="#047857" />
        <KpiCard label="Drafts" value={stats.draft} icon={FileEdit} bgColor="#C2410C" />
        <KpiCard label="Archived" value={stats.archived} icon={Archive} bgColor="#334155" />
      </div>

      {/* Filter & View Mode Toolbar */}
      <div className="space-y-3 rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {/* Top Row: Search + View Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <input
              type="text"
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
              placeholder="Search events or venue..."
              className="h-10 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA] pl-10 pr-9 text-sm text-[#191919] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
            />
            {eventSearch && (
              <button
                type="button"
                onClick={() => setEventSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#191919]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="inline-flex h-10 shrink-0 items-center rounded-xl border border-[#EAECF0] bg-[#F7F8FA] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`grid size-8 place-items-center rounded-lg transition ${
                viewMode === "grid" ? "bg-white text-[#E52D43] shadow-xs" : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`grid size-8 place-items-center rounded-lg transition ${
                viewMode === "list" ? "bg-white text-[#E52D43] shadow-xs" : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              <List size={15} />
            </button>
          </div>
        </div>

        {/* Bottom Row: Status Pills + Styled Type/Sort Selects */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
            {[
              { id: "ALL", label: "All", count: stats.total },
              { id: "PUBLISHED", label: "Published", count: stats.published },
              { id: "DRAFT", label: "Draft", count: stats.draft },
              { id: "ARCHIVED", label: "Archived", count: stats.archived },
            ].map((pill) => {
              const active = eventStatusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setEventStatusFilter(pill.id)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                    active
                      ? "bg-[#E52D43] text-white shadow-xs"
                      : "border border-[#EAECF0] bg-white text-[#667085] hover:border-[#191919]/30 hover:text-[#191919]"
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                      active ? "bg-white/25 text-white" : "bg-[#F7F8FA] text-[#667085]"
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <FilterSelect
              value={eventTypeFilter}
              onChange={setEventTypeFilter}
              icon={Tag}
              iconClass="text-[#E52D43]"
              ariaLabel="Filter by event type"
              options={[
                { value: "ALL", label: "All Types" },
                ...eventTypes.map((et) => ({ value: et.id, label: et.nameEn })),
              ]}
            />

            <FilterSelect
              value={eventSort}
              onChange={setEventSort}
              icon={ArrowUpDown}
              align="right"
              ariaLabel="Sort events"
              options={[
                { value: "dateAsc", label: "Event Date" },
                { value: "createdDesc", label: "Newest First" },
              ]}
            />

            {(eventSearch || eventTypeFilter !== "ALL" || eventStatusFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setEventSearch("");
                  setEventTypeFilter("ALL");
                  setEventStatusFilter("ALL");
                }}
                className="col-span-2 inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-[#EAECF0] bg-white px-3 text-xs font-semibold text-[#667085] transition hover:border-[#E52D43] hover:text-[#E52D43] sm:col-span-1"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredMyEvents.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-[#EAECF0] bg-white p-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#FFF0F1] text-[#E52D43]">
            <Sparkles size={22} />
          </span>
          <p className="mt-4 text-base font-bold text-[#191919]">No matching events</p>
          <p className="mt-1 text-sm text-[#667085]">
            Try adjusting your filters or create a new event from a template.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateEvent(true)}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Plus size={16} />
            <span>{t.newEvent}</span>
          </button>
        </div>
      ) : viewMode === "list" ? (
        <div className="divide-y divide-[#EAECF0] overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white">
          {filteredMyEvents.map((ev) => {
            const coverImg = getEventCoverImage(ev);
            const badgeCls = STATUS_BADGE[ev.status] || STATUS_BADGE.ARCHIVED;
            return (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#F7F8FA]/60"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-[#EAECF0] bg-[#191919]">
                    {coverImg && (
                      <img src={coverImg} alt={ev.title} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15px] font-bold text-[#191919]">{ev.title}</h3>
                      <span
                        className={`rounded-sm border px-2 py-0.5 text-[11px] font-bold uppercase ${badgeCls}`}
                      >
                        {ev.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#667085]">
                      {ev.eventType?.nameEn} · {new Date(ev.eventDate).toLocaleDateString()} ·{" "}
                      {ev.venueName || "Venue not set"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEventWorkspace(ev.id, "invitation")}
                    className="h-9 rounded-lg bg-[#E52D43] px-4 text-[13px] font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    {t.manage}
                  </button>
                  <button
                    type="button"
                    onClick={() => openRenameModal(ev)}
                    title={isKm ? "កែឈ្មោះកម្មវិធី" : "Edit event name"}
                    aria-label={isKm ? "កែឈ្មោះកម្មវិធី" : "Edit event name"}
                    className="grid size-9 place-items-center rounded-lg border border-[#EAECF0] text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArchiveEvent(ev)}
                    title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                    className="grid size-9 place-items-center rounded-lg border border-[#EAECF0] text-[#344054] transition hover:border-[#191919]"
                  >
                    <Archive size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmEvent(ev)}
                    title="Delete event"
                    className="grid size-9 place-items-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {filteredMyEvents.map((ev) => {
            const coverImg = getEventCoverImage(ev);
            const badgeCls = STATUS_BADGE[ev.status] || STATUS_BADGE.ARCHIVED;
            return (
              <article
                key={ev.id}
                className="group flex flex-col justify-between rounded-xl border border-[#EAECF0] bg-white p-2 transition hover:border-[#E52D43]/40 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)] sm:p-3"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openEventWorkspace(ev.id, "invitation")}
                    className="relative flex aspect-[4/3] w-full flex-col items-center justify-end overflow-hidden rounded-lg bg-[#191919] p-2.5 text-center text-white sm:aspect-[16/10] sm:p-4"
                  >
                    {coverImg && (
                      <>
                        <img
                          src={coverImg}
                          alt={ev.hostNames || ev.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/82 via-[#191919]/25 to-transparent" />
                      </>
                    )}
                    <span
                      className={`absolute right-2.5 top-2.5 z-10 rounded-sm border px-2 py-0.5 text-[11px] font-bold uppercase ${badgeCls}`}
                    >
                      {ev.status}
                    </span>
                    <div className="relative z-10">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
                        {ev.eventType?.nameEn}
                      </p>
                      <p className="mt-0.5 font-display text-lg font-bold drop-shadow-xs">
                        {ev.hostNames || ev.title}
                      </p>
                    </div>
                  </button>

                  <div className="mt-3.5 px-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="truncate text-base font-bold text-[#191919]">{ev.title}</h3>
                      <button
                        type="button"
                        onClick={() => openRenameModal(ev)}
                        title={isKm ? "កែឈ្មោះកម្មវិធី" : "Edit event name"}
                        aria-label={isKm ? "កែឈ្មោះកម្មវិធី" : "Edit event name"}
                        className="grid size-7 shrink-0 place-items-center rounded-md text-[#667085] transition hover:bg-[#FFF0F1] hover:text-[#E52D43]"
                      >
                        <Pencil size={13} />
                      </button>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#667085]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} className="text-[#E52D43]" />
                        {new Date(ev.eventDate).toLocaleDateString()}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1 truncate">
                        <MapPin size={13} className="shrink-0 text-[#667085]" />
                        <span className="truncate">{ev.venueName || "Venue not set"}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
                  <button
                    type="button"
                    onClick={() => openEventWorkspace(ev.id, "invitation")}
                    className="h-9 flex-1 rounded-lg bg-[#E52D43] text-[13px] font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    {t.manage}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArchiveEvent(ev)}
                    title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                    className="grid size-9 place-items-center rounded-lg border border-[#EAECF0] text-[#344054] transition hover:border-[#191919]"
                  >
                    <Archive size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmEvent(ev)}
                    title="Delete event"
                    className="grid size-9 place-items-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Rename Event Modal */}
      {editingEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingEvent(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#191919]">
                {isKm ? "កែឈ្មោះកម្មវិធី" : "Edit Event Name"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-full border border-[#EAECF0] text-[#667085] hover:text-[#191919]"
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSubmitRename} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {isKm ? "ឈ្មោះកម្មវិធី *" : "Event Name *"}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={renameTitle}
                  onChange={(e) => setRenameTitle(e.target.value)}
                  placeholder={isKm ? "ឧ. មង្គលការ សុខា & តារា" : "e.g. Sokha & Dara Wedding"}
                  className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm text-[#191919] outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="h-10 rounded-xl border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#344054] transition hover:bg-[#F7F8FA]"
                >
                  {isKm ? "បោះបង់" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={savingRename || !renameTitle.trim()}
                  className="h-10 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {savingRename
                    ? isKm
                      ? "កំពុងរក្សាទុក..."
                      : "Saving..."
                    : isKm
                      ? "រក្សាទុក"
                      : "Save Name"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventsPage;
