import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Gift,
  Globe,
  MapPin,
  Monitor,
  Receipt,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import KpiCard from "../ui/KpiCard";
import InvitationStudioPanel from "./InvitationStudioPanel";

const EXPENSE_CATEGORIES = [
  { value: "Venue", en: "Venue", km: "ទីកន្លែង" },
  { value: "Catering", en: "Catering / Food", km: "ម្ហូបអាហារ" },
  { value: "Decoration", en: "Decoration", km: "ការតុបតែង" },
  { value: "Photography", en: "Photography / Video", km: "ថតរូប / វីដេអូ" },
  { value: "Attire", en: "Attire / Makeup", km: "សម្លៀកបំពាក់ / ផាត់មុខ" },
  { value: "Music", en: "Music / Entertainment", km: "តន្ត្រី / កម្សាន្ត" },
  { value: "Invitations", en: "Invitations", km: "សំបុត្រអញ្ជើញ" },
  { value: "Transport", en: "Transport", km: "ការដឹកជញ្ជូន" },
  { value: "Gifts", en: "Gifts / Favors", km: "កាដូ / អនុស្សាវរីយ៍" },
  { value: "Other", en: "Other", km: "ផ្សេងៗ" },
];

const EVENT_BADGE_COLORS = [
  "#BE123C",
  "#1D4ED8",
  "#047857",
  "#C2410C",
  "#7E22CE",
  "#334155",
];

function getEventBadgeColor(label = "") {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = (hash * 31 + label.charCodeAt(i)) | 0;
  }
  return EVENT_BADGE_COLORS[Math.abs(hash) % EVENT_BADGE_COLORS.length];
}

