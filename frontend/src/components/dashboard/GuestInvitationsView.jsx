import {
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  MoreVertical,
  Plus,
  QrCode,
  ScanLine,
  Search,
  Send,
  Share2,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";
import GuestTicketModal from "./GuestTicketModal";

const PAGE_SIZE = 8;

const GROUP_OPTIONS = ["Family", "Friends", "Colleagues", "VIP", "Other"];

const GROUP_LABELS = {
  km: {
    Family: "គ្រួសារ",
    Friends: "មិត្តភក្តិ",
    Colleagues: "មិត្តរួមការងារ",
    VIP: "VIP",
    Other: "ផ្សេងៗ",
  },
  en: {
    Family: "Family",
    Friends: "Friends",
    Colleagues: "Colleagues",
    VIP: "VIP",
    Other: "Other",
  },
};

const RSVP_LABELS = {
  km: {
    ATTENDING: "ចូលរួម",
    PENDING: "រង់ចាំ",
    DECLINED: "មិនចូលរួម",
  },
  en: {
    ATTENDING: "Going",
    PENDING: "Pending",
    DECLINED: "Not Going",
  },
};

const guestCopy = {
  km: {
    title: "បញ្ជីភ្ញៀវអញ្ជើញ",
    subtitle: "តំណអញ្ជើញផ្ទាល់ខ្លួន កូដ QR ចុះឈ្មោះ និងការឆ្លើយតបរបស់ភ្ញៀវ។",
    importCsv: "នាំចូល CSV",
    addGuest: "បន្ថែមភ្ញៀវ",
    totalGuests: "ភ្ញៀវសរុប",
    sent: "បានផ្ញើ",
    going: "ចូលរួម",
    pending: "រង់ចាំ",
    checkedIn: "បានចុះឈ្មោះ",
    qrTitle: "ស្កេន QR ចុះឈ្មោះរហ័ស",
    qrDesc: "ស្កេន ឬបិទភ្ជាប់កូដភ្ញៀវ ឬតំណអញ្ជើញ។",
    qrPlaceholder: "បិទភ្ជាប់កូដ ឬ /invite/...",
    checking: "កំពុងពិនិត្យ...",
    checkIn: "ចុះឈ្មោះចូល",
    searchPlaceholder: "ស្វែងរកឈ្មោះ លេខទូរស័ព្ទ ឬកូដ...",
    allGroups: "គ្រប់ក្រុម",
    allReplies: "គ្រប់ការឆ្លើយតប",
    notGoing: "មិនចូលរួម",
    colNo: "ល.រ",
    colName: "ឈ្មោះភ្ញៀវ",
    colGroup: "ក្រុម",
    colSeats: "កៅអី",
    colContact: "ទំនាក់ទំនង",
    colCode: "កូដអញ្ជើញ",
    colInvitation: "ការអញ្ជើញ",
    colRsvp: "ឆ្លើយតប",
    colCheckIn: "ចុះឈ្មោះ",
    colActions: "សកម្មភាព",
    emptyGuests: "មិនទាន់មានភ្ញៀវនៅឡើយទេ។ សូមបន្ថែមភ្ញៀវដំបូង ឬនាំចូលឯកសារ CSV។",
    ready: "រួចរាល់",
    checkedInBadge: "បានចុះឈ្មោះ",
    pageOf: (cur, total) => `ទំព័រ ${cur} នៃ ${total}`,
    editGuest: "កែសម្រួលភ្ញៀវ",
    deleteGuest: "លុបភ្ញៀវ",
    addModalTitle: "បន្ថែមភ្ញៀវ",
    editModalTitle: "កែសម្រួលភ្ញៀវ",
    fullName: "ឈ្មោះពេញ *",
    phone: "លេខទូរស័ព្ទ",
    emailOptional: "អ៊ីមែល (ស្រេចចិត្ត)",
    guestGroup: "ក្រុមភ្ញៀវ",
    allocatedSeats: "ចំនួនកៅអី",
    rsvpStatus: "ស្ថានភាពឆ្លើយតប",
    personalNote: "សារផ្ទាល់ខ្លួន (ស្រេចចិត្ត)",
    personalNotePlaceholder: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ!",
    saving: "កំពុងរក្សាទុក...",
    saveChanges: "រក្សាទុកការផ្លាស់ប្តូរ",
    createGuest: "បង្កើតសំបុត្រអញ្ជើញ",
    csvTitle: "នាំចូលភ្ញៀវពី CSV",
    csvFormat: "ទម្រង់ក្នុងមួយបន្ទាត់៖",
    csvExample: "ឈ្មោះពេញ, ទូរស័ព្ទ, អ៊ីមែល, ក្រុម, កៅអី",
    importing: "កំពុងនាំចូល...",
    importBtn: "នាំចូលភ្ញៀវ",
  },
  en: {
    title: "Guest Invitations",
    subtitle: "Personal invite links, QR check-in, and guest replies.",
    importCsv: "Import CSV",
    addGuest: "Add Guest",
    totalGuests: "Total Guests",
    sent: "Sent",
    going: "Going",
    pending: "Pending",
    checkedIn: "Checked In",
    qrTitle: "Quick QR Check-In",
    qrDesc: "Scan or paste a guest's code or invite link.",
    qrPlaceholder: "Paste code or /invite/...",
    checking: "Checking...",
    checkIn: "Check In",
    searchPlaceholder: "Search name, phone, code...",
    allGroups: "All Groups",
    allReplies: "All Replies",
    notGoing: "Not Going",
    colNo: "No",
    colName: "Guest Name",
    colGroup: "Group",
    colSeats: "Seats",
    colContact: "Contact",
    colCode: "Invite Code",
    colInvitation: "Invitation",
    colRsvp: "RSVP",
    colCheckIn: "Check-in",
    colActions: "Actions",
    emptyGuests: "No guests found. Add your first guest or import a CSV list.",
    ready: "Ready",
    checkedInBadge: "Checked in",
    pageOf: (cur, total) => `Page ${cur} of ${total}`,
    editGuest: "Edit Guest",
    deleteGuest: "Delete Guest",
    addModalTitle: "Add Guest",
    editModalTitle: "Edit Guest",
    fullName: "Full Name *",
    phone: "Phone",
    emailOptional: "Email (optional)",
    guestGroup: "Guest Group",
    allocatedSeats: "Allocated Seats",
    rsvpStatus: "RSVP Status",
    personalNote: "Personal Message (optional)",
    personalNotePlaceholder: "We would be honored to celebrate with you!",
    saving: "Saving...",
    saveChanges: "Save Changes",
    createGuest: "Create Guest Invitation",
    csvTitle: "Import Guests from CSV",
    csvFormat: "Format per line:",
    csvExample: "Full Name, Phone, Email, Group, Seats",
    importing: "Importing...",
    importBtn: "Import Guests",
  },
};

const GROUP_TO_SIDE = {
  Family: "FAMILY",
  Friends: "FRIEND",
  Colleagues: "OTHER",
  VIP: "VIP",
  Other: "OTHER",
};

function GuestInvitationsView({
  event,
  guests = [],
  onRefreshGuests,
  onAddGuest,
  onUpdateGuest,
  onDeleteGuest,
  onToast,
  onError,
}) {
  const { language } = useLanguage();
  const langKey = language === "km" ? "km" : "en";
  const t = guestCopy[langKey];
  const groupLabels = GROUP_LABELS[langKey];
  const rsvpLabels = RSVP_LABELS[langKey];

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [rsvpFilter, setRsvpFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [shareGuest, setShareGuest] = useState(null);
  const [qrTarget, setQrTarget] = useState(null);
  const [copiedId, setCopiedId] = useState("");
  const [openMenuGuestId, setOpenMenuGuestId] = useState(null);

  useEffect(() => {
    if (!openMenuGuestId) return undefined;
    const closeMenu = () => setOpenMenuGuestId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, [openMenuGuestId]);

  const [scanInput, setScanInput] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  const [guestForm, setGuestForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    groupName: "Friends",
    maxSeats: 1,
    notes: "",
    rsvpStatus: "PENDING",
  });

  const [csvText, setCsvText] = useState(
    "Dara Sok,012345678,dara@example.com,Friends,2\nSophea Chan,098765432,,Family,1"
  );
  const [submitting, setSubmitting] = useState(false);
  const hiddenQrRef = useRef(null);

  const getGuestUrl = (guest) =>
    guest?.inviteCode ? `${window.location.origin}/invite/${guest.inviteCode}` : "";

  const stats = useMemo(() => {
    let sent = 0;
    let confirmed = 0;
    let pending = 0;
    let checkedIn = 0;

    for (const g of guests) {
      if (g.invitationSentAt) sent += 1;
      const rsvpStatus = g.rsvps?.[0]?.status || "PENDING";
      if (rsvpStatus === "ATTENDING") confirmed += 1;
      else if (rsvpStatus === "PENDING") pending += 1;
      if (g.checkedInAt) checkedIn += 1;
    }

    return {
      total: guests.length,
      sent,
      confirmed,
      pending,
      checkedIn,
    };
  }, [guests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests.filter((g) => {
      const rsvpStatus = g.rsvps?.[0]?.status || "PENDING";
      if (groupFilter !== "ALL" && (g.groupName || "Other") !== groupFilter) return false;
      if (rsvpFilter !== "ALL" && rsvpStatus !== rsvpFilter) return false;
      if (q) {
        return (
          g.fullName.toLowerCase().includes(q) ||
          (g.phone || "").toLowerCase().includes(q) ||
          (g.email || "").toLowerCase().includes(q) ||
          (g.inviteCode || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [guests, search, groupFilter, rsvpFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCreateModal = () => {
    setEditingGuest(null);
    setGuestForm({
      fullName: "",
      phone: "",
      email: "",
      groupName: "Friends",
      maxSeats: 1,
      notes: "",
      rsvpStatus: "PENDING",
    });
    setShowAddModal(true);
  };

  const openEditModal = (guest) => {
    setEditingGuest(guest);
    setGuestForm({
      fullName: guest.fullName || "",
      phone: guest.phone || "",
      email: guest.email || "",
      groupName: guest.groupName || "Other",
      maxSeats: guest.maxSeats || 1,
      notes: guest.notes || "",
      rsvpStatus: guest.rsvps?.[0]?.status || "PENDING",
    });
    setShowAddModal(true);
  };

  const handleSaveGuest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        fullName: guestForm.fullName.trim(),
        phone: guestForm.phone.trim() || null,
        email: guestForm.email.trim() || null,
        groupName: guestForm.groupName,
        side: GROUP_TO_SIDE[guestForm.groupName] || "OTHER",
        maxSeats: Number(guestForm.maxSeats) || 1,
        notes: guestForm.notes.trim() || null,
        ...(editingGuest ? { rsvpStatus: guestForm.rsvpStatus } : {}),
      };

      const ok = editingGuest
        ? await onUpdateGuest?.(editingGuest.id, payload)
        : await onAddGuest?.(payload);

      if (ok) {
        setShowAddModal(false);
        await onRefreshGuests?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportCsv = async (e) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines
      .map((line) => {
        const [fullName, phone, email, groupName, maxSeats] = line.split(",").map((s) => s?.trim());
        return {
          fullName,
          phone: phone || null,
          email: email || null,
          groupName: groupName || "Friends",
          side: GROUP_TO_SIDE[groupName] || "FRIEND",
          maxSeats: Number(maxSeats) || 1,
        };
      })
      .filter((row) => row.fullName && row.fullName.toLowerCase() !== "full name");

    if (parsed.length === 0) {
      onError?.("No valid guest rows found in CSV.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/guests/import", {
        method: "POST",
        body: JSON.stringify({ eventId: event.id, guests: parsed }),
      });
      setShowCsvModal(false);
      onToast?.(`Imported ${parsed.length} guests.`);
      await onRefreshGuests?.();
    } catch (err) {
      onError?.(err.message || "Failed to import CSV");
    } finally {
      setSubmitting(false);
    }
  };

  const markSentAndCopy = async (guest) => {
    const url = getGuestUrl(guest);
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedId(guest.id);
    onToast?.(`Copied personalized link for ${guest.fullName}`);
    setTimeout(() => setCopiedId(""), 2000);
    if (!guest.invitationSentAt) {
      try {
        await apiRequest(`/guests/${guest.id}/mark-sent`, { method: "PATCH" });
        onRefreshGuests?.();
      } catch {
        // Ignore non-critical tracking error
      }
    }
  };

  const handleDownloadQrPng = (guest) => {
    setQrTarget(guest);
    setTimeout(() => {
      const canvas = hiddenQrRef.current?.querySelector("canvas");
      if (!canvas) return;
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${guest.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`;
      link.click();
      onToast?.(`Downloaded QR code for ${guest.fullName}`);
    }, 60);
  };

  const handleCheckInGuest = async (guest) => {
    try {
      const res = await apiRequest(`/guests/${guest.id}/check-in`, { method: "POST" });
      onToast?.(res.message || `${guest.fullName} checked in!`);
      await onRefreshGuests?.();
    } catch (err) {
      onError?.(err.message || "Unable to check in guest");
    }
  };

  const handleScanCheckIn = async (e) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    setCheckingIn(true);
    try {
      const res = await apiRequest("/guests/check-in-token", {
        method: "POST",
        body: JSON.stringify({ eventId: event.id, token: scanInput.trim() }),
      });
      setScanInput("");
      onToast?.(res.message || "Guest checked in!");
      await onRefreshGuests?.();
    } catch (err) {
      onError?.(err.message || "Invalid or duplicate QR code");
    } finally {
      setCheckingIn(false);
    }
  };

  const shareUrl = shareGuest ? getGuestUrl(shareGuest) : "";
  const shareText = shareGuest
    ? `You are invited to ${event.title}! View your personal invitation: ${shareUrl}`
    : "";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#191919] sm:text-2xl">
            {t.title}
          </h1>
          <p className="mt-0.5 text-xs text-[#667085]">
            {event.title} · {t.subtitle}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <button
            type="button"
            onClick={() => setShowCsvModal(true)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:bg-[#F7F8FA]"
          >
            <Upload size={14} /> {t.importCsv}
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#C91F35]"
          >
            <Plus size={15} /> {t.addGuest}
          </button>
        </div>
      </div>

      {/* 5 Overview KPI Cards (balanced on mobile — 5th spans full width) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5">
        {[
          { label: t.totalGuests, value: stats.total, icon: Users, badge: "bg-[#FFF0F1] text-[#C91F35]" },
          { label: t.sent, value: stats.sent, icon: Send, badge: "bg-sky-50 text-sky-700" },
          { label: t.going, value: stats.confirmed, icon: CheckCircle2, badge: "bg-emerald-50 text-emerald-700" },
          { label: t.pending, value: stats.pending, icon: QrCode, badge: "bg-amber-50 text-amber-700" },
          { label: t.checkedIn, value: stats.checkedIn, icon: UserCheck, badge: "bg-[#FFF0F1] text-[#C91F35]" },
        ].map(({ label, value, icon: Icon, badge }, idx) => (
          <div
            key={label}
            className={`flex items-center justify-between rounded-2xl border border-[#EAECF0] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(16,24,40,0.03)] transition hover:border-[#D0D5DD] ${
              idx === 4 ? "col-span-2 lg:col-span-1" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-[#667085] sm:text-xs">{label}</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#191919] tabular-nums">{value}</p>
            </div>
            <span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-10 ${badge}`}>
              <Icon size={17} />
            </span>
          </div>
        ))}
      </div>

      {/* QR Check-In Verifier */}
      <form
        onSubmit={handleScanCheckIn}
        className="flex flex-col gap-3 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] text-[#C91F35]">
            <ScanLine size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#191919]">{t.qrTitle}</p>
            <p className="text-xs text-[#667085]">{t.qrDesc}</p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <input
            type="text"
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder={t.qrPlaceholder}
            className="h-10 min-w-0 flex-1 rounded-xl border border-[#EAECF0] bg-[#F7F8FA] px-3.5 text-xs outline-none transition focus:border-[#E52D43] focus:bg-white sm:w-64"
          />
          <button
            type="submit"
            disabled={checkingIn}
            className="h-10 shrink-0 rounded-xl bg-[#E52D43] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#C91F35] disabled:opacity-60"
          >
            {checkingIn ? t.checking : t.checkIn}
          </button>
        </div>
      </form>

      {/* Guest Table Card with Integrated Toolbar */}
      <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_12px_rgba(16,24,40,0.03)]">
        <div className="flex flex-col gap-2.5 border-b border-[#EAECF0] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:w-64">
            <Search
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-4 text-xs outline-none transition focus:border-[#E52D43] focus:bg-white"
            />
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <select
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43] sm:w-auto"
            >
              <option value="ALL">{t.allGroups}</option>
              {GROUP_OPTIONS.map((grp) => (
                <option key={grp} value={grp}>
                  {groupLabels[grp] || grp}
                </option>
              ))}
            </select>

            <select
              value={rsvpFilter}
              onChange={(e) => {
                setRsvpFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-[#EAECF0] bg-white px-3 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43] sm:w-auto"
            >
              <option value="ALL">{t.allReplies}</option>
              <option value="ATTENDING">{t.going}</option>
              <option value="PENDING">{t.pending}</option>
              <option value="DECLINED">{t.notGoing}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#F7F8FA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
              <th className="w-12 px-4 py-3.5">{t.colNo}</th>
              <th className="px-4 py-3.5">{t.colName}</th>
              <th className="px-4 py-3.5">{t.colGroup}</th>
              <th className="px-4 py-3.5">{t.colSeats}</th>
              <th className="px-4 py-3.5">{t.colContact}</th>
              <th className="px-4 py-3.5">{t.colCode}</th>
              <th className="px-4 py-3.5">{t.colInvitation}</th>
              <th className="px-4 py-3.5">{t.colRsvp}</th>
              <th className="px-4 py-3.5">{t.colCheckIn}</th>
              <th className="px-4 py-3.5 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center text-sm text-[#667085]">
                  {t.emptyGuests}
                </td>
              </tr>
            ) : (
              paginated.map((g, idx) => {
                const rsvpStatus = g.rsvps?.[0]?.status || "PENDING";
                return (
                  <tr key={g.id} className="hover:bg-[#F7F8FA]/40">
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#667085]">
                      {(currentPage - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#191919]">{g.fullName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#C91F35]">
                        {groupLabels[g.groupName || "Other"] || g.groupName || "Other"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#191919]">
                      {g.maxSeats ?? 1}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#667085]">
                      <p>{g.phone || "—"}</p>
                      {g.email && <p className="text-[#667085]">{g.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#C91F35]">
                      {g.inviteCode || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          g.invitationSentAt
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#FFF0F1] text-[#C91F35]"
                        }`}
                      >
                        {g.invitationSentAt ? t.sent : t.ready}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          rsvpStatus === "ATTENDING"
                            ? "bg-emerald-50 text-emerald-700"
                            : rsvpStatus === "DECLINED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {rsvpLabels[rsvpStatus] || rsvpStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {g.checkedInAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 size={12} /> {t.checkedInBadge}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCheckInGuest(g)}
                          className="rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-semibold text-[#191919] hover:border-[#E52D43]"
                        >
                          {t.checkIn}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="relative flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => markSentAndCopy(g)}
                          title={g.invitationSent ? "Invitation sent · Copy link" : "Mark sent & copy link"}
                          aria-label={g.invitationSent ? "Invitation sent" : "Mark sent and copy link"}
                          className={`grid h-9 w-9 place-items-center rounded-full border transition ${
                            g.invitationSent || copiedId === g.id
                              ? "border-[#E52D43] bg-[#E52D43] text-white"
                              : "border-[#EAECF0] bg-white text-[#667085] hover:border-[#E52D43] hover:text-[#191919]"
                          }`}
                        >
                          <CheckCheck size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setShareGuest(g)}
                          title="QR code & share link"
                          aria-label="Open guest QR code"
                          className="grid h-9 w-9 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43]"
                        >
                          <QrCode size={16} />
                        </button>

                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuGuestId((prev) => (prev === g.id ? null : g.id))
                            }
                            title="More actions"
                            aria-label="More guest actions"
                            aria-expanded={openMenuGuestId === g.id}
                            className="grid h-9 w-9 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43]"
                          >
                            <MoreVertical size={16} />
                          </button>

                          {openMenuGuestId === g.id && (
                            <div
                              className={`absolute right-0 z-30 w-44 rounded-[12px] border border-[#EAECF0] bg-white p-1.5 shadow-xl ${
                                idx >= paginated.length - 2 && paginated.length > 2
                                  ? "bottom-11"
                                  : "top-11"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuGuestId(null);
                                  openEditModal(g);
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#191919] transition hover:bg-[#F7F8FA]"
                              >
                                <Edit3 size={14} className="text-[#667085]" />
                                <span>{t.editGuest}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuGuestId(null);
                                  onDeleteGuest?.(g.id);
                                }}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                              >
                                <Trash2 size={14} />
                                <span>{t.deleteGuest}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#667085]">
          <span>{t.pageOf(currentPage, totalPages)}</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Hidden QR Canvas for PNG Download */}
      <div ref={hiddenQrRef} className="hidden" aria-hidden="true">
        {qrTarget && (
          <QRCodeCanvas
            value={getGuestUrl(qrTarget)}
            size={512}
            fgColor="#191919"
            bgColor="#FFFFFF"
            includeMargin
            level="M"
          />
        )}
      </div>

      {/* Add / Edit Guest Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#191919]">
                {editingGuest ? t.editModalTitle : t.addModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAECF0]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">{t.fullName}</label>
                <input
                  type="text"
                  required
                  value={guestForm.fullName}
                  onChange={(e) => setGuestForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Dara Sok"
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">{t.phone}</label>
                  <input
                    type="tel"
                    value={guestForm.phone}
                    onChange={(e) => setGuestForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="012 345 678"
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">{t.emailOptional}</label>
                  <input
                    type="email"
                    value={guestForm.email}
                    onChange={(e) => setGuestForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="guest@example.com"
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">{t.guestGroup}</label>
                  <select
                    value={guestForm.groupName}
                    onChange={(e) => setGuestForm((f) => ({ ...f, groupName: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {GROUP_OPTIONS.map((grp) => (
                      <option key={grp} value={grp}>
                        {groupLabels[grp] || grp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">{t.allocatedSeats}</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={guestForm.maxSeats}
                    onChange={(e) => setGuestForm((f) => ({ ...f, maxSeats: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>

              {editingGuest && (
                <div>
                  <label className="text-xs font-semibold text-[#344054]">{t.rsvpStatus}</label>
                  <select
                    value={guestForm.rsvpStatus}
                    onChange={(e) => setGuestForm((f) => ({ ...f, rsvpStatus: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                  >
                    <option value="PENDING">{rsvpLabels.PENDING}</option>
                    <option value="ATTENDING">{rsvpLabels.ATTENDING}</option>
                    <option value="DECLINED">{rsvpLabels.DECLINED}</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {t.personalNote}
                </label>
                <textarea
                  rows={2}
                  value={guestForm.notes}
                  onChange={(e) => setGuestForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder={t.personalNotePlaceholder}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
              >
                {submitting ? t.saving : editingGuest ? t.saveChanges : t.createGuest}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowCsvModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-semibold text-[#191919]">{t.csvTitle}</h3>
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAECF0]"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs text-[#667085]">
              {t.csvFormat} <code className="text-[#C91F35]">{t.csvExample}</code>
            </p>
            <form onSubmit={handleImportCsv} className="mt-3 space-y-4">
              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-xl border border-[#EAECF0] p-3 font-mono text-xs outline-none focus:border-[#E52D43]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#E52D43] py-2.5 text-sm font-semibold text-white"
              >
                {submitting ? t.importing : t.importBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Digital Ticket QR Modal */}
      {shareGuest && (
        <GuestTicketModal
          guest={shareGuest}
          event={event}
          shareUrl={shareUrl}
          onClose={() => setShareGuest(null)}
          onDownloadQrOnly={handleDownloadQrPng}
          onToast={onToast}
        />
      )}
    </div>
  );
}

export default GuestInvitationsView;
