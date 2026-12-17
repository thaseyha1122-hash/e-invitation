import {
  Archive,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Eye,
  Gift,
  Globe,
  Heart,
  LayoutDashboard,
  LayoutGrid,
  List,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CustomerAccountViews from "../components/dashboard/CustomerAccountViews";
import EventWorkspace from "../components/dashboard/EventWorkspace";
import GuestInvitationsView from "../components/dashboard/GuestInvitationsView";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { API_BASE_URL, apiRequest, getStoredToken } from "../services/api";

const dashboardCopy = {
  en: {
    overview: "Overview",
    myEvents: "My Events",
    celebrations: "Your Celebrations",
    welcomePrefix: "Welcome back",
    subtitle: "Manage your events, customize invitations, and track RSVPs.",
    newEvent: "New Event",
    adminPanel: "Admin Panel",
    studio: "Invitation Studio",
    guestsRsvp: "Guests & RSVP",
    guestInvitations: "Guest Invitations",
    gifts: "Gifts",
    expenses: "Expenses",
    myPayments: "My Payments",
    myProfile: "My Profile",
    settings: "Settings",
    signOut: "Sign Out",
    workspaceGroup: "WORKSPACE",
    accountGroup: "ACCOUNT",
    stats: {
      totalEvents: "Total Events",
      liveInvitations: "Published",
      eventGuests: "Total Guests",
      rsvpResponses: "RSVP Responses",
      upcoming: "Upcoming",
    },
    emptyTitle: "No celebrations yet",
    emptySub: "Create your first event to customize a digital invitation and invite guests.",
    emptyCta: "+ Create Your First Event",
    live: "Live",
    draft: "Draft",
    manage: "Manage",
    preview: "Preview",
    modalTitle: "Create New Event",
    categoryLabel: "Event Category",
    titleLabel: "Event Title",
    hostLabel: "Host / Couple Names",
    dateLabel: "Event Date",
    venueLabel: "Venue",
    createBtn: "Create Event",
  },
  km: {
    overview: "ទិដ្ឋភាពទូទៅ",
    myEvents: "កម្មវិធីរបស់ខ្ញុំ",
    celebrations: "កម្មវិធីពិសេសរបស់អ្នក",
    welcomePrefix: "សូមស្វាគមន៍",
    subtitle: "គ្រប់គ្រងកម្មវិធី និងបង្កើតសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាត។",
    newEvent: "បង្កើតកម្មវិធីថ្មី",
    adminPanel: "ផ្ទាំងគ្រប់គ្រង Admin",
    studio: "ស្ទូឌីយ៉ូសំបុត្រអញ្ជើញ",
    guestsRsvp: "ភ្ញៀវ និង RSVP",
    guestInvitations: "សំបុត្រអញ្ជើញភ្ញៀវ",
    gifts: "ចំណងដៃ",
    expenses: "ការចំណាយ",
    myPayments: "ការទូទាត់របស់ខ្ញុំ",
    myProfile: "គណនីរបស់ខ្ញុំ",
    settings: "ការកំណត់",
    signOut: "ចាកចេញ",
    workspaceGroup: "ការងារ",
    accountGroup: "គណនី",
    stats: {
      totalEvents: "កម្មវិធីសរុប",
      liveInvitations: "បានផ្សព្វផ្សាយ",
      eventGuests: "ភ្ញៀវសរុប",
      rsvpResponses: "ការឆ្លើយតប RSVP",
      upcoming: "ជិតមកដល់",
    },
    emptyTitle: "មិនទាន់មានកម្មវិធីនៅឡើយទេ",
    emptySub: "បង្កើតកម្មវិធីដំបូងរបស់អ្នក ដើម្បីរចនាសំបុត្រអញ្ជើញ និងអញ្ជើញភ្ញៀវ។",
    emptyCta: "+ បង្កើតកម្មវិធីដំបូង",
    live: "កំពុងដំណើរការ",
    draft: "ព្រាង",
    manage: "គ្រប់គ្រង",
    preview: "មើលគំរូ",
    modalTitle: "បង្កើតកម្មវិធីថ្មី",
    categoryLabel: "ប្រភេទកម្មវិធី",
    titleLabel: "ចំណងជើងកម្មវិធី",
    hostLabel: "ឈ្មោះម្ចាស់កម្មវិធី / គូស្វាមីភរិយា",
    dateLabel: "កាលបរិច្ឆេទ",
    venueLabel: "ទីតាំង",
    createBtn: "បង្កើតកម្មវិធី",
  },
};

function DashboardPage() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const t = dashboardCopy[language] || dashboardCopy.en;
  const [events, setEvents] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [activeSection, setActiveSection] = useState("overview");
  const [workspaceTab, setWorkspaceTab] = useState("invitation");
  const [payments, setPayments] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);

  const [eventSearch, setEventSearch] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("ALL");
  const [eventStatusFilter, setEventStatusFilter] = useState("ALL");
  const [eventSort, setEventSort] = useState("dateAsc");
  const [viewMode, setViewMode] = useState("grid");
  const [deleteConfirmEvent, setDeleteConfirmEvent] = useState(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    eventTypeId: "",
    title: "",
    hostNames: "",
    eventDate: "",
    venueName: "",
  });

  const [invitationForm, setInvitationForm] = useState({
    id: null,
    templateId: "",
    slug: "",
    language: "BILINGUAL",
    coupleEn: "",
    coupleKm: "",
    showRsvp: true,
    isPublished: false,
  });

  const [eventEditForm, setEventEditForm] = useState({
    eventDate: "",
    startTime: "",
    endTime: "",
    venueName: "",
    venueAddress: "",
    hostNames: "",
  });

  const [guests, setGuests] = useState([]);
  const [rsvpData, setRsvpData] = useState({ rsvps: [], stats: {} });
  const [giftsData, setGiftsData] = useState({ gifts: [], summary: {} });
  const [expensesData, setExpensesData] = useState({ expenses: [], summary: {} });
  const [copiedSlug, setCopiedSlug] = useState("");

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null;

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsRes, typesRes, tplRes, payRes, actRes] = await Promise.all([
        apiRequest("/events"),
        apiRequest("/events/types"),
        apiRequest("/templates"),
        apiRequest("/payments").catch(() => ({ data: [] })),
        apiRequest("/users/me/activity").catch(() => ({ data: [] })),
      ]);
      setEvents(eventsRes.data || []);
      setEventTypes(typesRes.data || []);
      setTemplates(tplRes.data || []);
      setPayments(payRes.data || []);
      setActivityFeed(actRes.data || []);

      if (typesRes.data?.length > 0) {
        setNewEvent((prev) => ({ ...prev, eventTypeId: prev.eventTypeId || typesRes.data[0].id }));
      }
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadEventDetails = useCallback(
    async (eventId) => {
      if (!eventId) return;
      try {
        const [evRes, invRes, guestRes, rsvpRes, giftRes, expRes] = await Promise.all([
          apiRequest(`/events/${eventId}`),
          apiRequest(`/invitations/event/${eventId}`),
          apiRequest(`/guests/event/${eventId}`),
          apiRequest(`/rsvps/event/${eventId}`),
          apiRequest(`/gifts/event/${eventId}`),
          apiRequest(`/expenses/event/${eventId}`),
        ]);

        const ev = evRes.data;
        if (ev) {
          setEventEditForm({
            eventDate: ev.eventDate ? new Date(ev.eventDate).toISOString().slice(0, 10) : "",
            startTime: ev.startTime || "",
            endTime: ev.endTime || "",
            venueName: ev.venueName || "",
            venueAddress: ev.venueAddress || "",
            hostNames: ev.hostNames || "",
          });
        }

        const inv = invRes.data;
        if (inv) {
          setInvitationForm({
            id: inv.id,
            templateId: inv.templateId,
            slug: inv.slug,
            language: inv.language,
            coupleEn: inv.customDataJson?.coupleEn || "",
            coupleKm: inv.customDataJson?.coupleKm || "",
            showRsvp: inv.showRsvp,
            isPublished: inv.isPublished,
          });
        } else {
          setInvitationForm({
            id: null,
            templateId: templates[0]?.id || "",
            slug: "",
            language: "BILINGUAL",
            coupleEn: ev?.hostNames || "",
            coupleKm: "",
            showRsvp: true,
            isPublished: false,
          });
        }

        setGuests(guestRes.data || []);
        setRsvpData(rsvpRes.data || { rsvps: [], stats: {} });
        setGiftsData(giftRes.data || { gifts: [], summary: {} });
        setExpensesData(expRes.data || { expenses: [], summary: {} });
      } catch (err) {
        setError(err.message);
      }
    },
    [templates]
  );

  useEffect(() => {
    if (selectedEventId) {
      loadEventDetails(selectedEventId);
    }
  }, [selectedEventId, loadEventDetails]);

  const openEventWorkspace = (eventId, tab = "invitation") => {
    setSelectedEventId(eventId);
    setWorkspaceTab(tab);
    setActiveSection(tab === "invitation" ? "studio" : tab);
    setMobileMenuOpen(false);
  };

  const handleArchiveEvent = async (ev) => {
    try {
      const nextStatus = ev.status === "ARCHIVED" ? "DRAFT" : "ARCHIVED";
      await apiRequest(`/events/${ev.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setEvents((prev) => prev.map((e) => (e.id === ev.id ? { ...e, status: nextStatus } : e)));
      showToast(nextStatus === "ARCHIVED" ? "Event archived." : "Event restored to draft.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteConfirmEvent) return;
    try {
      await apiRequest(`/events/${deleteConfirmEvent.id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((e) => e.id !== deleteConfirmEvent.id));
      if (selectedEventId === deleteConfirmEvent.id) {
        setSelectedEventId(null);
      }
      setDeleteConfirmEvent(null);
      showToast("Event deleted.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest("/events", {
        method: "POST",
        body: JSON.stringify(newEvent),
      });
      setEvents((prev) => [res.data, ...prev]);
      openEventWorkspace(res.data.id, "invitation");
      setShowCreateEvent(false);
      setNewEvent((prev) => ({ ...prev, title: "", hostNames: "", eventDate: "", venueName: "" }));
      showToast("Event created!");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveStudio = async () => {
    if (!selectedEventId) return;
    try {
      await apiRequest(`/events/${selectedEventId}`, {
        method: "PATCH",
        body: JSON.stringify({
          eventDate: eventEditForm.eventDate,
          startTime: eventEditForm.startTime,
          endTime: eventEditForm.endTime,
          venueName: eventEditForm.venueName,
          venueAddress: eventEditForm.venueAddress,
          hostNames: invitationForm.coupleEn || eventEditForm.hostNames,
        }),
      });

      const invRes = await apiRequest("/invitations", {
        method: "POST",
        body: JSON.stringify({
          eventId: selectedEventId,
          templateId: invitationForm.templateId || templates[0]?.id,
          ...(invitationForm.slug ? { slug: invitationForm.slug } : {}),
          language: invitationForm.language,
          showRsvp: invitationForm.showRsvp,
          customDataJson: {
            coupleEn: invitationForm.coupleEn,
            coupleKm: invitationForm.coupleKm,
          },
        }),
      });

      setInvitationForm((prev) => ({
        ...prev,
        id: invRes.data.id,
        slug: invRes.data.slug,
        isPublished: invRes.data.isPublished,
      }));
      showToast("Event & invitation saved.");
      loadInitialData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTogglePublish = async () => {
    if (!invitationForm.id) {
      setError("Save your invitation configuration first before publishing.");
      return;
    }
    try {
      const endpoint = invitationForm.isPublished
        ? `/invitations/${invitationForm.id}/unpublish`
        : `/invitations/${invitationForm.id}/publish`;
      const res = await apiRequest(endpoint, { method: "POST" });
      setInvitationForm((prev) => ({ ...prev, isPublished: res.data.isPublished }));
      showToast(res.data.isPublished ? "Invitation is now live!" : "Invitation moved to draft.");
      loadInitialData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddGuest = async (guestPayload) => {
    try {
      const res = await apiRequest("/guests", {
        method: "POST",
        body: JSON.stringify({ ...guestPayload, eventId: selectedEventId }),
      });
      setGuests((prev) => [res.data, ...prev]);
      showToast("Guest added.");
      loadInitialData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleUpdateGuest = async (guestId, guestPayload) => {
    try {
      const res = await apiRequest(`/guests/${guestId}`, {
        method: "PATCH",
        body: JSON.stringify({
          fullName: guestPayload.fullName,
          phone: guestPayload.phone,
          groupName: guestPayload.groupName,
        }),
      });
      setGuests((prev) => prev.map((g) => (g.id === guestId ? res.data : g)));
      showToast("Guest updated.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleDeleteGuest = async (guestId) => {
    try {
      await apiRequest(`/guests/${guestId}`, { method: "DELETE" });
      setGuests((prev) => prev.filter((g) => g.id !== guestId));
      showToast("Guest removed.");
      loadInitialData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/guests/event/${selectedEventId}/export`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `guests-${selectedEventId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddGift = async (giftPayload) => {
    try {
      await apiRequest("/gifts", {
        method: "POST",
        body: JSON.stringify({ ...giftPayload, eventId: selectedEventId }),
      });
      loadEventDetails(selectedEventId);
      showToast("Gift recorded.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleUpdateGift = async (giftId, giftPayload) => {
    try {
      await apiRequest(`/gifts/${giftId}`, {
        method: "PATCH",
        body: JSON.stringify({
          giverName: giftPayload.giverName,
          amount: giftPayload.amount,
          currency: giftPayload.currency,
          notes: giftPayload.notes || null,
        }),
      });
      loadEventDetails(selectedEventId);
      showToast("Gift updated.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleDeleteGift = async (giftId) => {
    try {
      await apiRequest(`/gifts/${giftId}`, { method: "DELETE" });
      loadEventDetails(selectedEventId);
      showToast("Gift removed.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddExpense = async (expensePayload) => {
    try {
      await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify({ ...expensePayload, eventId: selectedEventId }),
      });
      loadEventDetails(selectedEventId);
      showToast("Expense added.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleUpdateExpense = async (expenseId, expensePayload) => {
    try {
      await apiRequest(`/expenses/${expenseId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: expensePayload.title,
          category: expensePayload.category,
          amount: expensePayload.amount,
          paidAmount: expensePayload.paidAmount === "" ? 0 : expensePayload.paidAmount,
          notes: expensePayload.notes || null,
        }),
      });
      loadEventDetails(selectedEventId);
      showToast("Expense updated.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await apiRequest(`/expenses/${expenseId}`, { method: "DELETE" });
      loadEventDetails(selectedEventId);
      showToast("Expense removed.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCopyUrl = (url, key = "active") => {
    navigator.clipboard.writeText(url);
    setCopiedSlug(key);
    showToast("Invitation link copied!");
    setTimeout(() => setCopiedSlug(""), 2000);
  };

  const publishedCount = events.filter((e) => e.status === "PUBLISHED").length;
  const totalGuestsAcrossEvents = events.reduce((sum, e) => sum + (e._count?.guests || 0), 0);
  const totalRsvpsAcrossEvents = events.reduce((sum, e) => sum + (e._count?.rsvps || 0), 0);
  const userInitial = (user?.fullName || "E").charAt(0).toUpperCase();

  const upcomingEvents = useMemo(() => {
    const now = Date.now();
    return events
      .filter((e) => e.status !== "ARCHIVED" && new Date(e.eventDate).getTime() >= now - 86400000)
      .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate));
  }, [events]);

  const nextUpcomingEvent = upcomingEvents[0] || null;

  useEffect(() => {
    if (!nextUpcomingEvent?.eventDate) return undefined;
    const targetMs = new Date(nextUpcomingEvent.eventDate).getTime();
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [nextUpcomingEvent?.eventDate]);

  const filteredMyEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events
      .filter((e) => {
        if (eventStatusFilter !== "ALL" && e.status !== eventStatusFilter) return false;
        if (eventTypeFilter !== "ALL" && e.eventTypeId !== eventTypeFilter) return false;
        if (q) {
          return (
            e.title.toLowerCase().includes(q) ||
            (e.hostNames || "").toLowerCase().includes(q) ||
            (e.venueName || "").toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) =>
        eventSort === "dateAsc"
          ? new Date(a.eventDate) - new Date(b.eventDate)
          : new Date(b.createdAt) - new Date(a.createdAt)
      );
  }, [events, eventSearch, eventTypeFilter, eventStatusFilter, eventSort]);

  const openSectionOrWorkspace = (section) => {
    setMobileMenuOpen(false);
    if (
      section === "studio" ||
      section === "guests" ||
      section === "gifts" ||
      section === "expenses" ||
      section === "guest-invitations"
    ) {
      const targetId = selectedEventId || events[0]?.id || null;
      if (targetId) {
        if (section === "guest-invitations") {
          setSelectedEventId(targetId);
          setActiveSection("guest-invitations");
          return;
        }
        openEventWorkspace(targetId, section === "studio" ? "invitation" : section);
        return;
      }
      setSelectedEventId(null);
      setActiveSection(section);
      return;
    }
    setSelectedEventId(null);
    setActiveSection(section);
  };

  const workspaceNavItems = [
    { id: "overview", label: t.overview, icon: LayoutDashboard },
    { id: "events", label: t.myEvents, icon: CalendarDays },
    { id: "studio", label: t.studio, icon: Sparkles },
    { id: "guests", label: t.guestsRsvp, icon: Users },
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
    selectedEvent && (activeSection === "studio" || activeSection === "guests" || activeSection === "finance")
      ? selectedEvent.title
      : allNavItems.find((i) => i.id === activeSection)?.label || t.overview;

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
                onClick={() => openSectionOrWorkspace(id)}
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
                onClick={() => openSectionOrWorkspace(id)}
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
                    onClick={() => openSectionOrWorkspace(id)}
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
                      openEventWorkspace(e.target.value, workspaceTab);
                    } else {
                      setSelectedEventId(null);
                      setActiveSection("overview");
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

          {activeSection === "payments" || activeSection === "profile" || activeSection === "settings" ? (
            <CustomerAccountViews
              mode={activeSection}
              payments={payments}
              onToast={showToast}
              onError={setError}
            />
          ) : selectedEvent && activeSection === "guest-invitations" ? (
            <GuestInvitationsView
              event={selectedEvent}
              guests={guests}
              onRefreshGuests={() => loadEventDetails(selectedEvent.id)}
              onAddGuest={handleAddGuest}
              onUpdateGuest={handleUpdateGuest}
              onDeleteGuest={handleDeleteGuest}
              onToast={showToast}
              onError={setError}
            />
          ) : selectedEvent &&
            (activeSection === "studio" ||
              activeSection === "guests" ||
              activeSection === "gifts" ||
              activeSection === "expenses") ? (
            <EventWorkspace
              event={selectedEvent}
              templates={templates}
              invitationForm={invitationForm}
              setInvitationForm={setInvitationForm}
              eventEditForm={eventEditForm}
              setEventEditForm={setEventEditForm}
              activeTab={workspaceTab}
              onTabChange={(tab) => {
                setWorkspaceTab(tab);
                setActiveSection(tab === "invitation" ? "studio" : tab);
              }}
              onSaveStudio={handleSaveStudio}
              onTogglePublish={handleTogglePublish}
              guests={guests}
              rsvpData={rsvpData}
              giftsData={giftsData}
              expensesData={expensesData}
              onAddGuest={handleAddGuest}
              onUpdateGuest={handleUpdateGuest}
              onDeleteGuest={handleDeleteGuest}
              onExportCsv={handleExportCsv}
              onAddGift={handleAddGift}
              onUpdateGift={handleUpdateGift}
              onDeleteGift={handleDeleteGift}
              onAddExpense={handleAddExpense}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              onBack={() => {
                setSelectedEventId(null);
                setActiveSection("overview");
              }}
              onCopyLink={(url) => handleCopyUrl(url, "active")}
              onOpenGuestInvitations={() => openSectionOrWorkspace("guest-invitations")}
              copied={copiedSlug === "active"}
            />
          ) : activeSection === "events" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#302544] sm:text-3xl">
                    {t.myEvents}
                  </h1>
                  <p className="mt-1 text-sm text-[#9589A8]">
                    {filteredMyEvents.length} {filteredMyEvents.length === 1 ? "event" : "events"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateEvent(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
                >
                  <Plus size={16} /> {t.newEvent}
                </button>
              </div>

              {/* Filter & View Mode Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-4">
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
                      placeholder="Search events..."
                      className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-[#8F78A8] focus:bg-white"
                    />
                  </div>

                  <select
                    value={eventTypeFilter}
                    onChange={(e) => setEventTypeFilter(e.target.value)}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
                  >
                    <option value="ALL">All Types</option>
                    {eventTypes.map((et) => (
                      <option key={et.id} value={et.id}>
                        {et.nameEn}
                      </option>
                    ))}
                  </select>

                  <select
                    value={eventStatusFilter}
                    onChange={(e) => setEventStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
                  >
                    <option value="ALL">All Status</option>
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>

                  <select
                    value={eventSort}
                    onChange={(e) => setEventSort(e.target.value)}
                    className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544]"
                  >
                    <option value="dateAsc">Sort: Event Date</option>
                    <option value="createdDesc">Sort: Newest Created</option>
                  </select>
                </div>

                <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#F7F4FA] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`rounded-lg p-1.5 ${
                      viewMode === "grid" ? "bg-white text-[#76539A] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`rounded-lg p-1.5 ${
                      viewMode === "list" ? "bg-white text-[#76539A] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>

              {filteredMyEvents.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#EAE4F1] bg-white p-12 text-center">
                  <Sparkles size={24} className="mx-auto text-[#8B79B9]" />
                  <p className="mt-3 text-base font-semibold text-[#302544]">No matching events</p>
                  <p className="mt-1 text-xs text-[#9589A8]">
                    Try adjusting your filters or create a new event.
                  </p>
                </div>
              ) : viewMode === "list" ? (
                <div className="divide-y divide-[#EAE4F1] rounded-3xl border border-[#EAE4F1] bg-white">
                  {filteredMyEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#302544]">{ev.title}</h3>
                          <span className="rounded-full bg-[#F3EDF8] px-2.5 py-0.5 text-[10px] font-semibold text-[#76539A]">
                            {ev.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#8C7FA0]">
                          {ev.eventType?.nameEn} · {new Date(ev.eventDate).toLocaleDateString()} ·{" "}
                          {ev.venueName || "Venue not set"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEventWorkspace(ev.id, "invitation")}
                          className="rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          {t.manage}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveEvent(ev)}
                          title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                          className="rounded-xl border border-[#EAE4F1] p-2 text-[#5A4B66] hover:border-[#8F78A8]"
                        >
                          <Archive size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmEvent(ev)}
                          title="Delete event"
                          className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredMyEvents.map((ev) => (
                    <article
                      key={ev.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#EAE4F1] bg-white p-4 shadow-[0_6px_24px_rgba(48,36,58,0.03)]"
                    >
                      <div>
                        <div className="relative flex aspect-[16/9] flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#8F78A8] via-[#76539A] to-[#5F4080] p-5 text-center text-white">
                          <span className="absolute right-3 top-3 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                            {ev.status}
                          </span>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                            {ev.eventType?.nameEn}
                          </p>
                          <p className="mt-1 font-serif text-xl font-semibold">
                            {ev.hostNames || ev.title}
                          </p>
                        </div>
                        <div className="mt-3 px-1">
                          <h3 className="text-base font-semibold text-[#302544]">{ev.title}</h3>
                          <p className="mt-1 text-xs text-[#8C7FA0]">
                            {new Date(ev.eventDate).toLocaleDateString()} ·{" "}
                            {ev.venueName || "Venue not set"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-2 border-t border-[#EAE4F1] pt-3">
                        <button
                          type="button"
                          onClick={() => openEventWorkspace(ev.id, "invitation")}
                          className="flex-1 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2 text-xs font-semibold text-white"
                        >
                          {t.manage}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveEvent(ev)}
                          title={ev.status === "ARCHIVED" ? "Restore" : "Archive"}
                          className="rounded-full border border-[#E4D9EE] p-2 text-[#5A4B66] hover:border-[#8F78A8]"
                        >
                          <Archive size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmEvent(ev)}
                          title="Delete"
                          className="rounded-full border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : !selectedEvent &&
            (activeSection === "studio" ||
              activeSection === "guests" ||
              activeSection === "gifts" ||
              activeSection === "expenses" ||
              activeSection === "guest-invitations") ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#EAE4F1] bg-white p-12 text-center">
              <Sparkles size={28} className="mx-auto text-[#8B79B9]" />
              <h2 className="mt-3 text-lg font-semibold text-[#302544]">{t.emptyTitle}</h2>
              <p className="mt-1 text-sm text-[#9589A8]">{t.emptySub}</p>
              <button
                type="button"
                onClick={() => setShowCreateEvent(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
              >
                <Plus size={16} /> {t.newEvent}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#302544] sm:text-3xl">
                    {t.welcomePrefix}, {user?.fullName?.split(" ")[0] || "Guest"}!
                  </h1>
                  <p className="mt-1 text-sm text-[#9589A8]">{t.subtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {events[0] && (
                    <button
                      type="button"
                      onClick={() => openSectionOrWorkspace("guest-invitations")}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E4D9EE] bg-white px-4 py-2.5 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#FAF7FD]"
                    >
                      <Send size={14} className="text-[#76539A]" /> {t.guestInvitations}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowCreateEvent(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
                  >
                    <Plus size={16} /> {t.newEvent}
                  </button>
                </div>
              </div>

              {/* Easy 3-Step Quick Guide */}
              <div className="grid gap-3 rounded-3xl border border-[#EAE4F1] bg-white p-4 sm:grid-cols-3">
                {[
                  {
                    step: "1",
                    title: language === "km" ? "បង្កើតកម្មវិធី" : "Create Event",
                    desc: language === "km" ? "បញ្ចូលឈ្មោះ កាលបរិច្ឆេទ និងទីតាំង" : "Set title, date & venue",
                    action: () => setShowCreateEvent(true),
                  },
                  {
                    step: "2",
                    title: language === "km" ? "រចនាសំបុត្រអញ្ជើញ" : "Customize & Publish",
                    desc: language === "km" ? "ជ្រើសគំរូ ភាសា និងផ្សព្វផ្សាយ" : "Pick template & go live",
                    action: () => openSectionOrWorkspace("studio"),
                  },
                  {
                    step: "3",
                    title: language === "km" ? "ផ្ញើជូនភ្ញៀវ" : "Invite & Track",
                    desc: language === "km" ? "ផ្ញើតំណភ្ជាប់ និង QR កូដ" : "Share links & QR codes",
                    action: () => openSectionOrWorkspace("guest-invitations"),
                  },
                ].map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={item.action}
                    className="flex items-center gap-3 rounded-2xl border border-transparent bg-[#FAF7FD] px-4 py-3 text-left transition hover:border-[#C8B5D8] hover:bg-[#F3EDF8]"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-xs font-bold text-white">
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#302544]">{item.title}</p>
                      <p className="truncate text-[11px] text-[#8C7FA0]">{item.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Upcoming Event Live Countdown Banner */}
              {nextUpcomingEvent && (
                <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#EAE4F1] bg-gradient-to-r from-[#FAF7FD] to-white p-6">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-white shadow-xs">
                      <Clock size={22} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#76539A]">
                        Next Upcoming Celebration
                      </p>
                      <h2 className="text-lg font-bold text-[#302544]">{nextUpcomingEvent.title}</h2>
                      <p className="text-xs text-[#8C7FA0]">
                        {new Date(nextUpcomingEvent.eventDate).toLocaleDateString()} ·{" "}
                        {nextUpcomingEvent.venueName || "Venue not set"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5 text-center">
                    {[
                      { label: "Days", value: countdown.days },
                      { label: "Hours", value: countdown.hours },
                      { label: "Mins", value: countdown.minutes },
                      { label: "Secs", value: countdown.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="min-w-[58px] rounded-2xl border border-[#EAE4F1] bg-white px-3 py-2"
                      >
                        <p className="font-display text-xl font-bold text-[#302544]">
                          {String(unit.value).padStart(2, "0")}
                        </p>
                        <p className="text-[10px] font-semibold uppercase text-[#9589A8]">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4 Overview Stat Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  {
                    label: t.stats.totalEvents,
                    value: events.length,
                    icon: CalendarDays,
                    badge: "bg-[#F3EDF8] text-[#76539A]",
                    hint: language === "km" ? "កម្មវិធីទាំងអស់" : "All celebrations",
                  },
                  {
                    label: t.stats.liveInvitations,
                    value: publishedCount,
                    icon: Globe,
                    badge: "bg-emerald-50 text-emerald-700",
                    hint: language === "km" ? "កំពុងបើកដំណើរការ" : "Active links",
                  },
                  {
                    label: t.stats.eventGuests,
                    value: totalGuestsAcrossEvents,
                    icon: Users,
                    badge: "bg-sky-50 text-sky-700",
                    hint: language === "km" ? "ភ្ញៀវក្នុងបញ្ជី" : "Invited people",
                  },
                  {
                    label: t.stats.rsvpResponses,
                    value: totalRsvpsAcrossEvents,
                    icon: Heart,
                    badge: "bg-amber-50 text-amber-700",
                    hint: language === "km" ? "ការឆ្លើយតបសរុប" : "Guest replies",
                  },
                ].map(({ label, value, icon: Icon, badge, hint }) => (
                  <div
                    key={label}
                    className="group flex items-center justify-between rounded-3xl border border-[#EAE4F1] bg-white p-5 shadow-[0_6px_20px_rgba(48,36,58,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-[#C8B5D8] hover:shadow-[0_14px_30px_rgba(48,36,58,0.06)]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#8C7FA0]">{label}</p>
                      <p className="mt-1 font-display text-3xl font-bold tracking-tight text-[#302544]">
                        {value}
                      </p>
                      <p className="mt-1 text-[11px] text-[#9589A8]">{hint}</p>
                    </div>
                    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${badge}`}>
                      <Icon size={20} />
                    </span>
                  </div>
                ))}
              </div>

              {loading ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-72 animate-pulse rounded-2xl border border-[#EAE4F1] bg-white" />
                  ))}
                </div>
              ) : events.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#EAE4F1] bg-white p-14 text-center">
                  <Sparkles size={26} className="mx-auto text-[#8B79B9]" />
                  <h2 className="mt-3 text-lg font-semibold text-[#302544]">{t.emptyTitle}</h2>
                  <p className="mt-1 text-sm text-[#9589A8]">{t.emptySub}</p>
                  <button
                    type="button"
                    onClick={() => setShowCreateEvent(true)}
                    className="mt-5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
                  >
                    {t.emptyCta}
                  </button>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {events.map((ev) => {
                    const invUrl = ev.invitation?.slug
                      ? `${window.location.origin}/i/${ev.invitation.slug}`
                      : "";
                    return (
                      <article
                        key={ev.id}
                        className="group flex flex-col justify-between rounded-3xl border border-[#EAE4F1] bg-white p-4 shadow-[0_6px_24px_rgba(48,36,58,0.03)] transition duration-200 hover:-translate-y-1 hover:border-[#C8B5D8] hover:shadow-[0_18px_40px_rgba(48,36,58,0.08)]"
                      >
                        <div>
                          <div className="relative flex aspect-[16/9] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#8F78A8] via-[#76539A] to-[#5F4080] p-5 text-center text-white">
                            <span
                              className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                ev.status === "PUBLISHED"
                                  ? "bg-emerald-500 text-white shadow-xs"
                                  : "bg-white/20 text-white backdrop-blur-xs"
                              }`}
                            >
                              {ev.status === "PUBLISHED" ? t.live : t.draft}
                            </span>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                              {ev.eventType?.nameEn || "Celebration"}
                            </p>
                            <p className="mt-1 font-serif text-2xl font-semibold">
                              {ev.hostNames || ev.title}
                            </p>
                          </div>

                          <div className="mt-4 px-1">
                            <h3 className="text-base font-semibold text-[#302544]">{ev.title}</h3>
                            <div className="mt-2 space-y-1 text-xs text-[#8C7FA0]">
                              <p className="flex items-center gap-1.5">
                                <CalendarDays size={13} className="text-[#76539A]" />
                                {new Date(ev.eventDate).toLocaleDateString()}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <MapPin size={13} className="text-[#76539A]" />
                                {ev.venueName || "Venue not set"}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <Users size={13} className="text-[#76539A]" />
                                {ev._count?.guests || 0} guests · {ev._count?.rsvps || 0} RSVPs
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center gap-2 border-t border-[#EAE4F1] pt-3.5">
                          <button
                            type="button"
                            onClick={() => openEventWorkspace(ev.id, "invitation")}
                            className="flex-1 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                          >
                            Manage
                          </button>
                          {ev.invitation?.isPublished && ev.invitation?.slug && (
                            <Link
                              to={`/i/${ev.invitation.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3.5 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
                            >
                              <Eye size={13} /> {t.preview}
                            </Link>
                          )}
                          {invUrl && (
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(invUrl, ev.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-3 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
                              title="Copy public link"
                            >
                              {copiedSlug === ev.id ? (
                                <Check size={13} className="text-emerald-600" />
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Recent Activity */}
              <div className="rounded-3xl border border-[#EAE4F1] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#302544]">Recent Activity</h2>
                  <span className="text-xs font-medium text-[#9589A8]">
                    {activityFeed.length} updates
                  </span>
                </div>
                {activityFeed.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#9589A8]">
                    No recent activity yet. Create or publish an invitation to get started.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE4F1]">
                    {activityFeed.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#302544]">{item.title}</p>
                          <p className="text-xs text-[#8C7FA0]">{item.subtitle}</p>
                        </div>
                        <span className="text-xs text-[#9589A8]">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create Event Modal */}
      {showCreateEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCreateEvent(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-lg font-semibold text-[#302544]">{t.modalTitle}</h2>
              <button
                type="button"
                onClick={() => setShowCreateEvent(false)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAE4F1] text-[#9589A8]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  {t.categoryLabel}
                </label>
                <select
                  value={newEvent.eventTypeId}
                  onChange={(e) => setNewEvent((f) => ({ ...f, eventTypeId: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2.5 text-sm"
                >
                  {eventTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  {t.titleLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sokha & Dara Wedding"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                  {t.hostLabel}
                </label>
                <input
                  type="text"
                  placeholder="Sokha & Dara"
                  value={newEvent.hostNames}
                  onChange={(e) => setNewEvent((f) => ({ ...f, hostNames: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={newEvent.eventDate}
                    onChange={(e) => setNewEvent((f) => ({ ...f, eventDate: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                    {t.venueLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="Phnom Penh"
                    value={newEvent.venueName}
                    onChange={(e) => setNewEvent((f) => ({ ...f, venueName: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#EAE4F1] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
              >
                {t.createBtn}
              </button>
            </form>
          </div>
        </div>
      )}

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
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#302544] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
