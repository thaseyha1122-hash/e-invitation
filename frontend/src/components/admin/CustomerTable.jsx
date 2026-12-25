import { ChevronLeft, ChevronRight, Eye, Search, Trash2, UserCheck, UserX, X } from "lucide-react";
import { useMemo, useState } from "react";
import { apiRequest } from "../../services/api";

const PAGE_SIZE = 8;

function CustomerTable({ customers, onToggleStatus, onDeleteCustomer, onError }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [detailsModal, setDetailsModal] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter === "ACTIVE" && !c.isActive) return false;
      if (statusFilter === "SUSPENDED" && c.isActive) return false;
      if (q) {
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.phone || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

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
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#191919]">Customer Directory</h2>
          <p className="text-[13px] text-[#667085]">{filtered.length} matching customers</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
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
              placeholder="Search name or email..."
              className="rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2 pl-9 pr-3.5 text-xs text-[#191919] outline-none focus:border-[#E52D43] focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto rounded-[12px] border border-[#EAECF0] bg-white">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#F7F8FA]/70 text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Email</th>
              <th className="px-4 py-3.5">Events</th>
              <th className="px-4 py-3.5">Payments</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Registered</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#667085]">
                  No customers found.
                </td>
              </tr>
            ) : (
              paginated.map((c) => (
                <tr key={c.id} className="transition hover:bg-[#F7F8FA]/40">
                  <td className="px-4 py-3.5 font-medium text-[#191919]">{c.fullName}</td>
                  <td className="px-4 py-3.5 text-[13px] text-[#667085]">{c.email}</td>
                  <td className="px-4 py-3.5 text-[13px] font-semibold text-[#191919]">
                    {c._count?.events || 0}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] font-semibold text-[#191919]">
                    {c._count?.payments || 0}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        c.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {c.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-[#667085]">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetails(c.id)}
                        className="rounded-lg border border-[#EAECF0] p-1.5 text-[#191919] hover:border-[#E52D43] hover:text-[#C91F35]"
                        title="View details"
                        aria-label={`View ${c.fullName}`}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(c)}
                        className={`rounded-lg border p-1.5 ${
                          c.isActive
                            ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                        title={c.isActive ? "Suspend account" : "Activate account"}
                        aria-label={c.isActive ? `Suspend ${c.fullName}` : `Activate ${c.fullName}`}
                      >
                        {c.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="rounded-lg border border-[#EAECF0] p-1.5 text-[#667085] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete customer"
                        aria-label={`Delete ${c.fullName}`}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#667085]">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {detailsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailsModal(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <h3 className="text-base font-semibold text-[#191919]">Customer Details</h3>
              <button
                type="button"
                onClick={() => setDetailsModal(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085]"
              >
                <X size={16} />
              </button>
            </div>

            {loadingDetails || detailsModal.loading ? (
              <p className="py-8 text-center text-sm text-[#667085]">Loading profile...</p>
            ) : (
              <div className="mt-4 space-y-5 text-sm">
                <div className="rounded-xl bg-[#F7F8FA] p-4">
                  <p className="font-semibold text-[#191919]">{detailsModal.fullName}</p>
                  <p className="text-[13px] text-[#667085]">{detailsModal.email}</p>
                  {detailsModal.phone && <p className="mt-1 text-[13px] text-[#667085]">{detailsModal.phone}</p>}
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
            className="w-full max-w-sm rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#191919]">Delete Customer?</h3>
            <p className="mt-2 text-sm text-[#667085]">
              This will permanently remove <strong>{deleteTarget.fullName}</strong> and their events.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#EAECF0] px-4 py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerTable;
