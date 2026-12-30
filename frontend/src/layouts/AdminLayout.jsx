import {
  Activity,
  BarChart3,
  CalendarDays,
  CreditCard,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Settings,
  Tag,
  User,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import brandLogo from "../assets/logo/second-logo.png";
import ToastNotification from "../components/layout/ToastNotification";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

const adminCopy = {
  en: {
    subtitle: "ADMIN CONTROL",
    publicSiteLink: "Public Site",
    signOut: "Sign Out",
    nav: {
      dashboard: "Dashboard",
      analytics: "Visitor Analytics",
      users: "User Management",
      roles: "Roles & Permissions",
      customers: "Customers",
      events: "Events",
      "event-categories": "Event Categories",
      templates: "Templates",
      payments: "Payments",
      pricing: "Pricing",
      "public-site": "Public Site",
      settings: "Settings",
      "audit-logs": "Audit Logs",
      profile: "My Profile",
    },
  },
  km: {
    subtitle: "ផ្ទាំងគ្រប់គ្រងប្រព័ន្ធ",
    publicSiteLink: "គេហទំព័រសាធារណៈ",
    signOut: "ចាកចេញ",
    nav: {
      dashboard: "ផ្ទាំងគ្រប់គ្រង",
      analytics: "វិភាគអ្នកទស្សនា",
      users: "គ្រប់គ្រងអ្នកប្រើ",
      roles: "តួនាទី និងសិទ្ធិ",
      customers: "អតិថិជន",
      events: "កម្មវិធី",
      "event-categories": "ប្រភេទកម្មវិធី",
      templates: "គំរូ",
      payments: "ការទូទាត់",
      pricing: "តម្លៃកញ្ចប់",
      "public-site": "គេហទំព័រសាធារណៈ",
      settings: "ការកំណត់",
      "audit-logs": "កំណត់ត្រាសកម្មភាព",
      profile: "គណនីរបស់ខ្ញុំ",
    },
  },
};

export const adminNavGroups = [
  {
    title: "MAIN",
    items: [
      { id: "dashboard", path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "analytics", path: "/admin/analytics", label: "Visitor Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { id: "users", path: "/admin/users", label: "User Management", icon: UserCog },
      { id: "roles", path: "/admin/roles", label: "Roles & Permissions", icon: KeyRound },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      { id: "customers", path: "/admin/customers", label: "Customers", icon: Users },
      { id: "events", path: "/admin/events", label: "Events", icon: CalendarDays },
      { id: "event-categories", path: "/admin/event-categories", label: "Event Categories", icon: Layers },
      { id: "templates", path: "/admin/templates", label: "Templates", icon: LayoutTemplate },
    ],
  },
  {
    title: "FINANCE",
    items: [
      { id: "payments", path: "/admin/payments", label: "Payments", icon: CreditCard },
      { id: "pricing", path: "/admin/pricing", label: "Pricing", icon: Tag },
    ],
  },
  {
    title: "WEBSITE",
    items: [{ id: "public-site", path: "/admin/public-site", label: "Public Site", icon: Globe }],
  },
  {
    title: "SYSTEM",
    items: [
      { id: "settings", path: "/admin/settings", label: "Settings", icon: Settings },
      { id: "audit-logs", path: "/admin/audit-logs", label: "Audit Logs", icon: Activity },
      { id: "profile", path: "/admin/profile", label: "My Profile", icon: User },
    ],
  },
];

const allAdminNavItems = adminNavGroups.flatMap((g) => g.items);

function getActiveAdminSegment(pathname) {
  const rest = pathname.replace(/^\/admin\/?/, "");
  if (!rest) return "dashboard";
  return rest.split("/")[0];
}

function AdminLayout() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const location = useLocation();
  const t = adminCopy[language] || adminCopy.en;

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

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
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

  const activeSegment = getActiveAdminSegment(location.pathname);
  const userInitial = (user?.fullName || "A").charAt(0).toUpperCase();
  const activeNavLabel =
    t.nav[activeSegment] ||
    allAdminNavItems.find((item) => item.id === activeSegment)?.label ||
    t.nav.dashboard;

  const outletContext = {
    loading,
    error,
    setError,
    showToast,
    loadAdminData,
    stats,
    users,
    setUsers,
    customers,
    setCustomers,
    events,
    setEvents,
    payments,
    logs,
    generalSettings,
    setGeneralSettings,
    customRoles,
    setCustomRoles,
    publicSite,
    setPublicSite,
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#191919]">
      {/* Dark Charcoal Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-[#191919] text-[#D1D5DB] transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[72px]" : "w-[256px]"
        }`}
      >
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

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {adminNavGroups.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9CA3AF]">
                  {group.title}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ id, path, label: defaultLabel, icon: Icon }) => {
                  const label = t.nav[id] || defaultLabel;
                  return (
                    <NavLink
                      key={id}
                      to={path}
                      end={id === "dashboard"}
                      title={sidebarCollapsed ? label : undefined}
                      className={({ isActive }) =>
                        `group relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition ${
                          isActive
                            ? "bg-[#E52D43] font-semibold text-white"
                            : "font-medium text-[#D1D5DB] hover:bg-white/8 hover:text-white"
                        } ${sidebarCollapsed ? "justify-center px-0" : ""}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={17}
                            className={`shrink-0 ${
                              isActive ? "text-white" : "text-[#9CA3AF] group-hover:text-white"
                            }`}
                          />
                          {!sidebarCollapsed && <span className="truncate">{label}</span>}
                        </>
                      )}
                    </NavLink>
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
              <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileMenuOpen(false)}>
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
              {adminNavGroups.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9CA3AF]">
                    {group.title}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map(({ id, path, label: defaultLabel, icon: Icon }) => {
                      const label = t.nav[id] || defaultLabel;
                      return (
                        <NavLink
                          key={id}
                          to={path}
                          end={id === "dashboard"}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition ${
                              isActive
                                ? "bg-[#E52D43] font-semibold text-white"
                                : "font-medium text-[#D1D5DB] hover:bg-white/8 hover:text-white"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon size={17} className={isActive ? "text-white" : "text-[#9CA3AF]"} />
                              <span>{label}</span>
                            </>
                          )}
                        </NavLink>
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

              <Link
                to="/?view=public"
                className="hidden h-10 items-center gap-2 rounded-lg border border-[#EAECF0] bg-white px-4 text-[13px] font-semibold text-[#191919] transition hover:border-[#191919] md:inline-flex"
              >
                <ExternalLink size={15} className="text-[#667085]" />
                <span>{t.publicSiteLink}</span>
              </Link>

              <span className="hidden h-6 w-px bg-[#EAECF0] md:block" aria-hidden="true" />

              <Link
                to="/admin/profile"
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
              </Link>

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

        <main className="min-w-0 flex-1 p-4 lg:p-5">
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")} className="text-rose-500">
                <X size={16} />
              </button>
            </div>
          )}

          <Outlet context={outletContext} />
        </main>
      </div>

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default AdminLayout;
