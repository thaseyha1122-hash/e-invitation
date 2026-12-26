import {
  Archive,
  CalendarDays,
  CheckCircle2,
  FileEdit,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useDashboard } from "../../contexts/DashboardContext";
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
  const {
    t,
    events,
    eventTypes,
    setShowCreateEvent,
    setDeleteConfirmEvent,
    openEventWorkspace,
    handleArchiveEvent,
  } = useDashboard();

  const [eventSearch, setEventSearch] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("ALL");
  const [eventStatusFilter, setEventStatusFilter] = useState("ALL");
  const [eventSort, setEventSort] = useState("dateAsc");
  const [viewMode, setViewMode] = useState("grid");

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#191919] sm:text-3xl">
            {t.myEvents}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Manage your invitations, event details, and guest workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
        >
          <Plus size={16} />
          <span>{t.newEvent}</span>
        </button>
      </div>

      {/* Real KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: "Total Events", value: stats.total, icon: CalendarDays, tone: "bg-[#F7F8FA] text-[#191919]" },
          { label: "Published", value: stats.published, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
          { label: "Drafts", value: stats.draft, icon: FileEdit, tone: "bg-amber-50 text-amber-700" },
          { label: "Archived", value: stats.archived, icon: Archive, tone: "bg-[#FFF0F1] text-[#E52D43]" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-white p-4 sm:p-5"
          >
            <div>
              <p className="text-[13px] font-medium text-[#667085]">{label}</p>
              <p className="mt-1 text-2xl font-bold text-[#191919]">{value}</p>
            </div>
            <span className={`grid size-10 place-items-center rounded-lg ${tone}`}>
              <Icon size={18} />
            </span>
          </div>
        ))}
      </div>

      {/* Filter & View Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-white p-3.5 sm:p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <input
              type="text"
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
              placeholder="Search events or venue..."
              className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3.5 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white"
            />
          </div>

          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="h-10 rounded-lg border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Types</option>
            {eventTypes.map((et) => (
              <option key={et.id} value={et.id}>
                {et.nameEn}
              </option>
            ))}
          </select>

          <select
            value={eventStatusFilter}
            onChange={(e) => setEventStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={eventSort}
            onChange={(e) => setEventSort(e.target.value)}
            className="h-10 rounded-lg border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="dateAsc">Sort: Event Date</option>
            <option value="createdDesc">Sort: Newest Created</option>
          </select>
        </div>

        <div className="inline-flex h-10 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`grid size-8 place-items-center rounded-md transition ${
              viewMode === "grid" ? "bg-white text-[#E52D43] shadow-xs" : "text-[#667085]"
            }`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`grid size-8 place-items-center rounded-md transition ${
              viewMode === "list" ? "bg-white text-[#E52D43] shadow-xs" : "text-[#667085]"
            }`}
          >
            <List size={16} />
          </button>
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
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMyEvents.map((ev) => {
            const coverImg = getEventCoverImage(ev);
            const badgeCls = STATUS_BADGE[ev.status] || STATUS_BADGE.ARCHIVED;
            return (
              <article
                key={ev.id}
                className="group flex flex-col justify-between rounded-[12px] border border-[#EAECF0] bg-white p-3.5 transition hover:border-[#E52D43]/40 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)]"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openEventWorkspace(ev.id, "invitation")}
                    className="relative flex aspect-[16/10] w-full flex-col items-center justify-end overflow-hidden rounded-lg bg-[#191919] p-4 text-center text-white"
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
                    <h3 className="truncate text-base font-bold text-[#191919]">{ev.title}</h3>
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
    </div>
  );
}

export default EventsPage;
