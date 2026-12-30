import {
  CalendarDays,
  CreditCard,
  DollarSign,
  ExternalLink,
  FileEdit,
  Globe,
  Search,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import AdminAnalytics from "../components/admin/AdminAnalytics";
import CustomerTable from "../components/admin/CustomerTable";
import EventCategoryManager from "../components/admin/EventCategoryManager";
import PublicSiteEditor from "../components/admin/PublicSiteEditor";
import MusicLibraryManager from "../components/admin/MusicLibraryManager";
import TemplateManager from "../components/admin/TemplateManager";
import UserRoleManager from "../components/admin/UserRoleManager";
import CustomerAccountViews from "../components/dashboard/CustomerAccountViews";
import GuestInvitationsView from "../components/dashboard/GuestInvitationsView";
import KpiCard from "../components/ui/KpiCard";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../services/api";

function AdminPage({ section = "dashboard" }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    loading,
    setError,
    showToast,
    loadAdminData,
    stats,
    users,
    setUsers,
    customers,
    setCustomers,
    events,
    payments,
    logs,
    generalSettings,
    setGeneralSettings,
    customRoles,
    setCustomRoles,
    publicSite,
    setPublicSite,
  } = useOutletContext();

  const [eventSearch, setEventSearch] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("ALL");
  const [managingEvent, setManagingEvent] = useState(null);
  const [managedGuests, setManagedGuests] = useState([]);
  const [loadingManagedGuests, setLoadingManagedGuests] = useState(false);

  const refreshManagedGuests = useCallback(
    async (eventId) => {
      if (!eventId) return;
      setLoadingManagedGuests(true);
      try {
        const [guestRes, invRes] = await Promise.all([
          apiRequest(`/guests/event/${eventId}`),
          apiRequest(`/invitations/event/${eventId}`).catch(() => ({ data: null })),
        ]);
        setManagedGuests(Array.isArray(guestRes?.data) ? guestRes.data : []);
        if (invRes?.data) {
          setManagingEvent((prev) =>
            prev && prev.id === eventId ? { ...prev, invitation: invRes.data } : prev
          );
        }
      } catch (err) {
        setError(err.message || "Failed to load guests for this event");
      } finally {
        setLoadingManagedGuests(false);
      }
    },
    [setError]
  );

  const openManageGuests = (ev) => {
    setManagingEvent(ev);
    setManagedGuests([]);
    refreshManagedGuests(ev.id);
  };

  const handleAdminAddGuest = async (payload) => {
    if (!managingEvent?.id) return false;
    try {
      await apiRequest("/guests", {
        method: "POST",
        body: JSON.stringify({ ...payload, eventId: managingEvent.id }),
      });
      showToast("Guest added.");
      await refreshManagedGuests(managingEvent.id);
      return true;
    } catch (err) {
      setError(err.message || "Failed to add guest");
      return false;
    }
  };

  const handleAdminUpdateGuest = async (guestId, payload) => {
    if (!managingEvent?.id) return false;
    try {
      await apiRequest(`/guests/${guestId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      showToast("Guest updated.");
      await refreshManagedGuests(managingEvent.id);
      return true;
    } catch (err) {
      setError(err.message || "Failed to update guest");
      return false;
    }
  };

  const handleAdminDeleteGuest = async (guestId) => {
    if (!managingEvent?.id) return false;
    try {
      await apiRequest(`/guests/${guestId}`, { method: "DELETE" });
      showToast("Guest removed.");
      await refreshManagedGuests(managingEvent.id);
      return true;
    } catch (err) {
      setError(err.message || "Failed to delete guest");
      return false;
    }
  };

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events.filter((e) => {
      if (eventStatusFilter !== "ALL" && e.status !== eventStatusFilter) return false;
      if (q) {
        return (
          e.title.toLowerCase().includes(q) ||
          (e.user?.fullName || "").toLowerCase().includes(q) ||
          (e.user?.email || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, eventStatusFilter, eventSearch]);

  const handleToggleCustomer = async (customer) => {
    try {
      const res = await apiRequest(`/admin/customers/${customer.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !customer.isActive }),
      });
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, isActive: res.data.isActive } : c))
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === customer.id ? { ...u, isActive: res.data.isActive } : u))
      );
      showToast(`Account ${res.data.isActive ? "activated" : "suspended"}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCustomer = async (customer) => {
    try {
      await apiRequest(`/admin/customers/${customer.id}`, { method: "DELETE" });
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
      setUsers((prev) => prev.filter((u) => u.id !== customer.id));
      showToast("User deleted.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateUser = async (payload) => {
    try {
      const res = await apiRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setUsers((prev) => [res.data, ...prev]);
      if (res.data.role === "CUSTOMER") {
        setCustomers((prev) => [res.data, ...prev]);
      }
      showToast(`${res.data.fullName} added as ${res.data.role}.`);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleUpdateUser = async (targetUser, payload) => {
    try {
      const res = await apiRequest(`/admin/users/${targetUser.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, ...res.data } : u))
      );
      setCustomers((prev) =>
        prev.map((c) => (c.id === targetUser.id ? { ...c, ...res.data } : c))
      );
      showToast(`Updated information for ${res.data.fullName}.`);
      return true;
    } catch (err) {
      setError(err.message || "Failed to update user information");
      return false;
    }
  };

  const handleResetUserPassword = async (targetUser, password) => {
    try {
      await apiRequest(`/admin/users/${targetUser.id}/password`, {
        method: "PATCH",
        body: JSON.stringify({ password }),
      });
      showToast(`Password reset for ${targetUser.fullName}.`);
      return true;
    } catch (err) {
      setError(err.message || "Failed to reset password");
      return false;
    }
  };

  const handleChangeUserRole = async (targetUser, nextRole) => {
    try {
      const res = await apiRequest(`/admin/users/${targetUser.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: res.data.role } : u))
      );
      showToast(`${targetUser.fullName} updated to ${res.data.role}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePaymentStatus = async (paymentId, status) => {
    try {
      await apiRequest(`/admin/payments/${paymentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      showToast(`Payment marked as ${status}.`);
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key: "general", valueJson: generalSettings }),
      });
      showToast("Platform settings saved.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveCustomRoles = async (nextRoles) => {
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key: "custom_roles", valueJson: nextRoles }),
      });
      setCustomRoles(nextRoles);
      showToast("Roles updated.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleSavePublicSite = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key: "public_site", valueJson: publicSite }),
      });
      showToast("Public site content updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-[12px] border border-[#EAECF0] bg-white" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-[12px] border border-[#EAECF0] bg-white" />
      </div>
    );
  }

  return (
    <>
      {section === "dashboard" && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#191919]">
              Dashboard Overview
            </h1>
            <p className="mt-0.5 text-sm text-[#667085]">
              Real-time platform metrics, growth trends, and recent activity.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <KpiCard label="Total Customers" value={stats.totalCustomers || 0} icon={Users} />
            <KpiCard
              label="Total Events"
              value={stats.totalEvents || 0}
              icon={CalendarDays}
              iconClass="bg-[#FFF0F1] text-[#E52D43]"
            />
            <KpiCard
              label="Published Invitations"
              value={stats.publishedInvitations || 0}
              icon={Globe}
              valueClass="text-emerald-700"
              iconClass="bg-emerald-50 text-emerald-600"
            />
            <KpiCard
              label="Total Revenue"
              value={`$${Number(stats.totalRevenueUsd || 0).toLocaleString()}`}
              icon={DollarSign}
              valueClass="text-[#E52D43]"
              iconClass="bg-[#FFF0F1] text-[#E52D43]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <KpiCard
              label="Total RSVPs"
              value={stats.totalRsvps || 0}
              icon={Sparkles}
              iconClass="bg-sky-50 text-sky-600"
            />
            <KpiCard
              label="Pending Payments"
              value={stats.pendingPaymentsCount || 0}
              icon={CreditCard}
              valueClass="text-amber-700"
              iconClass="bg-amber-50 text-amber-600"
            />
            <KpiCard
              label="Active Customers"
              value={stats.activeCustomers || 0}
              icon={UserCheck}
              valueClass="text-emerald-700"
              iconClass="bg-emerald-50 text-emerald-600"
            />
            <KpiCard
              label="Draft Events"
              value={stats.draftEvents || 0}
              icon={FileEdit}
              iconClass="bg-[#F7F8FA] text-[#667085]"
            />
          </div>

          <AdminAnalytics events={events} payments={payments} customers={customers} />

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#191919]">Recent Customers</h3>
              <div className="mt-3 divide-y divide-[#EAECF0]">
                {customers.slice(0, 4).length === 0 ? (
                  <p className="py-4 text-[13px] text-[#667085]">No recent registrations.</p>
                ) : (
                  customers.slice(0, 4).map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#191919]">{c.fullName}</p>
                        <p className="text-[#667085]">{c.email}</p>
                      </div>
                      <span className="text-[#667085]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#191919]">Recent Events</h3>
              <div className="mt-3 divide-y divide-[#EAECF0]">
                {events.slice(0, 4).length === 0 ? (
                  <p className="py-4 text-[13px] text-[#667085]">No events created yet.</p>
                ) : (
                  events.slice(0, 4).map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#191919]">{ev.title}</p>
                        <p className="text-[#667085]">{ev.user?.fullName}</p>
                      </div>
                      <span className="rounded-full bg-[#F7F8FA] px-2.5 py-0.5 font-semibold text-[#C91F35]">
                        {ev.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#191919]">Recent Payments</h3>
              <div className="mt-3 divide-y divide-[#EAECF0]">
                {payments.slice(0, 4).length === 0 ? (
                  <p className="py-4 text-[13px] text-[#667085]">No payment records yet.</p>
                ) : (
                  payments.slice(0, 4).map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#191919]">
                          ${Number(p.amount)} {p.currency} · {p.method}
                        </p>
                        <p className="text-[#667085]">{p.user?.fullName}</p>
                      </div>
                      <span className="font-semibold text-[#191919]">{p.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#191919]">Recent Admin Activity</h3>
              <div className="mt-3 divide-y divide-[#EAECF0]">
                {logs.slice(0, 4).length === 0 ? (
                  <p className="py-4 text-[13px] text-[#667085]">No activity logs yet.</p>
                ) : (
                  logs.slice(0, 4).map((log) => (
                    <div key={log.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#191919]">{log.action}</p>
                        <p className="text-[#667085]">{log.user?.email || "System"}</p>
                      </div>
                      <span className="text-[#667085]">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === "users" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <UserRoleManager
            mode="users"
            users={users}
            currentUserId={user?.id}
            onCreateUser={handleCreateUser}
            onUpdateUser={handleUpdateUser}
            onChangeRole={handleChangeUserRole}
            onToggleStatus={handleToggleCustomer}
            onDeleteUser={handleDeleteCustomer}
            onResetPassword={handleResetUserPassword}
          />
        </div>
      )}

      {section === "roles" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <UserRoleManager
            mode="roles"
            users={users}
            customRoles={customRoles}
            currentUserId={user?.id}
            onSaveCustomRoles={handleSaveCustomRoles}
            onOpenUsersTab={() => navigate("/admin/users")}
          />
        </div>
      )}

      {section === "customers" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <CustomerTable
            customers={customers}
            onUpdateCustomer={handleUpdateUser}
            onToggleStatus={handleToggleCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onError={setError}
          />
        </div>
      )}

      {section === "events" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#191919]">All Customer Events</h2>
              <p className="text-[13px] text-[#667085]">{filteredEvents.length} events</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
                />
                <input
                  type="text"
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  placeholder="Search event or owner..."
                  className="rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-[#E52D43] focus:bg-white"
                />
              </div>
              <select
                value={eventStatusFilter}
                onChange={(e) => setEventStatusFilter(e.target.value)}
                className="rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs font-medium text-[#191919]"
              >
                <option value="ALL">All Status</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-[#EAECF0] rounded-[12px] border border-[#EAECF0]">
            {filteredEvents.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#667085]">No events found.</p>
            ) : (
              filteredEvents.map((ev) => (
                <div key={ev.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#191919]">{ev.title}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ev.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F7F8FA] text-[#667085]"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#667085]">
                      Owner: {ev.user?.fullName} ({ev.user?.email}) · {ev.eventType?.nameEn} ·{" "}
                      {new Date(ev.eventDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openManageGuests(ev)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E52D43] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                    >
                      <Users size={13} /> Manage Guests
                    </button>
                    {ev.invitation?.isPublished && (
                      <Link
                        to={`/i/${ev.invitation.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAECF0] px-3.5 py-2 text-xs font-semibold text-[#191919] hover:border-[#E52D43]"
                      >
                        View Live ({ev.invitation.viewCount} views) <ExternalLink size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === "categories" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-4">
          <EventCategoryManager onSuccess={showToast} onError={setError} />
        </div>
      )}

      {section === "templates" && (
        <div className="space-y-6">
          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
            <TemplateManager onSuccess={showToast} onError={setError} />
          </div>
          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
            <MusicLibraryManager onSuccess={showToast} onError={setError} />
          </div>
        </div>
      )}

      {section === "payments" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <h2 className="mb-4 text-base font-semibold text-[#191919]">Payments &amp; Verification</h2>
          <div className="divide-y divide-[#EAECF0] rounded-[12px] border border-[#EAECF0]">
            {payments.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#667085]">No payment transactions recorded.</p>
            ) : (
              payments.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="font-semibold text-[#191919]">
                      ${Number(p.amount).toLocaleString()} {p.currency} · {p.method}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#667085]">
                      {p.user?.fullName} ({p.user?.email}) · Ref: {p.referenceCode || "N/A"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        p.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.status === "PENDING"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {p.status}
                    </span>
                    {p.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePaymentStatus(p.id, "PAID")}
                          className="rounded-full bg-[#E52D43] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                        >
                          Verify Paid
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePaymentStatus(p.id, "FAILED")}
                          className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === "public-site" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <PublicSiteEditor
            publicSite={publicSite}
            setPublicSite={setPublicSite}
            onSave={handleSavePublicSite}
            onError={setError}
          />
        </div>
      )}

      {section === "settings" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <form onSubmit={handleSaveSettings} className="max-w-xl space-y-5">
            <h2 className="text-base font-semibold text-[#191919]">Platform Settings</h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
                Platform Name
              </label>
              <input
                type="text"
                value={generalSettings.siteName}
                onChange={(e) => setGeneralSettings((s) => ({ ...s, siteName: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#667085]">
                Support Email
              </label>
              <input
                type="email"
                value={generalSettings.supportEmail}
                onChange={(e) => setGeneralSettings((s) => ({ ...s, supportEmail: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <label className="flex items-center gap-3 text-sm text-[#191919]">
              <input
                type="checkbox"
                checked={Boolean(generalSettings.allowPublicRegistration)}
                onChange={(e) =>
                  setGeneralSettings((s) => ({ ...s, allowPublicRegistration: e.target.checked }))
                }
                className="size-4 accent-[#E52D43]"
              />
              Allow public customer registration
            </label>
            <label className="flex items-center gap-3 text-sm text-[#191919]">
              <input
                type="checkbox"
                checked={Boolean(generalSettings.maintenanceMode)}
                onChange={(e) =>
                  setGeneralSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))
                }
                className="size-4 accent-[#E52D43]"
              />
              Enable maintenance mode banner
            </label>
            <button
              type="submit"
              className="rounded-full bg-[#E52D43] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
            >
              Save Settings
            </button>
          </form>
        </div>
      )}

      {section === "logs" && (
        <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
          <h2 className="mb-4 text-base font-semibold text-[#191919]">Audit Logs</h2>
          <div className="divide-y divide-[#EAECF0] rounded-[12px] border border-[#EAECF0]">
            {logs.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#667085]">No activity logs yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm">
                  <div>
                    <span className="font-semibold text-[#191919]">{log.action}</span>
                    <span className="ml-2 text-xs text-[#667085]">
                      ({log.entityType}) · {log.user?.email || "System"}
                    </span>
                  </div>
                  <span className="text-xs text-[#667085]">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === "profile" && (
        <CustomerAccountViews
          mode="profile"
          onToast={showToast}
          onError={setError}
        />
      )}

      {managingEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/60 p-3 backdrop-blur-xs sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage Guests - ${managingEvent.title}`}
          onClick={() => setManagingEvent(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F7F8FA] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EAECF0] bg-white px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-[#191919]">
                  Manage Guests — {managingEvent.title}
                </h3>
                <p className="truncate text-xs text-[#667085]">
                  Owner: {managingEvent.user?.fullName || "Customer"}
                  {managingEvent.user?.email ? ` (${managingEvent.user.email})` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingEvent(null)}
                aria-label="Close manage guests modal"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {loadingManagedGuests && managedGuests.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#667085]">
                  Loading guests...
                </div>
              ) : (
                <GuestInvitationsView
                  event={managingEvent}
                  guests={managedGuests}
                  onRefreshGuests={() => refreshManagedGuests(managingEvent.id)}
                  onAddGuest={handleAdminAddGuest}
                  onUpdateGuest={handleAdminUpdateGuest}
                  onDeleteGuest={handleAdminDeleteGuest}
                  onToast={showToast}
                  onError={setError}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminPage;
