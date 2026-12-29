import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  Gift,
  Globe,
  GripVertical,
  Image as ImageIcon,
  ListChecks,
  MapPin,
  Maximize2,
  MessageSquare,
  Minus,
  Monitor,
  Music,
  Palette,
  Play,
  Plus,
  QrCode,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  DECORATIVE_ANIMATIONS,
  ENTRANCE_ANIMATIONS,
  OPENING_ANIMATIONS,
} from "../animations/invitationAnimations";
import InvitationRenderer, { DEFAULT_SECTION_ORDER } from "../invitation/InvitationRenderer";
import { sampleEmeraldPalaceData } from "../templates/emerald-palace/emeraldPalaceCopy";
import { sampleRoyalAngkorData } from "../templates/royal-angkor/royalAngkorCopy";
import { sampleRoyalLavenderData } from "../templates/royal-lavender/royalLavenderCopy";
import { sampleScratchOfLoveData } from "../templates/scratch-of-love/scratchOfLoveCopy";
import { sampleTrifoldCardData } from "../templates/wedding-trifold-card/trifoldCardCopy";

const EmeraldPalaceTemplate = lazy(() =>
  import("../templates/emerald-palace/EmeraldPalaceTemplate")
);
const RoyalAngkorTemplate = lazy(() =>
  import("../templates/royal-angkor/RoyalAngkorTemplate")
);
const RoyalLavenderTemplate = lazy(() =>
  import("../templates/royal-lavender/RoyalLavenderTemplate")
);
const ScratchOfLoveTemplate = lazy(() =>
  import("../templates/scratch-of-love/ScratchOfLoveTemplate")
);
const TrifoldCardTemplate = lazy(() =>
  import("../templates/wedding-trifold-card/TrifoldCardTemplate")
);
import EventTypePicker from "./EventTypePicker";
import QRCodeCard from "./QRCodeCard";

const SECTION_OPTIONS = [
  { key: "countdown", label: "Countdown" },
  { key: "agenda", label: "Agenda" },
  { key: "dressCode", label: "Dress Code" },
  { key: "gallery", label: "Photo Gallery" },
  { key: "map", label: "Map & Location" },
  { key: "rsvp", label: "Guest RSVP" },
  { key: "khqr", label: "KHQR Gift" },
];

const SECTION_LABELS = {
  cover: "Cover",
  titleDate: "Title & Date",
  host: "Host Info",
  message: "Message",
  agenda: "Agenda",
  dressCode: "Dress Code",
  location: "Location & Map",
  gallery: "Gallery",
  khqr: "KHQR Gift",
  wishes: "Wishes & RSVP",
  footer: "Footer",
};

const STUDIO_LABEL = "mb-1 block text-xs font-semibold text-[#344054]";
const STUDIO_INPUT =
  "w-full min-w-0 rounded-[10px] border border-[#D0D5DD] bg-white px-3 py-2 text-[13px] text-[#191919] placeholder:text-[#98A2B3] transition focus:border-[#E52D43] focus:outline-none focus:ring-2 focus:ring-[#E52D43]/15";

function StudioAccordion({ title, children }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-center gap-2.5 border-b border-[#EAECF0] bg-[#F7F8FA]/70 px-4 py-3 text-sm font-bold text-[#191919]">
        <span className="h-3.5 w-[3px] shrink-0 rounded-full bg-[#E52D43]" aria-hidden="true" />
        <span className="truncate">{title}</span>
      </div>
      <div className="min-w-0 space-y-4 overflow-x-hidden p-4">{children}</div>
    </div>
  );
}