function EventWorkspace({
  event,
  events = [],
  templates,
  eventTypes = [],
  eventMedia = [],
  invitationForm,
  setInvitationForm,
  eventEditForm,
  setEventEditForm,
  activeTab: controlledTab,
  onTabChange,
  onSaveStudio,
  onTogglePublish,
  onUploadMedia,
  onDeleteMedia,
  guests,
  rsvpData,
  giftsData,
  expensesData,
  onAddGuest,
  onUpdateGuest,
  onDeleteGuest,
  onExportCsv,
  onAddGift,
  onUpdateGift,
  onDeleteGift,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onBack,
  onCopyLink,
  onOpenGuestInvitations,
  copied,
}) {
  const { language } = useLanguage();
  const isKm = language === "km";
  const [internalTab, setInternalTab] = useState("invitation");
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };
  const [previewDevice, setPreviewDevice] = useState("mobile");
  const [previewLang, setPreviewLang] = useState("en");

  const [newGuest, setNewGuest] = useState({ fullName: "", phone: "", groupName: "", maxSeats: 1 });
  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [guestSearch, setGuestSearch] = useState("");
  const [guestGroupFilter, setGuestGroupFilter] = useState("ALL");

  const [newGift, setNewGift] = useState({ giverName: "", amount: "", currency: "USD", notes: "" });
  const [showAddGiftModal, setShowAddGiftModal] = useState(false);
  const [editingGift, setEditingGift] = useState(null);
  const [newExpense, setNewExpense] = useState({
    eventId: event?.id || "",
    title: "",
    category: "",
    amount: "",
    paidAmount: "",
    notes: "",
  });
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [savingStudio, setSavingStudio] = useState(false);

  const selectedTemplate =
    templates.find((t) => t.id === invitationForm.templateId) || templates[0] || null;
  const publicUrl = invitationForm.slug ? `${window.location.origin}/i/${invitationForm.slug}` : "";

  const guestGroups = Array.from(new Set(guests.map((g) => g.groupName).filter(Boolean)));

  const filteredGuests = guests.filter((g) => {
    if (guestGroupFilter !== "ALL" && g.groupName !== guestGroupFilter) return false;
    const q = guestSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      g.fullName.toLowerCase().includes(q) ||
      (g.phone || "").toLowerCase().includes(q) ||
      (g.groupName || "").toLowerCase().includes(q)
    );
  });

  const handleStudioSubmit = async (e) => {
    const isDomEvent = e && typeof e.preventDefault === "function";
    if (isDomEvent) e.preventDefault();
    const silent = !isDomEvent && Boolean(e?.silent);
    if (!silent) setSavingStudio(true);
    try {
      return await onSaveStudio(silent ? { silent: true } : undefined);
    } finally {
      if (!silent) setSavingStudio(false);
    }
  };

  const handleGuestCreate = async (e) => {
    e.preventDefault();
    const ok = await onAddGuest(newGuest);
    if (ok) {
      setNewGuest({ fullName: "", phone: "", groupName: "", maxSeats: 1 });
      setShowAddGuestModal(false);
    }
  };

  const handleGuestSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingGuest) return;
    const ok = await onUpdateGuest(editingGuest.id, editingGuest);
    if (ok) setEditingGuest(null);
  };

  const handleGiftCreate = async (e) => {
    e.preventDefault();
    const ok = await onAddGift(newGift);
    if (ok) {
      setNewGift({ giverName: "", amount: "", currency: "USD", notes: "" });
      setShowAddGiftModal(false);
    }
  };

  const handleGiftSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingGift) return;
    const ok = await onUpdateGift(editingGift.id, editingGift);
    if (ok) setEditingGift(null);
  };

  const openAddExpenseModal = () => {
    setNewExpense({
      eventId: event?.id || events[0]?.id || "",
      title: "",
      category: "",
      amount: "",
      paidAmount: "",
      notes: "",
    });
    setShowAddExpenseModal(true);
  };

  const handleExpenseCreate = async (e) => {
    e.preventDefault();
    const ok = await onAddExpense({
      ...newExpense,
      eventId: newExpense.eventId || event?.id,
    });
    if (ok) {
      setNewExpense({
        eventId: event?.id || "",
        title: "",
        category: "",
        amount: "",
        paidAmount: "",
        notes: "",
      });
      setShowAddExpenseModal(false);
    }
  };

  const handleExpenseSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingExpense) return;
    const ok = await onUpdateExpense(editingExpense.id, editingExpense);
    if (ok) setEditingExpense(null);
  };

  const handleConfirmDeleteAction = async () => {
    if (!confirmDelete) return;
    if (confirmDelete.type === "guest") await onDeleteGuest(confirmDelete.id);
    if (confirmDelete.type === "gift") await onDeleteGift(confirmDelete.id);
    if (confirmDelete.type === "expense") await onDeleteExpense(confirmDelete.id);
    setConfirmDelete(null);
  };

  const totalGiftsUsd = giftsData.summary?.totalUsd || 0;
  const totalBudget = expensesData.summary?.totalBudgetUsd || 0;
  const totalPaid = expensesData.summary?.totalPaidUsd || 0;
  const remainingBudget = Math.max(0, totalBudget - totalPaid);

  const previewCouple =
    previewLang === "km"
      ? invitationForm.coupleKm || invitationForm.coupleEn || eventEditForm.hostNames || event.title
      : invitationForm.coupleEn || eventEditForm.hostNames || event.title;

  return (
    <div className="space-y-3">
      {/* Quick Link Actions (shown only on non-Studio, non-Gift, non-Expense views) */}
      {activeTab !== "invitation" &&
        activeTab !== "gifts" &&
        activeTab !== "expenses" &&
        (publicUrl || (invitationForm.isPublished && invitationForm.slug)) && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {publicUrl && (
              <button
                type="button"
                onClick={() => onCopyLink(publicUrl)}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EAECF0] bg-white px-3.5 text-[13px] font-semibold text-[#191919] transition hover:border-[#191919]"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copied ? "Copied" : "Copy Link"}</span>
              </button>
            )}
            {invitationForm.isPublished && invitationForm.slug && (
              <Link
                to={`/i/${invitationForm.slug}`}
                target="_blank"
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#E52D43] px-4 text-[13px] font-semibold text-white transition hover:bg-[#C91F35]"
              >
                <span>Open Invitation</span>
                <ExternalLink size={14} />
              </Link>
            )}
          </div>
        )}

      {/* A. INVITATION STUDIO */}
      {activeTab === "invitation" && (
        <InvitationStudioPanel
          event={event}
          templates={templates}
          eventTypes={eventTypes}
          invitationForm={invitationForm}
          setInvitationForm={setInvitationForm}
          eventEditForm={eventEditForm}
          setEventEditForm={setEventEditForm}
          eventMedia={eventMedia}
          rsvpData={rsvpData}
          onSaveStudio={handleStudioSubmit}
          onTogglePublish={onTogglePublish}
          onUploadMedia={onUploadMedia}
          onDeleteMedia={onDeleteMedia}
          savingStudio={savingStudio}
          publicUrl={publicUrl}
          onCopy={onCopyLink}
          copied={copied}
        />
      )}

      {/* B. GUESTS & RSVP */}
      {activeTab === "guests" && (
        <div className="space-y-3.5 rounded-3xl border border-[#EAECF0] bg-white p-4 shadow-[0_6px_24px_rgba(48,36,58,0.03)] sm:p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <KpiCard
              label="Going"
              value={rsvpData.stats?.attendingCount || 0}
              icon={Check}
              bgColor="#047857"
            />
            <KpiCard
              label="Total Seats"
              value={rsvpData.stats?.totalAttendingGuests || 0}
              icon={Users}
              bgColor="#1D4ED8"
            />
            <KpiCard
              label="Not Going"
              value={rsvpData.stats?.declinedCount || 0}
              icon={X}
              bgColor="#BE123C"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
                />
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Search guests..."
                  className="rounded-full border border-[#EAECF0] bg-[#F7F8FA] py-2 pl-9 pr-4 text-xs outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <select
                value={guestGroupFilter}
                onChange={(e) => setGuestGroupFilter(e.target.value)}
                className="rounded-full border border-[#EAECF0] bg-white px-4 py-2 text-xs font-medium text-[#191919]"
              >
                <option value="ALL">All Groups</option>
                {guestGroups.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:bg-[#FFF0F1]"
              >
                <Download size={13} /> Export CSV
              </button>
              {onOpenGuestInvitations && (
                <button
                  type="button"
                  onClick={onOpenGuestInvitations}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(118,83,154,0.25)] transition hover:brightness-105"
                >
                  Manage Invitations →
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[#EAECF0]">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">Reply</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-sm text-[#667085]">
                      No guests yet. Click + Add Guest to start.
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest, idx) => {
                    const rsvpStatus = guest.rsvps?.[0]?.status || "PENDING";
                    return (
                      <tr key={guest.id} className="transition hover:bg-[#F7F8FA]">
                        <td className="px-4 py-3 text-xs font-semibold text-[#667085]">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#FFF0F1] text-xs font-bold text-[#C91F35]">
                              {(guest.fullName || "G").charAt(0).toUpperCase()}
                            </span>
                            <span className="font-semibold text-[#191919]">{guest.fullName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#667085]">
                          {guest.phone || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#C91F35]">
                            {guest.groupName || "General"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              rsvpStatus === "ATTENDING"
                                ? "bg-emerald-50 text-emerald-700"
                                : rsvpStatus === "DECLINED"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {rsvpStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {publicUrl && (
                              <button
                                type="button"
                                onClick={() => onCopyLink(publicUrl)}
                                className="rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1 text-xs font-semibold text-[#C91F35] transition hover:border-[#E52D43] hover:bg-[#FFF0F1]"
                              >
                                Copy Invite
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingGuest({ ...guest })}
                              className="rounded-full p-1.5 text-[#667085] transition hover:bg-[#FFF0F1] hover:text-[#191919]"
                              aria-label={`Edit ${guest.fullName}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({ type: "guest", id: guest.id, label: guest.fullName })
                              }
                              className="rounded-full p-1.5 text-[#667085] transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Remove ${guest.fullName}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-[#191919]">Guest Replies</h3>
            <div className="overflow-x-auto rounded-[12px] border border-[#EAECF0]">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                    <th className="w-12 px-4 py-2.5">No</th>
                    <th className="px-4 py-2.5">Guest Name</th>
                    <th className="px-4 py-2.5">Seats</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {(rsvpData.rsvps || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-5 text-center text-sm text-[#667085]">
                        No replies yet.
                      </td>
                    </tr>
                  ) : (
                    rsvpData.rsvps.map((rsvp, idx) => (
                      <tr key={rsvp.id} className="hover:bg-[#F7F8FA]">
                        <td className="px-4 py-3 text-xs font-semibold text-[#667085]">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-[#191919]">{rsvp.guestName}</td>
                        <td className="px-4 py-3 text-xs font-medium text-[#667085]">
                          {rsvp.guestCount} {rsvp.guestCount === 1 ? "seat" : "seats"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              rsvp.status === "ATTENDING"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {rsvp.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs italic text-[#667085]">
                          {rsvp.message || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* C. GIFTS */}
      {activeTab === "gifts" && (
        <div className="space-y-4 rounded-xl border border-[#EAECF0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 border-b border-[#EAECF0] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-[-0.015em] text-[#191919]">
                {isKm ? "ចំណងដៃ និង វិភាគទាន" : "Gifts & Contributions"}
              </h2>
              <p className="mt-0.5 text-xs text-[#667085] sm:text-sm">
                {isKm
                  ? "កត់ត្រាចំណងដៃ ស្រោមសំបុត្រ និងកំណត់សម្គាល់របស់ភ្ញៀវនៅកន្លែងតែមួយ។"
                  : "Track wedding gifts, envelopes, and guest remarks in one place."}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {publicUrl && (
                <button
                  type="button"
                  onClick={() => onCopyLink(publicUrl)}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>
                    {copied ? (isKm ? "បានចម្លង" : "Copied") : isKm ? "ចម្លងតំណ" : "Copy Link"}
                  </span>
                </button>
              )}
              {invitationForm.isPublished && invitationForm.slug && (
                <Link
                  to={`/i/${invitationForm.slug}`}
                  target="_blank"
                  className="hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] sm:inline-flex"
                >
                  <span>{isKm ? "បើកសំបុត្រអញ្ជើញ" : "Open Invitation"}</span>
                  <ExternalLink size={14} />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setShowAddGiftModal(true)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35] sm:flex-none"
              >
                {isKm ? "+ បន្ថែមចំណងដៃ" : "+ Add Gift"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <KpiCard
              label={isKm ? "ចំណងដៃសរុប (USD)" : "Total Gifts (USD)"}
              value={`$${totalGiftsUsd.toLocaleString()}`}
              icon={Gift}
              bgColor="#047857"
            />
            <KpiCard
              label={isKm ? "ចំនួនកំណត់ត្រា" : "Total Entries"}
              value={(giftsData.gifts || []).length}
              icon={Users}
              bgColor="#1D4ED8"
            />
            <div className="col-span-2 sm:col-span-1">
              <KpiCard
                label={isKm ? "ចំណងដៃមធ្យម (USD)" : "Average Gift (USD)"}
                value={`$${
                  (giftsData.gifts || []).length > 0
                    ? Math.round(totalGiftsUsd / giftsData.gifts.length).toLocaleString()
                    : 0
                }`}
                icon={Sparkles}
                bgColor="#7E22CE"
              />
            </div>
          </div>

          {(giftsData.gifts || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EAECF0] bg-[#FAFAFB] px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-[#FFF0F1] text-[#E52D43]">
                <Gift size={22} />
              </span>
              <p className="mt-3 text-base font-bold text-[#191919]">
                {isKm ? "មិនទាន់មានកំណត់ត្រាចំណងដៃទេ" : "No gifts recorded yet"}
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#667085]">
                {isKm
                  ? "ចាប់ផ្តើមកត់ត្រាស្រោមសំបុត្រ និងចំណងដៃពីភ្ញៀវរបស់អ្នក។"
                  : "Start tracking envelopes and gifts from your guests."}
              </p>
              <button
                type="button"
                onClick={() => setShowAddGiftModal(true)}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
              >
                {isKm ? "+ បន្ថែមចំណងដៃដំបូង" : "+ Add First Gift"}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#EAECF0]">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                    <th className="w-12 px-4 py-3">No</th>
                    <th className="px-4 py-3">Guest Name</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Remark</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {giftsData.gifts.map((gift, idx) => (
                    <tr key={gift.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="px-4 py-3 text-xs font-medium text-[#667085]">{idx + 1}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-[#191919]">{gift.giverName}</td>
                      <td className="px-4 py-3">
                        <span
                          style={{ backgroundColor: getEventBadgeColor(event?.title || "") }}
                          className="inline-flex max-w-[180px] truncate rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow-2xs"
                        >
                          {event?.title || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-emerald-700">
                        {Number(gift.amount).toLocaleString()} {gift.currency}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#667085]">{gift.notes || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingGift({
                                id: gift.id,
                                giverName: gift.giverName || "",
                                amount: gift.amount ?? "",
                                currency: gift.currency || "USD",
                                notes: gift.notes || "",
                              })
                            }
                            className="rounded-lg border border-[#EAECF0] p-2 text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
                            aria-label={`Edit ${gift.giverName}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ type: "gift", id: gift.id, label: gift.giverName })
                            }
                            className="rounded-lg border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50"
                            aria-label={`Delete ${gift.giverName}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* D. EXPENSES */}
      {activeTab === "expenses" && (
        <div className="space-y-4 rounded-xl border border-[#EAECF0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 border-b border-[#EAECF0] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-[-0.015em] text-[#191919]">
                {isKm ? "ការចំណាយកម្មវិធី" : "Event Expenses"}
              </h2>
              <p className="mt-0.5 text-xs text-[#667085] sm:text-sm">
                {isKm
                  ? "គ្រប់គ្រងថវិកា មុខទំនិញដែលបានបង់ និងសមតុល្យនៅសល់។"
                  : "Manage your budget, paid items, and remaining balance."}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {publicUrl && (
                <button
                  type="button"
                  onClick={() => onCopyLink(publicUrl)}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>
                    {copied ? (isKm ? "បានចម្លង" : "Copied") : isKm ? "ចម្លងតំណ" : "Copy Link"}
                  </span>
                </button>
              )}
              {invitationForm.isPublished && invitationForm.slug && (
                <Link
                  to={`/i/${invitationForm.slug}`}
                  target="_blank"
                  className="hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] sm:inline-flex"
                >
                  <span>{isKm ? "បើកសំបុត្រអញ្ជើញ" : "Open Invitation"}</span>
                  <ExternalLink size={14} />
                </Link>
              )}
              <button
                type="button"
                onClick={openAddExpenseModal}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35] sm:flex-none"
              >
                {isKm ? "+ បន្ថែមចំណាយ" : "+ Add Expense"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <KpiCard
              label={isKm ? "ថវិកា" : "Budget"}
              value={`$${totalBudget.toLocaleString()}`}
              icon={Receipt}
              bgColor="#334155"
            />
            <KpiCard
              label={isKm ? "បានបង់" : "Paid"}
              value={`$${totalPaid.toLocaleString()}`}
              icon={Check}
              bgColor="#047857"
            />
            <div className="col-span-2 sm:col-span-1">
              <KpiCard
                label={isKm ? "នៅសល់" : "Balance"}
                value={`$${remainingBudget.toLocaleString()}`}
                icon={Sparkles}
                bgColor="#C2410C"
              />
            </div>
          </div>

          {(expensesData.expenses || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#EAECF0] bg-[#FAFAFB] px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-[#FFF0F1] text-[#E52D43]">
                <Receipt size={22} />
              </span>
              <p className="mt-3 text-base font-bold text-[#191919]">
                {isKm ? "មិនទាន់មានកំណត់ត្រាចំណាយទេ" : "No expenses added yet"}
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#667085]">
                {isKm
                  ? "បន្ថែមមុខចំណាយដំបូង ដើម្បីតាមដានថវិកាកម្មវិធីរបស់អ្នក។"
                  : "Add your first expense item to keep your event budget on track."}
              </p>
              <button
                type="button"
                onClick={openAddExpenseModal}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
              >
                {isKm ? "+ បន្ថែមចំណាយដំបូង" : "+ Add First Expense"}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#EAECF0]">
              <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                    <th className="w-12 px-4 py-3">No</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Remark</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {expensesData.expenses.map((ex, idx) => (
                    <tr key={ex.id} className="hover:bg-[#F7F8FA]">
                      <td className="px-4 py-3 text-xs font-semibold text-[#667085]">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-[#191919]">{ex.title}</td>
                      <td className="px-4 py-3">
                        <span
                          style={{ backgroundColor: getEventBadgeColor(event?.title || "") }}
                          className="inline-flex max-w-[180px] truncate rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow-2xs"
                        >
                          {event?.title || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#667085]">{ex.category || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-[#191919]">
                        ${Number(ex.amount).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#C91F35]">
                        ${Number(ex.paidAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#667085]">{ex.notes || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingExpense({
                                id: ex.id,
                                eventId: ex.eventId || event?.id || "",
                                title: ex.title || "",
                                category: ex.category || "",
                                amount: ex.amount ?? "",
                                paidAmount: ex.paidAmount ?? "",
                                notes: ex.notes || "",
                              })
                            }
                            className="rounded-full p-1.5 text-[#667085] transition hover:bg-[#FFF0F1] hover:text-[#191919]"
                            aria-label={`Edit ${ex.title}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ type: "expense", id: ex.id, label: ex.title })
                            }
                            className="rounded-full p-1.5 text-[#667085] hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${ex.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Gift Popup Card */}
      {(showAddGiftModal || editingGift) && (() => {
        const isEdit = Boolean(editingGift);
        const giftForm = isEdit ? editingGift : newGift;
        const setGiftForm = isEdit ? setEditingGift : setNewGift;
        const closeGiftModal = () => (isEdit ? setEditingGift(null) : setShowAddGiftModal(false));

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={closeGiftModal}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-base font-semibold text-[#191919]">
                  {isEdit ? "Edit Gift" : "Add Gift"}
                </h3>
                <button
                  type="button"
                  onClick={closeGiftModal}
                  className="grid size-8 place-items-center rounded-full border border-[#EAECF0] text-[#667085]"
                >
                  <X size={15} />
                </button>
              </div>
              <form
                onSubmit={isEdit ? handleGiftSaveEdit : handleGiftCreate}
                className="space-y-3.5"
              >
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Guest Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Sokha & Dara"
                    value={giftForm.giverName}
                    onChange={(e) => setGiftForm((g) => ({ ...g, giverName: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">Amount *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="50"
                      value={giftForm.amount}
                      onChange={(e) => setGiftForm((g) => ({ ...g, amount: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">Currency</label>
                    <select
                      value={giftForm.currency}
                      onChange={(e) => setGiftForm((g) => ({ ...g, currency: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                    >
                      <option value="USD">USD</option>
                      <option value="KHR">KHR</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Remark (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. ABA transfer, Wedding envelope"
                    value={giftForm.notes}
                    onChange={(e) => setGiftForm((g) => ({ ...g, notes: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
                >
                  {isEdit ? "Save Gift" : "+ Add Gift"}
                </button>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Add / Edit Expense Popup Card */}
      {(showAddExpenseModal || editingExpense) && (() => {
        const isEdit = Boolean(editingExpense);
        const expenseForm = isEdit ? editingExpense : newExpense;
        const setExpenseForm = isEdit ? setEditingExpense : setNewExpense;
        const closeExpenseModal = () =>
          isEdit ? setEditingExpense(null) : setShowAddExpenseModal(false);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={closeExpenseModal}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-base font-semibold text-[#191919]">
                  {isEdit ? (isKm ? "កែសម្រួលចំណាយ" : "Edit Expense") : isKm ? "បន្ថែមចំណាយ" : "Add Expense"}
                </h3>
                <button
                  type="button"
                  onClick={closeExpenseModal}
                  className="grid size-8 place-items-center rounded-full border border-[#EAECF0] text-[#667085]"
                >
                  <X size={15} />
                </button>
              </div>
              <form
                onSubmit={isEdit ? handleExpenseSaveEdit : handleExpenseCreate}
                className="space-y-3.5"
              >
                <div>
                  <label className="text-xs font-semibold text-[#344054]">
                    {isKm ? "ឈ្មោះកម្មវិធី *" : "Event Name *"}
                  </label>
                  <select
                    required
                    value={expenseForm.eventId || event?.id || ""}
                    onChange={(e) => setExpenseForm((ex) => ({ ...ex, eventId: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                  >
                    <option value="">{isKm ? "ជ្រើសរើសកម្មវិធី..." : "Select event..."}</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                    {events.length === 0 && event && (
                      <option value={event.id}>{event.title}</option>
                    )}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">
                      {isKm ? "មុខទំនិញ *" : "Item *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isKm ? "ម្ហូបអាហារ" : "Catering"}
                      value={expenseForm.title}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">
                      {isKm ? "ប្រភេទ *" : "Category *"}
                    </label>
                    <select
                      required
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, category: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                    >
                      <option value="">{isKm ? "ជ្រើសរើសប្រភេទ..." : "Select category..."}</option>
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {isKm ? cat.km : cat.en}
                        </option>
                      ))}
                      {expenseForm.category &&
                        !EXPENSE_CATEGORIES.some((cat) => cat.value === expenseForm.category) && (
                          <option value={expenseForm.category}>{expenseForm.category}</option>
                        )}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">
                      {isKm ? "ថវិកា ($) *" : "Budget ($) *"}
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="500"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, amount: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#344054]">
                      {isKm ? "បានបង់ ($)" : "Paid ($)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="200"
                      value={expenseForm.paidAmount}
                      onChange={(e) =>
                        setExpenseForm((ex) => ({ ...ex, paidAmount: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">
                    {isKm ? "កំណត់សម្គាល់ (ស្រេចចិត្ត)" : "Remark (optional)"}
                  </label>
                  <input
                    type="text"
                    placeholder={isKm ? "ឧ. ប្រាក់កក់បង់ឱ្យអ្នកផ្គត់ផ្គង់" : "e.g. Deposit paid to vendor"}
                    value={expenseForm.notes}
                    onChange={(e) => setExpenseForm((ex) => ({ ...ex, notes: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
                >
                  {isEdit
                    ? isKm
                      ? "រក្សាទុកចំណាយ"
                      : "Save Expense"
                    : isKm
                      ? "+ បន្ថែមចំណាយ"
                      : "+ Add Expense"}
                </button>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Add Guest Popup Card */}
      {showAddGuestModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddGuestModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#191919]">Add Guest</h3>
              <button
                type="button"
                onClick={() => setShowAddGuestModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAECF0] text-[#667085]"
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleGuestCreate} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Guest Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Dara Sok"
                  value={newGuest.fullName}
                  onChange={(e) => setNewGuest((g) => ({ ...g, fullName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Phone Number</label>
                <input
                  type="tel"
                  placeholder="012 345 678"
                  value={newGuest.phone}
                  onChange={(e) => setNewGuest((g) => ({ ...g, phone: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Group</label>
                <input
                  type="text"
                  placeholder="e.g. Family, Friends, VIP"
                  value={newGuest.groupName}
                  onChange={(e) => setNewGuest((g) => ({ ...g, groupName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
              >
                + Add Guest
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Guest Modal */}
      {editingGuest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingGuest(null)}
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#191919]">Edit Guest</h3>
              <button type="button" onClick={() => setEditingGuest(null)} className="text-[#667085]">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleGuestSaveEdit} className="space-y-3.5">
              <input
                type="text"
                required
                value={editingGuest.fullName}
                onChange={(e) => setEditingGuest((g) => ({ ...g, fullName: e.target.value }))}
                placeholder="Full name"
                className="w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                value={editingGuest.phone || ""}
                onChange={(e) => setEditingGuest((g) => ({ ...g, phone: e.target.value }))}
                placeholder="Phone"
                className="w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={editingGuest.groupName || ""}
                onChange={(e) => setEditingGuest((g) => ({ ...g, groupName: e.target.value }))}
                placeholder="Group"
                className="w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
              >
                Save Guest
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#191919]">Confirm Removal</h3>
            <p className="mt-2 text-sm text-[#667085]">
              Are you sure you want to remove <strong>{confirmDelete.label}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAction}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventWorkspace;
