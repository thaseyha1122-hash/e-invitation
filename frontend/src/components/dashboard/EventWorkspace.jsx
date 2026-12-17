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
import InvitationStudioPanel from "./InvitationStudioPanel";

function EventWorkspace({
  event,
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
    title: "",
    category: "Venue",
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
    e.preventDefault();
    setSavingStudio(true);
    try {
      await onSaveStudio();
    } finally {
      setSavingStudio(false);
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

  const handleExpenseCreate = async (e) => {
    e.preventDefault();
    const ok = await onAddExpense(newExpense);
    if (ok) {
      setNewExpense({ title: "", category: "Venue", amount: "", paidAmount: "", notes: "" });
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
      {/* Compact Single-Row Tabs + Quick Link Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[#E4D9EE] bg-white p-1 shadow-[0_4px_14px_rgba(48,36,58,0.04)]">
          {[
            { id: "invitation", label: "Invitation Studio", icon: Sparkles },
            { id: "gifts", label: "Gifts", icon: Gift },
            { id: "expenses", label: "Expenses", icon: Receipt },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-white shadow-[0_4px_12px_rgba(118,83,154,0.25)]"
                    : "text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
                }`}
              >
                <Icon size={13} /> {label}
              </button>
            );
          })}
        </div>

        {(publicUrl || (invitationForm.isPublished && invitationForm.slug)) && (
          <div className="flex flex-wrap items-center gap-2">
            {publicUrl && (
              <button
                type="button"
                onClick={() => onCopyLink(publicUrl)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E4D9EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#FAF7FD]"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy Link"}
              </button>
            )}
            {invitationForm.isPublished && invitationForm.slug && (
              <Link
                to={`/i/${invitationForm.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
              >
                Open Invitation <ExternalLink size={13} />
              </Link>
            )}
          </div>
        )}
      </div>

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
        <div className="space-y-3.5 rounded-3xl border border-[#EAE4F1] bg-white p-4 shadow-[0_6px_24px_rgba(48,36,58,0.03)] sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
              <p className="text-xs font-medium text-[#8C7FA0]">Going</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-emerald-700">
                {rsvpData.stats?.attendingCount || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
              <p className="text-xs font-medium text-[#8C7FA0]">Total Seats</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#302544]">
                {rsvpData.stats?.totalAttendingGuests || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
              <p className="text-xs font-medium text-[#8C7FA0]">Not Going</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-rose-600">
                {rsvpData.stats?.declinedCount || 0}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9589A8]"
                />
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Search guests..."
                  className="rounded-full border border-[#E4D9EE] bg-[#FAF7FD] py-2 pl-9 pr-4 text-xs outline-none focus:border-[#8F78A8] focus:bg-white"
                />
              </div>
              <select
                value={guestGroupFilter}
                onChange={(e) => setGuestGroupFilter(e.target.value)}
                className="rounded-full border border-[#E4D9EE] bg-white px-4 py-2 text-xs font-medium text-[#302544]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-4 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
              >
                <Download size={13} /> Export CSV
              </button>
              {onOpenGuestInvitations && (
                <button
                  type="button"
                  onClick={onOpenGuestInvitations}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(118,83,154,0.25)] transition hover:brightness-105"
                >
                  Manage Invitations →
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1]">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4F1] bg-[#FAF7FD] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8C7FA0]">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">Reply</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4F1]">
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-sm text-[#9589A8]">
                      No guests yet. Click + Add Guest to start.
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest, idx) => {
                    const rsvpStatus = guest.rsvps?.[0]?.status || "PENDING";
                    return (
                      <tr key={guest.id} className="transition hover:bg-[#FAF7FD]">
                        <td className="px-4 py-3 text-xs font-semibold text-[#8C7FA0]">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F3EDF8] text-xs font-bold text-[#76539A]">
                              {(guest.fullName || "G").charAt(0).toUpperCase()}
                            </span>
                            <span className="font-semibold text-[#302544]">{guest.fullName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#6F627A]">
                          {guest.phone || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#F3EDF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#76539A]">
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
                                className="rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3 py-1 text-xs font-semibold text-[#76539A] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
                              >
                                Copy Invite
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingGuest({ ...guest })}
                              className="rounded-full p-1.5 text-[#8C7FA0] transition hover:bg-[#F3EDF8] hover:text-[#302544]"
                              aria-label={`Edit ${guest.fullName}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({ type: "guest", id: guest.id, label: guest.fullName })
                              }
                              className="rounded-full p-1.5 text-[#8C7FA0] transition hover:bg-rose-50 hover:text-rose-600"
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
            <h3 className="mb-2 text-sm font-semibold text-[#302544]">Guest Replies</h3>
            <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1]">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE4F1] bg-[#FAF7FD] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8C7FA0]">
                    <th className="w-12 px-4 py-2.5">No</th>
                    <th className="px-4 py-2.5">Guest Name</th>
                    <th className="px-4 py-2.5">Seats</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE4F1]">
                  {(rsvpData.rsvps || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-5 text-center text-sm text-[#9589A8]">
                        No replies yet.
                      </td>
                    </tr>
                  ) : (
                    rsvpData.rsvps.map((rsvp, idx) => (
                      <tr key={rsvp.id} className="hover:bg-[#FAF7FD]">
                        <td className="px-4 py-3 text-xs font-semibold text-[#8C7FA0]">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-[#302544]">{rsvp.guestName}</td>
                        <td className="px-4 py-3 text-xs font-medium text-[#6F627A]">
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
                        <td className="px-4 py-3 text-xs italic text-[#8C7FA0]">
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
        <div className="space-y-4 rounded-3xl border border-[#EAE4F1] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid flex-1 grid-cols-2 gap-3 sm:max-w-md">
              <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
                <p className="text-xs font-medium text-[#8C7FA0]">Total Gifts (USD)</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-emerald-700">
                  ${totalGiftsUsd.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
                <p className="text-xs font-medium text-[#8C7FA0]">Entries</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#302544]">
                  {(giftsData.gifts || []).length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddGiftModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(118,83,154,0.25)] transition hover:brightness-105"
            >
              + Add Gift
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1]">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4F1] bg-[#FAF7FD] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8C7FA0]">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Guest Name</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Remark</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4F1]">
                {(giftsData.gifts || []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-[#9589A8]">
                      No gifts recorded yet. Click + Add Gift to start.
                    </td>
                  </tr>
                ) : (
                  giftsData.gifts.map((gift, idx) => (
                    <tr key={gift.id} className="hover:bg-[#FAF7FD]">
                      <td className="px-4 py-3 text-xs font-semibold text-[#8C7FA0]">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-[#302544]">{gift.giverName}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        {Number(gift.amount).toLocaleString()} {gift.currency}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6F627A]">{gift.notes || "—"}</td>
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
                            className="rounded-full p-1.5 text-[#8C7FA0] transition hover:bg-[#F3EDF8] hover:text-[#302544]"
                            aria-label={`Edit ${gift.giverName}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ type: "gift", id: gift.id, label: gift.giverName })
                            }
                            className="rounded-full p-1.5 text-[#9589A8] hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${gift.giverName}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* D. EXPENSES */}
      {activeTab === "expenses" && (
        <div className="space-y-4 rounded-3xl border border-[#EAE4F1] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid flex-1 grid-cols-3 gap-3 sm:max-w-xl">
              <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
                <p className="text-xs font-medium text-[#8C7FA0]">Budget</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#302544]">
                  ${totalBudget.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
                <p className="text-xs font-medium text-[#8C7FA0]">Paid</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#6F5A9B]">
                  ${totalPaid.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-3.5">
                <p className="text-xs font-medium text-[#8C7FA0]">Balance</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#302544]">
                  ${remainingBudget.toLocaleString()}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddExpenseModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(118,83,154,0.25)] transition hover:brightness-105"
            >
              + Add Expense
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1]">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4F1] bg-[#FAF7FD] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8C7FA0]">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Remark</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4F1]">
                {(expensesData.expenses || []).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-sm text-[#9589A8]">
                      No expenses added yet. Click + Add Expense to start.
                    </td>
                  </tr>
                ) : (
                  expensesData.expenses.map((ex, idx) => (
                    <tr key={ex.id} className="hover:bg-[#FAF7FD]">
                      <td className="px-4 py-3 text-xs font-semibold text-[#8C7FA0]">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-[#302544]">{ex.title}</td>
                      <td className="px-4 py-3 text-xs text-[#6F627A]">{ex.category || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-[#302544]">
                        ${Number(ex.amount).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#76539A]">
                        ${Number(ex.paidAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6F627A]">{ex.notes || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingExpense({
                                id: ex.id,
                                title: ex.title || "",
                                category: ex.category || "",
                                amount: ex.amount ?? "",
                                paidAmount: ex.paidAmount ?? "",
                                notes: ex.notes || "",
                              })
                            }
                            className="rounded-full p-1.5 text-[#8C7FA0] transition hover:bg-[#F3EDF8] hover:text-[#302544]"
                            aria-label={`Edit ${ex.title}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ type: "expense", id: ex.id, label: ex.title })
                            }
                            className="rounded-full p-1.5 text-[#9589A8] hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${ex.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={closeGiftModal}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-base font-semibold text-[#302544]">
                  {isEdit ? "Edit Gift" : "Add Gift"}
                </h3>
                <button
                  type="button"
                  onClick={closeGiftModal}
                  className="grid size-8 place-items-center rounded-full border border-[#EAE4F1] text-[#9589A8]"
                >
                  <X size={15} />
                </button>
              </div>
              <form
                onSubmit={isEdit ? handleGiftSaveEdit : handleGiftCreate}
                className="space-y-3.5"
              >
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Guest Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Sokha & Dara"
                    value={giftForm.giverName}
                    onChange={(e) => setGiftForm((g) => ({ ...g, giverName: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Amount *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="50"
                      value={giftForm.amount}
                      onChange={(e) => setGiftForm((g) => ({ ...g, amount: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Currency</label>
                    <select
                      value={giftForm.currency}
                      onChange={(e) => setGiftForm((g) => ({ ...g, currency: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                    >
                      <option value="USD">USD</option>
                      <option value="KHR">KHR</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Remark (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. ABA transfer, Wedding envelope"
                    value={giftForm.notes}
                    onChange={(e) => setGiftForm((g) => ({ ...g, notes: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={closeExpenseModal}
          >
            <div
              className="w-full max-w-md rounded-3xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-base font-semibold text-[#302544]">
                  {isEdit ? "Edit Expense" : "Add Expense"}
                </h3>
                <button
                  type="button"
                  onClick={closeExpenseModal}
                  className="grid size-8 place-items-center rounded-full border border-[#EAE4F1] text-[#9589A8]"
                >
                  <X size={15} />
                </button>
              </div>
              <form
                onSubmit={isEdit ? handleExpenseSaveEdit : handleExpenseCreate}
                className="space-y-3.5"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Item *</label>
                    <input
                      type="text"
                      required
                      placeholder="Catering"
                      value={expenseForm.title}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Category *</label>
                    <input
                      type="text"
                      required
                      placeholder="Venue, Food..."
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, category: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Budget ($) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      placeholder="500"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm((ex) => ({ ...ex, amount: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#5A4B66]">Paid ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="200"
                      value={expenseForm.paidAmount}
                      onChange={(e) =>
                        setExpenseForm((ex) => ({ ...ex, paidAmount: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Remark (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Deposit paid to vendor"
                    value={expenseForm.notes}
                    onChange={(e) => setExpenseForm((ex) => ({ ...ex, notes: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
                >
                  {isEdit ? "Save Expense" : "+ Add Expense"}
                </button>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Add Guest Popup Card */}
      {showAddGuestModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddGuestModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#302544]">Add Guest</h3>
              <button
                type="button"
                onClick={() => setShowAddGuestModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAE4F1] text-[#9589A8]"
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleGuestCreate} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Guest Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Dara Sok"
                  value={newGuest.fullName}
                  onChange={(e) => setNewGuest((g) => ({ ...g, fullName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Phone Number</label>
                <input
                  type="tel"
                  placeholder="012 345 678"
                  value={newGuest.phone}
                  onChange={(e) => setNewGuest((g) => ({ ...g, phone: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Group</label>
                <input
                  type="text"
                  placeholder="e.g. Family, Friends, VIP"
                  value={newGuest.groupName}
                  onChange={(e) => setNewGuest((g) => ({ ...g, groupName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-[#E4D9EE] bg-[#FAF7FD]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingGuest(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#302544]">Edit Guest</h3>
              <button type="button" onClick={() => setEditingGuest(null)} className="text-[#9589A8]">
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
                className="w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                value={editingGuest.phone || ""}
                onChange={(e) => setEditingGuest((g) => ({ ...g, phone: e.target.value }))}
                placeholder="Phone"
                className="w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={editingGuest.groupName || ""}
                onChange={(e) => setEditingGuest((g) => ({ ...g, groupName: e.target.value }))}
                placeholder="Group"
                className="w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#302544]">Confirm Removal</h3>
            <p className="mt-2 text-sm text-[#9589A8]">
              Are you sure you want to remove <strong>{confirmDelete.label}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#EAE4F1] px-4 py-2 text-xs font-semibold text-[#302544]"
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
