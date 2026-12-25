import { Plus, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import GuestInvitationsView from "../../components/dashboard/GuestInvitationsView";
import { useDashboard } from "../../contexts/DashboardContext";

function GuestInvitationsPage() {
  const { eventId } = useParams();
  const {
    t,
    events,
    selectedEventId,
    setSelectedEventId,
    selectedEvent,
    guests,
    loadEventDetails,
    handleAddGuest,
    handleUpdateGuest,
    handleDeleteGuest,
    showToast,
    setError,
    setShowCreateEvent,
  } = useDashboard();

  useEffect(() => {
    const targetId = eventId || selectedEventId || events[0]?.id || null;
    if (targetId && targetId !== selectedEventId) {
      setSelectedEventId(targetId);
    }
  }, [eventId, events, selectedEventId, setSelectedEventId]);

  if (!selectedEvent) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#EAECF0] bg-white p-12 text-center">
        <Sparkles size={28} className="mx-auto text-[#E52D43]" />
        <h2 className="mt-3 text-lg font-semibold text-[#191919]">{t.emptyTitle}</h2>
        <p className="mt-1 text-sm text-[#667085]">{t.emptySub}</p>
        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E52D43] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
        >
          <Plus size={16} /> {t.newEvent}
        </button>
      </div>
    );
  }

  return (
    <GuestInvitationsView
      event={selectedEvent}
      guests={guests}
      onRefreshGuests={() => loadEventDetails(selectedEvent.id)}
      onAddGuest={handleAddGuest}
      onUpdateGuest={handleUpdateGuest}
      onDeleteGuest={handleDeleteGuest}
      onToast={showToast}
      onError={setError}
    />
  );
}

export default GuestInvitationsPage;
