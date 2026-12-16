import {
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Send,
} from "lucide-react";
import { useRef, useState } from "react";
import CountdownSection from "./CountdownSection";
import { GoldDivider, LavenderSprig } from "./FloralDecorations";
import GallerySection from "./GallerySection";
import { royalLavenderLabels } from "./royalLavenderCopy";

function RoyalLavenderTemplate({
  data,
  defaultLanguage = "km",
  showCountdown = true,
  showGallery = true,
  showRsvp = true,
  onSubmitRsvp,
}) {
  const [lang, setLang] = useState(defaultLanguage);
  const [isOpened, setIsOpened] = useState(false);
  const contentRef = useRef(null);

  const [rsvpForm, setRsvpForm] = useState({
    guestName: "",
    phone: "",
    guestCount: 1,
    status: "ATTENDING",
    message: "",
  });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  const labels = royalLavenderLabels[lang] || royalLavenderLabels.km;
  const isKm = lang === "km";

  const coupleName = isKm && data.coupleKm ? data.coupleKm : data.coupleEn;
  const groomParents = isKm && data.groomParentsKm ? data.groomParentsKm : data.groomParentsEn;
  const brideParents = isKm && data.brideParentsKm ? data.brideParentsKm : data.brideParentsEn;
  const introMessage = isKm && data.messageKm ? data.messageKm : data.messageEn;
  const venueName = isKm && data.venueNameKm ? data.venueNameKm : data.venueNameEn;
  const venueAddress = isKm && data.venueAddressKm ? data.venueAddressKm : data.venueAddressEn;

  const formattedDate = new Date(data.eventDate).toLocaleDateString(
    isKm ? "km-KH" : "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  );

  const mapQuery = encodeURIComponent(venueAddress || venueName || "Phnom Penh, Cambodia");
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = data.mapUrl || `https://maps.google.com/?q=${mapQuery}`;

  const handleOpenInvitation = () => {
    setIsOpened(true);
    setTimeout(() => {
      contentRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  };

  const handleRsvp = async (event) => {
    event.preventDefault();
    setRsvpSubmitting(true);
    setRsvpError("");
    setRsvpSuccess("");

    try {
      if (onSubmitRsvp) {
        await onSubmitRsvp(rsvpForm);
      }
      setRsvpSuccess(labels.rsvpSuccess);
      setRsvpForm({ guestName: "", phone: "", guestCount: 1, status: "ATTENDING", message: "" });
    } catch (err) {
      setRsvpError(err.message || "Unable to submit RSVP");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-[#FFFCF8] text-[#40364A]"
      style={{ fontFamily: isKm ? "var(--font-khmer-serif)" : "var(--font-sans)" }}
    >
      {/* Floating Language Switcher */}
      <div className="fixed right-4 top-4 z-40">
        <div className="inline-flex rounded-full border border-[#C8B6E8] bg-white/95 p-1 text-xs font-semibold shadow-sm backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setLang("km")}
            className={`rounded-full px-3 py-1.5 transition ${
              lang === "km" ? "bg-[#40364A] text-white" : "text-[#857B8C] hover:text-[#40364A]"
            }`}
          >
            ខ្មែរ
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-full px-3 py-1.5 transition ${
              lang === "en" ? "bg-[#40364A] text-white" : "text-[#857B8C] hover:text-[#40364A]"
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* 1. Full-Screen Hero / Cover */}
      <section className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#E8DDF5]/70 via-[#FFFCF8] to-[#FFFCF8] px-5 py-16 text-center">
        <LavenderSprig className="pointer-events-none absolute -left-8 -top-6 size-44 opacity-80 sm:size-56" />
        <LavenderSprig className="pointer-events-none absolute -bottom-6 -right-8 size-44 rotate-180 opacity-80 sm:size-56" />

        <div className="relative z-10 mx-auto w-full max-w-md rounded-[2rem] border border-[#C8B6E8]/70 bg-white/85 px-7 py-12 shadow-[0_24px_60px_rgba(64,54,74,0.08)] backdrop-blur-xs sm:px-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#857B8C]">
            {labels.introEyebrow}
          </p>
          <p className="mt-3 text-sm text-[#857B8C]">{labels.togetherWithFamilies}</p>

          <GoldDivider />

          <h1 className="font-serif text-4xl font-semibold leading-tight text-[#40364A] sm:text-5xl">
            {coupleName}
          </h1>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E8DDF5]/60 px-4 py-1.5 text-xs font-medium text-[#40364A]">
            <CalendarDays size={14} className="text-[#C9A66B]" />
            {formattedDate}
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#40364A] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#574965] sm:w-auto"
            >
              <Heart size={15} className="text-[#C9A66B]" />
              {labels.openInvitation}
            </button>
          </div>
        </div>
      </section>

      {/* Main Invitation Content */}
      <div
        ref={contentRef}
        className={`transition-opacity duration-700 ${isOpened ? "opacity-100" : "opacity-95"}`}
      >
        {/* 2. Wedding Introduction */}
        <section className="border-t border-[#E8DDF5] bg-white/60 px-5 py-16 text-center">
          <div className="mx-auto max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A66B]">
              {labels.invitationHeading}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
              {coupleName}
            </h2>

            {(groomParents || brideParents) && (
              <div className="mt-7 grid gap-4 rounded-2xl border border-[#E8DDF5] bg-[#FFFCF8] p-5 text-sm sm:grid-cols-2">
                {groomParents && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#857B8C]">
                      {labels.groomParentsLabel}
                    </p>
                    <p className="mt-1.5 font-medium text-[#40364A]">{groomParents}</p>
                  </div>
                )}
                {brideParents && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#857B8C]">
                      {labels.brideParentsLabel}
                    </p>
                    <p className="mt-1.5 font-medium text-[#40364A]">{brideParents}</p>
                  </div>
                )}
              </div>
            )}

            <GoldDivider />
            <p className="text-base leading-8 text-[#857B8C]">{introMessage}</p>
          </div>
        </section>

        {/* 3. Live Wedding Countdown */}
        {showCountdown && (
          <div className="border-t border-[#E8DDF5] bg-[#E8DDF5]/25">
            <CountdownSection
              targetDate={data.eventDate}
              labels={labels}
              formattedDate={formattedDate}
            />
          </div>
        )}

        {/* 4. Wedding Schedule */}
        {data.schedule && data.schedule.length > 0 && (
          <section className="border-t border-[#E8DDF5] px-5 py-16">
            <div className="mx-auto max-w-xl">
              <h2 className="text-center font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
                {labels.scheduleHeading}
              </h2>

              <div className="relative mt-10 space-y-6 border-l-2 border-[#C8B6E8] pl-6">
                {data.schedule.map((item, idx) => (
                  <article
                    key={`${item.time}-${idx}`}
                    className="relative rounded-2xl border border-[#E8DDF5] bg-white p-5 shadow-xs"
                  >
                    <span className="absolute -left-[33px] top-6 grid size-4 place-items-center rounded-full border-2 border-[#C9A66B] bg-[#FFFCF8]" />
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A66B]">
                      <Clock size={13} /> {item.time}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-[#40364A]">
                      {isKm && item.titleKm ? item.titleKm : item.titleEn}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#857B8C]">
                      {isKm && item.descKm ? item.descKm : item.descEn}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Wedding Venue & Embedded Map */}
        <section className="border-t border-[#E8DDF5] bg-[#E8DDF5]/20 px-5 py-16">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
              {labels.venueHeading}
            </h2>
            <p className="mt-4 text-lg font-semibold text-[#40364A]">{venueName}</p>
            {venueAddress && <p className="mt-1.5 text-sm text-[#857B8C]">{venueAddress}</p>}

            <div className="mt-7 overflow-hidden rounded-2xl border border-[#C8B6E8]/70 bg-white shadow-sm">
              <iframe
                title="Wedding Venue Map"
                src={mapEmbedUrl}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#40364A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#574965]"
            >
              <MapPin size={16} className="text-[#C9A66B]" />
              {labels.getDirections}
              <ExternalLink size={14} />
            </a>
          </div>
        </section>

        {/* 6. Photo Gallery + Lightbox */}
        {showGallery && data.gallery && data.gallery.length > 0 && (
          <div className="border-t border-[#E8DDF5]">
            <GallerySection photos={data.gallery} heading={labels.galleryHeading} />
          </div>
        )}

        {/* 7. RSVP Section */}
        {showRsvp && (
          <section className="border-t border-[#E8DDF5] bg-[#E8DDF5]/30 px-5 py-16">
            <div className="mx-auto max-w-lg rounded-3xl border border-[#C8B6E8]/70 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-center font-serif text-3xl font-semibold text-[#40364A]">
                {labels.rsvpHeading}
              </h2>
              <p className="mt-2 text-center text-sm text-[#857B8C]">{labels.rsvpSubtitle}</p>

              {rsvpSuccess && (
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 size={17} /> {rsvpSuccess}
                </div>
              )}

              {rsvpError && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {rsvpError}
                </div>
              )}

              <form onSubmit={handleRsvp} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#857B8C]">
                    {labels.guestName}
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpForm.guestName}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, guestName: e.target.value }))}
                    placeholder={labels.guestNamePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#E8DDF5] px-4 py-3 text-sm outline-none focus:border-[#C8B6E8]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#857B8C]">
                      {labels.phone}
                    </label>
                    <input
                      type="tel"
                      value={rsvpForm.phone}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="012 345 678"
                      className="mt-1.5 w-full rounded-xl border border-[#E8DDF5] px-4 py-3 text-sm outline-none focus:border-[#C8B6E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#857B8C]">
                      {labels.attendees}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={rsvpForm.guestCount}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, guestCount: Number(e.target.value) }))}
                      className="mt-1.5 w-full rounded-xl border border-[#E8DDF5] px-4 py-3 text-sm outline-none focus:border-[#C8B6E8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#857B8C]">
                    {labels.attendance}
                  </label>
                  <select
                    value={rsvpForm.status}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#E8DDF5] bg-white px-4 py-3 text-sm outline-none focus:border-[#C8B6E8]"
                  >
                    <option value="ATTENDING">{labels.attending}</option>
                    <option value="DECLINED">{labels.declined}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#857B8C]">
                    {labels.message}
                  </label>
                  <textarea
                    rows={3}
                    value={rsvpForm.message}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={labels.messagePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#E8DDF5] px-4 py-3 text-sm outline-none focus:border-[#C8B6E8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={rsvpSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#40364A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#574965] disabled:opacity-60"
                >
                  <Send size={15} />
                  {rsvpSubmitting ? labels.submitting : labels.submitRsvp}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* 8. Closing Section */}
        <footer className="relative overflow-hidden border-t border-[#E8DDF5] bg-[#FFFCF8] px-5 py-16 text-center">
          <LavenderSprig className="pointer-events-none mx-auto mb-4 size-28 opacity-75" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A66B]">
            {labels.closingHeading}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#857B8C]">
            {labels.closingDefault}
          </p>
          <h3 className="mt-6 font-serif text-3xl font-semibold text-[#40364A]">{coupleName}</h3>
          <p className="mt-2 text-xs text-[#857B8C]">{formattedDate}</p>
          <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-[#857B8C]/70">
            EVORA INVITE
          </p>
        </footer>
      </div>
    </div>
  );
}

export default RoyalLavenderTemplate;
