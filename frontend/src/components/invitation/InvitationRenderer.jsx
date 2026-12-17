import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Hand,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquareHeart,
  Music,
  QrCode,
  Send,
  Shirt,
  Sparkles,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatedBlock, DecorativeLayer } from "../animations/invitationAnimations";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";
import { GoldDivider, LavenderSprig } from "../templates/royal-lavender/FloralDecorations";
import TemplateMusicPlayer from "../templates/shared/TemplateMusicPlayer";
import TemplateOpeningOverlay from "../templates/shared/TemplateOpeningOverlay";

export const DEFAULT_SECTION_ORDER = [
  "cover",
  "titleDate",
  "host",
  "message",
  "agenda",
  "dressCode",
  "location",
  "gallery",
  "khqr",
  "wishes",
  "footer",
];

function InvitationRenderer({
  event = {},
  category = null,
  template = null,
  theme = {},
  customData = {},
  enabledSections = {},
  sectionOrder = DEFAULT_SECTION_ORDER,
  galleryMedia = [],
  wishes = [],
  musicUrl = "",
  language = "en",
  previewMode = false,
  guestName = "",
  activeSectionKey = "",
  onSelectSection,
  replayKey = 0,
  onSubmitRsvp,
}) {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [galleryMode, setGalleryMode] = useState(customData.galleryLayout || "grid");
  const [carouselIdx, setCarouselIdx] = useState(0);

  useEffect(() => {
    if (customData.galleryLayout) {
      setGalleryMode(customData.galleryLayout);
    }
  }, [customData.galleryLayout]);
  const [rsvpForm, setRsvpForm] = useState({
    guestName: "",
    phone: "",
    status: "ATTENDING",
    guestCount: 1,
    message: "",
  });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const [opened, setOpened] = useState(Boolean(previewMode));

  const templateSlug = template?.slug || "lavender-promise";
  const isHeritage = templateSlug === "khmer-heritage" || templateSlug === "royal-khmer";
  const isMinimal =
    templateSlug === "lavender-promise" ||
    templateSlug === "golden-hour" ||
    templateSlug === "modern-minimal";
  const isRoyal = templateSlug === "royal-lavender";

  const templateVariant = isHeritage
    ? "royal-khmer"
    : isMinimal
      ? "modern-minimal"
      : "lavender";

  const cardSurfaceClass = isHeritage
    ? "rounded-2xl border-2 border-[#C6A66B]/55 bg-[#FFFDF8]/95 shadow-sm"
    : isMinimal
      ? "rounded-none border-y border-[#E4DCCF] bg-[#FDFBF7]/90 shadow-none"
      : isRoyal
        ? "rounded-3xl border border-[#C8B5D8]/60 bg-white/95 shadow-xs"
        : "rounded-2xl border border-black/5 bg-white/95 shadow-2xs";

  const primary =
    theme.primaryColor ||
    template?.previewColor ||
    (isHeritage ? "#6E1423" : isMinimal ? "#8B6F47" : "#8F78A8");
  const accent = theme.accentColor || template?.accentColor || "#C6A66B";
  const bg =
    theme.backgroundColor ||
    (isHeritage ? "#FCF7EE" : isMinimal ? "#FDFBF7" : "#FAF7FD");
  const fontFamily = theme.fontFamily || template?.fontFamily || "Playfair Display";
  const titleTopColor = theme.titleTopColor || "#fbe0b6";
  const titleBottomColor = theme.titleBottomColor || "#e9a96e";
  const shadowColor = theme.shadowColor || "#7a4a2e";
  const enableShadow = theme.enableShadow !== false;
  const buttonColor = theme.buttonColor || primary;
  const bodyTextColor = theme.bodyTextColor || "#403747";
  const guestFrameColor = theme.guestFrameColor || "rgba(20, 16, 26, 0.55)";
  const showPetals = Boolean(theme.showPetals);
  const titleShadow = enableShadow ? `0 2px 10px ${shadowColor}` : "none";

  const isKm = language === "km";
  const rawName = isKm
    ? customData.coupleKm || event.titleKm || customData.coupleEn || event.title || "Special Event"
    : customData.coupleEn || event.hostNames || event.title || "Special Event";
  const prefix = isKm ? customData.hostPrefixKm : customData.hostPrefixEn;
  const title = prefix ? `${prefix} ${rawName}`.trim() : rawName;

  const eventTitle = isKm
    ? event.titleKm || event.title || title
    : event.title || title;

  const coverSubtitle = isKm
    ? customData.subtitleKm || "សូមគោរពអញ្ជើញ"
    : customData.subtitleEn || "Cordially Invited";

  const greetingHeading = isKm
    ? customData.greetingTitleKm || "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ"
    : customData.greetingTitleEn || "We are honored to invite you";

  const greeting = isKm
    ? customData.greetingKm || category?.presetJson?.defaultGreetingKm || "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមក្នុងកម្មវិធីពិសេសរបស់យើងខ្ញុំ។"
    : customData.greetingEn || category?.presetJson?.defaultGreetingEn || "With joyful hearts, we invite you to celebrate this special occasion with us.";

  const hostLine = isKm
    ? customData.coupleKm || event.hostNames || customData.coupleEn || "ម្ចាស់កម្មវិធី"
    : customData.coupleEn || event.hostNames || "The Hosts";

  const categoryLabel = isKm
    ? category?.nameKm || category?.nameEn || "ពិធីពិសេស"
    : category?.nameEn || "Celebration";

  const sampleMedia = getTemplateSampleMedia(templateSlug);
  const coverImage =
    customData.coverImageUrl ||
    (previewMode ? template?.coverImageUrl || sampleMedia.cover || category?.coverImageUrl : "");

  const agenda = Array.isArray(customData.agenda) ? customData.agenda : [];
  const uploadedPhotos =
    galleryMedia.length > 0
      ? galleryMedia
      : (customData.galleryImages || []).map((url, idx) => ({ id: `g-${idx}`, url, fileName: `Photo ${idx + 1}` }));
  const photos = uploadedPhotos.length > 0 ? uploadedPhotos : previewMode ? sampleMedia.gallery : [];

  const khqrUsd = customData.khqrUsdUrl || customData.khqrImageUrl || "";
  const khqrKhr = customData.khqrKhrUrl || "";

  useEffect(() => {
    if (!event.eventDate) return undefined;
    const targetMs = new Date(event.eventDate).getTime();
    if (Number.isNaN(targetMs)) return undefined;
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
  }, [event.eventDate]);

  const isSectionEnabled = (key) => {
    if (key === "cover" || key === "titleDate" || key === "host" || key === "message" || key === "footer") {
      return true;
    }
    if (key === "agenda") return enabledSections.agenda !== false;
    if (key === "dressCode") return enabledSections.dressCode !== false;
    if (key === "location") return enabledSections.map !== false;
    if (key === "gallery") return enabledSections.gallery !== false;
    if (key === "khqr") return Boolean(enabledSections.khqr);
    if (key === "wishes") return enabledSections.rsvp !== false;
    return true;
  };

  const orderedSections = (Array.isArray(sectionOrder) && sectionOrder.length > 0
    ? sectionOrder
    : DEFAULT_SECTION_ORDER
  ).filter(isSectionEnabled);

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (previewMode) {
      setRsvpSubmitted(true);
      setTimeout(() => setRsvpSubmitted(false), 2500);
      return;
    }
    if (!onSubmitRsvp) return;
    setRsvpSubmitting(true);
    setRsvpError("");
    try {
      await onSubmitRsvp(rsvpForm);
      setRsvpSubmitted(true);
    } catch (err) {
      setRsvpError(err.message || "Could not submit RSVP");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const animConfig = theme.animationConfig || {};
  const defaultEntrance =
    animConfig.entranceType ||
    (theme.animation === "slide" ? "slideUp" : theme.animation === "none" ? "none" : "fadeIn");

  const wrapSection = (key, content) => {
    const highlighted = activeSectionKey === key;
    const secOverride = animConfig.sectionAnimations?.[key] || {};
    const mergedAnim = {
      type: secOverride.type || defaultEntrance,
      duration: secOverride.duration ?? animConfig.duration ?? 0.55,
      delay: secOverride.delay ?? animConfig.delay ?? 0,
      easing: secOverride.easing || animConfig.easing || "easeOut",
      trigger: secOverride.trigger || animConfig.trigger || "on-scroll",
    };
    return (
      <AnimatedBlock
        key={`${key}-${replayKey}`}
        dataSection={key}
        config={mergedAnim}
        onClick={() => onSelectSection?.(key)}
        className={`transition ${
          highlighted ? "ring-2 ring-[#8F78A8] ring-offset-2 rounded-2xl" : ""
        }`}
      >
        {content}
      </AnimatedBlock>
    );
  };

  const renderSection = (key) => {
    switch (key) {
      case "cover":
        return wrapSection(
          "cover",
          <div
            className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden px-5 py-12 text-center"
            style={{
              background: isHeritage
                ? `linear-gradient(180deg, #FBF2E3 0%, ${bg} 100%)`
                : isMinimal
                  ? `linear-gradient(180deg, #F4EFE6 0%, ${bg} 100%)`
                  : `linear-gradient(180deg, #E8DDF5 0%, ${bg} 100%)`,
            }}
          >
            {coverImage && (
              <img
                src={coverImage}
                alt={eventTitle}
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
            )}

            <DecorativeLayer
              effect={animConfig.decorativeEffect || (showPetals ? "fallingPetals" : "none")}
              accentColor={accent}
            />

            {!isMinimal && (
              <>
                <LavenderSprig className="pointer-events-none absolute -left-8 -top-6 size-40 opacity-50 sm:size-48" />
                <LavenderSprig className="pointer-events-none absolute -bottom-6 -right-8 size-40 rotate-180 opacity-50 sm:size-48" />
              </>
            )}

            <div
              className="relative z-10 mx-auto w-full max-w-md rounded-[2rem] border bg-white/90 px-6 py-10 shadow-[0_20px_50px_rgba(64,54,74,0.08)] backdrop-blur-xs sm:px-9 sm:py-12"
              style={{
                borderColor: isHeritage ? "rgba(198,166,107,0.55)" : "rgba(200,182,232,0.65)",
              }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#857B8C]">
                {categoryLabel}
              </p>
              <p className="mt-2 text-xs text-[#857B8C]">{coverSubtitle}</p>

              <GoldDivider />

              <h1
                className="text-2xl font-bold leading-snug sm:text-3xl"
                style={{
                  color: primary,
                  fontFamily: isKm ? '"Moul", "Kantumruy Pro", serif' : undefined,
                }}
              >
                {eventTitle}
              </h1>

              {!customData.hideCoverName && (
                <p className="mt-2 text-base font-semibold text-[#40364A] sm:text-lg">{title}</p>
              )}

              {(guestName || previewMode) && (
                <div
                  className="mx-auto mt-4 inline-block rounded-full border px-4 py-1.5 text-xs font-semibold"
                  style={{
                    borderColor: accent,
                    color: primary,
                    backgroundColor: "rgba(255,252,248,0.9)",
                  }}
                >
                  {guestName || (isKm ? "ភ្ញៀវកិត្តិយស" : "Honored Guest")}
                </div>
              )}

              <p className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F5EFF8] px-4 py-1.5 text-xs font-medium text-[#40364A]">
                <CalendarDays size={13} style={{ color: accent }} />
                <span>
                  {event.eventDate
                    ? new Date(event.eventDate).toLocaleDateString(isKm ? "km-KH" : "en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Date TBD"}
                  {event.startTime ? ` · ${event.startTime}` : ""}
                </span>
              </p>

              {isKm && customData.showLunarDate && (
                <p className="mt-2 text-[11px] text-[#857B8C]">
                  ត្រូវនឹងថ្ងៃចន្ទគតិ · ឆ្នាំម្សាញ់ សប្តស័ក ព.ស.២៥៧០
                </p>
              )}

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => {
                    const next = document.querySelector('[data-section="titleDate"]');
                    next?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-95"
                  style={{ backgroundColor: primary }}
                >
                  <Heart size={13} style={{ color: "#F6D992" }} />
                  <span>{isKm ? "បើកលិខិតអញ្ជើញ" : "View Invitation"}</span>
                </button>
              </div>
            </div>
          </div>
        );

      case "titleDate":
        return wrapSection(
          "titleDate",
          <div className="mx-auto max-w-2xl px-5 pt-7 text-center">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.22em]"
              style={{ color: accent }}
            >
              {isKm ? "កាលបរិច្ឆេទកម្មវិធី" : "Save The Date"}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#302544]">{eventTitle}</h2>
            <p className="mt-1 text-xs text-[#6F627A]">
              {event.eventDate
                ? new Date(event.eventDate).toLocaleDateString(isKm ? "km-KH" : "en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Date TBD"}
              {event.startTime ? ` · ${event.startTime}` : ""}
              {event.endTime ? ` – ${event.endTime}` : ""}
            </p>

            {enabledSections.countdown !== false && (
              <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl border border-black/5 bg-white p-3 shadow-2xs">
                {[
                  { label: isKm ? "ថ្ងៃ" : "Days", val: countdown.days },
                  { label: isKm ? "ម៉ោង" : "Hours", val: countdown.hours },
                  { label: isKm ? "នាទី" : "Mins", val: countdown.minutes },
                  { label: isKm ? "វិនាទី" : "Secs", val: countdown.seconds },
                ].map((u) => (
                  <div key={u.label} className="rounded-xl bg-[#FAF7FD] py-2">
                    <p className="text-lg font-bold" style={{ color: primary }}>
                      {String(u.val).padStart(2, "0")}
                    </p>
                    <p className="text-[10px] font-semibold uppercase text-[#8C7FA0]">{u.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "host": {
        const groomName = isKm
          ? customData.groomNameKm || customData.groomNameEn
          : customData.groomNameEn || customData.groomNameKm;
        const brideName = isKm
          ? customData.brideNameKm || customData.brideNameEn
          : customData.brideNameEn || customData.brideNameKm;
        const groomParents = isKm
          ? customData.groomParentsKm || customData.groomParentsEn
          : customData.groomParentsEn || customData.groomParentsKm;
        const brideParents = isKm
          ? customData.brideParentsKm || customData.brideParentsEn
          : customData.brideParentsEn || customData.brideParentsKm;
        const hasWeddingFamily = Boolean(groomName || brideName || groomParents || brideParents);

        return wrapSection(
          "host",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 text-center ${cardSurfaceClass}`}>
              <div
                className="mx-auto grid size-9 place-items-center rounded-full text-white"
                style={{ backgroundColor: primary }}
              >
                <Users size={15} />
              </div>
              <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8C7FA0]">
                {isKm ? "ម្ចាស់កម្មវិធី" : "Hosted By"}
              </p>

              {hasWeddingFamily ? (
                <div className="mt-3 space-y-4">
                  {(groomParents || brideParents) && (
                    <div className="grid gap-3 border-b border-[#F1ECF6] pb-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-semibold text-[#8C7FA0]">
                          {isKm ? "ឪពុកម្តាយកូនប្រុស" : "Groom's Parents"}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#302544]">
                          {groomParents || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-[#8C7FA0]">
                          {isKm ? "ឪពុកម្តាយកូនស្រី" : "Bride's Parents"}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#302544]">
                          {brideParents || "—"}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#8C7FA0]">
                        {isKm ? "កូនប្រុស" : "Groom"}
                      </p>
                      <p
                        className="text-lg font-bold"
                        style={{
                          color: primary,
                          fontFamily: isKm ? '"Moul", "Kantumruy Pro", serif' : undefined,
                        }}
                      >
                        {groomName || hostLine}
                      </p>
                    </div>
                    <span className="text-base font-serif" style={{ color: accent }}>
                      &amp;
                    </span>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#8C7FA0]">
                        {isKm ? "កូនស្រី" : "Bride"}
                      </p>
                      <p
                        className="text-lg font-bold"
                        style={{
                          color: primary,
                          fontFamily: isKm ? '"Moul", "Kantumruy Pro", serif' : undefined,
                        }}
                      >
                        {brideName || hostLine}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-lg font-semibold text-[#302544]">{hostLine}</p>
              )}

              {customData.hostDetails && (
                <p className="mt-2 text-xs text-[#6F627A]">{customData.hostDetails}</p>
              )}
            </div>
          </div>
        );
      }

      case "message":
        return wrapSection(
          "message",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 text-center ${cardSurfaceClass}`}>
              <Heart size={16} className="mx-auto" style={{ color: accent }} />
              {greetingHeading && (
                <h3 className="mt-2 text-sm font-bold" style={{ color: bodyTextColor }}>
                  {greetingHeading}
                </h3>
              )}
              <p className="mt-2 text-sm leading-relaxed" style={{ color: bodyTextColor }}>
                {greeting}
              </p>
            </div>
          </div>
        );

      case "agenda":
        return wrapSection(
          "agenda",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 ${cardSurfaceClass}`}>
              <div className="mb-3 flex items-center gap-2">
                <Clock size={15} style={{ color: primary }} />
                <h3 className="text-sm font-bold text-[#302544]">
                  {isKm ? "កម្មវិធីពិធី" : "Event Agenda"}
                </h3>
              </div>
              {agenda.length === 0 ? (
                <p className="text-xs italic text-[#9589A8]">
                  {isKm
                    ? "កម្មវិធីលម្អិតនឹងត្រូវបានបង្ហាញនៅទីនេះ។"
                    : "Ceremony schedule items added in the studio will appear here."}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {agenda.map((item, idx) => (
                    <div
                      key={`${item.time}-${idx}`}
                      className="flex items-start gap-3 rounded-xl bg-[#FAF7FD] px-3.5 py-2.5 text-xs"
                    >
                      <span className="shrink-0 font-bold" style={{ color: primary }}>
                        {item.time}
                      </span>
                      <span className="text-[#403747]">{item.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case "dressCode":
        return wrapSection(
          "dressCode",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-2xs">
              <span
                className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                style={{ backgroundColor: accent }}
              >
                <Shirt size={17} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8C7FA0]">
                  {isKm ? "សម្លៀកបំពាក់" : "Dress Code"}
                </p>
                <p className="text-sm font-semibold text-[#302544]">
                  {customData.dressCode ||
                    (isKm ? "សម្លៀកបំពាក់ប្រពៃណី ឬសុភាពរាបសារ" : "Traditional / Formal Attire")}
                </p>
              </div>
            </div>
          </div>
        );

      case "location":
        return wrapSection(
          "location",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 ${cardSurfaceClass}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8C7FA0]">
                    {isKm ? "ទីតាំងកម្មវិធី" : "Location & Map"}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#302544]">
                    {event.venueName || "Venue TBD"}
                  </h3>
                  {event.venueAddress && (
                    <p className="mt-0.5 text-xs text-[#6F627A]">{event.venueAddress}</p>
                  )}
                </div>
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                  style={{ backgroundColor: primary }}
                >
                  <MapPin size={17} />
                </span>
              </div>
              {customData.venueMapImageUrl && (
                <img
                  src={customData.venueMapImageUrl}
                  alt="Venue Map"
                  className="mt-3 max-h-56 w-full rounded-xl border border-[#EAE4F1] object-cover"
                />
              )}
              {event.mapUrl ? (
                <a
                  href={event.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: buttonColor }}
                >
                  {isKm ? "បើក Google Maps" : "Open in Google Maps"}
                  <ExternalLink size={12} />
                </a>
              ) : !customData.venueMapImageUrl ? (
                <div className="mt-3 rounded-xl border border-dashed border-[#EAE4F1] bg-[#FAF7FD] px-3 py-2 text-[11px] text-[#8C7FA0]">
                  Add a Google Maps link or map image in Studio to enable directions.
                </div>
              ) : null}
            </div>
          </div>
        );

      case "gallery":
        return wrapSection(
          "gallery",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 ${cardSurfaceClass}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ImageIcon size={15} style={{ color: primary }} />
                  <h3 className="text-sm font-bold text-[#302544]">
                    {isKm ? "កម្រងរូបភាព" : "Photo Gallery"}
                  </h3>
                </div>
                {photos.length > 1 && (
                  <div className="inline-flex rounded-lg border border-[#EAE4F1] p-0.5 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setGalleryMode("grid")}
                      className={`rounded-md px-2 py-0.5 ${
                        galleryMode === "grid" ? "bg-[#F5EFF8] text-[#302544]" : "text-[#8C7FA0]"
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryMode("carousel")}
                      className={`rounded-md px-2 py-0.5 ${
                        galleryMode === "carousel" ? "bg-[#F5EFF8] text-[#302544]" : "text-[#8C7FA0]"
                      }`}
                    >
                      Carousel
                    </button>
                  </div>
                )}
              </div>

              {photos.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#EAE4F1] bg-[#FAF7FD] py-6 text-center text-xs text-[#9589A8]">
                  Upload gallery photos to display your photo collection here.
                </p>
              ) : galleryMode === "carousel" ? (
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={photos[carouselIdx % photos.length].url}
                    alt={photos[carouselIdx % photos.length].fileName || "Gallery"}
                    className="h-56 w-full object-cover"
                  />
                  {photos.length > 1 && (
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setCarouselIdx((i) => (i - 1 + photos.length) % photos.length)
                        }
                        className="rounded-lg border border-[#EAE4F1] p-1.5"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span className="text-[11px] text-[#8C7FA0]">
                        {(carouselIdx % photos.length) + 1} / {photos.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCarouselIdx((i) => (i + 1) % photos.length)}
                        className="rounded-lg border border-[#EAE4F1] p-1.5"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {photos.map((m) => (
                    <img
                      key={m.id}
                      src={m.url}
                      alt={m.fileName || "Gallery"}
                      className="h-28 w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case "khqr":
        return wrapSection(
          "khqr",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 text-center ${cardSurfaceClass}`}>
              <div className="mb-3 flex items-center justify-center gap-2">
                <QrCode size={15} style={{ color: primary }} />
                <h3 className="text-sm font-bold text-[#302544]">
                  {isKm ? "ចំណងដៃតាមរយៈ KHQR" : "KHQR Digital Gift"}
                </h3>
              </div>
              {!khqrUsd && !khqrKhr ? (
                <p className="rounded-xl border border-dashed border-[#EAE4F1] bg-[#FAF7FD] py-5 text-xs text-[#9589A8]">
                  Upload your USD and/or KHR KHQR images in Studio to display them here.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {khqrUsd && (
                    <div className="rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] p-3">
                      <p className="mb-1.5 text-[11px] font-bold text-[#302544]">USD Account</p>
                      <img
                        src={khqrUsd}
                        alt="KHQR USD"
                        className="mx-auto h-36 w-36 rounded-lg object-contain"
                      />
                    </div>
                  )}
                  {khqrKhr && (
                    <div className="rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] p-3">
                      <p className="mb-1.5 text-[11px] font-bold text-[#302544]">KHR Account</p>
                      <img
                        src={khqrKhr}
                        alt="KHQR KHR"
                        className="mx-auto h-36 w-36 rounded-lg object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case "wishes":
        return wrapSection(
          "wishes",
          <div className="mx-auto max-w-2xl px-5 pt-6">
            <div className={`p-5 ${cardSurfaceClass}`}>
              <div className="mb-3 flex items-center gap-2">
                <MessageSquareHeart size={15} style={{ color: primary }} />
                <h3 className="text-sm font-bold text-[#302544]">
                  {isKm ? "ការជូនពរ និងបញ្ជាក់ការចូលរួម (RSVP)" : "Wishes & Guest RSVP"}
                </h3>
              </div>

              {wishes.length > 0 && (
                <div className="mb-4 max-h-40 space-y-2 overflow-y-auto">
                  {wishes.slice(0, 5).map((w, idx) => (
                    <div
                      key={w.id || idx}
                      className="rounded-xl bg-[#FAF7FD] px-3.5 py-2 text-xs"
                    >
                      <p className="font-semibold text-[#302544]">{w.guestName}</p>
                      {w.message && <p className="mt-0.5 text-[#6F627A]">{w.message}</p>}
                    </div>
                  ))}
                </div>
              )}

              {rsvpSubmitted ? (
                <div className="rounded-xl bg-emerald-50 p-4 text-center text-xs font-semibold text-emerald-700">
                  {previewMode
                    ? "Preview: RSVP & wish submitted!"
                    : "Thank you! Your RSVP and wish have been recorded."}
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-2.5">
                  {rsvpError && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">
                      {rsvpError}
                    </p>
                  )}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={rsvpForm.guestName}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, guestName: e.target.value }))}
                      placeholder={isKm ? "ឈ្មោះរបស់អ្នក *" : "Your Name *"}
                      className="rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs outline-none focus:border-[#8F78A8]"
                    />
                    <input
                      type="tel"
                      value={rsvpForm.phone}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder={isKm ? "លេខទូរស័ព្ទ" : "Phone Number"}
                      className="rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs outline-none focus:border-[#8F78A8]"
                    />
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <select
                      value={rsvpForm.status}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                      className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs"
                    >
                      <option value="ATTENDING">{isKm ? "ចូលរួម" : "Attending"}</option>
                      <option value="DECLINED">{isKm ? "សុំអភ័យទោស មិនអាចចូលរួម" : "Unable to Attend"}</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={rsvpForm.guestCount}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, guestCount: e.target.value }))}
                      className="rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={rsvpForm.message}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={isKm ? "សារជូនពរ..." : "Leave a wish or message..."}
                    className="w-full rounded-xl border border-[#EAE4F1] px-3 py-2 text-xs outline-none focus:border-[#8F78A8]"
                  />
                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
                    style={{ backgroundColor: buttonColor }}
                  >
                    <Send size={13} />
                    {rsvpSubmitting
                      ? "Sending..."
                      : isKm
                        ? "ផ្ញើការជូនពរ និង RSVP"
                        : "Send Wish & Confirm RSVP"}
                  </button>
                </form>
              )}
            </div>
          </div>
        );

      case "footer":
        return wrapSection(
          "footer",
          <footer className="mt-8 border-t border-black/5 bg-white/70 px-5 py-6 text-center">
            <p className="text-sm font-semibold text-[#302544]">{eventTitle}</p>
            <p className="mt-1 text-[11px] text-[#8C7FA0]">
              Crafted with <span style={{ color: primary }}>LIKHiT DIGITAL</span>
            </p>
          </footer>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="relative min-h-full w-full bg-cover bg-center"
      style={{
        backgroundColor: bg,
        color: bodyTextColor,
        fontFamily,
        ...(customData.backgroundImageUrl
          ? { backgroundImage: `url(${customData.backgroundImageUrl})` }
          : {}),
      }}
    >
      <TemplateOpeningOverlay
        open={opened}
        onOpen={() => setOpened(true)}
        variant={templateVariant}
        openingStyle={animConfig.openingStyle || "curtain"}
        title={eventTitle}
        subtitle={coverSubtitle}
        guestName={guestName}
        isKm={isKm}
        primaryColor={primary}
        accentColor={accent}
      />

      {orderedSections.map((key) => renderSection(key))}

      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay={Boolean(customData.autoplayMusic)}
        opened={opened}
        primaryColor={primary}
        accentColor={accent}
      />
    </div>
  );
}

export default InvitationRenderer;
