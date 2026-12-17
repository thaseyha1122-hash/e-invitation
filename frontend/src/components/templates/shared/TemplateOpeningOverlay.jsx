import { AnimatePresence, motion } from "framer-motion";
import { MailOpen, Sparkles } from "lucide-react";

function TemplateOpeningOverlay({
  open,
  onOpen,
  variant = "lavender",
  openingStyle = "curtain",
  title = "",
  subtitle = "",
  guestName = "",
  isKm = false,
  primaryColor = "#8F78A8",
  accentColor = "#C6A66B",
}) {
  const isKhmer = variant === "royal-khmer";
  const isMinimal = variant === "modern-minimal";

  const doorBg = isKhmer
    ? "linear-gradient(160deg, #6E1423 0%, #4A0D18 100%)"
    : isMinimal
      ? "linear-gradient(160deg, #FAF6EE 0%, #EFE7D8 100%)"
      : `linear-gradient(160deg, ${primaryColor} 0%, #4B3763 100%)`;

  const textColor = isMinimal ? "#2D2722" : "#FFFFFF";
  const goldColor = isMinimal ? "#8B6F47" : accentColor || "#F6D992";

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          className="absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
        >
          {/* Left & Right Animated Doors / Book / Curtain */}
          {openingStyle === "card" || openingStyle === "letterReveal" ? (
            <motion.div
              initial={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                scale: openingStyle === "letterReveal" ? 1.06 : 0.94,
                y: openingStyle === "letterReveal" ? -24 : 0,
                transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              }}
              className="absolute inset-0"
              style={{ background: doorBg }}
            />
          ) : (
            <>
              <motion.div
                initial={{ x: 0, rotateY: 0 }}
                exit={{
                  x: "-100%",
                  rotateY: openingStyle === "book" ? -35 : 0,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute inset-y-0 left-0 w-1/2 border-r"
                style={{ background: doorBg, borderColor: `${goldColor}55` }}
              />
              <motion.div
                initial={{ x: 0, rotateY: 0 }}
                exit={{
                  x: "100%",
                  rotateY: openingStyle === "book" ? 35 : 0,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute inset-y-0 right-0 w-1/2 border-l"
                style={{ background: doorBg, borderColor: `${goldColor}55` }}
              />
            </>
          )}

          {/* Center Seal & Guest Card */}
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.3 } }}
            className="relative z-10 mx-5 w-full max-w-xs rounded-2xl border p-6 text-center shadow-2xl backdrop-blur-sm"
            style={{
              borderColor: `${goldColor}88`,
              backgroundColor: isMinimal ? "rgba(255,253,249,0.92)" : "rgba(20,14,24,0.68)",
              color: textColor,
            }}
          >
            <div
              className="mx-auto grid size-11 place-items-center rounded-full border"
              style={{ borderColor: goldColor, color: goldColor }}
            >
              <Sparkles size={18} />
            </div>

            <p
              className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: goldColor }}
            >
              {subtitle || (isKm ? "សូមគោរពអញ្ជើញ" : "You Are Invited")}
            </p>

            <h2
              className="mt-2 text-xl font-bold leading-snug"
              style={{ fontFamily: isKm ? '"Moul", "Kantumruy Pro", serif' : undefined }}
            >
              {title}
            </h2>

            {guestName && (
              <div
                className="mt-3 rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{ borderColor: `${goldColor}66`, color: goldColor }}
              >
                {guestName}
              </div>
            )}

            <button
              type="button"
              onClick={onOpen}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition hover:brightness-105"
              style={{
                backgroundColor: goldColor,
                color: isMinimal ? "#FFFFFF" : "#2D1D14",
              }}
            >
              <MailOpen size={14} />
              <span>{isKm ? "បើកលិខិតអញ្ជើញ" : "Open Invitation"}</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TemplateOpeningOverlay;
