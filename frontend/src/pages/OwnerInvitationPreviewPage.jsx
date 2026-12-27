import { ArrowLeft, Eye, Globe, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import InvitationRenderer from "../components/invitation/InvitationRenderer";
import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../components/templates/emerald-palace/emeraldPalaceCopy";
import RoyalAngkorTemplate from "../components/templates/royal-angkor/RoyalAngkorTemplate";
import { sampleRoyalAngkorData } from "../components/templates/royal-angkor/royalAngkorCopy";
import RoyalLavenderTemplate from "../components/templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../components/templates/royal-lavender/royalLavenderCopy";
import ScratchOfLoveTemplate from "../components/templates/scratch-of-love/ScratchOfLoveTemplate";
import { sampleScratchOfLoveData } from "../components/templates/scratch-of-love/scratchOfLoveCopy";
import TrifoldCardTemplate from "../components/templates/wedding-trifold-card/TrifoldCardTemplate";
import { sampleTrifoldCardData } from "../components/templates/wedding-trifold-card/trifoldCardCopy";
import { apiRequest } from "../services/api";

export function getOwnerPreviewStorageKey(eventId) {
  return `evora_owner_preview_${eventId}`;
}

function OwnerInvitationPreviewPage() {
  const { eventId } = useParams();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPreview() {
      setLoading(true);
      setError("");

      // 1. Prefer live unsaved draft snapshot written by Invitation Studio
      try {
        const raw = localStorage.getItem(getOwnerPreviewStorageKey(eventId));
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.event && parsed.invitationForm) {
            if (active) {
              setPayload(parsed);
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // Fallback to API fetch below
      }

      // 2. Fallback: load the owner's saved event from the authenticated API
      try {
        const res = await apiRequest(`/events/${eventId}`);
        const ev = res.data;
        if (!ev) throw new Error("Event not found");

        const inv = ev.invitation || {};
        const custom = inv.customDataJson || {};
        const theme = inv.themeJson || {};

        if (active) {
          setPayload({
            event: ev,
            category: ev.eventType || null,
            template: inv.template || null,
            invitationForm: {
              ...custom,
              slug: inv.slug || "",
              isPublished: Boolean(inv.isPublished),
              primaryColor: theme.primaryColor || inv.template?.previewColor,
              accentColor: theme.accentColor || inv.template?.accentColor,
              backgroundColor: theme.backgroundColor,
              buttonColor: theme.buttonColor,
              bodyTextColor: theme.bodyTextColor,
              fontFamily: theme.fontFamily || inv.template?.fontFamily,
              showPetals: theme.showPetals,
              animationConfig: theme.animationConfig,
            },
            enabledSections: custom.enabledSections || {},
            sectionOrder: custom.sectionOrder || undefined,
            galleryMedia: (ev.media || []).filter((m) => m.purpose === "GALLERY"),
            wishes: ev.rsvps || [],
            language: custom.defaultPreviewLang || "en",
          });
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load invitation preview.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPreview();
    return () => {
      active = false;
    };
  }, [eventId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm font-semibold text-[#667085]">
        Loading your invitation preview...
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] px-5 text-center">
        <p className="text-lg font-bold text-[#191919]">Preview unavailable</p>
        <p className="mt-1 text-sm text-[#667085]">{error || "Could not load event data."}</p>
        <Link
          to="/dashboard/events"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white hover:bg-[#C91F35]"
        >
          <ArrowLeft size={15} />
          Back to My Events
        </Link>
      </div>
    );
  }

  const {
    event,
    category,
    template,
    invitationForm = {},
    enabledSections = {},
    sectionOrder,
    galleryMedia = [],
    wishes = [],
    language = "en",
  } = payload;

  const tplSlug = template?.slug;
  const hostDisplay = invitationForm.coupleEn || event.hostNames || event.title;
  const isPublished = Boolean(invitationForm.isPublished && invitationForm.slug);

  const buildTemplateData = (sample) => ({
    ...sample,
    primaryColor: invitationForm.primaryColor || sample.primaryColor || undefined,
    accentColor: invitationForm.accentColor || sample.accentColor || undefined,
    eventTitleEn: event.title || "",
    eventTitleKm: event.titleKm || "",
    hostPrefixEn: invitationForm.hostPrefixEn || "",
    hostPrefixKm: invitationForm.hostPrefixKm || "",
    coupleEn: hostDisplay || sample.coupleEn,
    coupleKm: invitationForm.coupleKm || sample.coupleKm,
    groomNameEn: invitationForm.groomNameEn || sample.groomNameEn,
    groomNameKm: invitationForm.groomNameKm || sample.groomNameKm,
    brideNameEn: invitationForm.brideNameEn || sample.brideNameEn,
    brideNameKm: invitationForm.brideNameKm || sample.brideNameKm,
    groomParentsEn: invitationForm.groomParentsEn || sample.groomParentsEn,
    groomParentsKm: invitationForm.groomParentsKm || sample.groomParentsKm,
    brideParentsEn: invitationForm.brideParentsEn || sample.brideParentsEn,
    brideParentsKm: invitationForm.brideParentsKm || sample.brideParentsKm,
    groomIntroEn: invitationForm.groomIntroEn || sample.groomIntroEn,
    groomIntroKm: invitationForm.groomIntroKm || sample.groomIntroKm,
    brideIntroEn: invitationForm.brideIntroEn || sample.brideIntroEn,
    brideIntroKm: invitationForm.brideIntroKm || sample.brideIntroKm,
    eventDate: event.eventDate || sample.eventDate,
    startTime: event.startTime || sample.startTime,
    messageEn: invitationForm.greetingEn || sample.messageEn,
    messageKm: invitationForm.greetingKm || sample.messageKm,
    venueNameEn: event.venueName || sample.venueNameEn,
    venueNameKm: event.venueName || sample.venueNameKm,
    venueAddressEn: event.venueAddress || sample.venueAddressEn,
    venueAddressKm: event.venueAddress || sample.venueAddressKm,
    mapUrl: event.mapUrl || sample.mapUrl,
    contactPhone: invitationForm.contactPhone || sample.contactPhone || "",
    contactTelegram: invitationForm.contactTelegram || sample.contactTelegram || "",
    coverImageUrl: invitationForm.coverImageUrl || sample.coverImageUrl,
    groomImageUrl: invitationForm.groomImageUrl || sample.groomImageUrl,
    brideImageUrl: invitationForm.brideImageUrl || sample.brideImageUrl,
    khqrUsdUrl: invitationForm.khqrUsdUrl || invitationForm.khqrImageUrl || "",
    khqrKhrUrl: invitationForm.khqrKhrUrl || "",
    schedule:
      Array.isArray(invitationForm.agenda) && invitationForm.agenda.length > 0
        ? invitationForm.agenda.map((item) => ({
            time: item.time,
            titleEn: item.title,
            titleKm: item.title,
          }))
        : sample.schedule,
    gallery:
      Array.isArray(galleryMedia) && galleryMedia.length > 0
        ? galleryMedia.map((m) => ({ id: m.id, url: m.url, caption: m.fileName }))
        : sample.gallery,
    wishes: wishes || [],
  });

  const renderTemplate = () => {
    if (tplSlug === "emerald-palace") {
      return (
        <EmeraldPalaceTemplate
          defaultLanguage={language}
          showCountdown={enabledSections.countdown !== false}
          showGallery={enabledSections.gallery !== false}
          showRsvp={enabledSections.rsvp !== false}
          musicUrl={invitationForm.musicUrl}
          autoplayMusic={Boolean(invitationForm.autoplayMusic)}
          data={buildTemplateData(sampleEmeraldPalaceData)}
        />
      );
    }

    if (tplSlug === "royal-angkor") {
      return (
        <RoyalAngkorTemplate
          defaultLanguage={language}
          showGallery={enabledSections.gallery !== false}
          showRsvp={enabledSections.rsvp !== false}
          musicUrl={invitationForm.musicUrl}
          autoplayMusic={Boolean(invitationForm.autoplayMusic)}
          data={buildTemplateData(sampleRoyalAngkorData)}
        />
      );
    }

    if (tplSlug === "royal-lavender") {
      return (
        <RoyalLavenderTemplate
          defaultLanguage={language}
          showCountdown={enabledSections.countdown !== false}
          showGallery={enabledSections.gallery !== false}
          showRsvp={enabledSections.rsvp !== false}
          musicUrl={invitationForm.musicUrl}
          autoplayMusic={Boolean(invitationForm.autoplayMusic)}
          data={buildTemplateData(sampleRoyalLavenderData)}
        />
      );
    }

    if (tplSlug === "scratch-of-love") {
      return (
        <ScratchOfLoveTemplate
          defaultLanguage={language}
          showCountdown={enabledSections.countdown !== false}
          showGallery={enabledSections.gallery !== false}
          showRsvp={enabledSections.rsvp !== false}
          musicUrl={invitationForm.musicUrl}
          autoplayMusic={Boolean(invitationForm.autoplayMusic)}
          data={buildTemplateData(sampleScratchOfLoveData)}
        />
      );
    }

    if (tplSlug === "wedding-trifold-card") {
      return (
        <TrifoldCardTemplate
          defaultLanguage={language}
          showCountdown={enabledSections.countdown !== false}
          showGallery={enabledSections.gallery !== false}
          showRsvp={enabledSections.rsvp !== false}
          musicUrl={invitationForm.musicUrl}
          autoplayMusic={Boolean(invitationForm.autoplayMusic)}
          data={buildTemplateData(sampleTrifoldCardData)}
        />
      );
    }

    return (
      <InvitationRenderer
        event={{ ...event, hostNames: hostDisplay }}
        category={category}
        template={template}
        theme={{
          primaryColor: invitationForm.primaryColor,
          accentColor: invitationForm.accentColor,
          backgroundColor: invitationForm.backgroundColor,
          buttonColor: invitationForm.buttonColor,
          bodyTextColor: invitationForm.bodyTextColor,
          showPetals: invitationForm.showPetals,
          animationConfig: invitationForm.animationConfig,
          fontFamily: invitationForm.fontFamily,
        }}
        customData={invitationForm}
        enabledSections={enabledSections}
        sectionOrder={sectionOrder}
        galleryMedia={galleryMedia}
        wishes={wishes}
        musicUrl={invitationForm.musicUrl}
        language={language}
        previewMode
      />
    );
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Owner-only Preview Banner */}
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#191919] px-4 py-2.5 text-white">
        <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-[#E52D43] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            <Eye size={12} />
            Preview
          </span>
          <span className="truncate font-semibold">{event.title}</span>
          <span className="hidden text-xs text-white/60 sm:inline">
            · {isPublished ? "Published" : "Draft (not public yet)"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isPublished && (
            <Link
              to={`/i/${invitationForm.slug}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Globe size={13} />
              <span>Public Link</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => window.close()}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <X size={13} />
            <span>Close</span>
          </button>
        </div>
      </div>

      {renderTemplate()}
    </div>
  );
}

export default OwnerInvitationPreviewPage;
