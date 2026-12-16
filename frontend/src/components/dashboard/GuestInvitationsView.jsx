import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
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
import { useMemo, useRef, useState } from "react";
import { apiRequest } from "../../services/api";

const PAGE_SIZE = 8;

const GROUP_OPTIONS = ["Family", "Friends", "Colleagues", "VIP", "Other"];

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

  const [scanInput, setScanInput] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);

  const [guestForm, setGuestForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    groupName: "Friends",
    maxSeats: 1,
    notes: "",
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302544] sm:text-3xl">
            Guest Invitations
          </h1>
          <p className="mt-1 text-sm text-[#9589A8]">
            {event.title} · Personal invitation links, QR check-in, and real-time RSVPs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCsvModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-4 py-2.5 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
          >
            <Upload size={14} /> Import CSV
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
          >
            <Plus size={15} /> Add Guest
          </button>
        </div>
      </div>

      {/* 5 Overview Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Total Guests", value: stats.total, icon: Users },
          { label: "Invitations Sent", value: stats.sent, icon: Send },
          { label: "Confirmed Guests", value: stats.confirmed, icon: CheckCircle2 },
          { label: "Pending Responses", value: stats.pending, icon: QrCode },
          { label: "Checked-in Guests", value: stats.checkedIn, icon: UserCheck },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-3xl border border-[#EAE4F1] bg-white p-5 shadow-[0_6px_20px_rgba(48,36,58,0.03)]"
          >
            <div>
              <p className="text-xs font-medium text-[#8C7FA0]">{label}</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-[#302544]">{value}</p>
            </div>
            <span className="grid size-10 place-items-center rounded-2xl bg-[#F3EDF8] text-[#76539A]">
              <Icon size={18} />
            </span>
          </div>
        ))}
      </div>

      {/* QR Check-In Verifier */}
      <form
        onSubmit={handleScanCheckIn}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-4"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[#F3EDF8] text-[#76539A]">
            <ScanLine size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#302544]">Event Check-In Scanner</p>
            <p className="text-xs text-[#9589A8]">
              Scan or paste a guest&apos;s QR invitation token or URL to verify and check them in.
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial">
          <input
            type="text"
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="Paste token or /invite/..."
            className="w-full rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 px-3.5 py-2 text-xs outline-none focus:border-[#8F78A8] focus:bg-white sm:w-64"
          />
          <button
            type="submit"
            disabled={checkingIn}
            className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
          >
            {checkingIn ? "Verifying..." : "Verify & Check In"}
          </button>
        </div>
      </form>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-4">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9589A8]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, email, code..."
            className="w-64 rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-[#8F78A8] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={groupFilter}
            onChange={(e) => {
              setGroupFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
          >
            <option value="ALL">All Groups</option>
            {GROUP_OPTIONS.map((grp) => (
              <option key={grp} value={grp}>
                {grp}
              </option>
            ))}
          </select>

          <select
            value={rsvpFilter}
            onChange={(e) => {
              setRsvpFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
          >
            <option value="ALL">All RSVP</option>
            <option value="ATTENDING">Attending</option>
            <option value="PENDING">Pending</option>
            <option value="DECLINED">Declined</option>
          </select>
        </div>
      </div>

      {/* Guest Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#EAE4F1] bg-white">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAE4F1] bg-[#F7F4FA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
              <th className="px-4 py-3.5">Guest Name</th>
              <th className="px-4 py-3.5">Contact</th>
              <th className="px-4 py-3.5">Invite Code</th>
              <th className="px-4 py-3.5">Invitation</th>
              <th className="px-4 py-3.5">RSVP</th>
              <th className="px-4 py-3.5">Check-in</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4F1]">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#9589A8]">
                  No guests found. Add your first guest or import a CSV list.
                </td>
              </tr>
            ) : (
              paginated.map((g) => {
                const rsvpStatus = g.rsvps?.[0]?.status || "PENDING";
                const guestUrl = getGuestUrl(g);
                return (
                  <tr key={g.id} className="hover:bg-[#F7F4FA]/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#302544]">{g.fullName}</p>
                      <p className="text-xs text-[#9589A8]">
                        {g.groupName || "Other"} · {g.maxSeats} {g.maxSeats === 1 ? "seat" : "seats"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#7A6F8E]">
                      <p>{g.phone || "—"}</p>
                      {g.email && <p className="text-[#9589A8]">{g.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#76539A]">
                      {g.inviteCode || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          g.invitationSentAt
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F3EDF8] text-[#76539A]"
                        }`}
                      >
                        {g.invitationSentAt ? "Sent" : "Ready"}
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
                        {rsvpStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {g.checkedInAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 size={12} /> Checked in
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCheckInGuest(g)}
                          className="rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-2.5 py-1 text-[11px] font-semibold text-[#302544] hover:border-[#8F78A8]"
                        >
                          Check In
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {guestUrl && (
                          <a
                            href={guestUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="View personalized invitation"
                            className="rounded-lg border border-[#EAE4F1] p-1.5 text-[#302544] hover:border-[#8F78A8]"
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(g)}
                          title="Edit guest"
                          className="rounded-lg border border-[#EAE4F1] p-1.5 text-[#302544] hover:border-[#8F78A8]"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => markSentAndCopy(g)}
                          title="Copy invitation link"
                          className="rounded-lg border border-[#EAE4F1] p-1.5 text-[#302544] hover:border-[#8F78A8]"
                        >
                          {copiedId === g.id ? (
                            <Check size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareGuest(g)}
                          title="Share invitation"
                          className="rounded-lg border border-[#EAE4F1] p-1.5 text-[#76539A] hover:border-[#8F78A8]"
                        >
                          <Share2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadQrPng(g)}
                          title="Download QR PNG"
                          className="rounded-lg border border-[#EAE4F1] p-1.5 text-[#302544] hover:border-[#8F78A8]"
                        >
                          <Download size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteGuest?.(g.id)}
                          title="Delete guest"
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#9589A8]">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAE4F1] bg-white disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAE4F1] bg-white disabled:opacity-40"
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
            fgColor="#302544"
            bgColor="#FFFFFF"
            includeMargin
            level="M"
          />
        )}
      </div>

      {/* Add / Edit Guest Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#302544]">
                {editingGuest ? "Edit Guest" : "Add Guest"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAE4F1]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={guestForm.fullName}
                  onChange={(e) => setGuestForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Dara Sok"
                  className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Phone</label>
                  <input
                    type="tel"
                    value={guestForm.phone}
                    onChange={(e) => setGuestForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="012 345 678"
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Email (optional)</label>
                  <input
                    type="email"
                    value={guestForm.email}
                    onChange={(e) => setGuestForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="guest@example.com"
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Guest Group</label>
                  <select
                    value={guestForm.groupName}
                    onChange={(e) => setGuestForm((f) => ({ ...f, groupName: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {GROUP_OPTIONS.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Allocated Seats</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={guestForm.maxSeats}
                    onChange={(e) => setGuestForm((f) => ({ ...f, maxSeats: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">
                  Personal Message (optional)
                </label>
                <textarea
                  rows={2}
                  value={guestForm.notes}
                  onChange={(e) => setGuestForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="We would be honored to celebrate with you!"
                  className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2 text-sm outline-none focus:border-[#8F78A8]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
              >
                {submitting ? "Saving..." : editingGuest ? "Save Changes" : "Create Guest Invitation"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowCsvModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-semibold text-[#302544]">Import Guests from CSV</h3>
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAE4F1]"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs text-[#9589A8]">
              Format per line: <code className="text-[#76539A]">Full Name, Phone, Email, Group, Seats</code>
            </p>
            <form onSubmit={handleImportCsv} className="mt-3 space-y-4">
              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-xl border border-[#EAE4F1] p-3 font-mono text-xs outline-none focus:border-[#8F78A8]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white"
              >
                {submitting ? "Importing..." : "Import Guests"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Share Invitation Modal */}
      {shareGuest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
          onClick={() => setShareGuest(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-semibold text-[#302544]">
                Share with {shareGuest.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setShareGuest(null)}
                className="grid size-8 place-items-center rounded-full border border-[#EAE4F1]"
              >
                <X size={15} />
              </button>
            </div>
            <p className="mb-4 break-all rounded-xl bg-[#FAF7FD] p-3 text-xs text-[#5A4B66]">
              {shareUrl}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#229ED9] py-2.5 text-center text-xs font-semibold text-white"
              >
                Telegram
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#25D366] py-2.5 text-center text-xs font-semibold text-white"
              >
                WhatsApp
              </a>
              <a
                href={`fb-messenger://share/?link=${encodeURIComponent(shareUrl)}`}
                onClick={() => markSentAndCopy(shareGuest)}
                className="rounded-full bg-[#0084FF] py-2.5 text-center text-xs font-semibold text-white"
              >
                Messenger
              </a>
              <button
                type="button"
                onClick={() => markSentAndCopy(shareGuest)}
                className="rounded-full border border-[#E4D9EE] bg-[#FAF7FD] py-2.5 text-xs font-semibold text-[#302544]"
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GuestInvitationsView;
