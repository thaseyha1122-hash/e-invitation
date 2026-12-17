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
      <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#EAE4F1] bg-white p-12 text-center">
        <Sparkles size={28} className="mx-auto text-[#8B79B9]" />
        <h2 className="mt-3 text-lg font-semibold text-[#302544]">{t.emptyTitle}</h2>
        <p className="mt-1 text-sm text-[#9589A8]">{t.emptySub}</p>
        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
        >
          <Plus size={16} /> {t.newEvent}
        </button>
      </div>
    );
  }

  return (
    <EventWorkspace
      event={selectedEvent}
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
