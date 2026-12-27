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

  return (
    <div>
      {invitation.template?.slug === "emerald-palace" ? (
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

      {/* Luxury Perforated Guest Entry Pass QR — always visible at bottom of personal /invite/:token links */}
      {guestInfo && (
        <section
          id="guest-entry-pass"
          className="mx-auto w-full max-w-[480px] px-5 pb-16 pt-8"
          style={{ backgroundColor: passPrimary }}
        >
          <div
            className="relative overflow-hidden rounded-[28px] border text-center text-[#F8F5EC] shadow-[0_24px_60px_rgba(0,0,0,0.42)]"
            style={{
              borderColor: `${passAccent}99`,
              background:
                "linear-gradient(165deg, rgba(255,255,255,0.11) 0%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0.38) 100%)",
            }}
          >
            {/* Inner Gold Hairline Frame */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[8px] rounded-[21px] border"
              style={{ borderColor: `${passAccent}3D` }}
            />

            {/* Top Ticket Header */}
            <div className="relative px-6 pb-5 pt-7">
              <div className="mx-auto mb-3 flex items-center justify-center gap-2.5">
                <span className="h-[1px] w-10" style={{ backgroundColor: `${passAccent}66` }} />
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{
                    borderColor: `${passAccent}88`,
                    backgroundColor: "rgba(0,0,0,0.2)",
                    color: passAccent,
                  }}
                >
                  {guestInfo.checkedInAt ? <CheckCircle2 size={15} /> : <QrCode size={15} />}
                </span>
                <span className="h-[1px] w-10" style={{ backgroundColor: `${passAccent}66` }} />
              </div>

              <p
                className="text-[11px] font-bold uppercase tracking-[0.22em]"
                style={{ color: passAccent }}
              >
                {isKmInvite ? "សំបុត្រចូលរួមកម្មវិធី" : "VIP Entry Pass"}
              </p>

              <h3
                className="mt-2.5 text-[24px] font-bold leading-snug text-white"
                style={{
                  fontFamily: isKmInvite
                    ? '"Moul", "Noto Serif Khmer", serif'
                    : '"Cormorant Garamond", Georgia, serif',
                  textShadow: "0 2px 10px rgba(0,0,0,0.3)",
                }}
              >
                {guestInfo.fullName}
              </h3>

              {(custom.coupleKm || event.titleKm || custom.coupleEn || event.title) && (
                <p className="mt-1.5 text-xs font-medium text-[#F6EFE0]/80">
                  {isKmInvite
                    ? custom.coupleKm || event.titleKm || custom.coupleEn || event.title
                    : custom.coupleEn || event.title}
                </p>
              )}

              {guestInfo.notes && (
                <p className="mt-1 text-[11px] italic text-[#F6EFE0]/65">{guestInfo.notes}</p>
              )}

              <p
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-semibold"
                style={{
                  borderColor: `${passAccent}77`,
                  backgroundColor: "rgba(0,0,0,0.26)",
                  color: passAccent,
                }}
              >
                {guestInfo.checkedInAt ? (
                  <>
                    <CheckCircle2 size={13} />{" "}
                    {isKmInvite ? "បានចុះឈ្មោះចូលរួម" : "Checked in"}
                  </>
                ) : (
                  <>
                    <QrCode size={13} />{" "}
                    {isKmInvite
                      ? `ចំនួនកៅអី: ${guestInfo.maxSeats}`
                      : `Reserved seats: ${guestInfo.maxSeats}`}
                  </>
                )}
              </p>
            </div>

            {/* Perforated Tear Divider with Side Ticket Notches */}
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="absolute -left-3 h-6 w-6 rounded-full"
                style={{ backgroundColor: passPrimary }}
              />
              <span
                aria-hidden="true"
                className="mx-5 w-full border-t border-dashed"
                style={{ borderColor: `${passAccent}66` }}
              />
              <span
                aria-hidden="true"
                className="absolute -right-3 h-6 w-6 rounded-full"
                style={{ backgroundColor: passPrimary }}
              />
            </div>

            {/* Bottom QR Pass Area */}
            <div className="relative px-6 pb-7 pt-6">
              <div className="relative mx-auto w-fit p-2.5">
                {/* 4 Gold Corner Brackets */}
                <span aria-hidden="true" className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2" style={{ borderColor: passAccent }} />
                <span aria-hidden="true" className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2" style={{ borderColor: passAccent }} />
                <span aria-hidden="true" className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2" style={{ borderColor: passAccent }} />
                <span aria-hidden="true" className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2" style={{ borderColor: passAccent }} />

                <div className="rounded-2xl bg-white p-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.3)]">
                  <QRCodeSVG
                    value={`${window.location.origin}/invite/${guestInfo.inviteCode}`}
                    size={164}
                    fgColor="#191919"
                    bgColor="#FFFFFF"
                    level="M"
                  />
                </div>
              </div>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-4 py-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F6EFE0]/70">
                  {isKmInvite ? "កូដ" : "Code"}
                </span>
                <span
                  className="font-mono text-xs font-bold tracking-[0.14em]"
                  style={{ color: passAccent }}
                >
                  {guestInfo.inviteCode}
                </span>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#F6EFE0]/85">
                {isKmInvite
                  ? "សូមបង្ហាញកូដ QR នេះនៅពេលអញ្ជើញមកដល់"
                  : "Present this QR pass at the entrance for quick check-in."}
              </p>

              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                LIKHiT DIGITAL
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default PublicInvitationPage;
