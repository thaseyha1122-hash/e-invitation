import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Globe,
  Laptop,
  Search,
  Smartphone,
  Tablet,
  User,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, apiRequest, getStoredToken } from "../../services/api";

const PAGE_SIZES = [10, 25, 50];

function DeviceIcon({ type }) {
  const key = String(type || "desktop").toLowerCase();
  if (key === "mobile") return <Smartphone size={13} className="text-[#BE123C]" />;
  if (key === "tablet") return <Tablet size={13} className="text-[#7E22CE]" />;
  return <Laptop size={13} className="text-[#1D4ED8]" />;
}

function capitalize(str) {
  const s = String(str || "");
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "—";
}

function VisitorActivityTable() {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [visitorType, setVisitorType] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const buildQueryParams = useCallback(
    (extras = {}) => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (visitorType !== "ALL") params.set("visitorType", visitorType);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      params.set("sort", sortOrder);
      params.set("page", String(page));
      params.set("pageSize", String(pageSize));
      Object.entries(extras).forEach(([k, v]) => params.set(k, String(v)));
      return params.toString();
    },
    [debouncedSearch, visitorType, fromDate, toDate, sortOrder, page, pageSize]
  );

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/admin/analytics/activity?${buildQueryParams()}`);
      setRecords(res.data?.records || []);
      setTotal(res.data?.total || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      setError(err.message || "Failed to load visitor activity.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError("");
    try {
      const token = getStoredToken();
      const res = await fetch(
        `${API_BASE_URL}/admin/analytics/activity?${buildQueryParams({ export: "csv" })}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!res.ok) throw new Error("Failed to export CSV.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `visitor-activity-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setVisitorType("ALL");
    setFromDate("");
    setToDate("");
    setSortOrder("desc");
    setPage(1);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#EAECF0] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <h2 className="text-base font-bold text-[#191919]">Visitor Activity</h2>
            <p className="text-xs text-[#667085]">
              Detailed real-time log of website visitors and authenticated users.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#BE123C]">
            <Users size={12} />
            {total.toLocaleString()} records
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting || total === 0}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] disabled:opacity-50"
        >
          <Download size={14} />
          <span>{exporting ? "Exporting..." : "Export CSV"}</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-2.5 border-b border-[#EAECF0] bg-[#FAFAFB] px-4 py-3 sm:px-5 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search username, IP address, or page URL..."
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white pl-9 pr-8 text-xs outline-none focus:border-[#E52D43]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#191919]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#EAECF0] bg-white p-0.5 text-xs font-semibold">
            {[
              { id: "ALL", label: "All Visitors" },
              { id: "USER", label: "Users" },
              { id: "GUEST", label: "Guests" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setVisitorType(opt.id);
                  setPage(1);
                }}
                className={`rounded-md px-2.5 py-1 transition ${
                  visitorType === opt.id
                    ? "bg-[#E52D43] text-white"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            aria-label="From date"
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs text-[#344054] outline-none focus:border-[#E52D43]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            aria-label="To date"
            className="h-9 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs text-[#344054] outline-none focus:border-[#E52D43]"
          />

          <button
            type="button"
            onClick={() => {
              setSortOrder((s) => (s === "desc" ? "asc" : "desc"));
              setPage(1);
            }}
            title="Sort by visit time"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-semibold text-[#344054] hover:border-[#191919]"
          >
            <ArrowUpDown size={13} />
            <span>{sortOrder === "desc" ? "Newest" : "Oldest"}</span>
          </button>

          {(search || visitorType !== "ALL" || fromDate || toDate) && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 rounded-lg px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs font-medium text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadActivity}
            className="rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* 9-Column Table (+ View Details action) */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              <th className="w-12 px-3.5 py-3">No</th>
              <th className="px-3.5 py-3">Visitor Type</th>
              <th className="px-3.5 py-3">User Name</th>
              <th className="px-3.5 py-3">IP Address</th>
              <th className="px-3.5 py-3">Page URL</th>
              <th className="px-3.5 py-3">Referrer</th>
              <th className="px-3.5 py-3">Country / City</th>
              <th className="px-3.5 py-3">Device</th>
              <th className="px-3.5 py-3">Browser</th>
              <th className="px-3.5 py-3">Visit Time</th>
              <th className="px-3.5 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAECF0]">
            {loading ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center text-xs text-[#667085]">
                  Loading visitor records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center text-xs text-[#667085]">
                  No visitor records found for the selected filters.
                </td>
              </tr>
            ) : (
              records.map((row, idx) => {
                const isUser = row.visitorType === "USER";
                const locationText =
                  [row.country, row.city].filter(Boolean).join(" / ") || "Unknown";
                return (
                  <tr key={row.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="px-3.5 py-2.5 text-xs font-semibold tabular-nums text-[#667085]">
                      {(page - 1) * pageSize + idx + 1}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isUser
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isUser ? <User size={11} /> : <Globe size={11} />}
                        {isUser ? "User" : "Guest"}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#191919]">
                      <p className="max-w-[160px] truncate" title={row.userName}>
                        {row.userName}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-[#344054]">
                      {row.ipAddress}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p
                        className="max-w-[200px] truncate font-mono text-[11px] text-[#1D4ED8]"
                        title={row.pageUrl}
                      >
                        {row.pageUrl}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-[#344054]">
                      {row.referrer}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#667085]">{locationText}</td>
                    <td className="px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#344054]">
                        <DeviceIcon type={row.deviceType} />
                        {capitalize(row.deviceType)}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#344054]">{row.browser}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 tabular-nums text-[#667085]">
                      {new Date(row.visitTime).toLocaleString()}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedRow(row)}
                        title="View details"
                        aria-label={`View details for ${row.userName}`}
                        className="inline-grid size-7 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:border-[#E52D43] hover:text-[#E52D43]"
                      >
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] bg-[#FAFAFB] px-4 py-3 text-xs text-[#667085] sm:px-5">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#EAECF0] bg-white px-2 text-xs font-semibold text-[#191919]"
          >
            {PAGE_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white disabled:opacity-40"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* View Details Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3.5">
              <h3 className="text-base font-bold text-[#191919]">Visitor Details</h3>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              {[
                ["Visitor Type", selectedRow.visitorType === "USER" ? "User" : "Guest"],
                ["User Name", selectedRow.userName],
                ...(selectedRow.userEmail ? [["Email", selectedRow.userEmail]] : []),
                ["IP Address", selectedRow.ipAddress],
                ["Page URL", selectedRow.pageUrl],
                ["Referrer", selectedRow.referrerHost ? `${selectedRow.referrer} (${selectedRow.referrerHost})` : selectedRow.referrer],
                ["Country / City", [selectedRow.country, selectedRow.city].filter(Boolean).join(" / ") || "Unknown"],
                ["Device", capitalize(selectedRow.deviceType)],
                ["Browser", selectedRow.browser],
                ["Visit Time", new Date(selectedRow.visitTime).toLocaleString()],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-b border-[#F2F4F7] pb-2">
                  <span className="shrink-0 font-semibold text-[#667085]">{label}</span>
                  <span className="break-all text-right font-medium text-[#191919]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default VisitorActivityTable;
