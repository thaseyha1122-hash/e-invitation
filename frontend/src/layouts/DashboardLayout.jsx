import {
  Bell,
  CalendarDays,
  CreditCard,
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
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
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
    <div className="flex min-h-screen bg-[#F7F4FA] text-[#302544]">
      {/* Full-Height Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#EAE4F1] bg-white transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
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
                  CUSTOMER STUDIO
                </span>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Customer navigation">
          {!sidebarCollapsed && (
            <p className="px-3.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9589A8]">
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
                    ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.28)]"
                    : "font-medium text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
                } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#8B79B9]"}`} />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}

          {!sidebarCollapsed && (
            <p className="px-3.5 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9589A8]">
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
                    ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.28)]"
                    : "font-medium text-[#6F627A] hover:bg-[#F3EDF8] hover:text-[#302544]"
                } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
              >
                <Icon size={18} className={`shrink-0 ${active ? "text-white" : "text-[#8B79B9]"}`} />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}

          {!sidebarCollapsed && events.length > 0 && (
            <div className="pt-4">
              <p className="px-3.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9589A8]">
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
                        ? "bg-[#F7F4FA] font-semibold text-[#302544]"
                        : "text-[#9589A8] hover:bg-[#F7F4FA] hover:text-[#302544]"
                    }`}
                  >
                    <span className="truncate">{ev.title}</span>
                    <span
                      className={`ml-2 size-2 shrink-0 rounded-full ${
                        ev.status === "PUBLISHED" ? "bg-emerald-500" : "bg-[#D3C7E6]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </nav>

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
            {!sidebarCollapsed && <span>Sign Out</span>}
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
                    CUSTOMER STUDIO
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
              >
                <Menu size={18} />
              </button>
              <span className="text-sm font-semibold text-[#302544]">{currentSectionLabel}</span>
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
                  className="hidden max-w-[180px] truncate rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] px-3 py-1.5 text-xs font-semibold text-[#302544] outline-none focus:border-[#8F78A8] md:block"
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
                  className="hidden rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs font-semibold text-[#6F5A9B] hover:border-[#8B79B9] sm:inline-block"
                >
                  {t.adminPanel}
                </Link>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((o) => !o);
                    setNotificationsRead(true);
                  }}
                  aria-label="Notifications"
                  className="relative grid size-9 place-items-center rounded-xl border border-[#EAE4F1] bg-white text-[#302544] hover:border-[#8F78A8]"
                >
                  <Bell size={16} />
                  {!notificationsRead && activityFeed.length > 0 && (
                    <span className="absolute right-2 top-2 size-2 rounded-full bg-[#76539A]" />
                  )}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#EAE4F1] bg-white p-4 shadow-2xl">
                    <div className="flex items-center justify-between pb-3">
                      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#302544]">
                        Notifications
                      </p>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs text-[#9589A8] hover:text-[#302544]"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-64 space-y-2 overflow-y-auto">
                      {activityFeed.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#9589A8]">
                          No notifications yet.
                        </p>
                      ) : (
                        activityFeed.slice(0, 6).map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] px-3 py-2"
                          >
                            <p className="text-xs font-semibold text-[#302544]">{item.title}</p>
                            <p className="text-[11px] text-[#8C7FA0]">
                              {item.subtitle} · {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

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

              <div className="flex items-center gap-2 rounded-full border border-[#EAE4F1] bg-[#F7F4FA] py-1 pl-1.5 pr-3">
                <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-xs font-semibold text-white">
                  {userInitial}
                </span>
                <span className="hidden text-xs font-semibold text-[#302544] sm:inline">
                  {user?.fullName}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-semibold text-[#302544] lg:hidden"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-5">
          {error && (
            <div className="mb-6 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteConfirmEvent(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#302544]">Delete Event</h3>
            <p className="mt-2 text-sm text-[#7A6F8E]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#302544]">{deleteConfirmEvent.title}</span>? All
              its guests, RSVPs, gifts, and expenses will be permanently removed.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmEvent(null)}
                className="flex-1 rounded-full border border-[#EAE4F1] py-2 text-xs font-semibold text-[#302544]"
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
