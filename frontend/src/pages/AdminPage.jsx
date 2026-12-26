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
import brandLogo from "../assets/logo/second-logo.png";
import ToastNotification from "../components/layout/ToastNotification";
import AdminAnalytics from "../components/admin/AdminAnalytics";
import CustomerTable from "../components/admin/CustomerTable";
import EventCategoryManager from "../components/admin/EventCategoryManager";
import PublicSiteEditor from "../components/admin/PublicSiteEditor";
import TemplateManager from "../components/admin/TemplateManager";
import UserRoleManager from "../components/admin/UserRoleManager";
import CustomerAccountViews from "../components/dashboard/CustomerAccountViews";
import GuestInvitationsView from "../components/dashboard/GuestInvitationsView";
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

const navGroups = [
  {
    title: "MAIN",
    items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "MANAGEMENT",
    items: [
      { id: "users", label: "User Management", icon: UserCog },
      { id: "roles", label: "Roles & Permissions", icon: KeyRound },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      { id: "customers", label: "Customers", icon: Users },
      { id: "events", label: "Events", icon: CalendarDays },
      { id: "categories", label: "Event Categories", icon: Layers },
      { id: "templates", label: "Templates", icon: LayoutTemplate },
    ],
  },
  {
    title: "FINANCE",
    items: [{ id: "payments", label: "Payments", icon: CreditCard }],
  },
  {
    title: "WEBSITE",
    items: [{ id: "public-site", label: "Public Site", icon: Globe }],
  },
  {
    title: "SYSTEM",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
      { id: "logs", label: "Audit Logs", icon: Activity },
      { id: "profile", label: "My Profile", icon: User },
    ],
  },
];

