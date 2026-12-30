import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PartyPopper, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { getNewYearTemplateById } from "../../config/newYear2027";

const SECRET_MESSAGE_KM =
  "សួស្តីឆ្នាំថ្មី ២០២៧! សូមជូនពរឱ្យមិត្តភក្តិជួបតែសំណាងល្អ ជោគជ័យ និងអនុស្សាវរីយ៍សប្បាយៗបន្ថែមទៀត។";

const SECRET_BONUS_KM =
  "សូមឱ្យឆ្នាំ ២០២៧ នាំមកនូវសុខភាពល្អ ភាពកក់ក្តៅក្នុងចិត្ត និងការសម្រេចបំណងប្រាថ្នាទាំងអស់របស់អ្នក!";

const SECRET_MESSAGE_EN =
  "Happy New Year 2027! Wishing my friends good luck, great success, and many more joyful memories together.";

const SECRET_BONUS_EN =
  "May 2027 bring you good health, peace of mind, and every dream your heart wishes for!";

function SecretNewYearWish({
  templateId,
  language = "km",
  heroMessage = "",
  customMessage = "",
  onTriggerFireworks,
  mode = "fullscreen",
}) {
  const prefersReduced = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);

  const template = getNewYearTemplateById(templateId);
  const { theme, animation = {} } = template;
  const giftColors = animation.giftColors || {
    primary: "#991B1B",
    primaryLid: "#B91C1C",
    secondary: "#D6B56D",
    secondaryLid: "#E5C982",
    ribbon: "#D6B56D",
  };
  const isLight = template.id === "fresh-beginning";
  const isKm = language === "km";

  const resolvedSecretText = customMessage.trim()
    ? customMessage.trim()
    : isKm
      ? heroMessage.trim() === SECRET_MESSAGE_KM
        ? SECRET_BONUS_KM
        : SECRET_MESSAGE_KM
      : heroMessage.trim() === SECRET_MESSAGE_EN
        ? SECRET_BONUS_EN
        : SECRET_MESSAGE_EN;

  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? template.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;

  const handleOpen = () => {
    if (opened || openingAnim) return;
    setSparkleKey((k) => k + 1);
    setOpeningAnim(true);
    if (onTriggerFireworks) {
      onTriggerFireworks();
    }
    window.setTimeout(
      () => {
        setOpened(true);
        setOpeningAnim(false);
      },
      prefersReduced ? 40 : 480
    );
  };

  const handleReplay = () => {
    setOpened(false);
    setOpeningAnim(false);
  };

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
      aria-label={isKm ? "សារសម្ងាត់ឆ្នាំថ្មី" : "Secret New Year Wish"}
      className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br text-center shadow-[0_22px_58px_rgba(0,0,0,0.28)] ${theme.gradient} ${
        mode === "fullscreen" ? "px-5 py-10 sm:px-9 sm:py-12" : "px-4 py-8 sm:px-6 sm:py-10"
      }`}
      style={{ border: `1px solid ${theme.border}`, color: theme.text }}
    >
      {/* Subtle Template Background Artwork Layer */}
      {template.backgroundImage && (
        <img
          src={template.backgroundImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(circle at 50% 45%, rgba(255,252,245,0.82), rgba(236,245,240,0.92))"
            : "radial-gradient(circle at 50% 40%, rgba(15,10,16,0.38), rgba(10,6,12,0.72))",
        }}
      />

      {/* Subtle warm ambient glow matched to template */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full blur-3xl"
        style={{ backgroundColor: theme.accentSoft }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full blur-3xl"
        style={{ backgroundColor: theme.accentSoft, opacity: 0.7 }}
      />

      {/* Inner hairline frame matched to template */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl sm:inset-4"
        style={{ border: `1px solid ${theme.border}`, opacity: 0.42 }}
      />

      {/* Subtle floating ambient particles matched to template */}
      {!prefersReduced &&
        [
          { left: "10%", top: "18%", size: 4, delay: 0 },
          { left: "24%", top: "12%", size: 3, delay: 0.7 },
          { left: "78%", top: "14%", size: 4, delay: 0.4 },
          { left: "90%", top: "24%", size: 3, delay: 1.1 },
          { left: "14%", top: "82%", size: 3, delay: 0.9 },
          { left: "86%", top: "78%", size: 4, delay: 0.2 },
        ].map((p, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: theme.accent,
            }}
            animate={{ y: [0, -10, 0], opacity: [0.22, 0.72, 0.22] }}
            transition={{
              duration: 3.8 + idx * 0.4,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

      <div className="relative z-10 mx-auto max-w-lg">
        <p
          className={`inline-flex items-center gap-2 font-semibold ${
            isKm ? "text-[13px]" : "text-[10.5px] uppercase tracking-[0.2em]"
          }`}
          style={{ color: theme.accent }}
        >
          <span className="h-px w-5" style={{ background: theme.divider }} aria-hidden="true" />
          <span>{isKm ? "កាដូពិសេសសម្រាប់អ្នក" : "A Little Surprise"}</span>
          <span className="h-px w-5" style={{ background: theme.divider }} aria-hidden="true" />
        </p>

        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="secret-closed"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -10 }}
              transition={{ duration: 0.35 }}
              className="mt-5 flex flex-col items-center"
            >
              {/* Animated Crimson & Gold Gift Box */}
              <div className="relative flex h-32 w-36 items-center justify-center">
                {/* Golden sparkle burst during opening */}
                {!prefersReduced && openingAnim && (
                  <span
                    key={sparkleKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    {[
                      { x: -46, y: -32 },
                      { x: 46, y: -32 },
                      { x: -60, y: 0 },
                      { x: 60, y: 0 },
                      { x: 0, y: -48 },
                      { x: -24, y: -40 },
                      { x: 24, y: -40 },
                    ].map((pt, i) => (
                      <motion.span
                        key={i}
                        className="absolute size-2 rounded-full bg-[#FDE68A] shadow-[0_0_10px_#FDE68A]"
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                        animate={{
                          x: pt.x,
                          y: pt.y,
                          scale: [0.6, 1.35, 0],
                          opacity: [1, 0.95, 0],
                        }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                      />
                    ))}
                  </span>
                )}

                {/* Subtle inviting golden pulse ring behind the gift */}
                {!prefersReduced && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [0.92, 1.24, 0.92], opacity: [0.45, 0.12, 0.45] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute size-24 rounded-full bg-[#FDE68A]/35 blur-md"
                  />
                )}

                <motion.button
                  type="button"
                  onClick={handleOpen}
                  aria-label={isKm ? "បើកកាដូសារសម្ងាត់" : "Open secret gift"}
                  title={isKm ? "ចុចលើកាដូ" : "Tap the gift"}
                  animate={
                    prefersReduced
                      ? undefined
                      : openingAnim
                        ? { scale: [1, 1.12, 0.96] }
                        : {
                            y: [0, -6, 0, -3, 0],
                            rotate: [0, -5, 5, -4, 4, 0],
                          }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : openingAnim
                        ? { duration: 0.45 }
                        : { duration: 2.6, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }
                  }
                  whileHover={prefersReduced ? undefined : { scale: 1.12, rotate: [0, -6, 6, 0] }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  className="group relative cursor-pointer focus:outline-none"
                >
                  <svg viewBox="0 0 120 120" className="h-28 w-28 drop-shadow-[0_14px_26px_rgba(0,0,0,0.38)]">
                    {/* Gift Box Base (matched to template palette) */}
                    <rect x="20" y="52" width="80" height="54" rx="8" fill="#FFF7EB" />
                    <rect x="20" y="52" width="80" height="54" rx="8" fill="none" stroke={theme.accent} strokeWidth="2.5" />
                    <rect x="53" y="52" width="14" height="54" fill={giftColors.primary} />
                    <rect x="20" y="74" width="80" height="9" fill={giftColors.ribbon} fillOpacity="0.88" />

                    {/* Animated Lid + Ribbon Bow */}
                    <motion.g
                      animate={
                        prefersReduced
                          ? undefined
                          : openingAnim
                            ? { y: -26, rotate: -14, opacity: 0.25 }
                            : { y: 0, rotate: 0, opacity: 1 }
                      }
                      style={{ originX: "60px", originY: "42px" }}
                      transition={{ duration: 0.46, ease: "easeOut" }}
                    >
                      <rect x="14" y="34" width="92" height="20" rx="6" fill={giftColors.primaryLid} stroke={theme.accent} strokeWidth="2" />
                      <rect x="53" y="34" width="14" height="20" fill={giftColors.ribbon} />
                      <path
                        d="M60 34 C44 12, 26 18, 34 32 C39 38, 52 36, 60 34 Z"
                        fill={theme.accent}
                        stroke={giftColors.secondary}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M60 34 C76 12, 94 18, 86 32 C81 38, 68 36, 60 34 Z"
                        fill={theme.accent}
                        stroke={giftColors.secondary}
                        strokeWidth="1.5"
                      />
                      <circle cx="60" cy="34" r="5.5" fill={giftColors.primary} stroke="#FFFBF2" strokeWidth="1.5" />
                    </motion.g>
                  </svg>
                </motion.button>
              </div>

              <h3
                className={`mt-2 ${
                  isKm ? "text-lg font-normal leading-[1.7] sm:text-xl" : "text-xl font-semibold sm:text-2xl"
                }`}
                style={{ fontFamily: displayFont, color: isLight ? theme.text : "#FFF9F0" }}
              >
                {isKm
                  ? "អ្នកមានសារពិសេសមួយកំពុងរង់ចាំ..."
                  : "A special message is waiting for you..."}
              </h3>
            </motion.div>
          ) : (
            <motion.div
              key="secret-opened"
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-5 overflow-hidden rounded-2xl border-2 bg-gradient-to-b from-[#FFFDFA] via-[#FFF9F0] to-[#FFF4E8] px-5 py-7 text-[#2A1D24] shadow-[0_20px_52px_rgba(0,0,0,0.34),inset_0_0_0_1px_rgba(214,181,109,0.22)] sm:px-8 sm:py-9"
              style={{ borderColor: theme.accent }}
            >
              {/* Delicate inner stationery frame inside the unfolded letter */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-dashed opacity-40"
                style={{ borderColor: theme.accent }}
              />
              <div className="relative z-10 mx-auto mb-4 flex items-center justify-center gap-2">
                <span className="h-px w-8" style={{ background: theme.divider }} aria-hidden="true" />
                <Sparkles size={16} style={{ color: giftColors.primary }} />
                <span className="h-px w-8" style={{ background: theme.divider }} aria-hidden="true" />
              </div>

              {/* Secret Wish Message */}
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
                className={`mx-auto max-w-md whitespace-pre-line text-[#2A1D24] ${
                  isKm
                    ? "text-[16px] leading-[2] sm:text-[18px]"
                    : "text-base leading-relaxed sm:text-lg"
                }`}
                style={{ fontFamily: bodyFont }}
              >
                {resolvedSecretText}
              </motion.p>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35 }}
                className={`mt-5 font-semibold ${
                  isKm ? "text-[15.5px] leading-[1.8]" : "text-sm sm:text-base"
                }`}
                style={{ color: giftColors.primary }}
              >
                {isKm
                  ? "សូមឱ្យឆ្នាំថ្មីនេះពោរពេញដោយស្នាមញញឹម ❤️"
                  : "May this new year be filled with smiles ❤️"}
              </motion.p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onTriggerFireworks?.()}
                  className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold text-[#FFF9F0] shadow-md transition hover:brightness-110"
                  style={{ backgroundColor: giftColors.primary }}
                >
                  <PartyPopper size={15} />
                  <span>{isKm ? "អបអរសាទរឆ្នាំថ្មី!" : "Celebrate New Year!"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border bg-white px-4 text-xs font-semibold transition hover:bg-[#FFF7EB]"
                  style={{ borderColor: theme.accent, color: giftColors.primary }}
                >
                  <RotateCcw size={13} />
                  <span>{isKm ? "មើលម្តងទៀត" : "Replay"}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

export default SecretNewYearWish;
