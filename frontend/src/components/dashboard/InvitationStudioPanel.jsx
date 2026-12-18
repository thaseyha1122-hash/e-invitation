import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Maximize2,
  Monitor,
  Music,
  Palette,
  Play,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  DECORATIVE_ANIMATIONS,
  ENTRANCE_ANIMATIONS,
  OPENING_ANIMATIONS,
} from "../animations/invitationAnimations";
import InvitationRenderer, { DEFAULT_SECTION_ORDER } from "../invitation/InvitationRenderer";
import EmeraldPalaceTemplate from "../templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../templates/emerald-palace/emeraldPalaceCopy";
import RoyalAngkorTemplate from "../templates/royal-angkor/RoyalAngkorTemplate";
import { sampleRoyalAngkorData } from "../templates/royal-angkor/royalAngkorCopy";
import RoyalLavenderTemplate from "../templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../templates/royal-lavender/royalLavenderCopy";
import ScratchOfLoveTemplate from "../templates/scratch-of-love/ScratchOfLoveTemplate";
import { sampleScratchOfLoveData } from "../templates/scratch-of-love/scratchOfLoveCopy";
import TrifoldCardTemplate from "../templates/wedding-trifold-card/TrifoldCardTemplate";
import { sampleTrifoldCardData } from "../templates/wedding-trifold-card/trifoldCardCopy";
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

function StudioAccordion({ title, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE4F1] bg-white">
      <div className="flex items-center gap-2 border-b border-[#F1ECF6] px-4 py-3 text-xs font-bold text-[#302544]">
        <span className="size-1.5 rounded-full bg-[#8F78A8]" />
        <span>{title}</span>
      </div>
      <div className="space-y-3.5 p-4">{children}</div>
    </div>
  );
}

