import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutTemplate,
  Pencil,
  Search,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import KpiCard from "../ui/KpiCard";
import { apiRequest } from "../../services/api";
import { normalizeUsernameInput, validateUsername } from "../../utils/username";

const PAGE_SIZE = 8;

function CustomerTable({ customers, onUpdateCustomer, onToggleStatus, onDeleteCustomer, onError }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [detailsModal, setDetailsModal] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
  });
  const [usernameError, setUsernameError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const openEditModal = (customer) => {
    setEditTarget(customer);
    setUsernameError("");
    setEditForm({
      fullName: customer.fullName || "",
      username: customer.username || "",
      email: customer.email || "",
      phone: customer.phone || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const normalizedUsername = normalizeUsernameInput(editForm.username);
    const formatError = validateUsername(normalizedUsername);
    if (formatError) {
      setUsernameError(formatError);
      return;
    }

    if (
      normalizedUsername &&
      customers.some(
        (c) =>
          c.id !== editTarget.id &&
          (c.username || "").toLowerCase() === normalizedUsername.toLowerCase()
      )
    ) {
      setUsernameError("This username is already taken.");
      return;
    }

    setUsernameError("");
    setSavingEdit(true);
    try {
      const ok = await onUpdateCustomer?.(editTarget, {
        fullName: editForm.fullName.trim(),
        username: normalizedUsername || null,
        email: editForm.email.trim(),
        phone: editForm.phone.trim() || null,
      });
      if (ok) setEditTarget(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const summary = useMemo(() => {
    const active = customers.filter((c) => c.isActive).length;
    const totalEvents = customers.reduce((sum, c) => sum + (c._count?.events || 0), 0);
    return {
      total: customers.length,
      active,
      suspended: customers.length - active,
      totalEvents,
    };
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter === "ACTIVE" && !c.isActive) return false;
      if (statusFilter === "SUSPENDED" && c.isActive) return false;
      if (q) {
        return (
          (c.fullName || "").toLowerCase().includes(q) ||
          (c.username || "").toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q) ||
          (c.phone || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const openDetails = async (customerId) => {
    setLoadingDetails(true);
    setDetailsModal({ loading: true });
    try {
      const res = await apiRequest(`/admin/customers/${customerId}`);
      setDetailsModal(res.data);
    } catch (err) {
      setDetailsModal(null);
      onError?.(err.message || "Failed to load customer details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await onDeleteCustomer(deleteTarget);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#191919]">
            Customer Directory
          </h2>
          <p className="mt-0.5 text-xs text-[#667085]">
            Manage customer accounts, inspect events, and control template access.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <KpiCard label="Total Customers" value={summary.total} icon={Users} />
          <KpiCard
            label="Active"
            value={summary.active}
            icon={UserCheck}
            valueClass="text-emerald-700"
            iconClass="bg-emerald-50 text-emerald-600"
          />
          <KpiCard
            label="Suspended"
            value={summary.suspended}
            icon={UserX}
            valueClass="text-rose-700"
            iconClass="bg-rose-50 text-rose-600"
          />
          <KpiCard
            label="Total Events"
            value={summary.totalEvents}
            icon={CalendarDays}
            valueClass="text-[#E52D43]"
            iconClass="bg-[#FFF0F1] text-[#E52D43]"
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, or phone..."
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-[#F7F8FA]/70 pl-9 pr-8 text-xs text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#191919]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex h-9 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5 text-xs font-semibold">
            {[
              { id: "ALL", label: "All" },
              { id: "ACTIVE", label: "Active" },
              { id: "SUSPENDED", label: "Suspended" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`h-8 rounded-md px-3 transition ${
                  statusFilter === tab.id
                    ? "bg-white text-[#191919] shadow-xs"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="w-14 px-4 py-3 text-center">No</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-center">Events</th>
                <th className="px-4 py-3 text-center">Templates</th>
                <th className="px-4 py-3 text-center">Payments</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-[#667085]">
                    No customers match your search.
                  </td>
                </tr>
              ) : (
                paginated.map((c, idx) => {
                  const rowNo = startIndex + idx + 1;
                  const initial = (c.fullName || "?").trim().charAt(0).toUpperCase();
                  return (
                    <tr key={c.id} className="transition hover:bg-[#FAFAFB]">
                      <td className="px-4 py-3.5 text-center text-xs font-semibold tabular-nums text-[#667085]">
                        {rowNo}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#FFF0F1] text-xs font-bold text-[#E52D43]">
                            {initial}
                          </span>
                          <div className="min-w-0 leading-tight">
                            <p className="truncate text-[13px] font-semibold text-[#191919]">
                              {c.fullName}
                            </p>
                            {c.phone && (
                              <p className="mt-0.5 truncate text-[11px] text-[#667085]">
                                {c.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#667085]">
                        {c.email || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex min-w-[28px] justify-center rounded-md bg-[#F7F8FA] px-2 py-0.5 text-xs font-bold tabular-nums text-[#191919]">
                          {c._count?.events || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Link
                          to={`/admin/customers/${c.id}/templates`}
                          title={`${c.totalTemplatesCanUse ?? 0} total usable (${c.assignedTemplatesCount ?? 0} individually assigned)`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#191919] transition hover:border-[#E52D43] hover:bg-[#FFF0F1] hover:text-[#E52D43]"
                        >
                          <LayoutTemplate size={12} className="text-[#E52D43]" />
                          <span>{c.totalTemplatesCanUse ?? 0}</span>
                          {(c.assignedTemplatesCount || 0) > 0 && (
                            <span className="rounded-full bg-emerald-100 px-1.5 py-px text-[10px] font-bold text-emerald-700">
                              +{c.assignedTemplatesCount}
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex min-w-[28px] justify-center rounded-md bg-[#F7F8FA] px-2 py-0.5 text-xs font-bold tabular-nums text-[#191919]">
                          {c._count?.payments || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            c.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              c.isActive ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                          />
                          {c.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] tabular-nums text-[#667085]">
                        {new Date(c.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/customers/${c.id}/templates`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E52D43]/25 bg-[#FFF0F1] px-2.5 text-[11px] font-semibold text-[#E52D43] transition hover:border-[#E52D43] hover:bg-[#E52D43] hover:text-white"
                            title="Manage template access"
                            aria-label={`Manage templates for ${c.fullName}`}
                          >
                            <LayoutTemplate size={13} />
                            <span>Templates</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#1D4ED8] hover:bg-blue-50 hover:text-[#1D4ED8]"
                            title="Edit customer info"
                            aria-label={`Edit ${c.fullName}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetails(c.id)}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
                            title="View details"
                            aria-label={`View ${c.fullName}`}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleStatus(c)}
                            className={`grid size-8 place-items-center rounded-lg border bg-white transition ${
                              c.isActive
                                ? "border-amber-200 text-amber-600 hover:bg-amber-50"
                                : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={c.isActive ? "Suspend account" : "Activate account"}
                            aria-label={c.isActive ? `Suspend ${c.fullName}` : `Activate ${c.fullName}`}
                          >
                            {c.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete customer"
                            aria-label={`Delete ${c.fullName}`}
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

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAECF0] bg-[#FAFAFB] px-4 py-2.5 text-xs text-[#667085]">
          <span>
            Showing{" "}
            <strong className="text-[#191919]">
              {filtered.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, filtered.length)}
            </strong>{" "}
            of <strong className="text-[#191919]">{filtered.length}</strong> customers
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#191919] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 font-semibold text-[#191919]">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#191919] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Details Modal */}
      {detailsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailsModal(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <h3 className="text-base font-bold text-[#191919]">Customer Details</h3>
              <button
                type="button"
                onClick={() => setDetailsModal(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:text-[#191919]"
              >
                <X size={16} />
              </button>
            </div>

            {loadingDetails || detailsModal.loading ? (
              <p className="py-8 text-center text-sm text-[#667085]">Loading profile...</p>
            ) : (
              <div className="mt-4 space-y-5 text-sm">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E52D43] text-sm font-bold text-white">
                      {(detailsModal.fullName || "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#191919]">{detailsModal.fullName}</p>
                      <p className="truncate text-[13px] text-[#667085]">{detailsModal.email}</p>
                      {detailsModal.phone && (
                        <p className="text-xs text-[#667085]">{detailsModal.phone}</p>
                      )}
                    </div>
                  </div>
                  <Link
                    to={`/admin/customers/${detailsModal.id}/templates`}
                    onClick={() => setDetailsModal(null)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#E52D43] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    <LayoutTemplate size={13} /> Templates
                  </Link>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
                    Events ({detailsModal.events?.length || 0})
                  </p>
                  {(detailsModal.events || []).length === 0 ? (
                    <p className="text-[13px] text-[#667085]">No events created.</p>
                  ) : (
                    <div className="space-y-2">
                      {detailsModal.events.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#191919]">{ev.title}</p>
                            <p className="text-[#667085]">
                              {ev.eventType?.nameEn} · {new Date(ev.eventDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F7F8FA] px-2.5 py-0.5 font-semibold text-[#191919]">
                            {ev.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
                    Payments ({detailsModal.payments?.length || 0})
                  </p>
                  {(detailsModal.payments || []).length === 0 ? (
                    <p className="text-[13px] text-[#667085]">No payment records.</p>
                  ) : (
                    <div className="space-y-2">
                      {detailsModal.payments.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-xs"
                        >
                          <span>
                            ${Number(p.amount)} {p.currency} ({p.method})
                          </span>
                          <span className="font-semibold text-[#191919]">{p.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#191919]">Delete Customer?</h3>
            <p className="mt-2 text-sm text-[#667085]">
              This will permanently remove <strong>{deleteTarget.fullName}</strong> and their
              events.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Info Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#191919]">Edit Customer Information</h3>
                <p className="text-xs text-[#667085]">Update profile details for {editTarget.fullName}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Email *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#344054]">Username</label>
                    {editTarget.username && (
                      <span className="truncate text-[11px] font-medium text-[#667085]">
                        Current: @{editTarget.username}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => {
                      const next = normalizeUsernameInput(e.target.value);
                      setEditForm((f) => ({ ...f, username: next }));
                      if (usernameError) setUsernameError("");
                    }}
                    placeholder="e.g. sokha.dara"
                    className={`mt-1 h-10 w-full rounded-lg border px-3.5 text-sm outline-none ${
                      usernameError
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-[#EAECF0] focus:border-[#E52D43]"
                    }`}
                  />
                  {usernameError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{usernameError}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Phone</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+855 ..."
                    className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="h-10 rounded-lg border border-[#EAECF0] px-4 text-xs font-semibold text-[#191919]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="h-10 rounded-lg bg-[#E52D43] px-5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerTable;
