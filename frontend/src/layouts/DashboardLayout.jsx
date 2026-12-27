import {
  Bell,
  Globe,
  CalendarDays,
  CreditCard,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import brandLogo from "../assets/logo/second-logo.png";
import CreateEventWizard from "../components/dashboard/CreateEventWizard";
import ToastNotification from "../components/layout/ToastNotification";
import { useAuth } from "../contexts/AuthContext";
import { useDashboard } from "../contexts/DashboardContext";

function getActiveSection(pathname) {
  const rest = pathname.replace(/^\/dashboard\/?/, "");
  if (!rest) return "overview";
  return rest.split("/")[0];
}

function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const {
    t,
    language,
    setLanguage,
    events,
    eventTypes,
    templates,
    selectedEventId,
    selectedEvent,
    activityFeed,
    toast,
    dismissToast,
    error,
    setError,
    showCreateEvent,
    setShowCreateEvent,
    handleCreateEvent,
    deleteConfirmEvent,
    setDeleteConfirmEvent,
    handleDeleteEvent,
    navigateToSection,
    openEventWorkspace,
  } = useDashboard();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [profileMenuOpen]);

  const activeSection = getActiveSection(location.pathname);
  const userInitial = (user?.fullName || "E").charAt(0).toUpperCase();

  const workspaceNavItems = [
    { id: "overview", label: t.overview, icon: LayoutDashboard },
    { id: "events", label: t.myEvents, icon: CalendarDays },
    { id: "studio", label: t.studio, icon: Sparkles },
    { id: "guest-invitations", label: t.guestInvitations, icon: Send },
    { id: "gifts", label: t.gifts, icon: Gift },
    { id: "expenses", label: t.expenses, icon: Receipt },
  ];

  const accountNavItems = [
    { id: "payments", label: t.myPayments, icon: CreditCard },
    { id: "profile", label: t.myProfile, icon: User },
  ];

  const allNavItems = [...workspaceNavItems, ...accountNavItems];
  const currentSectionLabel =
    selectedEvent && activeSection === "studio"
      ? selectedEvent.title
      : allNavItems.find((i) => i.id === activeSection)?.label || t.overview;

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    navigateToSection(sectionId);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#191919]">
      {/* Full-Height Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#EAECF0] bg-white transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-[#EAECF0] px-4 ${
            sidebarCollapsed ? "justify-center" : "gap-3"
          }`}
        >
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <img
              src={brandLogo}
              alt="LIKHiT DIGITAL"
              className="size-9 shrink-0 rounded-xl object-contain"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="block truncate text-xs font-bold tracking-[0.18em] text-[#191919]">
                  LIKHiT DIGITAL
                </span>
                <span className="block truncate text-[11px] font-medium tracking-[0.1em] text-[#667085]">
                  CUSTOMER STUDIO
                </span>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Customer navigation">
          {!sidebarCollapsed && (
            <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667085]">
              {t.workspaceGroup}
            </p>
          )}
          {workspaceNavItems.map(({ id, label, icon: Icon }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                title={sidebarCollapsed ? label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? "bg-[#E52D43] font-semibold text-white shadow-xs"
                    : "font-medium text-[#667085] hover:bg-[#FFF0F1] hover:text-[#191919]"
                } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#E52D43]"}`} />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}

          {!sidebarCollapsed && (
            <p className="px-3.5 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667085]">
              {t.accountGroup}
            </p>
          )}
          {accountNavItems.map(({ id, label, icon: Icon }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                title={sidebarCollapsed ? label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? "bg-[#E52D43] font-semibold text-white shadow-xs"
                    : "font-medium text-[#667085] hover:bg-[#FFF0F1] hover:text-[#191919]"
                } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#E52D43]"}`} />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}

          {!sidebarCollapsed && events.length > 0 && (
            <div className="pt-4">
              <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#667085]">
                My Events ({events.length})
              </p>
              <div className="space-y-1">
                {events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => openEventWorkspace(ev.id, "invitation")}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs transition ${
                      ev.id === selectedEventId
                        ? "bg-[#F7F8FA] font-semibold text-[#191919]"
                        : "text-[#667085] hover:bg-[#F7F8FA] hover:text-[#191919]"
                    }`}
                  >
                    <span className="truncate">{ev.title}</span>
                    <span
                      className={`ml-2 size-2 shrink-0 rounded-full ${
                        ev.status === "PUBLISHED" ? "bg-emerald-500" : "bg-[#D0D5DD]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="border-t border-[#EAECF0] p-3">
          <button
            type="button"
            onClick={logout}
            title={sidebarCollapsed ? "Sign Out" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#667085] hover:bg-rose-50 hover:text-rose-600 ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut size={18} className="shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#191919]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="flex h-full w-64 flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-[#EAECF0] px-4">
              <Link to="/" className="flex items-center gap-2.5">
                <img
                  src={brandLogo}
                  alt="LIKHiT DIGITAL"
                  className="size-8 shrink-0 rounded-xl object-contain"
                />
                <div>
                  <span className="block text-xs font-bold tracking-[0.16em] text-[#191919]">
                    LIKHiT DIGITAL
                  </span>
                  <span className="block text-[11px] font-medium text-[#667085]">
                    CUSTOMER STUDIO
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-[#667085]"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {allNavItems.map(({ id, label, icon: Icon }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavClick(id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm ${
                      active
                        ? "bg-[#E52D43] font-semibold text-white shadow-xs"
                        : "font-medium text-[#667085] hover:bg-[#FFF0F1] hover:text-[#191919]"
                    }`}
                  >
                    <Icon size={18} className={active ? "text-white" : "text-[#E52D43]"} />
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
        <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="grid size-9 place-items-center rounded-xl border border-[#EAECF0] bg-white text-[#191919] hover:border-[#E52D43] hover:bg-[#F7F8FA] lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={18} />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="hidden size-10 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43] lg:grid"
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <Menu size={19} />
              </button>
              <span className="text-lg font-bold tracking-[-0.015em] text-[#191919]">
                {currentSectionLabel}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {events.length > 0 && (
                <select
                  value={selectedEventId || ""}
                  onChange={(e) => {
                    if (e.target.value) {
                      const targetSection =
                        activeSection === "overview" ||
                        activeSection === "events" ||
                        activeSection === "payments" ||
                        activeSection === "profile" ||
                        activeSection === "settings"
                          ? "studio"
                          : activeSection;
                      navigateToSection(targetSection, e.target.value);
                    } else {
                      navigateToSection("overview");
                    }
                  }}
                  aria-label="Switch active event"
                  className="hidden h-10 max-w-[180px] truncate rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#191919] outline-none transition focus:border-[#E52D43] xl:block"
                >
                  <option value="">All Events</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              )}

              {user?.role === "ADMIN" && (
                <Link
                  to="/admin"
                  className="hidden h-10 items-center rounded-lg border border-[#E52D43]/25 bg-[#FFF0F1] px-3.5 text-[13px] font-semibold text-[#E52D43] transition hover:bg-[#E52D43] hover:text-white sm:inline-flex"
                >
                  {t.adminPanel}
                </Link>
              )}

              {/* Public Website Link Icon */}
              <Link
                to="/"
                title={language === "km" ? "ទៅកាន់គេហទំព័រ" : "Public Website"}
                aria-label={language === "km" ? "ទៅកាន់គេហទំព័រ" : "Public Website"}
                className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
              >
                <Globe size={17} />
              </Link>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((o) => !o);
                    setNotificationsRead(true);
                  }}
                  aria-label="Notifications"
                  className="relative grid size-10 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                >
                  <Bell size={17} />
                  {!notificationsRead && activityFeed.length > 0 && (
                    <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#E52D43]" />
                  )}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-[#EAECF0] bg-white p-4 shadow-2xl">
                    <div className="flex items-center justify-between pb-3">
                      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#191919]">
                        Notifications
                      </p>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs text-[#667085] hover:text-[#191919]"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-64 space-y-2 overflow-y-auto">
                      {activityFeed.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#667085]">
                          No notifications yet.
                        </p>
                      ) : (
                        activityFeed.slice(0, 6).map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2"
                          >
                            <p className="text-xs font-semibold text-[#191919]">{item.title}</p>
                            <p className="text-[11px] text-[#667085]">
                              {item.subtitle} · {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden h-10 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-1 text-[13px] font-semibold sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`rounded-md px-2.5 py-1 transition ${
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
                  className={`rounded-md px-2.5 py-1 transition ${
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
                <span>{language === "km" ? "គេហទំព័រសាធារណៈ" : "Public Site"}</span>
              </Link>

              <span className="hidden h-6 w-px bg-[#EAECF0] md:block" aria-hidden="true" />

              {/* Profile Circle Button + Dropdown (View Profile, Language, Sign Out) */}
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((o) => !o);
                    setNotificationsOpen(false);
                  }}
                  aria-label="Account menu"
                  aria-expanded={profileMenuOpen}
                  className="flex h-10 items-center gap-2.5 rounded-full border border-[#EAECF0] bg-white p-1 text-left transition hover:border-[#E52D43] hover:bg-[#FFF0F1]/60 sm:pr-3.5"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E52D43] text-sm font-bold text-white">
                    {userInitial}
                  </span>
                  <div className="hidden leading-tight sm:block">
                    <span className="block max-w-[130px] truncate text-[13px] font-semibold text-[#191919]">
                      {user?.fullName || "Account"}
                    </span>
                    <span className="block text-[11px] font-medium text-[#667085]">
                      {user?.role === "ADMIN" ? "ADMIN" : "CUSTOMER"}
                    </span>
                  </div>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#EAECF0] bg-white p-2 shadow-2xl">
                    {/* User summary */}
                    <div className="flex items-center gap-2.5 border-b border-[#EAECF0] px-2.5 pb-2.5 pt-1.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E52D43] text-sm font-bold text-white">
                        {userInitial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#191919]">
                          {user?.fullName || "Account"}
                        </p>
                        <p className="truncate text-[11px] text-[#667085]">
                          {user?.email || user?.role || "CUSTOMER"}
                        </p>
                      </div>
                    </div>

                    {/* View Profile */}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigateToSection("profile");
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[#191919] transition hover:bg-[#F7F8FA]"
                    >
                      <User size={15} className="text-[#667085]" />
                      <span>{language === "km" ? "មើលគណនី" : "View Profile"}</span>
                    </button>

                    {/* Language Switcher */}
                    <div className="mt-1 flex items-center justify-between gap-2 rounded-xl px-2.5 py-2">
                      <span className="text-[12px] font-medium text-[#667085]">
                        {language === "km" ? "ភាសា" : "Language"}
                      </span>
                      <div className="inline-flex rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setLanguage("en")}
                          className={`rounded-md px-2 py-1 transition ${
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
                          className={`rounded-md px-2 py-1 transition ${
                            language === "km"
                              ? "bg-white text-[#191919] shadow-xs"
                              : "text-[#667085] hover:text-[#191919]"
                          }`}
                        >
                          ខ្មែរ
                        </button>
                      </div>
                    </div>

                    {/* Sign Out */}
                    <div className="mt-1 border-t border-[#EAECF0] pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut size={15} />
                        <span>{t.signOut || "Sign Out"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-5">
          {error && (
            <div className="mb-6 flex items-center justify-between rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")} className="text-rose-500">
                <X size={16} />
              </button>
            </div>
          )}

          <Outlet />
        </main>
      </div>

      {/* 6-Step Create Event Wizard */}
      <CreateEventWizard
        open={showCreateEvent}
        onClose={() => setShowCreateEvent(false)}
        eventTypes={eventTypes}
        templates={templates}
        language={language}
        onSubmit={handleCreateEvent}
      />

      {/* Delete Event Confirmation Modal */}
      {deleteConfirmEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteConfirmEvent(null)}
        >
          <div
            className="w-full max-w-sm rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#191919]">Delete Event</h3>
            <p className="mt-2 text-sm text-[#667085]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#191919]">{deleteConfirmEvent.title}</span>? All
              its guests, RSVPs, gifts, and expenses will be permanently removed.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmEvent(null)}
                className="flex-1 rounded-full border border-[#EAECF0] py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteEvent}
                className="flex-1 rounded-full bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <ToastNotification toast={toast} onClose={dismissToast} />
    </div>
  );
}

export default DashboardLayout;