function ImageUploadSlot({ label, imageUrl, uploading, onUpload, onRemove }) {
  return (
    <div className="space-y-2 rounded-xl border border-[#EAE4F1] bg-[#FAF7FD]/60 p-2.5">
      <p className="text-[11px] font-semibold text-[#5A4B66]">{label}</p>
      <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#D6C7E5] bg-white">
        {imageUrl ? (
          <img src={imageUrl} alt={label} className="h-full w-full object-cover" />
        ) : (
          <span className="text-[10px] text-[#9589A8]">No image</span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#EAE4F1] bg-white py-1.5 text-[11px] font-semibold text-[#76539A] hover:bg-[#F5EFF8]">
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
  const [previewLang, setPreviewLang] = useState("en");
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [uploadingPurpose, setUploadingPurpose] = useState("");
  const [agendaDraft, setAgendaDraft] = useState({ time: "", title: "" });
  const [activeSectionKey, setActiveSectionKey] = useState("");
  const [openAccordion, setOpenAccordion] = useState("design");
  const [previewZoom, setPreviewZoom] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const previewScrollRef = useRef(null);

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
  const selectedTemplate =
    templates.find((t) => t.id === invitationForm.templateId) || templates[0] || null;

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
      } else if (stateKey === "VENUE_MAP") {
        setInvitationForm((f) => ({ ...f, venueMapImageUrl: uploaded.url }));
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
    <div className="grid items-start gap-4 lg:grid-cols-[400px_1fr] xl:grid-cols-[430px_1fr]">
      {/* LEFT PANEL: Scrollable Accordion Studio Editor */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-1"
      >
        {/* Compact Studio Header + Language Toggle */}
        <div className="rounded-2xl border border-[#EAE4F1] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#302544]">Invitation Studio</p>
              <p className="text-[11px] text-[#8C7FA0]">
                Editing: {previewLang === "km" ? "ភាសាខ្មែរ" : "English"}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewLang("km")}
                className={`rounded-lg px-2.5 py-1 ${
                  previewLang === "km" ? "bg-white text-[#302544] shadow-xs" : "text-[#8C7FA0]"
                }`}
              >
                ភាសាខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang("en")}
                className={`rounded-lg px-2.5 py-1 ${
                  previewLang === "en" ? "bg-white text-[#302544] shadow-xs" : "text-[#8C7FA0]"
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {/* 1. Event Type & Template */}
        <StudioAccordion
          id="template"
          title="Event Type & Template"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <EventTypePicker
            eventTypes={eventTypes}
            value={eventEditForm.eventTypeId || event.eventTypeId || ""}
            onChange={(e) => {
              const nextTypeId = e.target.value;
              const nextCat = eventTypes.find((et) => et.id === nextTypeId);
              setEventEditForm((f) => ({ ...f, eventTypeId: nextTypeId }));
              if (nextCat?.recommendedTemplates?.[0]?.id) {
                setInvitationForm((f) => ({
                  ...f,
                  templateId: nextCat.recommendedTemplates[0].id,
                }));
              }
            }}
          />

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-[#8C7FA0]">
                Template ({showAllTemplates ? "All" : "Recommended"})
              </label>
              <button
                type="button"
                onClick={() => setShowAllTemplates((v) => !v)}
                className="text-[11px] font-semibold text-[#76539A] hover:underline"
              >
                {showAllTemplates ? "Recommended" : "Browse All"}
              </button>
            </div>
            <select
              value={invitationForm.templateId}
              onChange={(e) => {
                const nextTplId = e.target.value;
                const nextTpl = templates.find((t) => t.id === nextTplId);
                setInvitationForm((f) => ({
                  ...f,
                  templateId: nextTplId,
                  ...(nextTpl
                    ? {
                        primaryColor: nextTpl.previewColor || f.primaryColor,
                        accentColor: nextTpl.accentColor || f.accentColor,
                        fontFamily: nextTpl.fontFamily || f.fontFamily,
                      }
                    : {}),
                }));
              }}
              className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs text-[#302544] outline-none focus:border-[#8F78A8]"
            >
              {displayedTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.category})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Default Language</label>
              <select
                value={invitationForm.language}
                onChange={(e) => setInvitationForm((f) => ({ ...f, language: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs"
              >
                <option value="BILINGUAL">Khmer &amp; English</option>
                <option value="KM">Khmer Only</option>
                <option value="EN">English Only</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Public Slug</label>
              <input
                type="text"
                value={invitationForm.slug}
                onChange={(e) => setInvitationForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="auto-slug"
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs outline-none focus:border-[#8F78A8]"
              />
            </div>
          </div>
        </StudioAccordion>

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
                      backgroundColor: pal.background || "#FAF7FD",
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE4F1] bg-[#FAF7FD] px-2.5 py-1 text-[11px] font-medium text-[#403747] hover:border-[#8F78A8]"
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
              <div key={key} className="rounded-xl border border-[#EAE4F1] p-2 text-center">
                <input
                  type="color"
                  value={invitationForm[key] || "#8F78A8"}
                  onChange={(e) => setInvitationForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="mx-auto h-7 w-full cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <p className="mt-1 text-[10px] font-semibold text-[#6F627A]">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Font Family</label>
              <select
                value={invitationForm.fontFamily || "Playfair Display"}
                onChange={(e) => setInvitationForm((f) => ({ ...f, fontFamily: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
              >
                {fonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Animation</label>
              <select
                value={invitationForm.animation || "fade"}
                onChange={(e) => setInvitationForm((f) => ({ ...f, animation: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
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
            />
            <ImageUploadSlot
              label="Cover Image"
              imageUrl={invitationForm.coverImageUrl}
              uploading={uploadingPurpose === "COVER"}
              onUpload={(e) => handleUpload(e, "COVER", "COVER")}
              onRemove={() => setInvitationForm((f) => ({ ...f, coverImageUrl: "" }))}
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
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Event Title (EN)</label>
              <input
                type="text"
                value={eventEditForm.title ?? event.title ?? ""}
                onChange={(e) => setEventEditForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Event Title (KM)</label>
              <input
                type="text"
                value={eventEditForm.titleKm ?? event.titleKm ?? ""}
                onChange={(e) => setEventEditForm((f) => ({ ...f, titleKm: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">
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
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">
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
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
              />
            </div>
          </div>

          {(category?.slug === "wedding" || category?.slug === "engagement") && (
            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#FAF7FD] p-3">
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
                placeholder={previewLang === "km" ? "ឈ្មោះកូនប្រុស" : "Groom Name"}
                className="rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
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
                placeholder={previewLang === "km" ? "ឈ្មោះកូនស្រី" : "Bride Name"}
                className="rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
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
                placeholder={previewLang === "km" ? "ឪពុកម្តាយកូនប្រុស" : "Groom Parents"}
                className="rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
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
                placeholder={previewLang === "km" ? "ឪពុកម្តាយកូនស្រី" : "Bride Parents"}
                className="rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              value={eventEditForm.eventDate}
              onChange={(e) => setEventEditForm((f) => ({ ...f, eventDate: e.target.value }))}
              className="rounded-xl border border-[#EAE4F1] px-2.5 py-2 text-xs"
            />
            <input
              type="text"
              value={eventEditForm.startTime}
              onChange={(e) => setEventEditForm((f) => ({ ...f, startTime: e.target.value }))}
              placeholder="05:00 PM"
              className="rounded-xl border border-[#EAE4F1] px-2.5 py-2 text-xs"
            />
            <input
              type="text"
              value={eventEditForm.endTime}
              onChange={(e) => setEventEditForm((f) => ({ ...f, endTime: e.target.value }))}
              placeholder="09:30 PM"
              className="rounded-xl border border-[#EAE4F1] px-2.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#403747]">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={invitationForm.hideCoverName ?? false}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, hideCoverName: e.target.checked }))
                }
                className="accent-[#8F78A8]"
              />
              <span>Hide Name on Cover</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={invitationForm.showLunarDate ?? false}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, showLunarDate: e.target.checked }))
                }
                className="accent-[#8F78A8]"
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
            placeholder="Message Heading"
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />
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
            placeholder="Invitation greeting message..."
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={invitationForm.dressCode || ""}
            onChange={(e) => setInvitationForm((f) => ({ ...f, dressCode: e.target.value }))}
            placeholder="Dress Code (optional)"
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />

          <div className="space-y-2 rounded-xl bg-[#FAF7FD] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#403747]">Agenda</span>
              {(category?.slug === "wedding" || category?.slug === "engagement") && (
                <button
                  type="button"
                  onClick={() =>
                    setInvitationForm((f) => ({
                      ...f,
                      agenda: [
                        { time: "07:00 AM", title: "Morning Procession" },
                        { time: "09:00 AM", title: "Hair Cutting & Blessing" },
                        { time: "05:30 PM", title: "Evening Banquet" },
                      ],
                    }))
                  }
                  className="text-[11px] font-semibold text-[#76539A] hover:underline"
                >
                  + Load Wedding Agenda
                </button>
              )}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={agendaDraft.time}
                onChange={(e) => setAgendaDraft((d) => ({ ...d, time: e.target.value }))}
                placeholder="05:00 PM"
                className="w-24 rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={agendaDraft.title}
                onChange={(e) => setAgendaDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="Activity title"
                className="flex-1 rounded-lg border border-[#EAE4F1] bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddAgendaItem}
                className="rounded-lg bg-[#8F78A8] px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus size={13} />
              </button>
            </div>
            {(invitationForm.agenda || []).map((item, idx) => (
              <div
                key={`${item.time}-${idx}`}
                className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs"
              >
                <span>
                  <strong className="text-[#76539A]">{item.time}</strong> · {item.title}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setInvitationForm((f) => ({
                      ...f,
                      agenda: f.agenda.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-[#9589A8] hover:text-rose-600"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </StudioAccordion>

        {/* 5. Location & Map */}
        <StudioAccordion
          id="location"
          title="Location & Map"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <input
            type="text"
            value={eventEditForm.venueName}
            onChange={(e) => setEventEditForm((f) => ({ ...f, venueName: e.target.value }))}
            placeholder="Venue Name"
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={eventEditForm.venueAddress}
            onChange={(e) => setEventEditForm((f) => ({ ...f, venueAddress: e.target.value }))}
            placeholder="Venue Address"
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={eventEditForm.mapUrl || ""}
            onChange={(e) => setEventEditForm((f) => ({ ...f, mapUrl: e.target.value }))}
            placeholder="Google Maps URL"
            className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
          />
          <ImageUploadSlot
            label="Venue Map Image (optional)"
            imageUrl={invitationForm.venueMapImageUrl}
            uploading={uploadingPurpose === "VENUE_MAP"}
            onUpload={(e) => handleUpload(e, "VENUE_MAP", "GALLERY")}
            onRemove={() => setInvitationForm((f) => ({ ...f, venueMapImageUrl: "" }))}
          />
        </StudioAccordion>

        {/* 6. Gallery & KHQR */}
        <StudioAccordion
          id="media"
          title="Gallery & KHQR Gifts"
          openId={openAccordion}
          onToggle={setOpenAccordion}
        >
          <div className="flex items-center justify-between rounded-xl bg-[#FAF7FD] px-3 py-2">
            <span className="text-[11px] font-semibold text-[#403747]">
              Gallery ({eventMedia.filter((m) => m.purpose === "GALLERY").length}/6)
            </span>
            <div className="inline-flex rounded-lg border border-[#EAE4F1] bg-white p-0.5 text-[11px] font-semibold">
              {["grid", "carousel"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setInvitationForm((f) => ({ ...f, galleryLayout: mode }))}
                  className={`rounded-md px-2.5 py-0.5 capitalize ${
                    (invitationForm.galleryLayout || "grid") === mode
                      ? "bg-[#8F78A8] text-white"
                      : "text-[#6F627A]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C8B5D8] bg-[#FAF7FD] py-2.5 text-xs font-semibold text-[#76539A]">
            <ImageIcon size={14} />
            <span>{uploadingPurpose === "GALLERY" ? "Uploading..." : "+ Add Gallery Photo"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e, "GALLERY", "GALLERY")}
            />
          </label>

          {eventMedia.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {eventMedia.map((m) => (
                <div key={m.id} className="group relative overflow-hidden rounded-lg border">
                  <img src={m.url} alt={m.fileName} className="h-16 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => onDeleteMedia?.(m.id)}
                    className="absolute right-1 top-1 rounded bg-white/90 p-1 text-rose-600 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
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
            />
            <ImageUploadSlot
              label="KHQR Riel (៛)"
              imageUrl={invitationForm.khqrKhrUrl}
              uploading={uploadingPurpose === "KHQR_KHR"}
              onUpload={(e) => handleUpload(e, "KHQR_KHR", "KHQR")}
              onRemove={() => setInvitationForm((f) => ({ ...f, khqrKhrUrl: "" }))}
            />
          </div>

          {sampleImages.length > 0 && (
            <div className="space-y-1 border-t border-[#F1ECF6] pt-2">
              <p className="text-[10px] font-semibold text-[#8C7FA0]">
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
        <StudioAccordion title="Animations & Effects">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Opening Style</label>
              <select
                value={animConfig.openingStyle || "curtain"}
                onChange={(e) => updateAnimConfig({ openingStyle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
              >
                {OPENING_ANIMATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Decorative Effect</label>
              <select
                value={animConfig.decorativeEffect || "none"}
                onChange={(e) => updateAnimConfig({ decorativeEffect: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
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
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Entrance</label>
              <select
                value={animConfig.entranceType || "fadeIn"}
                onChange={(e) => updateAnimConfig({ entranceType: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
              >
                {ENTRANCE_ANIMATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#8C7FA0]">Trigger</label>
              <select
                value={animConfig.trigger || "on-scroll"}
                onChange={(e) => updateAnimConfig({ trigger: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-2.5 py-2 text-xs"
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
              <label className="text-[10px] font-semibold text-[#8C7FA0]">
                Duration ({animConfig.duration ?? 0.55}s)
              </label>
              <input
                type="range"
                min="0.2"
                max="1.5"
                step="0.05"
                value={animConfig.duration ?? 0.55}
                onChange={(e) => updateAnimConfig({ duration: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#8F78A8]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#8C7FA0]">
                Delay ({animConfig.delay ?? 0}s)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={animConfig.delay ?? 0}
                onChange={(e) => updateAnimConfig({ delay: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#8F78A8]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#8C7FA0]">Easing</label>
              <select
                value={animConfig.easing || "easeOut"}
                onChange={(e) => updateAnimConfig({ easing: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#EAE4F1] bg-white px-2 py-1 text-[11px]"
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
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C7FA0]">
              <Music size={12} /> Background Music URL
            </label>
            <input
              type="url"
              value={invitationForm.musicUrl || ""}
              onChange={(e) => setInvitationForm((f) => ({ ...f, musicUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#403747]">
              <input
                type="checkbox"
                checked={invitationForm.autoplayMusic ?? true}
                onChange={(e) =>
                  setInvitationForm((f) => ({ ...f, autoplayMusic: e.target.checked }))
                }
                className="accent-[#8F78A8]"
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
                      ? "border-[#8F78A8] bg-[#F5EFF8] text-[#76539A]"
                      : "border-[#EAE4F1] bg-white text-[#9589A8]"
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
                className="flex items-center justify-between rounded-lg border border-[#EAE4F1] px-2.5 py-1 text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => jumpToPreviewSection(key)}
                  className="font-medium text-[#403747] hover:text-[#76539A]"
                >
                  {idx + 1}. {SECTION_LABELS[key] || key}
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="p-0.5 text-[#8C7FA0] disabled:opacity-30"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="p-0.5 text-[#8C7FA0] disabled:opacity-30"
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

      {/* RIGHT PANEL: Sticky Live Preview Canvas */}
      <div className="space-y-3 lg:sticky lg:top-20">
        <div className="overflow-hidden rounded-2xl border border-[#EAE4F1] bg-white">
          {/* Preview Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1ECF6] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#302544]">Live Demo</span>
              <div className="inline-flex rounded-lg border border-[#EAE4F1] bg-[#FAF7FD] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                    previewDevice === "mobile"
                      ? "bg-white text-[#302544] shadow-xs"
                      : "text-[#9589A8]"
                  }`}
                >
                  <Smartphone size={12} /> Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                    previewDevice === "desktop"
                      ? "bg-white text-[#302544] shadow-xs"
                      : "text-[#9589A8]"
                  }`}
                >
                  <Monitor size={12} /> Desktop
                </button>
              </div>
              <div className="inline-flex rounded-lg border border-[#EAE4F1] bg-[#FAF7FD] p-0.5 text-[11px] font-semibold">
                {[0.85, 1, 1.15].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setPreviewZoom(z)}
                    className={`rounded-md px-2 py-1 ${
                      previewZoom === z ? "bg-white text-[#302544] shadow-xs" : "text-[#9589A8]"
                    }`}
                  >
                    {Math.round(z * 100)}%
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                title="Play / Restart Animations"
                className="inline-flex items-center gap-1 rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] px-2.5 py-1.5 text-[11px] font-semibold text-[#76539A] hover:border-[#C8B5D8]"
              >
                <Play size={11} /> Play
              </button>
              <button
                type="button"
                onClick={() => setFullscreenPreview(true)}
                title="Fullscreen Demo"
                className="inline-flex items-center gap-1 rounded-xl border border-[#EAE4F1] bg-white p-1.5 text-[#403747] hover:bg-[#FAF7FD]"
              >
                <Maximize2 size={12} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {invitationForm.isPublished && invitationForm.slug && (
                <Link
                  to={`/i/${invitationForm.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#EAE4F1] px-3 py-1.5 text-xs font-semibold text-[#403747] hover:bg-[#FAF7FD]"
                >
                  <ExternalLink size={12} /> Open Tab
                </Link>
              )}
              <button
                type="button"
                onClick={onTogglePublish}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  invitationForm.isPublished
                    ? "border-[#EAE4F1] bg-white text-[#302544]"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                <Globe size={13} />
                {invitationForm.isPublished ? "Unpublish" : "Publish"}
              </button>
              <button
                type="submit"
                disabled={savingStudio}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8F78A8] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#7A6295] disabled:opacity-60"
              >
                <Save size={13} />
                {savingStudio ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          {/* Section Jump Bar */}
          <div className="flex flex-wrap gap-1 border-b border-[#F1ECF6] bg-[#FAF7FD]/60 px-4 py-2">
            {["cover", "titleDate", "host", "agenda", "location", "gallery", "khqr", "wishes"].map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => jumpToPreviewSection(key)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                    activeSectionKey === key
                      ? "bg-[#8F78A8] text-white"
                      : "bg-white text-[#76539A] hover:bg-[#EFE7F6]"
                  }`}
                >
                  {SECTION_LABELS[key]}
                </button>
              )
            )}
          </div>

          {/* Preview Canvas */}
          <div className="bg-[#F4EFF8]/70 p-4 sm:p-6">
            <div
              className={`mx-auto origin-top transition-all duration-300 ${
                previewDevice === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
              style={{ transform: `scale(${previewZoom})` }}
            >
              <div className="overflow-hidden rounded-2xl border border-[#EAE4F1] bg-white shadow-sm">
                <div
                  ref={previewScrollRef}
                  className="max-h-[calc(100vh-260px)] min-h-[540px] overflow-y-auto"
                >
                  {selectedTemplate?.slug === "emerald-palace" ? (
                    <EmeraldPalaceTemplate
                      embedded
                      defaultLanguage={previewLang}
                      showCountdown={enabledSections.countdown !== false}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleEmeraldPalaceData,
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
                        coverImageUrl:
                          invitationForm.coverImageUrl || sampleEmeraldPalaceData.coverImageUrl,
                        schedule:
                          (invitationForm.agenda || []).length > 0
                            ? invitationForm.agenda.map((item) => ({
                                time: item.time,
                                titleEn: item.title,
                                titleKm: item.title,
                              }))
                            : sampleEmeraldPalaceData.schedule,
                        gallery:
                          eventMedia.filter((m) => m.purpose === "GALLERY").length > 0
                            ? eventMedia
                                .filter((m) => m.purpose === "GALLERY")
                                .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
                            : sampleEmeraldPalaceData.gallery,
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
                          eventMedia.filter((m) => m.purpose === "GALLERY").length > 0
                            ? eventMedia
                                .filter((m) => m.purpose === "GALLERY")
                                .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
                            : sampleRoyalLavenderData.gallery,
                      }}
                    />
                  ) : selectedTemplate?.slug === "royal-angkor" ? (
                    <RoyalAngkorTemplate
                      embedded
                      defaultLanguage={previewLang}
                      showGallery={enabledSections.gallery !== false}
                      showRsvp={enabledSections.rsvp !== false}
                      musicUrl={invitationForm.musicUrl}
                      autoplayMusic={Boolean(invitationForm.autoplayMusic)}
                      data={{
                        ...sampleRoyalAngkorData,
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
                          eventMedia.filter((m) => m.purpose === "GALLERY").length > 0
                            ? eventMedia
                                .filter((m) => m.purpose === "GALLERY")
                                .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
                            : sampleRoyalAngkorData.gallery,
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
                          eventMedia.filter((m) => m.purpose === "GALLERY").length > 0
                            ? eventMedia
                                .filter((m) => m.purpose === "GALLERY")
                                .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
                            : sampleScratchOfLoveData.gallery,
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
                          eventMedia.filter((m) => m.purpose === "GALLERY").length > 0
                            ? eventMedia
                                .filter((m) => m.purpose === "GALLERY")
                                .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
                            : sampleTrifoldCardData.gallery,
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreenPreview && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#1F172B]/90 backdrop-blur-xs"
          onClick={() => setFullscreenPreview(false)}
        >
          <div
            className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[#C8B5D8]" />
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
            <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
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
    </div>
  );
}

export default InvitationStudioPanel;