function ImageUploadSlot({ label, imageUrl, uploading, onUpload, onRemove, onPreview }) {
  return (
    <div className="space-y-2 rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 p-2.5">
      <p className="text-[11px] font-semibold text-[#344054]">{label}</p>
      <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#EAECF0] bg-white">
        {imageUrl ? (
          <button
            type="button"
            onClick={() => onPreview?.(imageUrl, label, onRemove)}
            title={`View full ${label}`}
            className="group relative h-full w-full cursor-zoom-in focus:outline-none"
          >
            <img
              src={imageUrl}
              alt={label}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
            />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
              <Maximize2 size={16} />
            </span>
          </button>
        ) : (
          <span className="text-[11px] text-[#667085]">No image</span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white py-1.5 text-[11px] font-semibold text-[#C91F35] hover:bg-[#FFF0F1]">
          <Upload size={12} />
          <span>{uploading ? "Uploading..." : imageUrl ? "Replace" : "Upload"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
        </label>
        {imageUrl && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label}`}
            className="grid size-7 place-items-center rounded-lg bg-rose-500 text-white hover:bg-rose-600"
          >
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

const DEMO_TEMPLATE_SLUGS = new Set([
  "emerald-palace",
  "royal-angkor",
  "royal-lavender",
  "scratch-of-love",
  "wedding-trifold-card",
]);

function InvitationStudioPanel({
  event,
  templates = [],
  eventTypes = [],
  invitationForm,
  setInvitationForm,
  eventEditForm,
  setEventEditForm,
  eventMedia = [],
  rsvpData = { rsvps: [] },
  onSaveStudio,
  onTogglePublish,
  onUploadMedia,
  onDeleteMedia,
  savingStudio,
  publicUrl,
  onCopy,
  copied,
}) {
  const [previewDevice, setPreviewDevice] = useState("mobile");
  const [previewLang, setPreviewLang] = useState("km");
  const [previewStage, setPreviewStage] = useState("cover");
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [uploadingPurpose, setUploadingPurpose] = useState("");
  const [agendaDraft, setAgendaDraft] = useState({ time: "", title: "" });
  const [dragAgendaIdx, setDragAgendaIdx] = useState(null);
  const [dragOverAgendaIdx, setDragOverAgendaIdx] = useState(null);
  const [activeSectionKey, setActiveSectionKey] = useState("");
  const [lightboxImage, setLightboxImage] = useState(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState("idle");
  const lastSavedSnapshotRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const [openAccordion, setOpenAccordion] = useState("template");
  const [mobileStudioView, setMobileStudioView] = useState("editor");
  const [previewZoom, setPreviewZoom] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const previewScrollRef = useRef(null);

  // Real-time Undo / Redo history stack across invitation & event forms
  const historyRef = useRef({ past: [], future: [], lastSnapshot: null, applying: false });
  const [, forceHistoryTick] = useState(0);
  const bumpHistory = useCallback(() => forceHistoryTick((n) => n + 1), []);

  useEffect(() => {
    const serialized = JSON.stringify({
      invitationForm,
      eventEditForm,
    });
    const h = historyRef.current;

    if (h.applying) {
      h.applying = false;
      h.lastSnapshot = serialized;
      return;
    }

    if (h.lastSnapshot === null) {
      h.lastSnapshot = serialized;
      return;
    }

    if (serialized === h.lastSnapshot) return;

    const timer = setTimeout(() => {
      const current = historyRef.current;
      if (current.lastSnapshot && current.lastSnapshot !== serialized) {
        current.past.push(current.lastSnapshot);
        if (current.past.length > 40) current.past.shift();
        current.future = [];
        current.lastSnapshot = serialized;
        bumpHistory();
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [invitationForm, eventEditForm, bumpHistory]);

  const canUndo = historyRef.current.past.length > 0;
  const canRedo = historyRef.current.future.length > 0;

  const handleUndo = useCallback(() => {
    const h = historyRef.current;
    if (h.past.length === 0) return;
    const prevRaw = h.past.pop();
    if (h.lastSnapshot) h.future.push(h.lastSnapshot);
    h.applying = true;
    const parsed = JSON.parse(prevRaw);
    setInvitationForm(parsed.invitationForm);
    setEventEditForm(parsed.eventEditForm);
    bumpHistory();
  }, [setInvitationForm, setEventEditForm, bumpHistory]);

  const handleRedo = useCallback(() => {
    const h = historyRef.current;
    if (h.future.length === 0) return;
    const nextRaw = h.future.pop();
    if (h.lastSnapshot) h.past.push(h.lastSnapshot);
    h.applying = true;
    const parsed = JSON.parse(nextRaw);
    setInvitationForm(parsed.invitationForm);
    setEventEditForm(parsed.eventEditForm);
    bumpHistory();
  }, [setInvitationForm, setEventEditForm, bumpHistory]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const isMod = e.ctrlKey || e.metaKey;
      if (!isMod) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const animConfig = invitationForm.animationConfig || {
    openingStyle: "curtain",
    decorativeEffect: "none",
    entranceType: "fadeIn",
    duration: 0.55,
    delay: 0,
    easing: "easeOut",
    trigger: "on-scroll",
    sectionAnimations: {},
  };

  const updateAnimConfig = (patch) => {
    setInvitationForm((f) => ({
      ...f,
      animationConfig: {
        ...(f.animationConfig || animConfig),
        ...patch,
      },
    }));
  };

  const category = useMemo(
    () =>
      eventTypes.find((et) => et.id === (eventEditForm.eventTypeId || event.eventTypeId)) ||
      event.eventType ||
      null,
    [eventTypes, eventEditForm.eventTypeId, event]
  );

  const preset = category?.presetJson || {};
  const palettes = preset.palettes || [];
  const fonts = preset.fonts || [
    "Playfair Display",
    "Cormorant Garamond",
    "Plus Jakarta Sans",
    "Kantumruy Pro",
  ];
  const sampleImages = preset.sampleImages || [];

  const recommendedTemplates = useMemo(() => {
    const rec = category?.recommendedTemplates || [];
    return rec.length > 0 ? rec : templates;
  }, [category, templates]);

  const displayedTemplates = showAllTemplates ? templates : recommendedTemplates;
  const selectedTemplate = invitationForm.templateId
    ? templates.find((t) => t.id === invitationForm.templateId) || null
    : templates[0] || null;

  const enabledSections = invitationForm.enabledSections || {};
  const sectionOrder =
    Array.isArray(invitationForm.sectionOrder) && invitationForm.sectionOrder.length > 0
      ? invitationForm.sectionOrder
      : DEFAULT_SECTION_ORDER;

  const moveSection = (index, direction) => {
    const next = [...sectionOrder];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setInvitationForm((f) => ({ ...f, sectionOrder: next }));
  };

  const jumpToPreviewSection = (key) => {
    setActiveSectionKey(key);
    const el = previewScrollRef.current?.querySelector(`[data-section="${key}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => setActiveSectionKey(""), 1500);
  };

  const currentSaveSnapshot = useMemo(
    () =>
      JSON.stringify({
        eventId: event?.id || null,
        invitationForm,
        eventEditForm,
      }),
    [event?.id, invitationForm, eventEditForm]
  );

  useEffect(() => {
    if (!event?.id || !onSaveStudio) return undefined;

    // Initialize baseline snapshot on mount or when switching events without saving
    if (
      lastSavedSnapshotRef.current === null ||
      lastSavedSnapshotRef.current.eventId !== event.id
    ) {
      lastSavedSnapshotRef.current = { eventId: event.id, data: currentSaveSnapshot };
      setAutoSaveStatus("idle");
      return undefined;
    }

    if (lastSavedSnapshotRef.current.data === currentSaveSnapshot) {
      return undefined;
    }

    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setAutoSaveStatus("pending");

    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaveStatus("saving");
      const ok = await onSaveStudio({ silent: true });
      if (ok !== false) {
        lastSavedSnapshotRef.current = { eventId: event.id, data: currentSaveSnapshot };
        setAutoSaveStatus("saved");
      } else {
        setAutoSaveStatus("error");
      }
    }, 1800);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [currentSaveSnapshot, event?.id, onSaveStudio]);

  const orderedGalleryMedia = useMemo(() => {
    const raw = eventMedia.filter((m) => m.purpose === "GALLERY");
    const savedOrder = Array.isArray(invitationForm.galleryImages)
      ? invitationForm.galleryImages
      : [];
    if (savedOrder.length === 0) return raw;
    const byUrl = new Map(raw.map((m) => [m.url, m]));
    const ordered = [];
    const seen = new Set();
    for (const url of savedOrder) {
      const item = byUrl.get(url);
      if (item && !seen.has(item.url)) {
        ordered.push(item);
        seen.add(item.url);
      }
    }
    for (const item of raw) {
      if (!seen.has(item.url)) {
        ordered.push(item);
        seen.add(item.url);
      }
    }
    return ordered;
  }, [eventMedia, invitationForm.galleryImages]);

  const moveGalleryPhoto = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= orderedGalleryMedia.length) return;
    const next = [...orderedGalleryMedia];
    [next[index], next[target]] = [next[target], next[index]];
    setInvitationForm((f) => ({
      ...f,
      galleryImages: next.map((item) => item.url),
    }));
  };

  const handleUpload = async (e, stateKey, uploadPurpose) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadMedia) return;
    setUploadingPurpose(stateKey);
    try {
      const uploaded = await onUploadMedia(file, uploadPurpose);
      if (!uploaded?.url) return;
      if (stateKey === "COVER") {
        setInvitationForm((f) => ({ ...f, coverImageUrl: uploaded.url }));
      } else if (stateKey === "BACKGROUND") {
        setInvitationForm((f) => ({ ...f, backgroundImageUrl: uploaded.url }));
      } else if (stateKey === "GROOM_PHOTO") {
        setInvitationForm((f) => ({ ...f, groomImageUrl: uploaded.url }));
      } else if (stateKey === "BRIDE_PHOTO") {
        setInvitationForm((f) => ({ ...f, brideImageUrl: uploaded.url }));
      } else if (stateKey === "VENUE_MAP") {
        setInvitationForm((f) => ({ ...f, venueMapImageUrl: uploaded.url }));
      } else if (stateKey === "MAP_QR") {
        setInvitationForm((f) => ({ ...f, mapQrImageUrl: uploaded.url }));
      } else if (stateKey === "KHQR_USD") {
        setInvitationForm((f) => ({
          ...f,
          khqrUsdUrl: uploaded.url,
          khqrImageUrl: uploaded.url,
        }));
      } else if (stateKey === "KHQR_KHR") {
        setInvitationForm((f) => ({ ...f, khqrKhrUrl: uploaded.url }));
      } else if (stateKey === "GALLERY") {
        setInvitationForm((f) => ({
          ...f,
          galleryImages: [...(f.galleryImages || []), uploaded.url],
        }));
      }
    } finally {
      setUploadingPurpose("");
      e.target.value = "";
    }
  };

  const handleAddAgendaItem = () => {
    if (!agendaDraft.time.trim() || !agendaDraft.title.trim()) return;
    setInvitationForm((f) => ({
      ...f,
      agenda: [...(f.agenda || []), { time: agendaDraft.time.trim(), title: agendaDraft.title.trim() }],
    }));
    setAgendaDraft({ time: "", title: "" });
  };

  const reorderAgendaItems = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    setInvitationForm((f) => {
      const list = [...(f.agenda || [])];
      if (fromIdx < 0 || fromIdx >= list.length || toIdx < 0 || toIdx >= list.length) return f;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...f, agenda: list };
    });
  };

  const toggleSection = (key) => {
    setInvitationForm((f) => ({
      ...f,
      enabledSections: {
        ...(f.enabledSections || {}),
        [key]: !(f.enabledSections || {})[key],
      },
      ...(key === "rsvp" ? { showRsvp: !(f.enabledSections || {})[key] } : {}),
      ...(key === "gallery" ? { showGallery: !(f.enabledSections || {})[key] } : {}),
      ...(key === "countdown" ? { showCountdown: !(f.enabledSections || {})[key] } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveStudio();
  };

  return (
    <div className="space-y-3">
      {/* Mobile-only Editor / Preview Toggle */}
      <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[#EAECF0] bg-white px-3.5 py-2.5 lg:hidden">
        <span className="truncate text-sm font-bold text-[#191919]">
          {eventEditForm?.title || event?.title || "Invitation Studio"}
        </span>
        <div className="inline-flex h-8 shrink-0 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMobileStudioView("editor")}
            className={`rounded-md px-3 py-0.5 transition ${
              mobileStudioView === "editor" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobileStudioView("preview")}
            className={`rounded-md px-3 py-0.5 transition ${
              mobileStudioView === "preview" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* 2-Column Studio Workspace */}
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[440px_1fr] xl:grid-cols-[470px_1fr]">
        {/* LEFT PANEL: All Editing Sections */}
        <form
          onSubmit={handleSubmit}
          className={`min-w-0 space-y-3.5 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:pr-1 ${
            mobileStudioView === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Compact Language Card */}
          <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-white px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-[#191919]">
                  {eventEditForm?.title || event?.title || "Invitation Studio"}
                </p>
                <span
                  className={`shrink-0 rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase ${
                    invitationForm.isPublished
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {invitationForm.isPublished ? "Published" : "Draft"}
                </span>
                {autoSaveStatus === "saving" && (
                  <span className="shrink-0 text-[11px] font-medium text-[#667085]">
                    Saving...
                  </span>
                )}
                {autoSaveStatus === "saved" && (
                  <span className="shrink-0 text-[11px] font-medium text-emerald-600">
                    Auto-saved
                  </span>
                )}
                {autoSaveStatus === "pending" && (
                  <span className="shrink-0 text-[11px] font-medium text-amber-600">
                    Unsaved
                  </span>
                )}
                {autoSaveStatus === "error" && (
                  <span className="shrink-0 text-[11px] font-medium text-rose-600">
                    Save failed
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#667085]">
                <span>
                  Editing: {previewLang === "km" ? "ភាសាខ្មែរ" : "English"} ·{" "}
                  <span className="font-medium text-[#344054]">
                    v{event?.invitation?.templateVersion || selectedTemplate?.version || 1} Snapshot
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const snapshot = event?.invitation?.templateSnapshotJson || {};
                    const master = selectedTemplate || {};
                    const base = {
                      ...snapshot,
                      ...master,
                      previewColor: master.previewColor || snapshot.previewColor || "",
                      accentColor: master.accentColor || snapshot.accentColor || "",
                      fontFamily: master.fontFamily || snapshot.fontFamily || "Cormorant Garamond",
                      coverImageUrl: master.coverImageUrl || snapshot.coverImageUrl || "",
                    };
                    setInvitationForm((f) => ({
                      ...f,
                      primaryColor: base.previewColor,
                      accentColor: base.accentColor,
                      backgroundColor: "",
                      titleTopColor: "",
                      titleBottomColor: "",
                      shadowColor: "",
                      buttonColor: "",
                      bodyTextColor: "",
                      guestFrameColor: "",
                      fontFamily: base.fontFamily,
                      animation: "fade",
                      coverImageUrl: base.coverImageUrl,
                      backgroundImageUrl: "",
                    }));
                    setPreviewZoom(1);
                    setPreviewStage("cover");
                    setReplayKey((k) => k + 1);
                    if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0;
                  }}
                  title="Reset design colors, font & cover back to Admin template default (Undo with Ctrl+Z)"
                  className="inline-flex items-center gap-1 rounded-md border border-[#EAECF0] bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#344054] transition hover:border-[#E52D43] hover:bg-[#FFF0F1] hover:text-[#E52D43]"
                >
                  <RotateCcw size={10} />
                  <span>Reset</span>
                </button>
              </div>
              {event?.invitation?.hasTemplateUpdate && (
                <p className="mt-0.5 text-[11px] font-medium text-[#C91F35]">
                  Newer master template available — your saved design stays untouched.
                </p>
              )}
            </div>
            <div className="inline-flex h-8 shrink-0 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewLang("km")}
                className={`rounded-md px-2.5 py-0.5 transition ${
                  previewLang === "km" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
                }`}
              >
                ភាសាខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang("en")}
                className={`rounded-md px-2.5 py-0.5 transition ${
                  previewLang === "en" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
                }`}
              >
                English
              </button>
            </div>
          </div>

        {/* 2. Design, Colors & Cover/Background */}
        <StudioAccordion
          id="design"
          title="Design, Colors & Cover"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          {palettes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {palettes.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() =>
                    setInvitationForm((f) => ({
                      ...f,
                      primaryColor: pal.primary,
                      accentColor: pal.accent,
                      backgroundColor: pal.background || "#F7F8FA",
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-[#191919] hover:border-[#E52D43]"
                >
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: pal.primary }}
                  />
                  <span>{pal.name}</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {[
              { key: "primaryColor", label: "Primary" },
              { key: "accentColor", label: "Accent" },
              { key: "buttonColor", label: "Button" },
              { key: "titleTopColor", label: "Title Top" },
              { key: "bodyTextColor", label: "Body Text" },
              { key: "guestFrameColor", label: "Guest Box" },
            ].map(({ key, label }) => (
              <div key={key} className="rounded-xl border border-[#EAECF0] p-2 text-center">
                <input
                  type="color"
                  value={invitationForm[key] || "#E52D43"}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="mx-auto h-7 w-full cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <p className="mt-1 text-[11px] font-semibold text-[#667085]">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Font Family</label>
              <select
                value={invitationForm.fontFamily || "Playfair Display"}
                onChange={(e) => setInvitationForm((f) => ({ ...f, fontFamily: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                {fonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Animation</label>
              <select
                value={invitationForm.animation || "fade"}
                onChange={(e) => setInvitationForm((f) => ({ ...f, animation: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                <option value="fade">Soft Fade</option>
                <option value="slide">Gentle Slide</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <ImageUploadSlot
              label="Background"
              imageUrl={invitationForm.backgroundImageUrl}
              uploading={uploadingPurpose === "BACKGROUND"}
              onUpload={(e) => handleUpload(e, "BACKGROUND", "COVER")}
              onRemove={() => setInvitationForm((f) => ({ ...f, backgroundImageUrl: "" }))}
              onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
            />
            <ImageUploadSlot
              label="Cover Image"
              imageUrl={invitationForm.coverImageUrl}
              uploading={uploadingPurpose === "COVER"}
              onUpload={(e) => handleUpload(e, "COVER", "COVER")}
              onRemove={() => setInvitationForm((f) => ({ ...f, coverImageUrl: "" }))}
              onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
            />
          </div>
        </StudioAccordion>

        {/* 3. Host, Title & Date */}
        <StudioAccordion
          id="host"
          title="Host, Event Title & Date"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>Event Title (EN)</label>
              <input
                type="text"
                value={eventEditForm.title ?? event.title ?? ""}
                onChange={(e) => setEventEditForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. My Engagement"
                className={STUDIO_INPUT}
              />
            </div>
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>Event Title (KM)</label>
              <input
                type="text"
                value={eventEditForm.titleKm ?? event.titleKm ?? ""}
                onChange={(e) => setEventEditForm((f) => ({ ...f, titleKm: e.target.value }))}
                placeholder="ឧ. ពិធីភ្ជាប់ពាក្យ"
                className={STUDIO_INPUT}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>
                Prefix ({previewLang === "km" ? "ខ្មែរ" : "EN"})
              </label>
              <input
                type="text"
                value={
                  previewLang === "km"
                    ? invitationForm.hostPrefixKm || ""
                    : invitationForm.hostPrefixEn || ""
                }
                onChange={(e) =>
                  setInvitationForm((f) => ({
                    ...f,
                    ...(previewLang === "km"
                      ? { hostPrefixKm: e.target.value }
                      : { hostPrefixEn: e.target.value }),
                  }))
                }
                placeholder={previewLang === "km" ? "កូនស្រី / កូនប្រុស" : "e.g. Wedding of"}
                className={STUDIO_INPUT}
              />
            </div>
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>
                Display Name ({previewLang === "km" ? "ខ្មែរ" : "EN"})
              </label>
              <input
                type="text"
                value={
                  previewLang === "km" ? invitationForm.coupleKm || "" : invitationForm.coupleEn || ""
                }
                onChange={(e) =>
                  setInvitationForm((f) => ({
                    ...f,
                    ...(previewLang === "km"
                      ? { coupleKm: e.target.value }
                      : { coupleEn: e.target.value }),
                  }))
                }
                placeholder={previewLang === "km" ? "ឧ. វិច្ឆិកា & បុប្ផា" : "e.g. Vichea & Bopha"}
                className={STUDIO_INPUT}
              />
            </div>
          </div>

          {(category?.slug === "wedding" || category?.slug === "engagement") && (
            <div className="space-y-3 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA]/80 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#667085]">
                {previewLang === "km" ? "ព័ត៌មានកូនប្រុស កូនស្រី និងឪពុកម្តាយ" : "Couple & Parents"}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ឈ្មោះកូនប្រុស" : "Groom Name"}
                  </label>
                  <input
                    type="text"
                    value={
                      previewLang === "km"
                        ? invitationForm.groomNameKm || ""
                        : invitationForm.groomNameEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { groomNameKm: e.target.value }
                          : { groomNameEn: e.target.value }),
                      }))
                    }
                    placeholder={previewLang === "km" ? "បញ្ចូលឈ្មោះកូនប្រុស" : "Enter groom name"}
                    className={STUDIO_INPUT}
                  />
                </div>
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ឈ្មោះកូនស្រី" : "Bride Name"}
                  </label>
                  <input
                    type="text"
                    value={
                      previewLang === "km"
                        ? invitationForm.brideNameKm || ""
                        : invitationForm.brideNameEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { brideNameKm: e.target.value }
                          : { brideNameEn: e.target.value }),
                      }))
                    }
                    placeholder={previewLang === "km" ? "បញ្ចូលឈ្មោះកូនស្រី" : "Enter bride name"}
                    className={STUDIO_INPUT}
                  />
                </div>
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ឪពុកម្តាយកូនប្រុស" : "Groom Parents"}
                  </label>
                  <textarea
                    rows={2}
                    value={
                      previewLang === "km"
                        ? invitationForm.groomParentsKm || ""
                        : invitationForm.groomParentsEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { groomParentsKm: e.target.value }
                          : { groomParentsEn: e.target.value }),
                      }))
                    }
                    placeholder={
                      previewLang === "km"
                        ? "លោក ...\nលោកស្រី ..."
                        : "Mr. ...\nMrs. ..."
                    }
                    className={`${STUDIO_INPUT} resize-y leading-relaxed`}
                  />
                </div>
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ឪពុកម្តាយកូនស្រី" : "Bride Parents"}
                  </label>
                  <textarea
                    rows={2}
                    value={
                      previewLang === "km"
                        ? invitationForm.brideParentsKm || ""
                        : invitationForm.brideParentsEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { brideParentsKm: e.target.value }
                          : { brideParentsEn: e.target.value }),
                      }))
                    }
                    placeholder={
                      previewLang === "km"
                        ? "លោក ...\nលោកស្រី ..."
                        : "Mr. ...\nMrs. ..."
                    }
                    className={`${STUDIO_INPUT} resize-y leading-relaxed`}
                  />
                </div>
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ប្រវត្តិសង្ខេបកូនប្រុស" : "Groom Bio / Story"}
                  </label>
                  <textarea
                    rows={2}
                    value={
                      previewLang === "km"
                        ? invitationForm.groomIntroKm || ""
                        : invitationForm.groomIntroEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { groomIntroKm: e.target.value }
                          : { groomIntroEn: e.target.value }),
                      }))
                    }
                    placeholder={
                      previewLang === "km"
                        ? sampleEmeraldPalaceData.groomIntroKm
                        : sampleEmeraldPalaceData.groomIntroEn
                    }
                    className={`${STUDIO_INPUT} resize-y leading-relaxed`}
                  />
                </div>
                <div className="min-w-0">
                  <label className={STUDIO_LABEL}>
                    {previewLang === "km" ? "ប្រវត្តិសង្ខេបកូនស្រី" : "Bride Bio / Story"}
                  </label>
                  <textarea
                    rows={2}
                    value={
                      previewLang === "km"
                        ? invitationForm.brideIntroKm || ""
                        : invitationForm.brideIntroEn || ""
                    }
                    onChange={(e) =>
                      setInvitationForm((f) => ({
                        ...f,
                        ...(previewLang === "km"
                          ? { brideIntroKm: e.target.value }
                          : { brideIntroEn: e.target.value }),
                      }))
                    }
                    placeholder={
                      previewLang === "km"
                        ? sampleEmeraldPalaceData.brideIntroKm
                        : sampleEmeraldPalaceData.brideIntroEn
                    }
                    className={`${STUDIO_INPUT} resize-y leading-relaxed`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <ImageUploadSlot
                  label={previewLang === "km" ? "រូបថតកូនប្រុស" : "Groom Photo"}
                  imageUrl={invitationForm.groomImageUrl}
                  uploading={uploadingPurpose === "GROOM_PHOTO"}
                  onUpload={(e) => handleUpload(e, "GROOM_PHOTO", "AVATAR")}
                  onRemove={() => setInvitationForm((f) => ({ ...f, groomImageUrl: "" }))}
                  onPreview={(url, title, removeFn) =>
                    setLightboxImage({ url, label: title, onDelete: removeFn })
                  }
                />
                <ImageUploadSlot
                  label={previewLang === "km" ? "រូបថតកូនស្រី" : "Bride Photo"}
                  imageUrl={invitationForm.brideImageUrl}
                  uploading={uploadingPurpose === "BRIDE_PHOTO"}
                  onUpload={(e) => handleUpload(e, "BRIDE_PHOTO", "AVATAR")}
                  onRemove={() => setInvitationForm((f) => ({ ...f, brideImageUrl: "" }))}
                  onPreview={(url, title, removeFn) =>
                    setLightboxImage({ url, label: title, onDelete: removeFn })
                  }
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.25fr_1fr_1fr]">
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>Event Date</label>
              <input
                type="date"
                value={eventEditForm.eventDate}
                onChange={(e) => setEventEditForm((f) => ({ ...f, eventDate: e.target.value }))}
                className={STUDIO_INPUT}
              />
            </div>
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>Start Time</label>
              <input
                type="text"
                value={eventEditForm.startTime}
                onChange={(e) => setEventEditForm((f) => ({ ...f, startTime: e.target.value }))}
                placeholder="05:00 PM"
                className={STUDIO_INPUT}
              />
            </div>
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>End Time</label>
              <input
                type="text"
                value={eventEditForm.endTime}
                onChange={(e) => setEventEditForm((f) => ({ ...f, endTime: e.target.value }))}
                placeholder="09:30 PM"
                className={STUDIO_INPUT}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 text-xs font-medium text-[#344054]">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAECF0] bg-[#F7F8FA]/70 px-3 py-2 transition hover:border-[#D0D5DD]">
              <input
                type="checkbox"
                checked={invitationForm.hideCoverName ?? false}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, hideCoverName: e.target.checked }))
                }
                className="h-3.5 w-3.5 accent-[#E52D43]"
              />
              <span>Hide Name on Cover</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAECF0] bg-[#F7F8FA]/70 px-3 py-2 transition hover:border-[#D0D5DD]">
              <input
                type="checkbox"
                checked={invitationForm.showLunarDate ?? false}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, showLunarDate: e.target.checked }))
                }
                className="h-3.5 w-3.5 accent-[#E52D43]"
              />
              <span>Khmer Lunar Date</span>
            </label>
          </div>
        </StudioAccordion>

        {/* 4. Message, Dress Code & Agenda */}
        <StudioAccordion
          id="message"
          title="Invitation Message & Agenda"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>
              Message Heading ({previewLang === "km" ? "ខ្មែរ" : "EN"})
            </label>
            <input
              type="text"
              value={
                previewLang === "km"
                  ? invitationForm.greetingTitleKm || ""
                  : invitationForm.greetingTitleEn || ""
              }
              onChange={(e) =>
                setInvitationForm((f) => ({
                  ...f,
                  ...(previewLang === "km"
                    ? { greetingTitleKm: e.target.value }
                    : { greetingTitleEn: e.target.value }),
                }))
              }
              placeholder={previewLang === "km" ? "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ" : "We Cordially Invite You"}
              className={STUDIO_INPUT}
            />
          </div>
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>
              Greeting Message ({previewLang === "km" ? "ខ្មែរ" : "EN"})
            </label>
            <textarea
              rows={3}
              value={
                previewLang === "km"
                  ? invitationForm.greetingKm || ""
                  : invitationForm.greetingEn || ""
              }
              onChange={(e) =>
                setInvitationForm((f) => ({
                  ...f,
                  ...(previewLang === "km"
                    ? { greetingKm: e.target.value }
                    : { greetingEn: e.target.value }),
                }))
              }
              placeholder="Write your invitation message..."
              className={`${STUDIO_INPUT} resize-y leading-relaxed`}
            />
          </div>
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>Dress Code (optional)</label>
            <input
              type="text"
              value={invitationForm.dressCode || ""}
              onChange={(e) => setInvitationForm((f) => ({ ...f, dressCode: e.target.value }))}
              placeholder="e.g. Formal / Pastel Pink & Gold"
              className={STUDIO_INPUT}
            />
          </div>

          <div className="min-w-0 space-y-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA]/80 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#191919]">Agenda</span>
              {(category?.slug === "wedding" || category?.slug === "engagement") && (
                <button
                  type="button"
                  onClick={() =>
                    setInvitationForm((f) => ({
                      ...f,
                      agenda:
                        previewLang === "km"
                          ? [
                              { time: "វេលាម៉ោង ៤:០០ ព្រឹក", title: "ពិធីក្រុងពាលី" },
                              { time: "វេលាម៉ោង ៥:០០ ព្រឹក", title: "ពិធីសំពះពេលា" },
                              { time: "វេលាម៉ោង ៦:៣០ ព្រឹក", title: "ជួបជុំភ្ញៀវកិត្តិយសដើម្បីរៀបចំហែជំនូន" },
                              { time: "វេលាម៉ោង ៧:០០ ព្រឹក", title: "ពិធីហែជំនូន (កំណត់)" },
                              { time: "វេលាម៉ោង ៨:០០ ព្រឹក", title: "ពិធីបំពាក់ចិញ្ចៀន" },
                              { time: "វេលាម៉ោង ៩:០០ ព្រឹក", title: "ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត" },
                              { time: "វេលាម៉ោង ១០:០០ ព្រឹក", title: "ពិធីកាត់សក់បង្កក់សិរី" },
                              { time: "វេលាម៉ោង ៥:៣០ ល្ងាច", title: "ពិសាភោជនាហារពេលល្ងាច" },
                            ]
                          : [
                              { time: "04:00 AM", title: "Krong Pali Ceremony" },
                              { time: "05:00 AM", title: "Morning Blessing" },
                              { time: "06:30 AM", title: "Gathering for Procession" },
                              { time: "07:00 AM", title: "Wedding Procession" },
                              { time: "08:00 AM", title: "Ring Exchange" },
                              { time: "09:00 AM", title: "Monks' Chanting & Blessing" },
                              { time: "10:00 AM", title: "Hair Cutting Ceremony" },
                              { time: "05:30 PM", title: "Evening Banquet" },
                            ],
                    }))
                  }
                  className="text-xs font-semibold text-[#C91F35] hover:underline"
                >
                  + Load Wedding Agenda
                </button>
              )}
            </div>
            <div className="grid min-w-0 grid-cols-[96px_1fr_auto] items-center gap-2">
              <input
                type="text"
                value={agendaDraft.time}
                onChange={(e) => setAgendaDraft((d) => ({ ...d, time: e.target.value }))}
                placeholder="05:00 PM"
                className={STUDIO_INPUT}
              />
              <input
                type="text"
                value={agendaDraft.title}
                onChange={(e) => setAgendaDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="Activity title"
                className={STUDIO_INPUT}
              />
              <button
                type="button"
                onClick={handleAddAgendaItem}
                aria-label="Add agenda item"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E52D43] text-white transition hover:bg-[#C91F35]"
              >
                <Plus size={15} />
              </button>
            </div>
            {(invitationForm.agenda || []).length > 0 && (
              <div className="space-y-1.5 pt-1">
                {(invitationForm.agenda || []).length > 1 && (
                  <p className="text-[11px] text-[#667085]">
                    Drag to reorder or use the arrow buttons.
                  </p>
                )}
                {(invitationForm.agenda || []).map((item, idx) => (
                  <div
                    key={`agenda-row-${idx}`}
                    draggable
                    onDragStart={() => setDragAgendaIdx(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverAgendaIdx !== idx) setDragOverAgendaIdx(idx);
                    }}
                    onDragLeave={() => {
                      if (dragOverAgendaIdx === idx) setDragOverAgendaIdx(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      reorderAgendaItems(dragAgendaIdx, idx);
                      setDragAgendaIdx(null);
                      setDragOverAgendaIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragAgendaIdx(null);
                      setDragOverAgendaIdx(null);
                    }}
                    className={`flex min-w-0 flex-wrap items-center gap-1.5 rounded-lg border bg-white p-1.5 transition sm:flex-nowrap ${
                      dragOverAgendaIdx === idx && dragAgendaIdx !== idx
                        ? "border-[#E52D43] bg-[#FFF0F1]/40 ring-1 ring-[#E52D43]/30"
                        : dragAgendaIdx === idx
                          ? "border-dashed border-[#D0D5DD] opacity-60"
                          : "border-[#EAECF0]"
                    }`}
                  >
                    <span
                      title="Drag to reorder"
                      className="grid size-6 shrink-0 cursor-grab place-items-center rounded-md text-[#98A2B3] hover:bg-[#F7F8FA] hover:text-[#344054] active:cursor-grabbing"
                    >
                      <GripVertical size={13} />
                    </span>
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) => {
                        const val = e.target.value;
                        setInvitationForm((f) => ({
                          ...f,
                          agenda: f.agenda.map((row, i) =>
                            i === idx ? { ...row, time: val } : row
                          ),
                        }));
                      }}
                      placeholder="Time"
                      aria-label={`Agenda time ${idx + 1}`}
                      className="w-[110px] shrink-0 rounded-md border border-[#EAECF0] bg-[#F9FAFB] px-2 py-1.5 text-[11.5px] font-semibold text-[#C91F35] outline-none transition focus:border-[#E52D43] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setInvitationForm((f) => ({
                          ...f,
                          agenda: f.agenda.map((row, i) =>
                            i === idx ? { ...row, title: val } : row
                          ),
                        }));
                      }}
                      placeholder="Activity title"
                      aria-label={`Agenda title ${idx + 1}`}
                      className="min-w-[120px] flex-1 rounded-md border border-[#EAECF0] bg-[#F9FAFB] px-2 py-1.5 text-[11.5px] text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white"
                    />
                    <div className="ml-auto flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => reorderAgendaItems(idx, idx - 1)}
                        aria-label="Move agenda item up"
                        title="Move up"
                        className="grid size-6 place-items-center rounded-md text-[#667085] transition hover:bg-[#F7F8FA] hover:text-[#191919] disabled:opacity-30"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (invitationForm.agenda || []).length - 1}
                        onClick={() => reorderAgendaItems(idx, idx + 1)}
                        aria-label="Move agenda item down"
                        title="Move down"
                        className="grid size-6 place-items-center rounded-md text-[#667085] transition hover:bg-[#F7F8FA] hover:text-[#191919] disabled:opacity-30"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setInvitationForm((f) => ({
                            ...f,
                            agenda: f.agenda.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove agenda item"
                        className="grid size-6 place-items-center rounded-md text-[#667085] transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </StudioAccordion>

        {/* 5. Location & Map */}
        <StudioAccordion
          id="location"
          title="Location & Map"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>Venue Name</label>
            <input
              type="text"
              value={eventEditForm.venueName}
              onChange={(e) => setEventEditForm((f) => ({ ...f, venueName: e.target.value }))}
              placeholder="e.g. Sofitel Phnom Penh Phokeethra"
              className={STUDIO_INPUT}
            />
          </div>
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>Venue Address</label>
            <input
              type="text"
              value={eventEditForm.venueAddress}
              onChange={(e) => setEventEditForm((f) => ({ ...f, venueAddress: e.target.value }))}
              placeholder="Full address"
              className={STUDIO_INPUT}
            />
          </div>
          <div className="min-w-0">
            <label className={STUDIO_LABEL}>Google Maps URL</label>
            <input
              type="url"
              value={eventEditForm.mapUrl || ""}
              onChange={(e) => setEventEditForm((f) => ({ ...f, mapUrl: e.target.value }))}
              placeholder="https://maps.google.com/..."
              className={STUDIO_INPUT}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>
                {previewLang === "km" ? "លេខទូរស័ព្ទទំនាក់ទំនង" : "Contact Phone"}
              </label>
              <input
                type="tel"
                value={invitationForm.contactPhone || ""}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, contactPhone: e.target.value }))
                }
                placeholder="+855 12 345 678"
                className={STUDIO_INPUT}
              />
            </div>
            <div className="min-w-0">
              <label className={STUDIO_LABEL}>
                {previewLang === "km" ? "Telegram (@username ឬ URL)" : "Contact Telegram"}
              </label>
              <input
                type="text"
                value={invitationForm.contactTelegram || ""}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, contactTelegram: e.target.value }))
                }
                placeholder="@your_username"
                className={STUDIO_INPUT}
              />
            </div>
          </div>

          <ImageUploadSlot
            label="Venue Map Image (optional)"
            imageUrl={invitationForm.venueMapImageUrl}
            uploading={uploadingPurpose === "VENUE_MAP"}
            onUpload={(e) => handleUpload(e, "VENUE_MAP", "GALLERY")}
            onRemove={() => setInvitationForm((f) => ({ ...f, venueMapImageUrl: "" }))}
            onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
          />
          <ImageUploadSlot
            label="Map QR Code Image (optional)"
            imageUrl={invitationForm.mapQrImageUrl}
            uploading={uploadingPurpose === "MAP_QR"}
            onUpload={(e) => handleUpload(e, "MAP_QR", "GALLERY")}
            onRemove={() => setInvitationForm((f) => ({ ...f, mapQrImageUrl: "" }))}
            onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
          />
        </StudioAccordion>

        {/* 6. Gallery & KHQR */}
        <StudioAccordion
          id="media"
          title="Gallery & KHQR Gifts"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8FA] px-3 py-2">
            <span className="text-[11px] font-semibold text-[#191919]">
              Gallery ({eventMedia.filter((m) => m.purpose === "GALLERY").length}/6)
            </span>
            <div className="inline-flex rounded-lg border border-[#EAECF0] bg-white p-0.5 text-[11px] font-semibold">
              {["grid", "carousel"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setInvitationForm((f) => ({ ...f, galleryLayout: mode }))}
                  className={`rounded-md px-2.5 py-0.5 capitalize ${
                    (invitationForm.galleryLayout || "grid") === mode
                      ? "bg-[#E52D43] text-white"
                      : "text-[#667085]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#EAECF0] bg-[#F7F8FA] py-2.5 text-xs font-semibold text-[#C91F35]">
            <ImageIcon size={14} />
            <span>{uploadingPurpose === "GALLERY" ? "Uploading..." : "+ Add Gallery Photo"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e, "GALLERY", "GALLERY")}
            />
          </label>

          {orderedGalleryMedia.length > 0 && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-2">
                {orderedGalleryMedia.map((m, idx) => (
                  <div
                    key={m.id}
                    className="group relative overflow-hidden rounded-lg border border-[#EAECF0] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          url: m.url,
                          label: m.fileName || `Gallery Photo #${idx + 1}`,
                          onDelete: () => {
                            onDeleteMedia?.(m.id);
                            setInvitationForm((f) => ({
                              ...f,
                              galleryImages: (f.galleryImages || []).filter((u) => u !== m.url),
                            }));
                          },
                        })
                      }
                      title="View full image"
                      className="relative block h-16 w-full cursor-zoom-in focus:outline-none"
                    >
                      <img
                        src={m.url}
                        alt={m.fileName}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                      />
                      <span
                        className={`absolute left-1 top-1 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          idx % 3 === 0
                            ? "bg-[#E52D43] text-white"
                            : "bg-black/65 text-white"
                        }`}
                      >
                        #{idx + 1}
                        {idx % 3 === 0 ? " Hero" : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteMedia?.(m.id);
                        setInvitationForm((f) => ({
                          ...f,
                          galleryImages: (f.galleryImages || []).filter((u) => u !== m.url),
                        }));
                      }}
                      aria-label="Delete image"
                      className="absolute right-1 top-1 rounded bg-white/90 p-1 text-rose-600 shadow-xs transition hover:bg-rose-50"
                    >
                      <Trash2 size={11} />
                    </button>
                    <div className="flex items-center justify-between border-t border-[#EAECF0] bg-[#F9FAFB] px-1 py-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveGalleryPhoto(idx, -1)}
                        aria-label={`Move photo ${idx + 1} earlier`}
                        className="grid h-5 flex-1 place-items-center rounded text-[11px] font-bold text-[#344054] transition hover:bg-white disabled:opacity-30"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedGalleryMedia.length - 1}
                        onClick={() => moveGalleryPhoto(idx, 1)}
                        aria-label={`Move photo ${idx + 1} later`}
                        className="grid h-5 flex-1 place-items-center rounded text-[11px] font-bold text-[#344054] transition hover:bg-white disabled:opacity-30"
                      >
                        →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10.5px] text-[#667085]">
                Use ← → to reorder live. Photos #1, #4... display as wide Hero shots.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <ImageUploadSlot
              label="KHQR Dollar ($)"
              imageUrl={invitationForm.khqrUsdUrl}
              uploading={uploadingPurpose === "KHQR_USD"}
              onUpload={(e) => handleUpload(e, "KHQR_USD", "KHQR")}
              onRemove={() =>
                setInvitationForm((f) => ({ ...f, khqrUsdUrl: "", khqrImageUrl: "" }))
              }
              onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
            />
            <ImageUploadSlot
              label="KHQR Riel (៛)"
              imageUrl={invitationForm.khqrKhrUrl}
              uploading={uploadingPurpose === "KHQR_KHR"}
              onUpload={(e) => handleUpload(e, "KHQR_KHR", "KHQR")}
              onRemove={() => setInvitationForm((f) => ({ ...f, khqrKhrUrl: "" }))}
              onPreview={(url, title, removeFn) => setLightboxImage({ url, label: title, onDelete: removeFn })}
            />
          </div>

          {sampleImages.length > 0 && (
            <div className="space-y-1 border-t border-[#F7F8FA] pt-2">
              <p className="text-[11px] font-semibold text-[#667085]">
                Sample Inspiration (Examples Only)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {sampleImages.slice(0, 2).map((img, i) => (
                  <div key={`${img.url}-${i}`} className="relative overflow-hidden rounded-lg">
                    <img src={img.url} alt={img.caption} className="h-14 w-full object-cover" />
                    <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] text-white">
                      Sample
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </StudioAccordion>

        {/* 7. Animations & Effects */}
        <StudioAccordion
          id="animations"
          title="Animations & Effects"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Opening Style</label>
              <select
                value={animConfig.openingStyle || "curtain"}
                onChange={(e) => updateAnimConfig({ openingStyle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                {OPENING_ANIMATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Decorative Effect</label>
              <select
                value={animConfig.decorativeEffect || "none"}
                onChange={(e) => updateAnimConfig({ decorativeEffect: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                {DECORATIVE_ANIMATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Entrance</label>
              <select
                value={animConfig.entranceType || "fadeIn"}
                onChange={(e) => updateAnimConfig({ entranceType: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                {ENTRANCE_ANIMATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Trigger</label>
              <select
                value={animConfig.trigger || "on-scroll"}
                onChange={(e) => updateAnimConfig({ trigger: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] bg-white px-2.5 py-2 text-xs"
              >
                <option value="on-scroll">On Scroll</option>
                <option value="on-load">On Page Load</option>
                <option value="on-open">On Open</option>
                <option value="on-click">On Click</option>
                <option value="on-hover">On Hover</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">
                Duration ({animConfig.duration ?? 0.55}s)
              </label>
              <input
                type="range"
                min="0.2"
                max="1.5"
                step="0.05"
                value={animConfig.duration ?? 0.55}
                onChange={(e) => updateAnimConfig({ duration: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">
                Delay ({animConfig.delay ?? 0}s)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={animConfig.delay ?? 0}
                onChange={(e) => updateAnimConfig({ delay: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#667085]">Easing</label>
              <select
                value={animConfig.easing || "easeOut"}
                onChange={(e) => updateAnimConfig({ easing: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#EAECF0] bg-white px-2 py-1 text-[11px]"
              >
                <option value="easeOut">Ease Out</option>
                <option value="easeInOut">Ease In-Out</option>
                <option value="spring">Spring</option>
                <option value="linear">Linear</option>
              </select>
            </div>
          </div>
        </StudioAccordion>

        {/* 8. Music, Enabled Sections & Section Order */}
        <StudioAccordion
          id="sections"
          title="Music, Sections & Order"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#667085]">
              <Music size={12} /> Background Music URL
            </label>
            <input
              type="url"
              value={invitationForm.musicUrl || ""}
              onChange={(e) => setInvitationForm((f) => ({ ...f, musicUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#EAECF0] px-3 py-2 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#191919]">
              <input
                type="checkbox"
                checked={invitationForm.autoplayMusic ?? true}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, autoplayMusic: e.target.checked }))
                }
                className="accent-[#E52D43]"
              />
              <span>Auto-play music on open</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SECTION_OPTIONS.map(({ key, label }) => {
              const active = Boolean(enabledSections[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleSection(key)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    active
                      ? "border-[#E52D43] bg-[#FFF0F1] text-[#C91F35]"
                      : "border-[#EAECF0] bg-white text-[#667085]"
                  }`}
                >
                  {active ? "✓ " : ""}
                  {label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            {sectionOrder.map((key, idx) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-[#EAECF0] px-2.5 py-1 text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => jumpToPreviewSection(key)}
                  className="font-medium text-[#191919] hover:text-[#C91F35]"
                >
                  {idx + 1}. {SECTION_LABELS[key] || key}
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="p-0.5 text-[#667085] disabled:opacity-30"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="p-0.5 text-[#667085] disabled:opacity-30"
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </StudioAccordion>

        <QRCodeCard
          publicUrl={publicUrl}
          slug={invitationForm.slug}
          isPublished={invitationForm.isPublished}
          onCopy={onCopy}
          copied={copied}
        />
      </form>

      {/* PANEL 3: Sticky Live Preview Canvas */}
      <div
        className={`min-w-0 w-full space-y-3 lg:sticky lg:top-20 ${
          mobileStudioView === "editor" ? "hidden lg:block" : "block"
        }`}
      >
        <div className="w-full max-w-full overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(25,25,25,0.03)]">
          {/* Single Compact Preview Header & Controls Row — never wraps on desktop */}
          <div className="flex flex-nowrap items-center justify-between gap-2 overflow-x-auto border-b border-[#EAECF0] px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className="relative mr-0.5 flex size-2 shrink-0"
                title="Live Preview"
                aria-label="Live Preview"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>

              {/* Device Icon Switcher: Mobile / Tablet / Desktop */}
              <div className="inline-flex shrink-0 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  title="Mobile Preview"
                  aria-label="Mobile Preview"
                  className={`grid size-7 place-items-center rounded-md transition ${
                    previewDevice === "mobile"
                      ? "bg-[#191919] text-white"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <Smartphone size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("tablet")}
                  title="Tablet Preview"
                  aria-label="Tablet Preview"
                  className={`grid size-7 place-items-center rounded-md transition ${
                    previewDevice === "tablet"
                      ? "bg-[#191919] text-white"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <Tablet size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  title="Desktop Preview"
                  aria-label="Desktop Preview"
                  className={`grid size-7 place-items-center rounded-md transition ${
                    previewDevice === "desktop"
                      ? "bg-[#191919] text-white"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <Monitor size={13} />
                </button>
              </div>

              {/* Zoom & Fit Controls */}
              <div className="inline-flex h-8 shrink-0 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-0.5 text-xs font-semibold text-[#191919]">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(0.65, Math.round((z - 0.1) * 100) / 100))}
                  title="Zoom out"
                  aria-label="Zoom out"
                  className="grid size-6 place-items-center rounded-md text-[#667085] hover:bg-white hover:text-[#191919]"
                >
                  <Minus size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom(1)}
                  title="Actual Size (100%)"
                  className="min-w-[38px] rounded-md px-1 text-center text-[11px] font-bold hover:bg-white"
                >
                  {Math.round(previewZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(1.25, Math.round((z + 0.1) * 100) / 100))}
                  title="Zoom in"
                  aria-label="Zoom in"
                  className="grid size-6 place-items-center rounded-md text-[#667085] hover:bg-white hover:text-[#191919]"
                >
                  <Plus size={12} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewZoom(previewDevice === "mobile" ? 0.92 : previewDevice === "tablet" ? 0.85 : 1)
                  }
                  title="Fit to Screen"
                  className="ml-0.5 rounded-md border-l border-[#EAECF0] px-1.5 text-[10px] font-semibold text-[#667085] hover:bg-white hover:text-[#191919]"
                >
                  Fit
                </button>
                {previewZoom !== 1 && (
                  <button
                    type="button"
                    onClick={() => setPreviewZoom(1)}
                    title="Reset to 100%"
                    aria-label="Reset zoom"
                    className="grid size-6 place-items-center rounded-md text-[#E52D43] hover:bg-[#FFF0F1]"
                  >
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>

              {/* Undo / Redo */}
              <div className="inline-flex h-8 shrink-0 items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={handleUndo}
                  title="Undo (Ctrl+Z)"
                  aria-label="Undo"
                  className="grid size-7 place-items-center rounded-md text-[#344054] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Undo2 size={13} />
                </button>
                <button
                  type="button"
                  disabled={!canRedo}
                  onClick={handleRedo}
                  title="Redo (Ctrl+Y)"
                  aria-label="Redo"
                  className="grid size-7 place-items-center rounded-md text-[#344054] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Redo2 size={13} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReplayKey((k) => k + 1);
                  previewScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                }}
                title="Play / Replay Animations"
                aria-label="Play Animations"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
              >
                <Play size={12} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setReplayKey((k) => k + 1);
                  setPreviewZoom(1);
                  if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0;
                }}
                title="Reset Preview to First Page (Cover)"
                aria-label="Reset Preview"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
              >
                <RotateCcw size={12} />
              </button>

              <button
                type="button"
                onClick={() => setFullscreenPreview(true)}
                title="Fullscreen Preview"
                aria-label="Fullscreen Preview"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#191919]"
              >
                <Maximize2 size={12} />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!event?.id) return;
                  try {
                    localStorage.setItem(
                      `evora_owner_preview_${event.id}`,
                      JSON.stringify({
                        event: {
                          ...event,
                          title: eventEditForm.title || event.title,
                          titleKm: eventEditForm.titleKm || event.titleKm,
                          eventDate: eventEditForm.eventDate || event.eventDate,
                          startTime: eventEditForm.startTime,
                          endTime: eventEditForm.endTime,
                          venueName: eventEditForm.venueName,
                          venueAddress: eventEditForm.venueAddress,
                          mapUrl: eventEditForm.mapUrl,
                          hostNames: invitationForm.coupleEn || eventEditForm.hostNames,
                        },
                        category,
                        template: selectedTemplate,
                        invitationForm,
                        enabledSections,
                        sectionOrder,
                        galleryMedia: eventMedia.filter((m) => m.purpose === "GALLERY"),
                        wishes: rsvpData?.rsvps || [],
                        language: previewLang,
                      })
                    );
                  } catch {
                    // Proceed even if storage quota is full; preview page falls back to API
                  }
                  window.open(`/dashboard/preview/${event.id}`, "_blank", "noopener,noreferrer");
                }}
                title="Preview Your Actual Invitation"
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
              >
                <ExternalLink size={12} />
                <span>Preview</span>
              </button>
              {invitationForm.isPublished && invitationForm.slug && (
                <Link
                  to={`/i/${invitationForm.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                >
                  <ExternalLink size={12} />
                  <span>Link</span>
                </Link>
              )}
              <button
                type="button"
                disabled={savingStudio}
                onClick={onSaveStudio}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919] hover:bg-white disabled:opacity-60"
              >
                <Save size={12} />
                <span>{savingStudio ? "Saving..." : "Save"}</span>
              </button>
              <button
                type="button"
                onClick={onTogglePublish}
                className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-white transition ${
                  invitationForm.isPublished
                    ? "bg-[#191919] hover:bg-[#344054]"
                    : "bg-[#E52D43] hover:bg-[#C91F35]"
                }`}
              >
                <Globe size={12} />
                <span>{invitationForm.isPublished ? "Unpublish" : "Publish"}</span>
              </button>
            </div>
          </div>

          {/* Preview Canvas */}
          <div className="overflow-x-hidden overflow-y-auto bg-[#F7F8FA] p-2.5 sm:p-4">
            {/* Before Open -> After Open 2-Step Process */}
            <div className="mb-3 flex justify-center">
              <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-2 py-1.5 shadow-2xs sm:gap-2 sm:px-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewStage("cover");
                    if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0;
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold transition sm:gap-2 sm:px-2.5 sm:text-xs ${
                    previewStage === "cover"
                      ? "bg-[#FFF0F1] text-[#E52D43]"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <span
                    className={`grid size-5 place-items-center rounded-full text-[11px] font-bold transition ${
                      previewStage === "cover"
                        ? "bg-[#E52D43] text-white"
                        : "bg-emerald-500 text-white"
                    }`}
                  >
                    {previewStage === "opened" ? "✓" : "1"}
                  </span>
                  <span>{previewLang === "km" ? "មុនពេលបើក" : "Before Open"}</span>
                </button>

                <span
                  aria-hidden="true"
                  className={`h-[2px] w-5 rounded-full transition sm:w-10 ${
                    previewStage === "opened" ? "bg-[#E52D43]" : "bg-[#EAECF0]"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => {
                    setPreviewStage("opened");
                    if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0;
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold transition sm:gap-2 sm:px-2.5 sm:text-xs ${
                    previewStage === "opened"
                      ? "bg-[#FFF0F1] text-[#E52D43]"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <span
                    className={`grid size-5 place-items-center rounded-full text-[11px] font-bold transition ${
                      previewStage === "opened"
                        ? "bg-[#E52D43] text-white"
                        : "bg-[#EAECF0] text-[#667085]"
                    }`}
                  >
                    2
                  </span>
                  <span>{previewLang === "km" ? "ក្រោយពេលបើក" : "After Open"}</span>
                </button>
              </div>
            </div>

            {(() => {
              const PHONE_W = 390;
              const PHONE_H = 844;
              const BEZEL_PAD = 10;
              const OUTER_W = PHONE_W + BEZEL_PAD * 2;
              const OUTER_H = PHONE_H + BEZEL_PAD * 2;
              const mobileScale = Math.round(0.72 * previewZoom * 1000) / 1000;
              const isMobile = previewDevice === "mobile";
              const isTablet = previewDevice === "tablet";

              return (
                <div
                  className="relative mx-auto max-w-full overflow-visible"
                  style={
                    isMobile
                      ? {
                          width: `${Math.round(OUTER_W * mobileScale)}px`,
                          height: `${Math.round(OUTER_H * mobileScale)}px`,
                        }
                      : undefined
                  }
                >
            <div
              className={`origin-top transition-transform duration-200 ${
                isMobile
                  ? "absolute left-1/2 top-0 shrink-0"
                  : isTablet
                    ? "mx-auto w-full max-w-[580px]"
                    : "mx-auto w-full"
              }`}
              style={
                isMobile
                  ? {
                      width: `${OUTER_W}px`,
                      transform: `translateX(-50%) scale(${mobileScale})`,
                    }
                  : { transform: `scale(${previewZoom})` }
              }
            >
              <div
                className={
                  isMobile
                    ? "relative rounded-[48px] bg-[#191919] p-[10px] shadow-[0_24px_60px_rgba(25,25,25,0.22),inset_0_0_0_1.5px_rgba(255,255,255,0.16)]"
                    : isTablet
                      ? "relative rounded-[26px] bg-[#191919] p-[11px] shadow-[0_18px_40px_rgba(25,25,25,0.16),inset_0_0_0_1px_rgba(255,255,255,0.14)]"
                      : "overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white shadow-sm"
                }
              >
                {/* Tablet Camera Dot */}
                {isTablet && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-[4px] size-[4px] -translate-x-1/2 rounded-full bg-[#3A3A40]"
                  />
                )}
                {/* Realistic iPhone hardware side buttons */}
                {isMobile && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[2.5px] top-[90px] h-6 w-[2.5px] rounded-l-sm bg-[#2C2C30]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[2.5px] top-[128px] h-10 w-[2.5px] rounded-l-sm bg-[#2C2C30]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[2.5px] top-[178px] h-10 w-[2.5px] rounded-l-sm bg-[#2C2C30]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-[2.5px] top-[146px] h-14 w-[2.5px] rounded-r-sm bg-[#2C2C30]"
                    />
                  </>
                )}

                <div
                  className={
                    previewDevice === "mobile"
                      ? "flex flex-col overflow-hidden rounded-[32px] bg-white"
                      : previewDevice === "tablet"
                        ? "flex flex-col overflow-hidden rounded-[16px] bg-white"
                        : "bg-white"
                  }
                >
                  {/* iPhone Status Bar + Dynamic Island */}
                  {previewDevice === "mobile" && (
                    <div
                      aria-hidden="true"
                      className="relative flex h-8 shrink-0 items-center justify-between bg-white px-6 pt-0.5 text-[11px] font-semibold text-[#191919]"
                    >
                      <span className="tabular-nums">9:41</span>
                      <span className="absolute left-1/2 top-1.5 h-[20px] w-[78px] -translate-x-1/2 rounded-full bg-[#191919]" />
                      <div className="flex items-center gap-1">
                        <svg width="13" height="9" viewBox="0 0 16 11" fill="currentColor">
                          <rect x="0" y="7" width="3" height="4" rx="0.8" />
                          <rect x="4.3" y="5" width="3" height="6" rx="0.8" />
                          <rect x="8.6" y="2.5" width="3" height="8.5" rx="0.8" />
                          <rect x="12.9" y="0" width="3" height="11" rx="0.8" />
                        </svg>
                        <svg width="12" height="9" viewBox="0 0 15 11" fill="currentColor">
                          <path d="M7.5 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-3.6-2a5.2 5.2 0 0 1 7.2 0l1.2-1.3a7 7 0 0 0-9.6 0L3.9 6.5Zm-2.5-2.6a8.8 8.8 0 0 1 12.2 0L14.8 2.6a10.6 10.6 0 0 0-14.6 0l1.2 1.3Z" />
                        </svg>
                        <span className="relative flex h-[9px] w-[18px] items-center rounded-[2.5px] border border-[#191919]/40 p-[1.5px]">
                          <span className="h-full w-full rounded-[1px] bg-[#191919]" />
                          <span className="absolute -right-[2.5px] h-[4px] w-[1.5px] rounded-r-xs bg-[#191919]/40" />
                        </span>
                      </div>
                    </div>
                  )}

                  <div
                    ref={previewScrollRef}
                    className={`overflow-y-auto ${
                      isMobile
                        ? "h-[792px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        : isTablet
                          ? "h-[calc(100vh-250px)] min-h-[460px] max-h-[620px]"
                          : "max-h-[calc(100vh-230px)] min-h-[480px]"
                    }`}
                  >
                  <div
                    key={`${selectedTemplate?.slug || "default"}-${previewLang}-${previewStage}-${replayKey}`}
                    className={isMobile ? "h-full min-h-full" : undefined}
                  >
                  <Suspense
                    fallback={
                      <div className="flex min-h-[360px] items-center justify-center text-xs font-semibold text-[#667085]">
                        Loading template preview...
                      </div>
                    }
                  >
                  {selectedTemplate?.slug === "emerald-palace" ? (
                    <EmeraldPalaceTemplate
                      embedded
                      initialOpened={previewStage === "opened"}
                      defaultLanguage={previewLang}
                      showCountdown={enabledSections.countdown !== false}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleEmeraldPalaceData,
                        primaryColor: invitationForm.primaryColor || undefined,
                        accentColor: invitationForm.accentColor || undefined,
                        eventTitleEn: eventEditForm.title || event.title || "",
                        eventTitleKm:
                          eventEditForm.titleKm ||
                          event.titleKm ||
                          sampleEmeraldPalaceData.eventTitleKm ||
                          "សិរីមង្គលអាពាហ៍ពិពាហ៍",
                        hostPrefixEn: invitationForm.hostPrefixEn || "",
                        hostPrefixKm: invitationForm.hostPrefixKm || "",
                        coupleEn:
                          invitationForm.coupleEn ||
                          eventEditForm.hostNames ||
                          sampleEmeraldPalaceData.coupleEn,
                        coupleKm:
                          invitationForm.coupleKm || sampleEmeraldPalaceData.coupleKm,
                        groomNameEn:
                          invitationForm.groomNameEn || sampleEmeraldPalaceData.groomNameEn,
                        groomNameKm:
                          invitationForm.groomNameKm || sampleEmeraldPalaceData.groomNameKm,
                        brideNameEn:
                          invitationForm.brideNameEn || sampleEmeraldPalaceData.brideNameEn,
                        brideNameKm:
                          invitationForm.brideNameKm || sampleEmeraldPalaceData.brideNameKm,
                        groomParentsEn:
                          invitationForm.groomParentsEn || sampleEmeraldPalaceData.groomParentsEn,
                        groomParentsKm:
                          invitationForm.groomParentsKm || sampleEmeraldPalaceData.groomParentsKm,
                        brideParentsEn:
                          invitationForm.brideParentsEn || sampleEmeraldPalaceData.brideParentsEn,
                        brideParentsKm:
                          invitationForm.brideParentsKm || sampleEmeraldPalaceData.brideParentsKm,
                        groomIntroEn:
                          invitationForm.groomIntroEn || sampleEmeraldPalaceData.groomIntroEn,
                        groomIntroKm:
                          invitationForm.groomIntroKm || sampleEmeraldPalaceData.groomIntroKm,
                        brideIntroEn:
                          invitationForm.brideIntroEn || sampleEmeraldPalaceData.brideIntroEn,
                        brideIntroKm:
                          invitationForm.brideIntroKm || sampleEmeraldPalaceData.brideIntroKm,
                        eventDate:
                          eventEditForm.eventDate ||
                          event.eventDate ||
                          sampleEmeraldPalaceData.eventDate,
                        messageEn:
                          invitationForm.greetingEn || sampleEmeraldPalaceData.messageEn,
                        messageKm:
                          invitationForm.greetingKm || sampleEmeraldPalaceData.messageKm,
                        venueNameEn:
                          eventEditForm.venueName || sampleEmeraldPalaceData.venueNameEn,
                        venueNameKm:
                          eventEditForm.venueName || sampleEmeraldPalaceData.venueNameKm,
                        venueAddressEn:
                          eventEditForm.venueAddress || sampleEmeraldPalaceData.venueAddressEn,
                        venueAddressKm:
                          eventEditForm.venueAddress || sampleEmeraldPalaceData.venueAddressKm,
                        mapUrl: eventEditForm.mapUrl || sampleEmeraldPalaceData.mapUrl,
                        contactPhone:
                          invitationForm.contactPhone || sampleEmeraldPalaceData.contactPhone,
                        contactTelegram:
                          invitationForm.contactTelegram || sampleEmeraldPalaceData.contactTelegram,
                        mapQrImageUrl: invitationForm.mapQrImageUrl || "",
                        coverImageUrl:
                          invitationForm.coverImageUrl || sampleEmeraldPalaceData.coverImageUrl,
                        groomImageUrl:
                          invitationForm.groomImageUrl || sampleEmeraldPalaceData.groomImageUrl,
                        brideImageUrl:
                          invitationForm.brideImageUrl || sampleEmeraldPalaceData.brideImageUrl,
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleEmeraldPalaceData.schedule,
                        gallery:
                          orderedGalleryMedia.length > 0
                            ? orderedGalleryMedia.map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.fileName,
                              }))
                            : sampleEmeraldPalaceData.gallery,
                        khqrImageUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrKhrUrl: invitationForm.khqrKhrUrl || "",
                        wishes: rsvpData?.rsvps || [],
                      }}
                    />
                  ) : selectedTemplate?.slug === "royal-lavender" ? (
                    <RoyalLavenderTemplate
                      embedded
                      defaultLanguage={previewLang}
                      showCountdown={enabledSections.countdown !== false}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      data={{
                        ...sampleRoyalLavenderData,
                        coupleEn:
                          invitationForm.coupleEn ||
                          eventEditForm.hostNames ||
                          sampleRoyalLavenderData.coupleEn,
                        coupleKm:
                          invitationForm.coupleKm || sampleRoyalLavenderData.coupleKm,
                        groomParentsEn:
                          invitationForm.groomParentsEn || sampleRoyalLavenderData.groomParentsEn,
                        groomParentsKm:
                          invitationForm.groomParentsKm || sampleRoyalLavenderData.groomParentsKm,
                        brideParentsEn:
                          invitationForm.brideParentsEn || sampleRoyalLavenderData.brideParentsEn,
                        brideParentsKm:
                          invitationForm.brideParentsKm || sampleRoyalLavenderData.brideParentsKm,
                        groomIntroEn:
                          invitationForm.groomIntroEn || sampleRoyalLavenderData.groomIntroEn,
                        groomIntroKm:
                          invitationForm.groomIntroKm || sampleRoyalLavenderData.groomIntroKm,
                        brideIntroEn:
                          invitationForm.brideIntroEn || sampleRoyalLavenderData.brideIntroEn,
                        brideIntroKm:
                          invitationForm.brideIntroKm || sampleRoyalLavenderData.brideIntroKm,
                        eventDate:
                          eventEditForm.eventDate ||
                          event.eventDate ||
                          sampleRoyalLavenderData.eventDate,
                        messageEn:
                          invitationForm.greetingEn || sampleRoyalLavenderData.messageEn,
                        messageKm:
                          invitationForm.greetingKm || sampleRoyalLavenderData.messageKm,
                        venueNameEn:
                          eventEditForm.venueName || sampleRoyalLavenderData.venueNameEn,
                        venueNameKm:
                          eventEditForm.venueName || sampleRoyalLavenderData.venueNameKm,
                        venueAddressEn:
                          eventEditForm.venueAddress || sampleRoyalLavenderData.venueAddressEn,
                        venueAddressKm:
                          eventEditForm.venueAddress || sampleRoyalLavenderData.venueAddressKm,
                        mapUrl: eventEditForm.mapUrl || sampleRoyalLavenderData.mapUrl,
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleRoyalLavenderData.schedule,
                        gallery:
                          orderedGalleryMedia.length > 0
                            ? orderedGalleryMedia.map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.fileName,
                              }))
                            : sampleRoyalLavenderData.gallery,
                        khqrImageUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrKhrUrl: invitationForm.khqrKhrUrl || "",
                        wishes: rsvpData?.rsvps || [],
                      }}
                    />
                  ) : selectedTemplate?.slug === "royal-angkor" ? (
                    <RoyalAngkorTemplate
                      embedded
                      initialOpened={previewStage === "opened"}
                      defaultLanguage={previewLang}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleRoyalAngkorData,
                        primaryColor: invitationForm.primaryColor || undefined,
                        accentColor: invitationForm.accentColor || undefined,
                        eventTitleEn: eventEditForm.title || event.title || "",
                        eventTitleKm:
                          eventEditForm.titleKm ||
                          event.titleKm ||
                          sampleEmeraldPalaceData.eventTitleKm ||
                          "សិរីមង្គលអាពាហ៍ពិពាហ៍",
                        hostPrefixEn: invitationForm.hostPrefixEn || "",
                        hostPrefixKm: invitationForm.hostPrefixKm || "",
                        coupleEn:
                          invitationForm.coupleEn ||
                          eventEditForm.hostNames ||
                          sampleRoyalAngkorData.coupleEn,
                        coupleKm:
                          invitationForm.coupleKm || sampleRoyalAngkorData.coupleKm,
                        groomNameEn:
                          invitationForm.groomNameEn || sampleRoyalAngkorData.groomNameEn,
                        groomNameKm:
                          invitationForm.groomNameKm || sampleRoyalAngkorData.groomNameKm,
                        brideNameEn:
                          invitationForm.brideNameEn || sampleRoyalAngkorData.brideNameEn,
                        brideNameKm:
                          invitationForm.brideNameKm || sampleRoyalAngkorData.brideNameKm,
                        groomParentsEn:
                          invitationForm.groomParentsEn || sampleRoyalAngkorData.groomParentsEn,
                        groomParentsKm:
                          invitationForm.groomParentsKm || sampleRoyalAngkorData.groomParentsKm,
                        brideParentsEn:
                          invitationForm.brideParentsEn || sampleRoyalAngkorData.brideParentsEn,
                        brideParentsKm:
                          invitationForm.brideParentsKm || sampleRoyalAngkorData.brideParentsKm,
                        eventDate:
                          eventEditForm.eventDate ||
                          event.eventDate ||
                          sampleRoyalAngkorData.eventDate,
                        startTime: eventEditForm.startTime || sampleRoyalAngkorData.startTime,
                        messageEn:
                          invitationForm.greetingEn || sampleRoyalAngkorData.messageEn,
                        messageKm:
                          invitationForm.greetingKm || sampleRoyalAngkorData.messageKm,
                        venueNameEn:
                          eventEditForm.venueName || sampleRoyalAngkorData.venueNameEn,
                        venueNameKm:
                          eventEditForm.venueName || sampleRoyalAngkorData.venueNameKm,
                        venueAddressEn:
                          eventEditForm.venueAddress || sampleRoyalAngkorData.venueAddressEn,
                        venueAddressKm:
                          eventEditForm.venueAddress || sampleRoyalAngkorData.venueAddressKm,
                        mapUrl: eventEditForm.mapUrl || sampleRoyalAngkorData.mapUrl,
                        coverImageUrl:
                          invitationForm.coverImageUrl || sampleRoyalAngkorData.coverImageUrl,
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleRoyalAngkorData.schedule,
                        gallery:
                          orderedGalleryMedia.length > 0
                            ? orderedGalleryMedia.map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.fileName,
                              }))
                            : sampleRoyalAngkorData.gallery,
                        khqrImageUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrKhrUrl: invitationForm.khqrKhrUrl || "",
                        wishes: rsvpData?.rsvps || [],
                      }}
                    />
                  ) : selectedTemplate?.slug === "scratch-of-love" ? (
                    <ScratchOfLoveTemplate
                      embedded
                      defaultLanguage={previewLang}
                      showCountdown={enabledSections.countdown !== false}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleScratchOfLoveData,
                        coupleEn:
                          invitationForm.coupleEn ||
                          eventEditForm.hostNames ||
                          sampleScratchOfLoveData.coupleEn,
                        coupleKm:
                          invitationForm.coupleKm || sampleScratchOfLoveData.coupleKm,
                        groomNameEn:
                          invitationForm.groomNameEn || sampleScratchOfLoveData.groomNameEn,
                        groomNameKm:
                          invitationForm.groomNameKm || sampleScratchOfLoveData.groomNameKm,
                        brideNameEn:
                          invitationForm.brideNameEn || sampleScratchOfLoveData.brideNameEn,
                        brideNameKm:
                          invitationForm.brideNameKm || sampleScratchOfLoveData.brideNameKm,
                        groomParentsEn:
                          invitationForm.groomParentsEn || sampleScratchOfLoveData.groomParentsEn,
                        groomParentsKm:
                          invitationForm.groomParentsKm || sampleScratchOfLoveData.groomParentsKm,
                        brideParentsEn:
                          invitationForm.brideParentsEn || sampleScratchOfLoveData.brideParentsEn,
                        brideParentsKm:
                          invitationForm.brideParentsKm || sampleScratchOfLoveData.brideParentsKm,
                        eventDate:
                          eventEditForm.eventDate ||
                          event.eventDate ||
                          sampleScratchOfLoveData.eventDate,
                        startTime: eventEditForm.startTime || sampleScratchOfLoveData.startTime,
                        messageEn:
                          invitationForm.greetingEn || sampleScratchOfLoveData.messageEn,
                        messageKm:
                          invitationForm.greetingKm || sampleScratchOfLoveData.messageKm,
                        venueNameEn:
                          eventEditForm.venueName || sampleScratchOfLoveData.venueNameEn,
                        venueNameKm:
                          eventEditForm.venueName || sampleScratchOfLoveData.venueNameKm,
                        venueAddressEn:
                          eventEditForm.venueAddress || sampleScratchOfLoveData.venueAddressEn,
                        venueAddressKm:
                          eventEditForm.venueAddress || sampleScratchOfLoveData.venueAddressKm,
                        mapUrl: eventEditForm.mapUrl || sampleScratchOfLoveData.mapUrl,
                        coverImageUrl:
                          invitationForm.coverImageUrl || sampleScratchOfLoveData.coverImageUrl,
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleScratchOfLoveData.schedule,
                        gallery:
                          orderedGalleryMedia.length > 0
                            ? orderedGalleryMedia.map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.fileName,
                              }))
                            : sampleScratchOfLoveData.gallery,
                        khqrImageUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrKhrUrl: invitationForm.khqrKhrUrl || "",
                        wishes: rsvpData?.rsvps || [],
                      }}
                    />
                  ) : selectedTemplate?.slug === "wedding-trifold-card" ? (
                    <TrifoldCardTemplate
                      embedded
                      defaultLanguage={previewLang}
                      showCountdown={enabledSections.countdown !== false}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleTrifoldCardData,
                        coupleEn:
                          invitationForm.coupleEn ||
                          eventEditForm.hostNames ||
                          sampleTrifoldCardData.coupleEn,
                        coupleKm:
                          invitationForm.coupleKm || sampleTrifoldCardData.coupleKm,
                        groomNameEn:
                          invitationForm.groomNameEn || sampleTrifoldCardData.groomNameEn,
                        groomNameKm:
                          invitationForm.groomNameKm || sampleTrifoldCardData.groomNameKm,
                        brideNameEn:
                          invitationForm.brideNameEn || sampleTrifoldCardData.brideNameEn,
                        brideNameKm:
                          invitationForm.brideNameKm || sampleTrifoldCardData.brideNameKm,
                        groomParentsEn:
                          invitationForm.groomParentsEn || sampleTrifoldCardData.groomParentsEn,
                        groomParentsKm:
                          invitationForm.groomParentsKm || sampleTrifoldCardData.groomParentsKm,
                        brideParentsEn:
                          invitationForm.brideParentsEn || sampleTrifoldCardData.brideParentsEn,
                        brideParentsKm:
                          invitationForm.brideParentsKm || sampleTrifoldCardData.brideParentsKm,
                        eventDate:
                          eventEditForm.eventDate ||
                          event.eventDate ||
                          sampleTrifoldCardData.eventDate,
                        startTime: eventEditForm.startTime || sampleTrifoldCardData.startTime,
                        messageEn:
                          invitationForm.greetingEn || sampleTrifoldCardData.messageEn,
                        messageKm:
                          invitationForm.greetingKm || sampleTrifoldCardData.messageKm,
                        venueNameEn:
                          eventEditForm.venueName || sampleTrifoldCardData.venueNameEn,
                        venueNameKm:
                          eventEditForm.venueName || sampleTrifoldCardData.venueNameKm,
                        venueAddressEn:
                          eventEditForm.venueAddress || sampleTrifoldCardData.venueAddressEn,
                        venueAddressKm:
                          eventEditForm.venueAddress || sampleTrifoldCardData.venueAddressKm,
                        mapUrl: eventEditForm.mapUrl || sampleTrifoldCardData.mapUrl,
                        coverImageUrl:
                          invitationForm.coverImageUrl || sampleTrifoldCardData.coverImageUrl,
                        khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
                        khqrKhrUrl: invitationForm.khqrKhrUrl || "",
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleTrifoldCardData.schedule,
                        gallery:
                          orderedGalleryMedia.length > 0
                            ? orderedGalleryMedia.map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.fileName,
                              }))
                            : sampleTrifoldCardData.gallery,
                        wishes: rsvpData?.rsvps || [],
                      }}
                    />
                  ) : (
                    <InvitationRenderer
                      event={{
                        ...event,
                        title: eventEditForm.title || event.title,
                        titleKm: eventEditForm.titleKm || event.titleKm,
                        eventDate: eventEditForm.eventDate || event.eventDate,
                        startTime: eventEditForm.startTime,
                        endTime: eventEditForm.endTime,
                        venueName: eventEditForm.venueName,
                        venueAddress: eventEditForm.venueAddress,
                        mapUrl: eventEditForm.mapUrl,
                        hostNames: invitationForm.coupleEn || eventEditForm.hostNames,
                      }}
                      category={category}
                      template={selectedTemplate}
                      theme={{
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
                        animationConfig: animConfig,
                        fontFamily: invitationForm.fontFamily,
                        animation: invitationForm.animation,
                      }}
                      customData={{
                        coupleEn: invitationForm.coupleEn,
                        coupleKm: invitationForm.coupleKm,
                        groomNameEn: invitationForm.groomNameEn,
                        groomNameKm: invitationForm.groomNameKm,
                        brideNameEn: invitationForm.brideNameEn,
                        brideNameKm: invitationForm.brideNameKm,
                        groomParentsEn: invitationForm.groomParentsEn,
                        groomParentsKm: invitationForm.groomParentsKm,
                        brideParentsEn: invitationForm.brideParentsEn,
                        brideParentsKm: invitationForm.brideParentsKm,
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
                        agenda: invitationForm.agenda,
                        coverImageUrl: invitationForm.coverImageUrl,
                        backgroundImageUrl: invitationForm.backgroundImageUrl,
                        venueMapImageUrl: invitationForm.venueMapImageUrl,
                        galleryImages: invitationForm.galleryImages,
                        galleryLayout: invitationForm.galleryLayout,
                        khqrImageUrl: invitationForm.khqrImageUrl,
                        khqrUsdUrl: invitationForm.khqrUsdUrl,
                        khqrKhrUrl: invitationForm.khqrKhrUrl,
                        autoplayMusic: invitationForm.autoplayMusic,
                      }}
                      enabledSections={enabledSections}
                      sectionOrder={sectionOrder}
                      galleryMedia={eventMedia.filter((m) => m.purpose === "GALLERY")}
                      wishes={rsvpData?.rsvps || []}
                      musicUrl={invitationForm.musicUrl}
                      language={previewLang}
                      previewMode
                      activeSectionKey={activeSectionKey}
                      onSelectSection={(key) => setActiveSectionKey(key)}
                      replayKey={replayKey}
                    />
                  )}
                  </Suspense>
                  </div>
                </div>

                {/* iPhone Home Indicator */}
                {isMobile && (
                  <div
                    aria-hidden="true"
                    className="flex h-5 shrink-0 items-center justify-center bg-white"
                  >
                    <span className="h-[4px] w-[124px] rounded-full bg-[#191919]" />
                  </div>
                )}
              </div>
              </div>
            </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreenPreview && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#191919]/90 backdrop-blur-xs"
          onClick={() => setFullscreenPreview(false)}
        >
          <div
            className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[#EAECF0]" />
              <span className="text-xs font-semibold">Fullscreen Invitation Preview</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold hover:bg-white/25"
              >
                <Play size={12} /> Replay Animations
              </button>
              <button
                type="button"
                onClick={() => setFullscreenPreview(false)}
                className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-y-auto p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto max-w-2xl overflow-hidden rounded-[12px] bg-white shadow-2xl">
              <InvitationRenderer
                event={{
                  ...event,
                  title: eventEditForm.title || event.title,
                  titleKm: eventEditForm.titleKm || event.titleKm,
                  eventDate: eventEditForm.eventDate || event.eventDate,
                  startTime: eventEditForm.startTime,
                  endTime: eventEditForm.endTime,
                  venueName: eventEditForm.venueName,
                  venueAddress: eventEditForm.venueAddress,
                  mapUrl: eventEditForm.mapUrl,
                  hostNames: invitationForm.coupleEn || eventEditForm.hostNames,
                }}
                category={category}
                template={selectedTemplate}
                theme={{
                  primaryColor: invitationForm.primaryColor,
                  accentColor: invitationForm.accentColor,
                  backgroundColor: invitationForm.backgroundColor,
                  buttonColor: invitationForm.buttonColor,
                  bodyTextColor: invitationForm.bodyTextColor,
                  showPetals: invitationForm.showPetals,
                  animationConfig: animConfig,
                  fontFamily: invitationForm.fontFamily,
                }}
                customData={invitationForm}
                enabledSections={enabledSections}
                sectionOrder={sectionOrder}
                galleryMedia={eventMedia.filter((m) => m.purpose === "GALLERY")}
                wishes={rsvpData?.rsvps || []}
                musicUrl={invitationForm.musicUrl}
                language={previewLang}
                previewMode
                replayKey={replayKey}
              />
            </div>
          </div>
        </div>
      )}

      {/* Full-Size Image Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#191919]/90 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="mb-3 flex w-full max-w-3xl items-center justify-between gap-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate text-sm font-semibold">{lightboxImage.label}</span>
            <div className="flex shrink-0 items-center gap-2">
              {lightboxImage.onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    lightboxImage.onDelete();
                    setLightboxImage(null);
                  }}
                  aria-label="Delete image"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-rose-500 px-3.5 text-xs font-semibold text-white transition hover:bg-rose-600"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close full image preview"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.label}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] rounded-xl bg-white object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export default InvitationStudioPanel;
