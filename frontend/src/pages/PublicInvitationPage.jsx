import { CheckCircle2, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import InvitationRenderer, { DEFAULT_SECTION_ORDER } from "../components/invitation/InvitationRenderer";
import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import RoyalAngkorTemplate from "../components/templates/royal-angkor/RoyalAngkorTemplate";
import ScratchOfLoveTemplate from "../components/templates/scratch-of-love/ScratchOfLoveTemplate";
import TrifoldCardTemplate from "../components/templates/wedding-trifold-card/TrifoldCardTemplate";
import { apiRequest } from "../services/api";

function mapInvitationToTemplateData(invitation) {
  const { event, customDataJson } = invitation;
  const custom = customDataJson || {};
  const galleryMedia = (event.media || [])
    .filter((m) => m.purpose === "GALLERY" || m.purpose === "COVER")
    .map((m) => ({ id: m.id, url: m.url, caption: m.fileName }));

  return {
    coupleEn: custom.coupleEn || event.hostNames || event.title,
    coupleKm: custom.coupleKm || event.titleKm || custom.coupleEn || event.title,
    groomParentsEn: custom.groomParentsEn || "",
    groomParentsKm: custom.groomParentsKm || "",
    brideParentsEn: custom.brideParentsEn || "",
    brideParentsKm: custom.brideParentsKm || "",
    eventDate: event.eventDate,
    messageEn: event.description || sampleRoyalLavenderData.messageEn,
    messageKm: event.descriptionKm || sampleRoyalLavenderData.messageKm,
    venueNameEn: event.venueName || "",
    venueNameKm: custom.venueNameKm || event.venueName || "",
    venueAddressEn: event.venueAddress || "",
    venueAddressKm: custom.venueAddressKm || event.venueAddress || "",
    mapUrl: event.mapUrl || "",
    schedule: Array.isArray(custom.schedule) ? custom.schedule : [],
    gallery: galleryMedia,
  };
}

function PublicInvitationPage() {
  const { slug, token } = useParams();
  const [searchParams] = useSearchParams();
  const queryGuestName = searchParams.get("guest") || "";
  const [invitation, setInvitation] = useState(null);
  const [guestInfo, setGuestInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasRsvped, setHasRsvped] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadInvitation() {
      try {
        if (token) {
          const res = await apiRequest(`/invitations/public/token/${token}`);
          if (active) {
            setInvitation(res.data?.invitation || null);
            setGuestInfo(res.data?.guest || null);
          }
        } else {
          const res = await apiRequest(`/invitations/public/${slug}`);
          if (active) {
            setInvitation(res.data || null);
            setGuestInfo(null);
          }
        }
      } catch (err) {
        if (active) setError(err.message || "Invitation not found");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInvitation();
    return () => {
      active = false;
    };
  }, [slug, token]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FFFCF8] text-sm text-[#857B8C]">
        Loading invitation...
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FFFCF8] px-5 text-center">
        <div className="max-w-md rounded-3xl border border-[#E8DDF5] bg-white p-8">
          <h1 className="text-xl font-semibold text-[#40364A]">Invitation Unavailable</h1>
          <p className="mt-2 text-sm text-[#857B8C]">{error}</p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-[#40364A] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go to LIKHiT DIGITAL
          </Link>
        </div>
      </div>
    );
  }

  const custom = invitation.customDataJson || {};
  const theme = invitation.themeOverridesJson || {};
  const event = invitation.event || {};
  const rawGalleryMedia = (event.media || []).filter((m) => m.purpose === "GALLERY");
  const fallbackGalleryMedia =
    rawGalleryMedia.length > 0
      ? rawGalleryMedia
      : (event.media || []).filter((m) => m.purpose === "COVER");
  const savedGalleryOrder = Array.isArray(custom.galleryImages) ? custom.galleryImages : [];
  const galleryMedia =
    savedGalleryOrder.length > 0
      ? (() => {
          const byUrl = new Map(fallbackGalleryMedia.map((m) => [m.url, m]));
          const ordered = [];
          const seen = new Set();
          for (const url of savedGalleryOrder) {
            const item = byUrl.get(url);
            if (item && !seen.has(item.url)) {
              ordered.push(item);
              seen.add(item.url);
            }
          }
          for (const item of fallbackGalleryMedia) {
            if (!seen.has(item.url)) {
              ordered.push(item);
              seen.add(item.url);
            }
          }
          return ordered;
        })()
      : fallbackGalleryMedia;
  const defaultLanguage = invitation.language === "EN" ? "en" : "km";
  const targetSlug = invitation.slug || slug;

  const handleSubmitRsvp = async (rsvpForm) => {
    await apiRequest(`/rsvps/public/${targetSlug}`, {
      method: "POST",
      body: JSON.stringify({
        ...rsvpForm,
        ...(guestInfo?.inviteCode ? { inviteCode: guestInfo.inviteCode } : {}),
      }),
    });
    if (guestInfo) {
      setHasRsvped(true);
      setTimeout(() => {
        document
          .getElementById("guest-entry-pass")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }
  };

  const passPrimary = theme.primaryColor || invitation.template?.previewColor || "#063F32";
  const passAccent = theme.accentColor || invitation.template?.accentColor || "#E8C374";
  const isKmInvite = defaultLanguage === "km";
  const isEmerald = invitation.template?.slug === "emerald-palace";
  const isGuestNameKhmer = /[^\x00-\x7F]/.test(guestInfo?.fullName || "");
  const khmerBodyFont = '"Battambang", "Kantumruy Pro", sans-serif';
  const entryPassCoupleName = isKmInvite
    ? custom.coupleKm || event.titleKm || custom.coupleEn || event.title
    : custom.coupleEn || event.title;
  const isCoupleNameKhmer = /[^\x00-\x7F]/.test(entryPassCoupleName || "");

  // Luxury Perforated Guest Entry Pass QR
  const entryPassNode = guestInfo ? (
    <section
      id="guest-entry-pass"
      className={
        isEmerald
          ? "relative z-10 w-full px-5 pb-12 pt-4"
          : "mx-auto w-full max-w-[480px] px-5 pb-14 pt-8"
      }
      style={{ backgroundColor: isEmerald ? "transparent" : passPrimary }}
    >
      <div
        className="relative mx-auto max-w-[390px] overflow-hidden rounded-[26px] border text-center text-[#F8F5EC] shadow-[0_22px_54px_rgba(0,0,0,0.38)]"
        style={{
          borderColor: `${passAccent}90`,
          background:
            "linear-gradient(165deg, rgba(255,255,255,0.10) 0%, rgba(4,42,33,0.42) 52%, rgba(0,0,0,0.42) 100%)",
          backgroundColor: isEmerald ? "rgba(4,42,33,0.72)" : undefined,
          backdropFilter: "blur(6px)",
        }}
      >
        {/* Subtle top radial gold shimmer */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full blur-2xl"
          style={{ backgroundColor: `${passAccent}1F` }}
        />

        {/* Inner Gold Hairline Frame */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[7px] rounded-[20px] border"
          style={{ borderColor: `${passAccent}36` }}
        />

        {/* Top Ticket Header */}
        <div className="relative px-6 pb-5 pt-7">
          <div className="mx-auto mb-3.5 flex items-center justify-center gap-3">
            <span
              className="h-px w-10"
              style={{
                background: `linear-gradient(90deg, transparent, ${passAccent}88)`,
              }}
            />
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-inner"
              style={{
                borderColor: `${passAccent}80`,
                backgroundColor: "rgba(0,0,0,0.22)",
                color: passAccent,
              }}
            >
              {guestInfo.checkedInAt ? <CheckCircle2 size={15} /> : <QrCode size={15} />}
            </span>
            <span
              className="h-px w-10"
              style={{
                background: `linear-gradient(270deg, transparent, ${passAccent}88)`,
              }}
            />
          </div>

          <p
            className={
              isKmInvite
                ? "text-[12.5px] font-bold tracking-[0.04em]"
                : "text-[11px] font-semibold uppercase tracking-[0.24em]"
            }
            style={{
              color: passAccent,
              fontFamily: isKmInvite ? khmerBodyFont : '"Cormorant Garamond", Georgia, serif',
            }}
          >
            {isKmInvite ? "សំបុត្រចូលរួមកម្មវិធី" : "VIP Entry Pass"}
          </p>

          <h3
            className={`mt-2.5 text-white ${
              isGuestNameKhmer
                ? "text-[21px] font-normal leading-[1.65] sm:text-[23px]"
                : "text-[29px] font-semibold leading-[1.18] tracking-[0.025em] sm:text-[32px]"
            }`}
            style={{
              fontFamily: isGuestNameKhmer
                ? '"Moul", "Noto Serif Khmer", serif'
                : '"Cormorant Garamond", "Playfair Display", Georgia, serif',
              textShadow: "0 2px 12px rgba(0,0,0,0.32)",
            }}
          >
            {guestInfo.fullName}
          </h3>

          {entryPassCoupleName && (
            <p
              className={`mt-1.5 text-[#F6EFE0]/85 ${
                isCoupleNameKhmer
                  ? "text-[13.5px] font-normal leading-[1.65]"
                  : "text-[13px] font-medium tracking-[0.04em]"
              }`}
              style={{
                fontFamily: isCoupleNameKhmer
                  ? khmerBodyFont
                  : '"Cormorant Garamond", Georgia, serif',
              }}
            >
              {entryPassCoupleName}
            </p>
          )}

          {guestInfo.notes && (
            <p
              className="mt-1.5 text-[11.5px] italic text-[#F6EFE0]/68"
              style={{ fontFamily: khmerBodyFont }}
            >
              {guestInfo.notes}
            </p>
          )}

          {guestInfo.checkedInAt && (
            <p
              className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11.5px] font-semibold"
              style={{
                borderColor: "rgba(110,231,183,0.45)",
                backgroundColor: "rgba(6,78,59,0.55)",
                color: "#A7F3D0",
                fontFamily: khmerBodyFont,
              }}
            >
              <CheckCircle2 size={13} />
              {isKmInvite ? "បានចុះឈ្មោះចូលរួម" : "Checked in"}
            </p>
          )}
        </div>

        {/* Perforated Tear Divider with Side Ticket Notches */}
        <div className="relative flex items-center py-0.5">
          <span
            aria-hidden="true"
            className="absolute -left-3 h-6 w-6 rounded-full border"
            style={{ backgroundColor: passPrimary, borderColor: `${passAccent}55` }}
          />
          <span
            aria-hidden="true"
            className="mx-5 w-full border-t border-dashed"
            style={{ borderColor: `${passAccent}5E` }}
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 h-6 w-6 rounded-full border"
            style={{ backgroundColor: passPrimary, borderColor: `${passAccent}55` }}
          />
        </div>

        {/* Bottom QR Pass Area */}
        <div className="relative px-6 pb-7 pt-6">
          <div className="relative mx-auto w-fit p-2.5">
            {/* 4 Gold Corner Brackets */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2"
              style={{ borderColor: passAccent }}
            />
            <span
              aria-hidden="true"
              className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2"
              style={{ borderColor: passAccent }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2"
              style={{ borderColor: passAccent }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2"
              style={{ borderColor: passAccent }}
            />

            <div className="rounded-2xl bg-white p-3.5 shadow-[0_12px_30px_rgba(0,0,0,0.34)]">
              <QRCodeSVG
                value={`${window.location.origin}/invite/${guestInfo.inviteCode}`}
                size={156}
                fgColor="#172420"
                bgColor="#FFFFFF"
                level="M"
              />
            </div>
          </div>

          <div
            className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5"
            style={{
              borderColor: `${passAccent}40`,
              backgroundColor: "rgba(0,0,0,0.28)",
            }}
          >
            <span
              className="text-[11px] font-medium text-[#F6EFE0]/72"
              style={{ fontFamily: khmerBodyFont }}
            >
              {isKmInvite ? "កូដ" : "Code"}
            </span>
            <span
              className="font-mono text-[12px] font-semibold tracking-[0.14em]"
              style={{ color: passAccent }}
            >
              {guestInfo.inviteCode}
            </span>
          </div>

          <p
            className="mt-3.5 text-[12.5px] leading-[1.75] text-[#F6EFE0]/88"
            style={{ fontFamily: khmerBodyFont }}
          >
            {isKmInvite
              ? "សូមបង្ហាញកូដ QR នេះនៅពេលអញ្ជើញមកដល់"
              : "Present this QR pass at the entrance for quick check-in."}
          </p>

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/42">
            LIKHiT DIGITAL
          </p>
        </div>
      </div>
    </section>
  ) : null;

  return (
    <div>
      {isEmerald ? (
        <EmeraldPalaceTemplate
          data={{
            primaryColor:
              theme.primaryColor || invitation.template?.previewColor || undefined,
            accentColor:
              theme.accentColor || invitation.template?.accentColor || undefined,
            coupleEn: custom.coupleEn || event.hostNames || event.title,
            coupleKm: custom.coupleKm || event.titleKm || custom.coupleEn || event.title,
            groomNameEn: custom.groomNameEn || "",
            groomNameKm: custom.groomNameKm || "",
            brideNameEn: custom.brideNameEn || "",
            brideNameKm: custom.brideNameKm || "",
            groomParentsEn: custom.groomParentsEn || "",
            groomParentsKm: custom.groomParentsKm || "",
            brideParentsEn: custom.brideParentsEn || "",
            brideParentsKm: custom.brideParentsKm || "",
            groomIntroEn: custom.groomIntroEn || "",
            groomIntroKm: custom.groomIntroKm || "",
            brideIntroEn: custom.brideIntroEn || "",
            brideIntroKm: custom.brideIntroKm || "",
            eventDate: event.eventDate,
            startTime: custom.startTime || event.startTime || "",
            messageEn: custom.greetingEn || event.description || "",
            messageKm: custom.greetingKm || event.descriptionKm || "",
            venueNameEn: event.venueName || "",
            venueNameKm: custom.venueNameKm || event.venueName || "",
            venueAddressEn: event.venueAddress || "",
            venueAddressKm: custom.venueAddressKm || event.venueAddress || "",
            mapUrl: event.mapUrl || "",
            mapQrImageUrl: custom.mapQrImageUrl || "",
            contactPhone: custom.contactPhone || custom.hostPhone || event.contactPhone || "",
            contactTelegram: custom.contactTelegram || custom.telegramUrl || custom.telegram || "",
            coverImageUrl: custom.coverImageUrl || "",
            groomImageUrl: custom.groomImageUrl || "",
            brideImageUrl: custom.brideImageUrl || "",
            khqrUsdUrl: custom.khqrUsdUrl || custom.khqrImageUrl || "",
            khqrKhrUrl: custom.khqrKhrUrl || "",
            schedule: Array.isArray(custom.agenda)
              ? custom.agenda.map((item) => ({
                  time: item.time,
                  titleEn: item.title,
                  titleKm: item.title,
                }))
              : [],
            gallery: galleryMedia.map((m) => ({ id: m.id, url: m.url, caption: m.fileName })),
          }}
          defaultLanguage={defaultLanguage}
          showCountdown={invitation.showCountdown}
          showGallery={invitation.showGallery}
          showRsvp={invitation.showRsvp}
          musicUrl={invitation.musicUrl || ""}
          autoplayMusic={Boolean(custom.autoplayMusic)}
          guestName={guestInfo?.fullName || queryGuestName}
          wishes={invitation.wishes || []}
          onSubmitRsvp={handleSubmitRsvp}
          guestEntryPass={entryPassNode}
        />
      ) : invitation.template?.slug === "royal-angkor" ? (
        <RoyalAngkorTemplate
          data={{
            coupleEn: custom.coupleEn || event.hostNames || event.title,
            coupleKm: custom.coupleKm || event.titleKm || custom.coupleEn || event.title,
            groomNameEn: custom.groomNameEn || "",
            groomNameKm: custom.groomNameKm || "",
            brideNameEn: custom.brideNameEn || "",
            brideNameKm: custom.brideNameKm || "",
            groomParentsEn: custom.groomParentsEn || "",
            groomParentsKm: custom.groomParentsKm || "",
            brideParentsEn: custom.brideParentsEn || "",
            brideParentsKm: custom.brideParentsKm || "",
            eventDate: event.eventDate,
            startTime: event.startTime || "",
            messageEn: custom.greetingEn || event.description || "",
            messageKm: custom.greetingKm || event.descriptionKm || "",
            venueNameEn: event.venueName || "",
            venueNameKm: custom.venueNameKm || event.venueName || "",
            venueAddressEn: event.venueAddress || "",
            venueAddressKm: custom.venueAddressKm || event.venueAddress || "",
            mapUrl: event.mapUrl || "",
            mapQrImageUrl: custom.mapQrImageUrl || "",
            contactPhone: custom.contactPhone || custom.hostPhone || event.contactPhone || "",
            contactTelegram: custom.contactTelegram || custom.telegramUrl || custom.telegram || "",
            coverImageUrl: custom.coverImageUrl || "",
            schedule: Array.isArray(custom.agenda)
              ? custom.agenda.map((item) => ({
                  time: item.time,
                  titleEn: item.title,
                  titleKm: item.title,
                }))
              : [],
            gallery: galleryMedia.map((m) => ({ id: m.id, url: m.url, caption: m.fileName })),
          }}
          defaultLanguage={defaultLanguage}
          showGallery={invitation.showGallery}
          showRsvp={invitation.showRsvp}
          musicUrl={invitation.musicUrl || ""}
          autoplayMusic={Boolean(custom.autoplayMusic)}
          guestName={guestInfo?.fullName || queryGuestName}
          onSubmitRsvp={handleSubmitRsvp}
        />
      ) : invitation.template?.slug === "scratch-of-love" ? (
        <ScratchOfLoveTemplate
          data={{
            coupleEn: custom.coupleEn || event.hostNames || event.title,
            coupleKm: custom.coupleKm || event.titleKm || custom.coupleEn || event.title,
            groomNameEn: custom.groomNameEn || "",
            groomNameKm: custom.groomNameKm || "",
            brideNameEn: custom.brideNameEn || "",
            brideNameKm: custom.brideNameKm || "",
            groomParentsEn: custom.groomParentsEn || "",
            groomParentsKm: custom.groomParentsKm || "",
            brideParentsEn: custom.brideParentsEn || "",
            brideParentsKm: custom.brideParentsKm || "",
            eventDate: event.eventDate,
            startTime: event.startTime || "",
            messageEn: custom.greetingEn || event.description || "",
            messageKm: custom.greetingKm || event.descriptionKm || "",
            venueNameEn: event.venueName || "",
            venueNameKm: custom.venueNameKm || event.venueName || "",
            venueAddressEn: event.venueAddress || "",
            venueAddressKm: custom.venueAddressKm || event.venueAddress || "",
            mapUrl: event.mapUrl || "",
            mapQrImageUrl: custom.mapQrImageUrl || "",
            contactPhone: custom.contactPhone || custom.hostPhone || event.contactPhone || "",
            contactTelegram: custom.contactTelegram || custom.telegramUrl || custom.telegram || "",
            coverImageUrl: custom.coverImageUrl || "",
            schedule: Array.isArray(custom.agenda)
              ? custom.agenda.map((item) => ({
                  time: item.time,
                  titleEn: item.title,
                  titleKm: item.title,
                }))
              : [],
            gallery: galleryMedia.map((m) => ({ id: m.id, url: m.url, caption: m.fileName })),
          }}
          defaultLanguage={defaultLanguage}
          showCountdown={invitation.showCountdown}
          showGallery={invitation.showGallery}
          showRsvp={invitation.showRsvp}
          musicUrl={invitation.musicUrl || ""}
          autoplayMusic={Boolean(custom.autoplayMusic)}
          guestName={guestInfo?.fullName || queryGuestName}
          onSubmitRsvp={handleSubmitRsvp}
        />
      ) : invitation.template?.slug === "wedding-trifold-card" ? (
        <TrifoldCardTemplate
          data={{
            ...mapInvitationToTemplateData(invitation),
            khqrUsdUrl: custom.khqrUsdUrl || custom.khqrImageUrl || "",
            khqrKhrUrl: custom.khqrKhrUrl || "",
            wishes: wishes || [],
          }}
          defaultLanguage={defaultLanguage}
          showCountdown={invitation.showCountdown}
          showGallery={invitation.showGallery}
          showRsvp={invitation.showRsvp}
          musicUrl={invitation.musicUrl || ""}
          autoplayMusic={Boolean(custom.autoplayMusic)}
          guestName={guestInfo?.fullName || queryGuestName}
          onSubmitRsvp={handleSubmitRsvp}
        />
      ) : (
        <InvitationRenderer
          event={event}
          category={event.eventType}
          template={invitation.template}
          theme={theme}
          customData={custom}
          enabledSections={
            custom.enabledSections || {
              countdown: invitation.showCountdown,
              gallery: invitation.showGallery,
              rsvp: invitation.showRsvp,
              agenda: true,
              dressCode: Boolean(custom.dressCode),
              map: true,
              khqr: Boolean(custom.khqrUsdUrl || custom.khqrKhrUrl || custom.khqrImageUrl),
            }
          }
          sectionOrder={
            Array.isArray(custom.sectionOrder) ? custom.sectionOrder : DEFAULT_SECTION_ORDER
          }
          galleryMedia={galleryMedia}
          musicUrl={invitation.musicUrl || ""}
          language={defaultLanguage}
          guestName={guestInfo?.fullName || queryGuestName}
          onSubmitRsvp={handleSubmitRsvp}
        />
      )}

      {/* For non-Emerald templates, render the VIP Entry Pass QR after the template */}
      {!isEmerald && entryPassNode}
    </div>
  );
}

export default PublicInvitationPage;
