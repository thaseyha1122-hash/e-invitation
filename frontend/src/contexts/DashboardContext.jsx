import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DEFAULT_SECTION_ORDER } from "../components/invitation/InvitationRenderer";
import { useLanguage } from "./LanguageContext";
import { API_BASE_URL, apiRequest, getStoredToken } from "../services/api";

export const dashboardCopy = {
  en: {
    overview: "Overview",
    myEvents: "My Events",
    templates: "Templates",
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
    templates: "គំរូសំបុត្រ",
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

const EVENT_SCOPED_SECTIONS = new Set([
  "invitation-studio",
  "studio",
  "guests",
  "guest-invitations",
  "gifts",
  "expenses",
]);

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const t = dashboardCopy[language] || dashboardCopy.en;

  const [events, setEvents] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [loadedEventId, setLoadedEventId] = useState(null);
  const [payments, setPayments] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [preselectedTemplateId, setPreselectedTemplateId] = useState("");
  const openCreateEventWithTemplate = (templateId = "") => {
    setPreselectedTemplateId(templateId ? String(templateId) : "");
    setShowCreateEvent(true);
  };
  const [deleteConfirmEvent, setDeleteConfirmEvent] = useState(null);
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
    groomNameEn: "",
    groomNameKm: "",
    brideNameEn: "",
    brideNameKm: "",
    groomParentsEn: "",
    groomParentsKm: "",
    brideParentsEn: "",
    brideParentsKm: "",
    groomIntroEn: "",
    groomIntroKm: "",
    brideIntroEn: "",
    brideIntroKm: "",
    hostPrefixEn: "",
    hostPrefixKm: "",
    hideCoverName: false,
    subtitleEn: "Cordially Invited",
    subtitleKm: "សូមគោរពអញ្ជើញ",
    showLunarDate: false,
    hostDetails: "",
    greetingTitleEn: "We are honored to invite you",
    greetingTitleKm: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ",
    greetingEn: "",
    greetingKm: "",
    dressCode: "",
    agenda: [],
    coverImageUrl: "",
    backgroundImageUrl: "",
    groomImageUrl: "",
    brideImageUrl: "",
    contactPhone: "",
    contactTelegram: "",
    venueMapImageUrl: "",
    mapQrImageUrl: "",
    galleryImages: [],
    galleryLayout: "grid",
    khqrImageUrl: "",
    khqrUsdUrl: "",
    khqrKhrUrl: "",
    musicUrl: "",
    autoplayMusic: true,
    animation: "fade",
    primaryColor: "#8F78A8",
    accentColor: "#C6A66B",
    backgroundColor: "#FAF7FD",
    titleTopColor: "#fbe0b6",
    titleBottomColor: "#e9a96e",
    shadowColor: "#7a4a2e",
    enableShadow: true,
    buttonColor: "#FFC107",
    bodyTextColor: "#423202",
    guestFrameColor: "#5d442c",
    showPetals: true,
    animationConfig: {
      openingStyle: "curtain",
      decorativeEffect: "none",
      entranceType: "fadeIn",
      duration: 0.55,
      delay: 0,
      easing: "easeOut",
      trigger: "on-scroll",
      sectionAnimations: {},
    },
    fontFamily: "Playfair Display",
    sectionOrder: DEFAULT_SECTION_ORDER,
    enabledSections: {
      countdown: true,
      agenda: true,
      dressCode: true,
      gallery: true,
      map: true,
      rsvp: true,
      khqr: false,
    },
    showCountdown: true,
    showGallery: true,
    showRsvp: true,
    isPublished: false,
  });

  const [eventMedia, setEventMedia] = useState([]);

  const [eventEditForm, setEventEditForm] = useState({
    eventTypeId: "",
    title: "",
    titleKm: "",
    eventDate: "",
    startTime: "",
    endTime: "",
    venueName: "",
    venueAddress: "",
    mapUrl: "",
    hostNames: "",
  });

  const [guests, setGuests] = useState([]);
  const [rsvpData, setRsvpData] = useState({ rsvps: [], stats: {} });
  const [giftsData, setGiftsData] = useState({ gifts: [], summary: {} });
  const [expensesData, setExpensesData] = useState({ expenses: [], summary: {} });
  const [copiedSlug, setCopiedSlug] = useState("");

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null;

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsRes, typesRes, tplRes, payRes, actRes] = await Promise.all([
        apiRequest("/events"),
        apiRequest("/events/types"),
        apiRequest("/templates/my-access").catch(() => apiRequest("/templates")),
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
        const [evRes, invRes, guestRes, rsvpRes, giftRes, expRes, mediaRes] = await Promise.all([
          apiRequest(`/events/${eventId}`),
          apiRequest(`/invitations/event/${eventId}`),
          apiRequest(`/guests/event/${eventId}`),
          apiRequest(`/rsvps/event/${eventId}`),
          apiRequest(`/gifts/event/${eventId}`),
          apiRequest(`/expenses/event/${eventId}`),
          apiRequest(`/media/event/${eventId}`).catch(() => ({ data: [] })),
        ]);

        const ev = evRes.data;
        const catPreset = ev?.eventType?.presetJson || {};
        const defaultSections = catPreset.recommendedSections || {
          countdown: true,
          agenda: true,
          dressCode: false,
          gallery: true,
          map: true,
          rsvp: true,
          khqr: false,
        };

        if (ev) {
          setEventEditForm({
            eventTypeId: ev.eventTypeId || "",
            title: ev.title || "",
            titleKm: ev.titleKm || "",
            eventDate: ev.eventDate ? new Date(ev.eventDate).toISOString().slice(0, 10) : "",
            startTime: ev.startTime || "",
            endTime: ev.endTime || "",
            venueName: ev.venueName || "",
            venueAddress: ev.venueAddress || "",
            mapUrl: ev.mapUrl || "",
            hostNames: ev.hostNames || "",
          });
        }

        const inv = invRes.data;
        if (inv) {
          const custom = inv.customDataJson || {};
          const theme = inv.themeOverridesJson || {};
          const tpl = inv.template || templates.find((item) => item.id === inv.templateId) || null;
          const tplCfg = tpl?.defaultConfigJson || {};
          const tplAgenda = Array.isArray(tplCfg.schedule)
            ? tplCfg.schedule.map((item) => ({
                time: item.timeKm || item.time || "",
                title: item.titleKm || item.titleEn || item.title || "",
              }))
            : [];
          setInvitationForm({
            id: inv.id,
            templateId: inv.templateId,
            slug: inv.slug,
            language: inv.language,
            coupleEn: custom.coupleEn || ev?.hostNames || tplCfg.coupleEn || "",
            coupleKm: custom.coupleKm || tplCfg.coupleKm || "",
            groomNameEn: custom.groomNameEn || tplCfg.groomNameEn || "",
            groomNameKm: custom.groomNameKm || tplCfg.groomNameKm || "",
            brideNameEn: custom.brideNameEn || tplCfg.brideNameEn || "",
            brideNameKm: custom.brideNameKm || tplCfg.brideNameKm || "",
            groomParentsEn: custom.groomParentsEn || tplCfg.groomParentsEn || "",
            groomParentsKm: custom.groomParentsKm || tplCfg.groomParentsKm || "",
            brideParentsEn: custom.brideParentsEn || tplCfg.brideParentsEn || "",
            brideParentsKm: custom.brideParentsKm || tplCfg.brideParentsKm || "",
            groomIntroEn: custom.groomIntroEn || tplCfg.groomIntroEn || "",
            groomIntroKm: custom.groomIntroKm || tplCfg.groomIntroKm || "",
            brideIntroEn: custom.brideIntroEn || tplCfg.brideIntroEn || "",
            brideIntroKm: custom.brideIntroKm || tplCfg.brideIntroKm || "",
            hostPrefixEn: custom.hostPrefixEn || tplCfg.hostPrefixEn || "",
            hostPrefixKm: custom.hostPrefixKm || tplCfg.hostPrefixKm || "",
            hideCoverName: Boolean(custom.hideCoverName),
            subtitleEn: custom.subtitleEn || tplCfg.subtitleEn || "Cordially Invited",
            subtitleKm: custom.subtitleKm || tplCfg.subtitleKm || "សូមគោរពអញ្ជើញ",
            showLunarDate: Boolean(custom.showLunarDate),
            hostDetails: custom.hostDetails || "",
            greetingTitleEn: custom.greetingTitleEn || "We are honored to invite you",
            greetingTitleKm: custom.greetingTitleKm || "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ",
            greetingEn: custom.greetingEn ?? tplCfg.greetingEn ?? catPreset.defaultGreetingEn ?? "",
            greetingKm: custom.greetingKm ?? tplCfg.greetingKm ?? catPreset.defaultGreetingKm ?? "",
            dressCode: custom.dressCode || tplCfg.dressCode || "",
            agenda:
              Array.isArray(custom.agenda) && custom.agenda.length > 0
                ? custom.agenda
                : tplAgenda,
            coverImageUrl: custom.coverImageUrl || tplCfg.coverImageUrl || tpl?.coverImageUrl || "",
            backgroundImageUrl: custom.backgroundImageUrl || tplCfg.backgroundImageUrl || "",
            groomImageUrl: custom.groomImageUrl || tplCfg.groomImageUrl || "",
            brideImageUrl: custom.brideImageUrl || tplCfg.brideImageUrl || "",
            contactPhone: custom.contactPhone || tplCfg.contactPhone || "",
            contactTelegram: custom.contactTelegram || tplCfg.contactTelegram || "",
            venueMapImageUrl: custom.venueMapImageUrl || "",
            mapQrImageUrl: custom.mapQrImageUrl || "",
            galleryImages: Array.isArray(custom.galleryImages) ? custom.galleryImages : [],
            galleryLayout: custom.galleryLayout || "grid",
            khqrImageUrl: custom.khqrImageUrl || "",
            khqrUsdUrl: custom.khqrUsdUrl || custom.khqrImageUrl || "",
            khqrKhrUrl: custom.khqrKhrUrl || "",
            musicUrl: inv.musicUrl || tplCfg.musicUrl || "",
            autoplayMusic: custom.autoplayMusic ?? true,
            animation: theme.animation || "fade",
            primaryColor: theme.primaryColor || tpl?.previewColor || "",
            accentColor: theme.accentColor || tpl?.accentColor || "",
            backgroundColor: theme.backgroundColor || tpl?.defaultConfigJson?.backgroundColor || "",
            titleTopColor: theme.titleTopColor || "",
            titleBottomColor: theme.titleBottomColor || "",
            shadowColor: theme.shadowColor || "",
            enableShadow: theme.enableShadow ?? true,
            buttonColor: theme.buttonColor || "",
            bodyTextColor: theme.bodyTextColor || "",
            guestFrameColor: theme.guestFrameColor || "",
            showPetals: theme.showPetals ?? true,
            animationConfig: theme.animationConfig || {
              openingStyle: "curtain",
              decorativeEffect: theme.showPetals ? "fallingPetals" : "none",
              entranceType: theme.animation === "slide" ? "slideUp" : theme.animation === "none" ? "none" : "fadeIn",
              duration: 0.55,
              delay: 0,
              easing: "easeOut",
              trigger: "on-scroll",
              sectionAnimations: {},
            },
            fontFamily: theme.fontFamily || tpl?.fontFamily || catPreset.fonts?.[0] || "Playfair Display",
            sectionOrder: Array.isArray(custom.sectionOrder) ? custom.sectionOrder : DEFAULT_SECTION_ORDER,
            enabledSections: custom.enabledSections || defaultSections,
            showCountdown: inv.showCountdown ?? true,
            showGallery: inv.showGallery ?? true,
            showRsvp: inv.showRsvp ?? true,
            isPublished: inv.isPublished,
          });
        } else {
          const defaultTemplateId =
            ev?.eventType?.recommendedTemplates?.[0]?.id || templates[0]?.id || "";
          const tpl = templates.find((item) => item.id === defaultTemplateId) || null;
          const tplCfg = tpl?.defaultConfigJson || {};
          const tplAgenda = Array.isArray(tplCfg.schedule)
            ? tplCfg.schedule.map((item) => ({
                time: item.timeKm || item.time || "",
                title: item.titleKm || item.titleEn || item.title || "",
              }))
            : [];
          setInvitationForm({
            id: null,
            templateId: defaultTemplateId,
            slug: "",
            language: "BILINGUAL",
            coupleEn: ev?.hostNames || tplCfg.coupleEn || "",
            coupleKm: tplCfg.coupleKm || "",
            groomNameEn: tplCfg.groomNameEn || "",
            groomNameKm: tplCfg.groomNameKm || "",
            brideNameEn: tplCfg.brideNameEn || "",
            brideNameKm: tplCfg.brideNameKm || "",
            groomParentsEn: tplCfg.groomParentsEn || "",
            groomParentsKm: tplCfg.groomParentsKm || "",
            brideParentsEn: tplCfg.brideParentsEn || "",
            brideParentsKm: tplCfg.brideParentsKm || "",
            groomIntroEn: tplCfg.groomIntroEn || "",
            groomIntroKm: tplCfg.groomIntroKm || "",
            brideIntroEn: tplCfg.brideIntroEn || "",
            brideIntroKm: tplCfg.brideIntroKm || "",
            hostPrefixEn: tplCfg.hostPrefixEn || "",
            hostPrefixKm: tplCfg.hostPrefixKm || "",
            hideCoverName: false,
            subtitleEn: tplCfg.subtitleEn || "Cordially Invited",
            subtitleKm: tplCfg.subtitleKm || "សូមគោរពអញ្ជើញ",
            showLunarDate: false,
            hostDetails: "",
            greetingTitleEn: "We are honored to invite you",
            greetingTitleKm: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ",
            greetingEn: tplCfg.greetingEn || catPreset.defaultGreetingEn || "",
            greetingKm: tplCfg.greetingKm || catPreset.defaultGreetingKm || "",
            dressCode: tplCfg.dressCode || "",
            agenda: tplAgenda,
            coverImageUrl: tplCfg.coverImageUrl || tpl?.coverImageUrl || "",
            backgroundImageUrl: tplCfg.backgroundImageUrl || "",
            groomImageUrl: tplCfg.groomImageUrl || "",
            brideImageUrl: tplCfg.brideImageUrl || "",
            contactPhone: tplCfg.contactPhone || "",
            contactTelegram: tplCfg.contactTelegram || "",
            venueMapImageUrl: "",
            mapQrImageUrl: "",
            galleryImages: [],
            galleryLayout: "grid",
            khqrImageUrl: "",
            khqrUsdUrl: "",
            khqrKhrUrl: "",
            musicUrl: tplCfg.musicUrl || "",
            autoplayMusic: true,
            animation: "fade",
            primaryColor: tpl?.previewColor || "",
            accentColor: tpl?.accentColor || "",
            backgroundColor: tpl?.defaultConfigJson?.backgroundColor || "",
            titleTopColor: "",
            titleBottomColor: "",
            shadowColor: "",
            enableShadow: true,
            buttonColor: "",
            bodyTextColor: "",
            guestFrameColor: "",
            showPetals: true,
            animationConfig: {
              openingStyle: "curtain",
              decorativeEffect: "none",
              entranceType: "fadeIn",
              duration: 0.55,
              delay: 0,
              easing: "easeOut",
              trigger: "on-scroll",
              sectionAnimations: {},
            },
            fontFamily: tpl?.fontFamily || catPreset.fonts?.[0] || "Playfair Display",
            sectionOrder: DEFAULT_SECTION_ORDER,
            enabledSections: defaultSections,
            showCountdown: true,
            showGallery: true,
            showRsvp: true,
            isPublished: false,
          });
        }

        setGuests(guestRes.data || []);
        setRsvpData(rsvpRes.data || { rsvps: [], stats: {} });
        setGiftsData(giftRes.data || { gifts: [], summary: {} });
        setExpensesData(expRes.data || { expenses: [], summary: {} });
        setEventMedia(mediaRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadedEventId(eventId);
      }
    },
    [templates]
  );

  useEffect(() => {
    if (selectedEventId) {
      loadEventDetails(selectedEventId);
    }
  }, [selectedEventId, loadEventDetails]);

  const navigateToSection = useCallback(
    (section, eventIdOverride) => {
      if (section === "overview") {
        setSelectedEventId(null);
        navigate("/dashboard");
        return;
      }

      if (EVENT_SCOPED_SECTIONS.has(section)) {
        const targetId = eventIdOverride ?? selectedEventId ?? events[0]?.id ?? null;
        if (targetId) {
          setSelectedEventId(targetId);
          navigate(`/dashboard/${section}/${targetId}`);
        } else {
          setSelectedEventId(null);
          navigate(`/dashboard/${section}`);
        }
        return;
      }

      setSelectedEventId(null);
      navigate(`/dashboard/${section}`);
    },
    [events, navigate, selectedEventId]
  );

  const openEventWorkspace = useCallback(
    (eventId, tab = "invitation") => {
      const section = tab === "invitation" || tab === "studio" ? "invitation-studio" : tab;
      setSelectedEventId(eventId);
      navigate(`/dashboard/${section}/${eventId}`);
    },
    [navigate]
  );

  const handleRenameEvent = async (ev, nextTitle) => {
    const trimmed = String(nextTitle || "").trim();
    if (!trimmed) {
      setError("Event name is required.");
      return false;
    }
    try {
      await apiRequest(`/events/${ev.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: trimmed }),
      });
      setEvents((prev) => prev.map((e) => (e.id === ev.id ? { ...e, title: trimmed } : e)));
      if (selectedEventId === ev.id) {
        setEventEditForm((prev) => ({ ...prev, title: trimmed }));
      }
      showToast("Event name updated.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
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

  const handleCreateEvent = async (wizardData) => {
    try {
      const res = await apiRequest("/events", {
        method: "POST",
        body: JSON.stringify({
          eventTypeId: wizardData.eventTypeId,
          title: wizardData.title,
          titleKm: wizardData.titleKm || undefined,
          hostNames: wizardData.hostNames || undefined,
          eventDate: wizardData.eventDate,
          startTime: wizardData.startTime || undefined,
          endTime: wizardData.endTime || undefined,
          venueName: wizardData.venueName || undefined,
          venueAddress: wizardData.venueAddress || undefined,
        }),
      });

      const createdEvent = res.data;
      const preset = wizardData.category?.presetJson || {};
      const defaultSections = preset.recommendedSections || {
        countdown: true,
        agenda: true,
        dressCode: false,
        gallery: true,
        map: true,
        rsvp: true,
        khqr: false,
      };

      if (wizardData.templateId) {
        const chosenTemplate = templates.find((item) => item.id === wizardData.templateId) || null;
        await apiRequest("/invitations", {
          method: "POST",
          body: JSON.stringify({
            eventId: createdEvent.id,
            templateId: wizardData.templateId,
            language: "BILINGUAL",
            showCountdown: defaultSections.countdown ?? true,
            showGallery: defaultSections.gallery ?? true,
            showRsvp: defaultSections.rsvp ?? true,
            themeOverridesJson: {
              primaryColor: chosenTemplate?.previewColor || "",
              accentColor: chosenTemplate?.accentColor || "",
              backgroundColor: chosenTemplate?.defaultConfigJson?.backgroundColor || "",
              fontFamily: chosenTemplate?.fontFamily || preset.fonts?.[0] || "Playfair Display",
              animation: "fade",
            },
            customDataJson: {
              coupleEn: wizardData.hostNames || wizardData.title,
              coupleKm: wizardData.titleKm || "",
              greetingEn: wizardData.greetingEn || preset.defaultGreetingEn || "",
              greetingKm: wizardData.greetingKm || preset.defaultGreetingKm || "",
              coverImageUrl: chosenTemplate?.coverImageUrl || "",
              enabledSections: defaultSections,
            },
          }),
        }).catch(() => {});
      }

      setEvents((prev) => [createdEvent, ...prev]);
      openEventWorkspace(createdEvent.id, "invitation");
      setShowCreateEvent(false);
      setPreselectedTemplateId("");
      showToast("Event created! Invitation Studio is ready.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveStudio = async (options = {}) => {
    const isEventObj = options && typeof options === "object" && "preventDefault" in options;
    const silent = !isEventObj && Boolean(options?.silent);
    if (!selectedEventId) return false;
    try {
      await apiRequest(`/events/${selectedEventId}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...(eventEditForm.eventTypeId ? { eventTypeId: eventEditForm.eventTypeId } : {}),
          ...(eventEditForm.title ? { title: eventEditForm.title } : {}),
          titleKm: eventEditForm.titleKm || null,
          eventDate: eventEditForm.eventDate,
          startTime: eventEditForm.startTime,
          endTime: eventEditForm.endTime,
          venueName: eventEditForm.venueName,
          venueAddress: eventEditForm.venueAddress,
          mapUrl: eventEditForm.mapUrl || null,
          hostNames: invitationForm.coupleEn || eventEditForm.hostNames,
        }),
      });

      const sections = invitationForm.enabledSections || {};
      const invRes = await apiRequest("/invitations", {
        method: "POST",
        body: JSON.stringify({
          eventId: selectedEventId,
          templateId: invitationForm.templateId || templates[0]?.id,
          ...(invitationForm.slug ? { slug: invitationForm.slug } : {}),
          language: invitationForm.language,
          musicUrl: invitationForm.musicUrl || null,
          showCountdown: sections.countdown ?? invitationForm.showCountdown ?? true,
          showGallery: sections.gallery ?? invitationForm.showGallery ?? true,
          showRsvp: sections.rsvp ?? invitationForm.showRsvp ?? true,
          themeOverridesJson: {
            primaryColor: invitationForm.primaryColor,
            accentColor: invitationForm.accentColor,
            backgroundColor: invitationForm.backgroundColor,
            titleTopColor: invitationForm.titleTopColor,
            titleBottomColor: invitationForm.titleBottomColor,
            shadowColor: invitationForm.shadowColor,
            enableShadow: invitationForm.enableShadow,
            buttonColor: invitationForm.buttonColor,
            bodyTextColor: invitationForm.bodyTextColor,
            guestFrameColor: invitationForm.guestFrameColor,
            showPetals: invitationForm.showPetals,
            animationConfig: invitationForm.animationConfig,
            fontFamily: invitationForm.fontFamily,
            animation: invitationForm.animation || "fade",
          },
          customDataJson: {
            coupleEn: invitationForm.coupleEn,
            coupleKm: invitationForm.coupleKm,
            groomNameEn: invitationForm.groomNameEn || "",
            groomNameKm: invitationForm.groomNameKm || "",
            brideNameEn: invitationForm.brideNameEn || "",
            brideNameKm: invitationForm.brideNameKm || "",
            groomParentsEn: invitationForm.groomParentsEn || "",
            groomParentsKm: invitationForm.groomParentsKm || "",
            brideParentsEn: invitationForm.brideParentsEn || "",
            brideParentsKm: invitationForm.brideParentsKm || "",
            groomIntroEn: invitationForm.groomIntroEn || "",
            groomIntroKm: invitationForm.groomIntroKm || "",
            brideIntroEn: invitationForm.brideIntroEn || "",
            brideIntroKm: invitationForm.brideIntroKm || "",
            hostPrefixEn: invitationForm.hostPrefixEn,
            hostPrefixKm: invitationForm.hostPrefixKm,
            hideCoverName: invitationForm.hideCoverName,
            subtitleEn: invitationForm.subtitleEn,
            subtitleKm: invitationForm.subtitleKm,
            showLunarDate: invitationForm.showLunarDate,
            hostDetails: invitationForm.hostDetails,
            greetingTitleEn: invitationForm.greetingTitleEn,
            greetingTitleKm: invitationForm.greetingTitleKm,
            greetingEn: invitationForm.greetingEn,
            greetingKm: invitationForm.greetingKm,
            dressCode: invitationForm.dressCode,
            agenda: invitationForm.agenda || [],
            coverImageUrl: invitationForm.coverImageUrl || "",
            backgroundImageUrl: invitationForm.backgroundImageUrl || "",
            groomImageUrl: invitationForm.groomImageUrl || "",
            brideImageUrl: invitationForm.brideImageUrl || "",
            contactPhone: invitationForm.contactPhone || "",
            contactTelegram: invitationForm.contactTelegram || "",
            venueMapImageUrl: invitationForm.venueMapImageUrl || "",
            mapQrImageUrl: invitationForm.mapQrImageUrl || "",
            galleryImages: invitationForm.galleryImages || [],
            galleryLayout: invitationForm.galleryLayout || "grid",
            khqrImageUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
            khqrUsdUrl: invitationForm.khqrUsdUrl || "",
            khqrKhrUrl: invitationForm.khqrKhrUrl || "",
            autoplayMusic: invitationForm.autoplayMusic ?? true,
            sectionOrder: invitationForm.sectionOrder || DEFAULT_SECTION_ORDER,
            enabledSections: sections,
          },
        }),
      });

      setInvitationForm((prev) => ({
        ...prev,
        id: invRes.data.id,
        slug: invRes.data.slug,
        isPublished: invRes.data.isPublished,
      }));
      if (!silent) {
        showToast("Event & invitation saved.");
        loadInitialData();
      }
      return true;
    } catch (err) {
      if (!silent) {
        setError(err.message);
      }
      return false;
    }
  };

  const handleUploadMedia = async (file, purpose = "GALLERY") => {
    if (!selectedEventId || !file) return null;
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("eventId", selectedEventId);
      formData.append("purpose", purpose);
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/media/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "Upload failed");
      }
      setEventMedia((prev) => [json.data, ...prev]);
      showToast("Media uploaded.");
      return json.data;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    try {
      await apiRequest(`/media/${mediaId}`, { method: "DELETE" });
      setEventMedia((prev) => prev.filter((m) => m.id !== mediaId));
      showToast("Media removed.");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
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
          phone: guestPayload.phone ?? null,
          email: guestPayload.email ?? null,
          groupName: guestPayload.groupName ?? null,
          ...(guestPayload.side ? { side: guestPayload.side } : {}),
          ...(guestPayload.maxSeats !== undefined ? { maxSeats: guestPayload.maxSeats } : {}),
          notes: guestPayload.notes ?? null,
          ...(guestPayload.rsvpStatus ? { rsvpStatus: guestPayload.rsvpStatus } : {}),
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
    const targetEventId = expensePayload.eventId || selectedEventId;
    try {
      await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify({ ...expensePayload, eventId: targetEventId }),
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
      const payload = {
        title: expensePayload.title,
        category: expensePayload.category,
        amount: expensePayload.amount,
        paidAmount: expensePayload.paidAmount === "" ? 0 : expensePayload.paidAmount,
        notes: expensePayload.notes || null,
      };
      if (expensePayload.eventId) {
        payload.eventId = expensePayload.eventId;
      }
      await apiRequest(`/expenses/${expenseId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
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

  const value = {
    t,
    language,
    setLanguage,
    events,
    eventTypes,
    templates,
    payments,
    activityFeed,
    selectedEventId,
    setSelectedEventId,
    loadedEventId,
    selectedEvent,
    loading,
    toast,
    showToast,
    dismissToast,
    error,
    setError,
    showCreateEvent,
    setShowCreateEvent,
    preselectedTemplateId,
    setPreselectedTemplateId,
    openCreateEventWithTemplate,
    deleteConfirmEvent,
    setDeleteConfirmEvent,
    newEvent,
    setNewEvent,
    invitationForm,
    setInvitationForm,
    eventEditForm,
    setEventEditForm,
    guests,
    rsvpData,
    giftsData,
    expensesData,
    eventMedia,
    copiedSlug,
    loadInitialData,
    loadEventDetails,
    navigateToSection,
    openEventWorkspace,
    handleRenameEvent,
    handleArchiveEvent,
    handleDeleteEvent,
    handleCreateEvent,
    handleSaveStudio,
    handleUploadMedia,
    handleDeleteMedia,
    handleTogglePublish,
    handleAddGuest,
    handleUpdateGuest,
    handleDeleteGuest,
    handleExportCsv,
    handleAddGift,
    handleUpdateGift,
    handleDeleteGift,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
    handleCopyUrl,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return ctx;
}