const navItems = navGroups.flatMap((g) => g.items);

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
  const [managingEvent, setManagingEvent] = useState(null);
  const [managedGuests, setManagedGuests] = useState([]);
  const [loadingManagedGuests, setLoadingManagedGuests] = useState(false);

  const toastTimerRef = useRef(null);

  const refreshManagedGuests = useCallback(async (eventId) => {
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
  }, []);

  const openManageGuests = (ev) => {
    setManagingEvent(ev);
    setManagedGuests([]);
    refreshManagedGuests(ev.id);
  };

  const handleAdminAddGuest = async (payload) => {
    if (!managingEvent?.id) return false;
    try {
      await apiRequest(`/guests`, {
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

  const userInitial = (user?.fullName || "A").charAt(0).toUpperCase();
  const localizedNavItems = navItems.map((item) => ({
    ...item,
    label: t.nav[item.id] || item.label,
  }));
  const activeNavLabel =
    localizedNavItems.find((item) => item.id === activeTab)?.label || t.nav.dashboard;

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#191919]">
      {/* Dark Charcoal Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-[#191919] text-[#D1D5DB] transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[72px]" : "w-[256px]"
        }`}
      >
        {/* Logo & Brand */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-4 ${
            sidebarCollapsed ? "justify-center" : "gap-3"
          }`}
        >
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <img
              src={brandLogo}
              alt="LIKHiT DIGITAL"
              className="size-9 shrink-0 rounded-lg bg-white object-contain p-0.5"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="block truncate font-display text-base font-extrabold tracking-[-0.01em] text-white">
                  LIKHiT <span className="text-[#E52D43]">Digital</span>
                </span>
                <span className="block truncate text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                  {t.subtitle}
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Grouped Sidebar Navigation */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9CA3AF]">
                  {group.title}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ id, label: defaultLabel, icon: Icon }) => {
                  const label = t.nav[id] || defaultLabel;
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      title={sidebarCollapsed ? label : undefined}
                      className={`group relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition ${
                        active
                          ? "bg-[#E52D43] font-semibold text-white"
                          : "font-medium text-[#D1D5DB] hover:bg-white/8 hover:text-white"
                      } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
                    >
                      <Icon
                        size={17}
                        className={`shrink-0 ${
                          active ? "text-white" : "text-[#9CA3AF] group-hover:text-white"
                        }`}
                      />
                      {!sidebarCollapsed && <span className="truncate">{label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sign Out Bottom */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={logout}
            title={sidebarCollapsed ? t.signOut : undefined}
            className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#D1D5DB] transition hover:bg-[#E52D43]/15 hover:text-[#E52D43] ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <LogOut size={17} className="shrink-0" />
            {!sidebarCollapsed && <span>{t.signOut}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#191919]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="flex h-full w-[260px] flex-col bg-[#191919] text-[#D1D5DB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Link to="/" className="flex items-center gap-2.5">
                <img
                  src={brandLogo}
                  alt="LIKHiT DIGITAL"
                  className="size-8 shrink-0 rounded-lg bg-white object-contain p-0.5"
                />
                <div>
                  <span className="block font-display text-sm font-extrabold text-white">
                    LIKHiT <span className="text-[#E52D43]">Digital</span>
                  </span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
                    {t.subtitle}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-[#9CA3AF] hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              {navGroups.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9CA3AF]">
                    {group.title}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map(({ id, label: defaultLabel, icon: Icon }) => {
                      const label = t.nav[id] || defaultLabel;
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setActiveTab(id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition ${
                            active
                              ? "bg-[#E52D43] font-semibold text-white"
                              : "font-medium text-[#D1D5DB] hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          <Icon size={17} className={active ? "text-white" : "text-[#9CA3AF]"} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={logout}
                className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#D1D5DB] hover:bg-[#E52D43]/15 hover:text-[#E52D43]"
              >
                <LogOut size={17} />
                <span>{t.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Right Column: Top Header + Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
          <div className="flex h-[68px] items-center justify-between gap-4 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="grid size-10 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={19} />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="hidden size-10 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] lg:grid"
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <Menu size={19} />
              </button>
              <span className="text-lg font-bold tracking-[-0.015em] text-[#191919]">
                {activeNavLabel}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Language Switcher */}
              <div className="inline-flex h-10 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-1 text-[13px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`rounded-md px-3 py-1 transition ${
                    language === "en"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("km")}
                  className={`rounded-md px-3 py-1 transition ${
                    language === "km"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  ខ្មែរ
                </button>
              </div>

              {/* Public Site Button */}
              <Link
                to="/"
                className="hidden h-10 items-center gap-2 rounded-lg border border-[#EAECF0] bg-white px-4 text-[13px] font-semibold text-[#191919] transition hover:border-[#191919] md:inline-flex"
              >
                <ExternalLink size={15} className="text-[#667085]" />
                <span>{t.publicSiteLink}</span>
              </Link>

              <span className="hidden h-6 w-px bg-[#EAECF0] md:block" aria-hidden="true" />

              {/* Admin Profile Button */}
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                title="My Profile"
                className="flex h-10 items-center gap-2.5 rounded-lg border border-[#EAECF0] bg-white py-1 pl-1.5 pr-3.5 text-left transition hover:border-[#E52D43] hover:bg-[#FFF0F1]/60"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#E52D43] text-sm font-bold text-white">
                  {userInitial}
                </span>
                <div className="hidden leading-tight sm:block">
                  <span className="block max-w-[140px] truncate text-[13px] font-semibold text-[#191919]">
                    {user?.fullName || "Administrator"}
                  </span>
                  <span className="block text-[11px] font-medium text-[#667085]">
                    {user?.role || "ADMIN"}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={logout}
                className="grid size-10 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#C91F35] lg:hidden"
                aria-label={t.signOut}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 p-5 lg:p-8">
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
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
                  <div key={n} className="h-24 animate-pulse rounded-[12px] border border-[#EAECF0] bg-white" />
                ))}
              </div>
              <div className="h-64 animate-pulse rounded-[12px] border border-[#EAECF0] bg-white" />
            </div>
          ) : (
            <>
              {/* 3, 4, 5. Dashboard Overview */}
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#191919]">
                      Dashboard Overview
                    </h1>
                    <p className="mt-0.5 text-sm text-[#667085]">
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
                        className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-white p-5"
                      >
                        <div>
                          <p className="text-[13px] font-medium text-[#667085]">{label}</p>
                          <p className="mt-1.5 text-3xl font-bold text-[#191919]">{value}</p>
                        </div>
                        <span className="grid size-11 place-items-center rounded-xl bg-[#F7F8FA] text-[#E52D43]">
                          <Icon size={20} />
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
                        className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-white px-5 py-4"
                      >
                        <div>
                          <p className="text-[13px] font-medium text-[#667085]">{label}</p>
                          <p className="mt-1 text-2xl font-bold text-[#191919]">{value}</p>
                        </div>
                        <Icon size={17} className="text-[#667085]" />
                      </div>
                    ))}
                  </div>

                  {/* Analytics Charts */}
                  <AdminAnalytics events={events} payments={payments} customers={customers} />

                  {/* Recent Activity 2x2 Grid */}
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

              {/* User Management */}
              {activeTab === "users" && (
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
                  <UserRoleManager
                    mode="users"
                    users={users}
                    currentUserId={user?.id}
                    onCreateUser={handleCreateUser}
                    onChangeRole={handleChangeUserRole}
                    onToggleStatus={handleToggleCustomer}
                    onDeleteUser={handleDeleteCustomer}
                    onResetPassword={handleResetUserPassword}
                  />
                </div>
              )}

              {/* Roles & Permissions */}
              {activeTab === "roles" && (
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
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
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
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

              {/* Event Categories */}
              {activeTab === "categories" && (
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
                  <EventCategoryManager onSuccess={showToast} onError={setError} />
                </div>
              )}

              {/* 7. Templates */}
              {activeTab === "templates" && (
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
                  <TemplateManager onSuccess={showToast} onError={setError} />
                </div>
              )}

              {/* Payments */}
              {activeTab === "payments" && (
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

              {/* Public Site Content */}
              {activeTab === "public-site" && (
                <div className="rounded-[12px] border border-[#EAECF0] bg-white p-6">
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

              {/* Audit Logs */}
              {activeTab === "logs" && (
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

      {/* Admin Manage Event Guests Modal */}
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

      {/* Toast Notification */}
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default AdminPage;
