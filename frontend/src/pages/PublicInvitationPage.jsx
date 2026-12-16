import { CheckCircle2, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import RoyalLavenderTemplate from "../components/templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../components/templates/royal-lavender/royalLavenderCopy";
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
  const [invitation, setInvitation] = useState(null);
  const [guestInfo, setGuestInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            Go to EVORA INVITE
          </Link>
        </div>
      </div>
    );
  }

  const templateData = mapInvitationToTemplateData(invitation);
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
  };

  return (
    <div>
      {guestInfo && (
        <div className="border-b border-[#E8DDF5] bg-[#FAF7FD] px-4 py-5">
          <div className="mx-auto flex max-w-xl flex-col items-center justify-between gap-4 rounded-2xl border border-[#E4D9EE] bg-white p-5 shadow-xs sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#76539A]">
                You are Invited!
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#302544]">
                Dear {guestInfo.fullName},
              </h2>
              {guestInfo.notes && (
                <p className="mt-1 text-xs text-[#6F627A]">{guestInfo.notes}</p>
              )}
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#F3EDF8] px-3 py-1 text-[11px] font-semibold text-[#76539A]">
                {guestInfo.checkedInAt ? (
                  <>
                    <CheckCircle2 size={12} /> Checked in
                  </>
                ) : (
                  <>
                    <QrCode size={12} /> Reserved seats: {guestInfo.maxSeats}
                  </>
                )}
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] p-2.5 text-center">
              <QRCodeSVG
                value={`${window.location.origin}/invite/${guestInfo.inviteCode}`}
                size={88}
                fgColor="#302544"
                bgColor="#FAF7FD"
                level="M"
              />
              <p className="mt-1 font-mono text-[10px] font-semibold text-[#76539A]">
                {guestInfo.inviteCode}
              </p>
            </div>
          </div>
        </div>
      )}

      <RoyalLavenderTemplate
        data={templateData}
        defaultLanguage={defaultLanguage}
        showCountdown={invitation.showCountdown}
        showGallery={invitation.showGallery}
        showRsvp={invitation.showRsvp}
        onSubmitRsvp={handleSubmitRsvp}
      />
    </div>
  );
}

export default PublicInvitationPage;
