import { Archive, LayoutGrid, List, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useDashboard } from "../../contexts/DashboardContext";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

function getEventCoverImage(ev) {
  const customCover = ev?.invitation?.customDataJson?.coverImageUrl;
  const mediaCover = ev?.media?.find((m) => m.purpose === "COVER")?.url;
  const templateSample = getTemplateSampleMedia(ev?.invitation?.template?.slug)?.cover;
  return customCover || mediaCover || templateSample || "";
}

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302544] sm:text-3xl">
            {t.myEvents}
          </h1>
          <p className="mt-1 text-sm text-[#9589A8]">
            {filteredMyEvents.length} {filteredMyEvents.length === 1 ? "event" : "events"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
        >
          <Plus size={16} /> {t.newEvent}
        </button>
      </div>

      {/* Filter & View Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9589A8]"
            />
            <input
              type="text"
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
              placeholder="Search events..."
              className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-[#8F78A8] focus:bg-white"
            />
          </div>

          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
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
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
          >
            <option value="ALL">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={eventSort}
            onChange={(e) => setEventSort(e.target.value)}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
          >
            <option value="dateAsc">Sort: Event Date</option>
            <option value="createdDesc">Sort: Newest Created</option>
          </select>
        </div>

        <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`rounded-lg p-1.5 ${
              viewMode === "grid" ? "bg-white text-[#76539A] shadow-xs" : "text-[#9589A8]"
            }`}
          >
            <LayoutGrid size={15} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`rounded-lg p-1.5 ${
              viewMode === "list" ? "bg-white text-[#76539A] shadow-xs" : "text-[#9589A8]"
            }`}
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {filteredMyEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#EAE4F1] bg-white p-12 text-center">
          <Sparkles size={24} className="mx-auto text-[#8B79B9]" />
          <p className="mt-3 text-base font-semibold text-[#302544]">No matching events</p>
          <p className="mt-1 text-xs text-[#9589A8]">
            Try adjusting your filters or create a new event.
          </p>
        </div>
      ) : viewMode === "list" ? (
        <div className="divide-y divide-[#EAE4F1] rounded-3xl border border-[#EAE4F1] bg-white">
          {filteredMyEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#302544]">{ev.title}</h3>
                  <span className="rounded-full bg-[#F3EDF8] px-2.5 py-0.5 text-[10px] font-semibold text-[#76539A]">
                    {ev.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#8C7FA0]">
                  {ev.eventType?.nameEn} · {new Date(ev.eventDate).toLocaleDateString()} ·{" "}
                  {ev.venueName || "Venue not set"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEventWorkspace(ev.id, "invitation")}
                  className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  {t.manage}
                </button>
                <button
                  type="button"
                  onClick={() => handleArchiveEvent(ev)}
                  title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                  className="rounded-xl border border-[#EAE4F1] p-2 text-[#5A4B66] hover:border-[#8F78A8]"
                >
                  <Archive size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmEvent(ev)}
                  title="Delete event"
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMyEvents.map((ev) => {
            const coverImg = getEventCoverImage(ev);
            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EAE4F1] bg-white p-4 shadow-[0_6px_24px_rgba(48,36,58,0.03)]"
              >
                <div>
                  <div className="relative flex aspect-[16/9] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#8F78A8] via-[#76539A] to-[#5F4080] p-5 text-center text-white">
                    {coverImg && (
                      <>
                        <img
                          src={coverImg}
                          alt={ev.hostNames || ev.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#2B2438]/75 via-[#2B2438]/35 to-[#2B2438]/25" />
                      </>
                    )}
                    <span className="absolute right-3 top-3 z-10 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-semibold uppercase backdrop-blur-xs">
                      {ev.status}
                    </span>
                    <div className="relative z-10">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/85">
                        {ev.eventType?.nameEn}
                      </p>
                      <p className="mt-1 font-serif text-xl font-semibold drop-shadow-xs">
                        {ev.hostNames || ev.title}
                      </p>
                    </div>
                  </div>
                <div className="mt-3 px-1">
                  <h3 className="text-base font-semibold text-[#302544]">{ev.title}</h3>
                  <p className="mt-1 text-xs text-[#8C7FA0]">
                    {new Date(ev.eventDate).toLocaleDateString()} · {ev.venueName || "Venue not set"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 border-t border-[#EAE4F1] pt-3">
                <button
                  type="button"
                  onClick={() => openEventWorkspace(ev.id, "invitation")}
                  className="flex-1 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2 text-xs font-semibold text-white"
                >
                  {t.manage}
                </button>
                <button
                  type="button"
                  onClick={() => handleArchiveEvent(ev)}
                  title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                  className="rounded-full border border-[#E4D9EE] p-2 text-[#5A4B66] hover:border-[#8F78A8]"
                >
                  <Archive size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmEvent(ev)}
                  title="Delete"
                  className="rounded-full border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={13} />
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
