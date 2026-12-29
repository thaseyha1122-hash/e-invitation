import { Plus, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDashboard } from "../../contexts/DashboardContext";
import EventWorkspace from "./EventWorkspace";

function WorkspaceRouteView({ tab }) {
  const { eventId } = useParams();
  const {
    t,
    events,
    eventTypes,
    templates,
    eventMedia,
    selectedEventId,
    setSelectedEventId,
    loadedEventId,
    selectedEvent,
    invitationForm,
    setInvitationForm,
    eventEditForm,
    setEventEditForm,
    guests,
    rsvpData,
    giftsData,
    expensesData,
    copiedSlug,
    setShowCreateEvent,
    navigateToSection,
    handleSaveStudio,
    handleTogglePublish,
    handleUploadMedia,
    handleDeleteMedia,
    handleAddGuest,
    handleUpdateGuest,
    handleDeleteGuest,
    handleExportCsv,
    handleAddGift,
    handleUpdateGift,
    handleDeleteGift,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
    handleCopyUrl,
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

  if (tab === "invitation" && loadedEventId !== selectedEvent.id) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-[#EAECF0] bg-white text-sm font-semibold text-[#667085]">
        Loading Invitation Studio...
      </div>
    );
  }

  return (
    <EventWorkspace
      event={selectedEvent}
      events={events}
      templates={templates}
      eventTypes={eventTypes}
      eventMedia={eventMedia}
      invitationForm={invitationForm}
      setInvitationForm={setInvitationForm}
      eventEditForm={eventEditForm}
      setEventEditForm={setEventEditForm}
      activeTab={tab}
      onTabChange={(nextTab) => {
        const nextSection = nextTab === "invitation" ? "studio" : nextTab;
        navigateToSection(nextSection, selectedEvent.id);
      }}
      onSaveStudio={handleSaveStudio}
      onTogglePublish={handleTogglePublish}
      onUploadMedia={handleUploadMedia}
      onDeleteMedia={handleDeleteMedia}
      guests={guests}
      rsvpData={rsvpData}
      giftsData={giftsData}
      expensesData={expensesData}
      onAddGuest={handleAddGuest}
      onUpdateGuest={handleUpdateGuest}
      onDeleteGuest={handleDeleteGuest}
      onExportCsv={handleExportCsv}
      onAddGift={handleAddGift}
      onUpdateGift={handleUpdateGift}
      onDeleteGift={handleDeleteGift}
      onAddExpense={handleAddExpense}
      onUpdateExpense={handleUpdateExpense}
      onDeleteExpense={handleDeleteExpense}
      onBack={() => navigateToSection("overview")}
      onCopyLink={(url) => handleCopyUrl(url, "active")}
      onOpenGuestInvitations={() => navigateToSection("guest-invitations", selectedEvent.id)}
      copied={copiedSlug === "active"}
    />
  );
}

export default WorkspaceRouteView;
