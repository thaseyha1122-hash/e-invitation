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
import QRCodeCard from "./QRCodeCard";

function EventWorkspace({
  event,
  templates,
  invitationForm,
  setInvitationForm,
  eventEditForm,
  setEventEditForm,
  activeTab: controlledTab,
  onTabChange,
  onSaveStudio,
  onTogglePublish,
  guests,
  rsvpData,
  giftsData,
  expensesData,
  onAddGuest,
  onUpdateGuest,
  onDeleteGuest,
  onExportCsv,
  onAddGift,
  onDeleteGift,
  onAddExpense,
  onDeleteExpense,
  onBack,
  onCopyLink,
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
  const [editingGuest, setEditingGuest] = useState(null);
  const [guestSearch, setGuestSearch] = useState("");
  const [guestGroupFilter, setGuestGroupFilter] = useState("ALL");

  const [newGift, setNewGift] = useState({ giverName: "", amount: "", currency: "USD" });
  const [newExpense, setNewExpense] = useState({ title: "", category: "Venue", amount: "", paidAmount: "" });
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
    if (ok) setNewGuest({ fullName: "", phone: "", groupName: "", maxSeats: 1 });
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
    if (ok) setNewGift({ giverName: "", amount: "", currency: "USD" });
  };

  const handleExpenseCreate = async (e) => {
    e.preventDefault();
    const ok = await onAddExpense(newExpense);
    if (ok) setNewExpense({ title: "", category: "Venue", amount: "", paidAmount: "" });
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
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4F1] bg-white p-5">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="grid size-9 place-items-center rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] text-[#302544] hover:border-[#8B79B9]"
            aria-label="Back to all celebrations"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-[#302544]">{event.title}</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                  invitationForm.isPublished
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-[#F7F4FA] text-[#9589A8]"
                }`}
              >
                {invitationForm.isPublished ? "Published" : "Draft"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#9589A8]">
              {event.eventType?.nameEn} · {eventEditForm.venueName || "Venue not set"} ·{" "}
              {eventEditForm.eventDate ? new Date(eventEditForm.eventDate).toLocaleDateString() : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {publicUrl && (
            <button
              type="button"
              onClick={() => onCopyLink(publicUrl)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3.5 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy Link"}
            </button>
          )}
          {invitationForm.isPublished && invitationForm.slug && (
            <Link
              to={`/i/${invitationForm.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
            >
              Open Invitation <ExternalLink size={13} />
            </Link>
          )}
        </div>
      </div>

      {/* 3 Main Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#E4D9EE] bg-white p-1.5 shadow-[0_6px_18px_rgba(48,36,58,0.04)]">
        {[
          { id: "invitation", label: "Invitation Studio", icon: Sparkles },
          { id: "guests", label: `Guests & RSVP (${guests.length})`, icon: Users },
          { id: "finance", label: "Gifts & Budget", icon: Gift },
        ].map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-white shadow-[0_4px_12px_rgba(118,83,154,0.25)]"
                  : "text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          );
        })}
      </div>

      {/* A. INVITATION STUDIO */}
      {activeTab === "invitation" && (
        <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <form
            onSubmit={handleStudioSubmit}
            className="space-y-5 rounded-2xl border border-[#EAE4F1] bg-white p-6"
          >
            <h3 className="text-base font-semibold text-[#302544]">Customize Invitation &amp; Event</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Template
                </label>
                <select
                  value={invitationForm.templateId}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, templateId: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2.5 text-sm text-[#302544] outline-none focus:border-[#8B79B9]"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Default Language
                </label>
                <select
                  value={invitationForm.language}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, language: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2.5 text-sm text-[#302544] outline-none focus:border-[#8B79B9]"
                >
                  <option value="BILINGUAL">Khmer &amp; English</option>
                  <option value="KM">Khmer Only</option>
                  <option value="EN">English Only</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Display Names (English)
                </label>
                <input
                  type="text"
                  value={invitationForm.coupleEn}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, coupleEn: e.target.value }))}
                  placeholder="Sokha & Dara"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Display Names (Khmer)
                </label>
                <input
                  type="text"
                  value={invitationForm.coupleKm}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, coupleKm: e.target.value }))}
                  placeholder="សុខា និង តារា"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Event Date
                </label>
                <input
                  type="date"
                  value={eventEditForm.eventDate}
                  onChange={(e) => setEventEditForm((f) => ({ ...f, eventDate: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Start Time
                </label>
                <input
                  type="text"
                  value={eventEditForm.startTime}
                  onChange={(e) => setEventEditForm((f) => ({ ...f, startTime: e.target.value }))}
                  placeholder="05:00 PM"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  End Time
                </label>
                <input
                  type="text"
                  value={eventEditForm.endTime}
                  onChange={(e) => setEventEditForm((f) => ({ ...f, endTime: e.target.value }))}
                  placeholder="09:30 PM"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Venue Name
                </label>
                <input
                  type="text"
                  value={eventEditForm.venueName}
                  onChange={(e) => setEventEditForm((f) => ({ ...f, venueName: e.target.value }))}
                  placeholder="Koh Pich Grand Ballroom"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  Venue Address / Location
                </label>
                <input
                  type="text"
                  value={eventEditForm.venueAddress}
                  onChange={(e) => setEventEditForm((f) => ({ ...f, venueAddress: e.target.value }))}
                  placeholder="Phnom Penh, Cambodia"
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                Public Invitation URL
              </label>
              <div className="mt-1.5 flex items-center rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/50 px-3.5 py-2.5 text-sm focus-within:border-[#8B79B9] focus-within:bg-white">
                <span className="text-[#9589A8]">/i/</span>
                <input
                  type="text"
                  value={invitationForm.slug}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="auto-generated-slug"
                  className="ml-1 w-full bg-transparent outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/50 px-4 py-3 text-sm text-[#302544]">
              <input
                type="checkbox"
                checked={invitationForm.showRsvp}
                onChange={(e) => setInvitationForm((f) => ({ ...f, showRsvp: e.target.checked }))}
                className="size-4 accent-[#8B79B9]"
              />
              Enable Guest RSVP form on public invitation
            </label>

            <div className="flex flex-wrap gap-3 border-t border-[#EAE4F1] pt-5">
              <button
                type="submit"
                disabled={savingStudio}
                className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105 disabled:opacity-60"
              >
                {savingStudio ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={onTogglePublish}
                className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold ${
                  invitationForm.isPublished
                    ? "border-[#EAE4F1] bg-white text-[#302544] hover:bg-[#F7F4FA]"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                <Globe size={15} />
                {invitationForm.isPublished ? "Unpublish" : "Publish Invitation"}
              </button>
            </div>
          </form>

          {/* 6. INVITATION PREVIEW (Mobile & Desktop + EN/KM) + QR CODE */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#302544]">Live Preview</h3>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                      previewDevice === "mobile" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    <Smartphone size={13} /> Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                      previewDevice === "desktop" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    <Monitor size={13} /> Desktop
                  </button>
                </div>

                <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewLang("en")}
                    className={`rounded-lg px-2.5 py-1 ${
                      previewLang === "en" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("km")}
                    className={`rounded-lg px-2.5 py-1 ${
                      previewLang === "km" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
              </div>
            </div>

            <div
              className={`mx-auto transition-all duration-300 ${
                previewDevice === "mobile" ? "max-w-[270px]" : "w-full"
              }`}
            >
              <div
                className={`border-[#302544] bg-white p-2.5 shadow-lg ${
                  previewDevice === "mobile"
                    ? "rounded-[2.25rem] border-[6px]"
                    : "rounded-2xl border-2"
                }`}
              >
                <div
                  className={`flex flex-col items-center justify-between rounded-2xl p-6 text-center text-white ${
                    previewDevice === "mobile" ? "aspect-[9/14]" : "aspect-[16/10]"
                  }`}
                  style={{ backgroundColor: selectedTemplate?.previewColor || "#8B79B9" }}
                >
                  <p className="text-[10px] uppercase tracking-[0.24em] text-white/85">
                    {previewLang === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "Together with our families"}
                  </p>

                  <div className="w-full border-y border-white/25 py-5">
                    <p className="font-serif text-3xl font-semibold">{previewCouple}</p>
                    <p className="mt-1.5 text-xs text-white/80">
                      {selectedTemplate?.name || "Royal Lavender"}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-white/90">
                    <p className="flex items-center justify-center gap-1.5">
                      <CalendarDays size={13} />
                      {eventEditForm.eventDate
                        ? new Date(eventEditForm.eventDate).toLocaleDateString()
                        : "Date TBD"}
                      {eventEditForm.startTime ? ` · ${eventEditForm.startTime}` : ""}
                    </p>
                    <p className="flex items-center justify-center gap-1.5">
                      <MapPin size={13} />
                      {eventEditForm.venueName || "Venue TBD"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {invitationForm.isPublished && invitationForm.slug && (
              <Link
                to={`/i/${invitationForm.slug}`}
                target="_blank"
                className="mt-5 block rounded-xl bg-[#F7F4FA] py-2.5 text-center text-xs font-semibold text-[#6F5A9B] hover:bg-[#EAE4F1]"
              >
                Open Invitation Page →
              </Link>
            )}
            </div>

            <QRCodeCard
              publicUrl={publicUrl}
              slug={invitationForm.slug}
              isPublished={invitationForm.isPublished}
              onCopy={onCopyLink}
              copied={copied}
            />
          </div>
        </div>
      )}

      {/* B. GUESTS & RSVP */}
      {activeTab === "guests" && (
        <div className="space-y-6 rounded-3xl border border-[#EAE4F1] bg-white p-6 shadow-[0_6px_24px_rgba(48,36,58,0.03)]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-4">
              <p className="text-xs font-medium text-[#8C7FA0]">Attending RSVPs</p>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
                {rsvpData.stats?.attendingCount || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-4">
              <p className="text-xs font-medium text-[#8C7FA0]">Attending Seats</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#302544]">
                {rsvpData.stats?.totalAttendingGuests || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-4">
              <p className="text-xs font-medium text-[#8C7FA0]">Declined</p>
              <p className="mt-1 font-display text-2xl font-bold text-rose-600">
                {rsvpData.stats?.declinedCount || 0}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleGuestCreate}
            className="grid gap-3 rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD]/80 p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              placeholder="Guest full name"
              value={newGuest.fullName}
              onChange={(e) => setNewGuest((g) => ({ ...g, fullName: e.target.value }))}
              className="rounded-full border border-[#E4D9EE] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
            />
            <input
              type="tel"
              placeholder="Phone number"
              value={newGuest.phone}
              onChange={(e) => setNewGuest((g) => ({ ...g, phone: e.target.value }))}
              className="rounded-full border border-[#E4D9EE] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
            />
            <input
              type="text"
              placeholder="Group (e.g. Family)"
              value={newGuest.groupName}
              onChange={(e) => setNewGuest((g) => ({ ...g, groupName: e.target.value }))}
              className="rounded-full border border-[#E4D9EE] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
            />
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(118,83,154,0.25)] transition hover:brightness-105"
            >
              + Add Guest
            </button>
          </form>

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

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-4 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
            >
              <Download size={13} /> Export CSV
            </button>
          </div>

          <div className="divide-y divide-[#EAE4F1] overflow-hidden rounded-2xl border border-[#EAE4F1]">
            {filteredGuests.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#9589A8]">No guests found.</p>
            ) : (
              filteredGuests.map((guest) => (
                <div
                  key={guest.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm transition hover:bg-[#FAF7FD]"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F3EDF8] text-xs font-bold text-[#76539A]">
                      {(guest.fullName || "G").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#302544]">{guest.fullName}</p>
                        <span className="rounded-full bg-[#F3EDF8] px-2.5 py-0.5 text-[10px] font-semibold text-[#76539A]">
                          {guest.groupName || "General"}
                        </span>
                      </div>
                      <p className="text-xs text-[#8C7FA0]">{guest.phone || "No phone"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {publicUrl && (
                      <button
                        type="button"
                        onClick={() => onCopyLink(publicUrl)}
                        className="rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3 py-1.5 text-xs font-semibold text-[#76539A] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
                      >
                        Copy Invite
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingGuest({ ...guest })}
                      className="rounded-full p-2 text-[#8C7FA0] transition hover:bg-[#F3EDF8] hover:text-[#302544]"
                      aria-label={`Edit ${guest.fullName}`}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete({ type: "guest", id: guest.id, label: guest.fullName })}
                      className="rounded-full p-2 text-[#8C7FA0] transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Remove ${guest.fullName}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-[#302544]">RSVP Responses</h3>
            <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
              {(rsvpData.rsvps || []).length === 0 ? (
                <p className="p-6 text-center text-sm text-[#9589A8]">No RSVP submissions yet.</p>
              ) : (
                rsvpData.rsvps.map((rsvp) => (
                  <div key={rsvp.id} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#302544]">
                        {rsvp.guestName} · {rsvp.guestCount} {rsvp.guestCount === 1 ? "seat" : "seats"}
                      </p>
                      {rsvp.message && <p className="text-xs italic text-[#9589A8]">"{rsvp.message}"</p>}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        rsvp.status === "ATTENDING"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {rsvp.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* C. GIFTS & BUDGET */}
      {activeTab === "finance" && (
        <div className="space-y-6 rounded-2xl border border-[#EAE4F1] bg-white p-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4">
              <p className="text-xs font-medium text-[#9589A8]">Total Gifts</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">${totalGiftsUsd.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4">
              <p className="text-xs font-medium text-[#9589A8]">Total Budget</p>
              <p className="mt-1 text-2xl font-bold text-[#302544]">${totalBudget.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4">
              <p className="text-xs font-medium text-[#9589A8]">Paid So Far</p>
              <p className="mt-1 text-2xl font-bold text-[#6F5A9B]">${totalPaid.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4">
              <p className="text-xs font-medium text-[#9589A8]">Remaining</p>
              <p className="mt-1 text-2xl font-bold text-[#302544]">${remainingBudget.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#302544]">
                <Gift size={16} className="text-[#8B79B9]" /> Gift Contributors
              </h3>
              <form
                onSubmit={handleGiftCreate}
                className="space-y-2.5 rounded-2xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Contributor name"
                  value={newGift.giverName}
                  onChange={(e) => setNewGift((g) => ({ ...g, giverName: e.target.value }))}
                  className="w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="Amount"
                    value={newGift.amount}
                    onChange={(e) => setNewGift((g) => ({ ...g, amount: e.target.value }))}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                  />
                  <select
                    value={newGift.currency}
                    onChange={(e) => setNewGift((g) => ({ ...g, currency: e.target.value }))}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                  >
                    <option value="USD">USD</option>
                    <option value="KHR">KHR</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                >
                  Record Gift
                </button>
              </form>

              <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
                {(giftsData.gifts || []).length === 0 ? (
                  <p className="p-5 text-center text-sm text-[#9589A8]">No gifts recorded yet.</p>
                ) : (
                  giftsData.gifts.map((gift) => (
                    <div key={gift.id} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="font-medium text-[#302544]">{gift.giverName}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">
                          {Number(gift.amount).toLocaleString()} {gift.currency}
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: "gift", id: gift.id, label: gift.giverName })}
                          className="text-[#9589A8] hover:text-rose-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#302544]">
                <Receipt size={16} className="text-[#8B79B9]" /> Event Expenses
              </h3>
              <form
                onSubmit={handleExpenseCreate}
                className="space-y-2.5 rounded-2xl border border-[#EAE4F1] bg-[#F7F4FA]/60 p-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Expense item (e.g. Catering)"
                  value={newExpense.title}
                  onChange={(e) => setNewExpense((ex) => ({ ...ex, title: e.target.value }))}
                  className="w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="Budget ($)"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense((ex) => ({ ...ex, amount: e.target.value }))}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Paid ($)"
                    value={newExpense.paidAmount}
                    onChange={(e) => setNewExpense((ex) => ({ ...ex, paidAmount: e.target.value }))}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8B79B9]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                >
                  Add Expense
                </button>
              </form>

              <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
                {(expensesData.expenses || []).length === 0 ? (
                  <p className="p-5 text-center text-sm text-[#9589A8]">No expenses added yet.</p>
                ) : (
                  expensesData.expenses.map((ex) => (
                    <div key={ex.id} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="font-medium text-[#302544]">{ex.title}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">${Number(ex.amount).toLocaleString()}</span>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ type: "expense", id: ex.id, label: ex.title })}
                          className="text-[#9589A8] hover:text-rose-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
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
