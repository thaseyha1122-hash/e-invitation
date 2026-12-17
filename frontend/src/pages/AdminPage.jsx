import {
  Activity,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  DollarSign,
  ExternalLink,
  FileEdit,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  User,
  UserCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ToastNotification from "../components/layout/ToastNotification";
import AdminAnalytics from "../components/admin/AdminAnalytics";
import CustomerTable from "../components/admin/CustomerTable";
import EventCategoryManager from "../components/admin/EventCategoryManager";
import PublicSiteEditor from "../components/admin/PublicSiteEditor";
import TemplateManager from "../components/admin/TemplateManager";
import UserRoleManager from "../components/admin/UserRoleManager";
import CustomerAccountViews from "../components/dashboard/CustomerAccountViews";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

const adminCopy = {
  en: {
    subtitle: "ADMIN CONTROL",
    customerView: "Customer View",
    publicSiteLink: "Public Site",
    signOut: "Sign Out",
    nav: {
      dashboard: "Dashboard",
      users: "User Management",
      roles: "Roles & Permissions",
      customers: "Customers",
      events: "Events",
      categories: "Event Categories",
      templates: "Templates",
      payments: "Payments",
      "public-site": "Public Site",
      settings: "Settings",
      logs: "Audit Logs",
      profile: "My Profile",
    },
  },
  km: {
    subtitle: "ផ្ទាំងគ្រប់គ្រងប្រព័ន្ធ",
    customerView: "ទិដ្ឋភាពអតិថិជន",
    publicSiteLink: "គេហទំព័រសាធារណៈ",
    signOut: "ចាកចេញ",
    nav: {
      dashboard: "ផ្ទាំងគ្រប់គ្រង",
      users: "គ្រប់គ្រងអ្នកប្រើ",
      roles: "តួនាទី និងសិទ្ធិ",
      customers: "អតិថិជន",
      events: "កម្មវិធី",
      categories: "ប្រភេទកម្មវិធី",
      templates: "គំរូ",
      payments: "ការទូទាត់",
      "public-site": "គេហទំព័រសាធារណៈ",
      settings: "ការកំណត់",
      logs: "កំណត់ត្រាសកម្មភាព",
      profile: "គណនីរបស់ខ្ញុំ",
    },
  },
};

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "users", label: "User Management", icon: UserCog },
  { id: "roles", label: "Roles & Permissions", icon: KeyRound },
  { id: "customers", label: "Customers", icon: Users },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "categories", label: "Event Categories", icon: Layers },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "public-site", label: "Public Site", icon: Globe },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "logs", label: "Audit Logs", icon: Activity },
  { id: "profile", label: "My Profile", icon: User },
];

function AdminPage() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const t = adminCopy[language] || adminCopy.en;
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    totalEvents: 0,
    draftEvents: 0,
    publishedInvitations: 0,
    totalRsvps: 0,
    pendingPaymentsCount: 0,
    totalRevenueUsd: 0,
  });
  const [users, setUsers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [events, setEvents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [generalSettings, setGeneralSettings] = useState({
    siteName: "LIKHiT DIGITAL",
    supportEmail: "hello@evorainvite.com",
    defaultCurrency: "USD",
    allowPublicRegistration: true,
    maintenanceMode: false,
  });
  const [customRoles, setCustomRoles] = useState([]);
  const [publicSite, setPublicSite] = useState({
    heroBadge: "Digital Invitations for Cambodia",
    heroTitleHighlight: "Beautiful",
    heroTitleRest: "Digital Invitations Made Simple",
    heroSubtitle:
      "Create your invitation in Khmer or English in just a few minutes. Share one link with your guests and easily see who is coming.",
    heroCta: "Create Invitation",
    contactEmail: "hello@evorainvite.com",
    contactLocation: "Phnom Penh, Cambodia",
    footerDesc: "Digital invitations and event management crafted in Cambodia.",
  });

  const [eventSearch, setEventSearch] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("ALL");

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, usersRes, custRes, evRes, payRes, setRes, logRes] = await Promise.all([
        apiRequest("/admin/stats"),
        apiRequest("/admin/users"),
        apiRequest("/admin/customers"),
        apiRequest("/admin/events"),
        apiRequest("/admin/payments"),
        apiRequest("/admin/settings"),
        apiRequest("/admin/activity-logs"),
      ]);

      setStats(statsRes.data || {});
      setUsers(usersRes.data || []);
      setCustomers(custRes.data || []);
      setEvents(evRes.data || []);
      setPayments(payRes.data || []);
      setLogs(logRes.data || []);

      const general = (setRes.data || []).find((s) => s.key === "general");
      if (general?.valueJson) {
        setGeneralSettings((prev) => ({ ...prev, ...general.valueJson }));
      }
      const rolesSetting = (setRes.data || []).find((s) => s.key === "custom_roles");
      if (Array.isArray(rolesSetting?.valueJson)) {
        setCustomRoles(rolesSetting.valueJson);
      }
      const publicSetting = (setRes.data || []).find((s) => s.key === "public_site");
      if (publicSetting?.valueJson) {
        setPublicSite((prev) => ({ ...prev, ...publicSetting.valueJson }));
      }
    } catch (err) {
      setError(err.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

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

  const userInitial = (user?.fullName || "A").charAt(0).toUpperCase();
  const localizedNavItems = navItems.map((item) => ({
    ...item,
    label: t.nav[item.id] || item.label,
  }));
  const activeNavLabel =
    localizedNavItems.find((item) => item.id === activeTab)?.label || t.nav.dashboard;

  return (
    <div className="flex min-h-screen bg-[#F7F4FA] text-[#302544]">
      {/* Full-Height Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#EAE4F1] bg-white transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {/* Logo & Brand inside Sidebar Top */}
        <div
          className={`flex h-16 items-center border-b border-[#EAE4F1] px-4 ${
            sidebarCollapsed ? "justify-center" : "gap-3"
          }`}
        >
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-sm font-bold text-white shadow-xs">
              E
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="block truncate text-xs font-bold tracking-[0.18em] text-[#302544]">
                  LIKHiT DIGITAL
                </span>
                <span className="block truncate text-[10px] font-medium tracking-[0.1em] text-[#9589A8]">
                  {t.subtitle}
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
          {localizedNavItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                title={sidebarCollapsed ? label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.28)]"
                    : "font-medium text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
                } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#8B79B9]"}`} />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Bottom */}
        <div className="border-t border-[#EAE4F1] p-3">
          <button
            type="button"
            onClick={logout}
            title={sidebarCollapsed ? "Sign Out" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#7A6F8E] hover:bg-rose-50 hover:text-rose-600 ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut size={18} className="shrink-0" />
            {!sidebarCollapsed && <span>{t.signOut}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#302544]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="flex h-full w-64 flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-[#EAE4F1] px-4">
              <Link to="/" className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-sm font-bold text-white">
                  E
                </span>
                <div>
                  <span className="block text-xs font-bold tracking-[0.16em] text-[#302544]">
                    LIKHiT DIGITAL
                  </span>
                  <span className="block text-[10px] font-medium text-[#9589A8]">
                    ADMIN CONTROL
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-[#9589A8]"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {localizedNavItems.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm ${
                      active
                        ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.28)]"
                        : "font-medium text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
                    }`}
                  >
                    <Icon size={18} className={active ? "text-white" : "text-[#8B79B9]"} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Right Column: Top Header + Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#EAE4F1] bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="grid size-9 place-items-center rounded-xl border border-[#EAE4F1] bg-white text-[#302544] hover:border-[#8B79B9] hover:bg-[#F7F4FA] lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={18} />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="hidden size-9 place-items-center rounded-xl border border-[#EAE4F1] bg-white text-[#302544] hover:border-[#8B79B9] hover:bg-[#F7F4FA] lg:grid"
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <Menu size={18} />
              </button>
              <span className="text-sm font-semibold text-[#302544]">{activeNavLabel}</span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`rounded-lg px-2.5 py-1 ${
                    language === "en" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("km")}
                  className={`rounded-lg px-2.5 py-1 ${
                    language === "km" ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                  }`}
                >
                  ខ្មែរ
                </button>
              </div>
              <Link
                to="/dashboard"
                className="hidden rounded-xl border border-[#EAE4F1] px-3.5 py-2 text-xs font-semibold text-[#302544] hover:border-[#8B79B9] hover:text-[#6F5A9B] sm:inline-block"
              >
                {t.customerView}
              </Link>
              <Link
                to="/"
                className="hidden px-2.5 py-2 text-xs font-medium text-[#9589A8] hover:text-[#302544] md:inline-block"
              >
                {t.publicSiteLink}
              </Link>

              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                title="My Profile"
                className="flex items-center gap-2 rounded-full border border-[#EAE4F1] bg-[#F7F4FA] py-1 pl-1.5 pr-3 transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
              >
                <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-xs font-semibold text-white">
                  {userInitial}
                </span>
                <span className="hidden text-xs font-semibold text-[#302544] sm:inline">
                  {user?.fullName}
                </span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-semibold text-[#302544] hover:border-[#8B79B9] hover:text-[#6F5A9B] lg:hidden"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 p-5 lg:p-8">
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")} className="text-rose-500">
                <X size={16} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 animate-pulse rounded-2xl border border-[#EAE4F1] bg-white" />
                ))}
              </div>
              <div className="h-64 animate-pulse rounded-2xl border border-[#EAE4F1] bg-white" />
            </div>
          ) : (
            <>
              {/* 3, 4, 5. Dashboard Overview */}
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-xl font-semibold text-[#302544]">Dashboard Overview</h1>
                    <p className="text-xs text-[#9589A8]">
                      Real-time platform metrics, growth trends, and recent activity.
                    </p>
                  </div>

                  {/* Primary 4 KPI Cards */}
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                      { label: "Total Customers", value: stats.totalCustomers || 0, icon: Users },
                      { label: "Total Events", value: stats.totalEvents || 0, icon: CalendarDays },
                      { label: "Published Invitations", value: stats.publishedInvitations || 0, icon: Globe },
                      { label: "Total Revenue", value: `$${Number(stats.totalRevenueUsd || 0).toLocaleString()}`, icon: DollarSign },
                    ].map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-center justify-between rounded-2xl border border-[#EAE4F1] bg-white p-5"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#9589A8]">{label}</p>
                          <p className="mt-1.5 text-2xl font-bold text-[#302544]">{value}</p>
                        </div>
                        <span className="grid size-10 place-items-center rounded-xl bg-[#F7F4FA] text-[#8B79B9]">
                          <Icon size={19} />
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Additional 4 KPI Cards */}
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                      { label: "Total RSVPs", value: stats.totalRsvps || 0, icon: Sparkles },
                      { label: "Pending Payments", value: stats.pendingPaymentsCount || 0, icon: CreditCard },
                      { label: "Active Customers", value: stats.activeCustomers || 0, icon: UserCheck },
                      { label: "Draft Events", value: stats.draftEvents || 0, icon: FileEdit },
                    ].map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-center justify-between rounded-2xl border border-[#EAE4F1] bg-white px-5 py-4"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#9589A8]">{label}</p>
                          <p className="mt-1 text-xl font-bold text-[#302544]">{value}</p>
                        </div>
                        <Icon size={17} className="text-[#9589A8]" />
                      </div>
                    ))}
                  </div>

                  {/* Analytics Charts */}
                  <AdminAnalytics events={events} payments={payments} customers={customers} />

                  {/* Recent Activity 2x2 Grid */}
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
                      <h3 className="text-sm font-semibold text-[#302544]">Recent Customers</h3>
                      <div className="mt-3 divide-y divide-[#EAE4F1]">
                        {customers.slice(0, 4).length === 0 ? (
                          <p className="py-4 text-xs text-[#9589A8]">No recent registrations.</p>
                        ) : (
                          customers.slice(0, 4).map((c) => (
                            <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                              <div>
                                <p className="font-semibold text-[#302544]">{c.fullName}</p>
                                <p className="text-[#9589A8]">{c.email}</p>
                              </div>
                              <span className="text-[#9589A8]">
                                {new Date(c.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
                      <h3 className="text-sm font-semibold text-[#302544]">Recent Events</h3>
                      <div className="mt-3 divide-y divide-[#EAE4F1]">
                        {events.slice(0, 4).length === 0 ? (
                          <p className="py-4 text-xs text-[#9589A8]">No events created yet.</p>
                        ) : (
                          events.slice(0, 4).map((ev) => (
                            <div key={ev.id} className="flex items-center justify-between py-2.5 text-xs">
                              <div>
                                <p className="font-semibold text-[#302544]">{ev.title}</p>
                                <p className="text-[#9589A8]">{ev.user?.fullName}</p>
                              </div>
                              <span className="rounded-full bg-[#F7F4FA] px-2.5 py-0.5 font-semibold text-[#6F5A9B]">
                                {ev.status}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
                      <h3 className="text-sm font-semibold text-[#302544]">Recent Payments</h3>
                      <div className="mt-3 divide-y divide-[#EAE4F1]">
                        {payments.slice(0, 4).length === 0 ? (
                          <p className="py-4 text-xs text-[#9589A8]">No payment records yet.</p>
                        ) : (
                          payments.slice(0, 4).map((p) => (
                            <div key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                              <div>
                                <p className="font-semibold text-[#302544]">
                                  ${Number(p.amount)} {p.currency} · {p.method}
                                </p>
                                <p className="text-[#9589A8]">{p.user?.fullName}</p>
                              </div>
                              <span className="font-semibold text-[#302544]">{p.status}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
                      <h3 className="text-sm font-semibold text-[#302544]">Recent Admin Activity</h3>
                      <div className="mt-3 divide-y divide-[#EAE4F1]">
                        {logs.slice(0, 4).length === 0 ? (
                          <p className="py-4 text-xs text-[#9589A8]">No activity logs yet.</p>
                        ) : (
                          logs.slice(0, 4).map((log) => (
                            <div key={log.id} className="flex items-center justify-between py-2.5 text-xs">
                              <div>
                                <p className="font-semibold text-[#302544]">{log.action}</p>
                                <p className="text-[#9589A8]">{log.user?.email || "System"}</p>
                              </div>
                              <span className="text-[#9589A8]">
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

              {/* User Management */}
              {activeTab === "users" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <UserRoleManager
                    mode="users"
                    users={users}
                    currentUserId={user?.id}
                    onCreateUser={handleCreateUser}
                    onChangeRole={handleChangeUserRole}
                    onToggleStatus={handleToggleCustomer}
                    onDeleteUser={handleDeleteCustomer}
                  />
                </div>
              )}

              {/* Roles & Permissions */}
              {activeTab === "roles" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <UserRoleManager
                    mode="roles"
                    users={users}
                    customRoles={customRoles}
                    currentUserId={user?.id}
                    onSaveCustomRoles={handleSaveCustomRoles}
                    onOpenUsersTab={() => setActiveTab("users")}
                  />
                </div>
              )}

              {/* 6. Customers Table */}
              {activeTab === "customers" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <CustomerTable
                    customers={customers}
                    onToggleStatus={handleToggleCustomer}
                    onDeleteCustomer={handleDeleteCustomer}
                    onError={setError}
                  />
                </div>
              )}

              {/* Events */}
              {activeTab === "events" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#302544]">All Customer Events</h2>
                      <p className="text-xs text-[#9589A8]">{filteredEvents.length} events</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative">
                        <Search
                          size={14}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9589A8]"
                        />
                        <input
                          type="text"
                          value={eventSearch}
                          onChange={(e) => setEventSearch(e.target.value)}
                          placeholder="Search event or owner..."
                          className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-[#8B79B9] focus:bg-white"
                        />
                      </div>
                      <select
                        value={eventStatusFilter}
                        onChange={(e) => setEventStatusFilter(e.target.value)}
                        className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
                      >
                        <option value="ALL">All Status</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="DRAFT">Draft</option>
                      </select>
                    </div>
                  </div>

                  <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
                    {filteredEvents.length === 0 ? (
                      <p className="p-8 text-center text-sm text-[#9589A8]">No events found.</p>
                    ) : (
                      filteredEvents.map((ev) => (
                        <div key={ev.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-[#302544]">{ev.title}</p>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                  ev.status === "PUBLISHED"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-[#F7F4FA] text-[#9589A8]"
                                }`}
                              >
                                {ev.status}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#9589A8]">
                              Owner: {ev.user?.fullName} ({ev.user?.email}) · {ev.eventType?.nameEn} ·{" "}
                              {new Date(ev.eventDate).toLocaleDateString()}
                            </p>
                          </div>

                          {ev.invitation?.isPublished && (
                            <Link
                              to={`/i/${ev.invitation.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4F1] px-3.5 py-2 text-xs font-semibold text-[#302544] hover:border-[#8B79B9]"
                            >
                              View Live ({ev.invitation.viewCount} views) <ExternalLink size={13} />
                            </Link>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Event Categories */}
              {activeTab === "categories" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <EventCategoryManager onSuccess={showToast} onError={setError} />
                </div>
              )}

              {/* 7. Templates */}
              {activeTab === "templates" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <TemplateManager onSuccess={showToast} onError={setError} />
                </div>
              )}

              {/* Payments */}
              {activeTab === "payments" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <h2 className="mb-4 text-base font-semibold text-[#302544]">Payments &amp; Verification</h2>
                  <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
                    {payments.length === 0 ? (
                      <p className="p-8 text-center text-sm text-[#9589A8]">No payment transactions recorded.</p>
                    ) : (
                      payments.map((p) => (
                        <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                          <div>
                            <p className="font-semibold text-[#302544]">
                              ${Number(p.amount).toLocaleString()} {p.currency} · {p.method}
                            </p>
                            <p className="mt-0.5 text-xs text-[#9589A8]">
                              {p.user?.fullName} ({p.user?.email}) · Ref: {p.referenceCode || "N/A"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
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
                                  className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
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

              {/* Public Site Content */}
              {activeTab === "public-site" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <PublicSiteEditor
                    publicSite={publicSite}
                    setPublicSite={setPublicSite}
                    onSave={handleSavePublicSite}
                    onError={setError}
                  />
                </div>
              )}

              {/* Settings */}
              {activeTab === "settings" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <form onSubmit={handleSaveSettings} className="max-w-xl space-y-5">
                    <h2 className="text-base font-semibold text-[#302544]">Platform Settings</h2>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                        Platform Name
                      </label>
                      <input
                        type="text"
                        value={generalSettings.siteName}
                        onChange={(e) => setGeneralSettings((s) => ({ ...s, siteName: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-4 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                        Support Email
                      </label>
                      <input
                        type="email"
                        value={generalSettings.supportEmail}
                        onChange={(e) => setGeneralSettings((s) => ({ ...s, supportEmail: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-4 py-2.5 text-sm outline-none focus:border-[#8B79B9]"
                      />
                    </div>
                    <label className="flex items-center gap-3 text-sm text-[#302544]">
                      <input
                        type="checkbox"
                        checked={Boolean(generalSettings.allowPublicRegistration)}
                        onChange={(e) =>
                          setGeneralSettings((s) => ({ ...s, allowPublicRegistration: e.target.checked }))
                        }
                        className="size-4 accent-[#8B79B9]"
                      />
                      Allow public customer registration
                    </label>
                    <label className="flex items-center gap-3 text-sm text-[#302544]">
                      <input
                        type="checkbox"
                        checked={Boolean(generalSettings.maintenanceMode)}
                        onChange={(e) =>
                          setGeneralSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))
                        }
                        className="size-4 accent-[#8B79B9]"
                      />
                      Enable maintenance mode banner
                    </label>
                    <button
                      type="submit"
                      className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
                    >
                      Save Settings
                    </button>
                  </form>
                </div>
              )}

              {/* Audit Logs */}
              {activeTab === "logs" && (
                <div className="rounded-2xl border border-[#EAE4F1] bg-white p-6">
                  <h2 className="mb-4 text-base font-semibold text-[#302544]">Audit Logs</h2>
                  <div className="divide-y divide-[#EAE4F1] rounded-2xl border border-[#EAE4F1]">
                    {logs.length === 0 ? (
                      <p className="p-8 text-center text-sm text-[#9589A8]">No activity logs yet.</p>
                    ) : (
                      logs.map((log) => (
                        <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm">
                          <div>
                            <span className="font-semibold text-[#302544]">{log.action}</span>
                            <span className="ml-2 text-xs text-[#9589A8]">
                              ({log.entityType}) · {log.user?.email || "System"}
                            </span>
                          </div>
                          <span className="text-xs text-[#9589A8]">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Admin Profile */}
              {activeTab === "profile" && (
                <CustomerAccountViews
                  mode="profile"
                  onToast={showToast}
                  onError={setError}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default AdminPage;
