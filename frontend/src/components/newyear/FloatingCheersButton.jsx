import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const CHEERS_AUDIO_SRC = "/audio/cheers-clink.wav";
const CHEERS_DURATION_MS = 5000;

function FloatingCheersButton({
  language = "en",
  externalTrigger = 0,
  stackedAboveFireworks = false,
  showMuteToggle = false,
}) {
  const isKm = language === "km";
  const prefersReduced = useReducedMotion();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [clinkKey, setClinkKey] = useState(0);

  const audioRef = useRef(null);
  const toastTimerRef = useRef(null);
  const lastExternalRef = useRef(externalTrigger);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const audio = new Audio(CHEERS_AUDIO_SRC);
    audio.preload = "none";
    audio.volume = 0.72;
    audio.loop = true;
    audioRef.current = audio;

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
        audioRef.current = null;
      }
    };
  }, []);

  const triggerCheers = useCallback(() => {
    setClinkKey((k) => k + 1);
    setShowToast(true);

    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setShowToast(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }, CHEERS_DURATION_MS);

    // Prevent overlapping playback on repeated clicks; never autoplay
    if (soundEnabledRef.current && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Ignore playback interruptions silently
        });
      }
    }
  }, []);

  useEffect(() => {
    if (externalTrigger > lastExternalRef.current) {
      lastExternalRef.current = externalTrigger;
      triggerCheers();
    }
  }, [externalTrigger, triggerCheers]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return next;
    });
  };

  const tooltipText = isKm ? "ជល់កែវអបអរ!" : "Cheers!";
  const messageText = isKm ? "ជល់កែវអបអរឆ្នាំ ២០២៧!" : "Cheers to 2027!";
  const muteLabel = soundEnabled
    ? isKm
      ? "បិទសំឡេងជល់កែវ"
      : "Mute cheers sound"
    : isKm
      ? "បើកសំឡេងជល់កែវ"
      : "Enable cheers sound";

  // Stacked cleanly above the Fireworks button + its small mute toggle on /new-year-2027
  const bottomStyle = stackedAboveFireworks
    ? { bottom: "calc(max(1.25rem, env(safe-area-inset-bottom)) + 6.75rem)" }
    : { bottom: "max(1.25rem, env(safe-area-inset-bottom))" };

  return (
    <>
      {/* Tasteful Glass-Clinking Celebration Overlay */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            key={clinkKey}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 top-20 z-[60] mx-auto flex w-fit max-w-[90vw] flex-col items-center gap-2 rounded-2xl border border-[#FDE68A]/55 bg-[#19120D]/88 px-6 py-4 text-center text-white shadow-[0_20px_50px_rgba(0,0,0,0.42)] backdrop-blur-md sm:top-24 sm:px-8 sm:py-5"
          >
            {/* Tasteful 5-Friends Table & Chairs Cheers Scene */}
            <div className="relative flex h-32 w-72 items-end justify-center overflow-hidden sm:h-36 sm:w-80">
              {/* Warm ambient glow behind the table */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-2 h-24 rounded-full bg-[#F59E0B]/22 blur-2xl"
              />

              {/* Sparkle burst pulsing right where all 5 glasses meet */}
              <motion.span
                aria-hidden="true"
                initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
                animate={
                  prefersReduced
                    ? undefined
                    : { scale: [0, 1.55, 0.85, 0], opacity: [0, 1, 0.8, 0] }
                }
                transition={{ duration: 0.95, delay: 0.14, repeat: 4, repeatDelay: 0.15 }}
                className="absolute left-1/2 top-[16%] z-20 -translate-x-1/2 text-[#FDE68A]"
              >
                <Sparkles size={24} />
              </motion.span>

              {/* Subtle floating celebration confetti dots */}
              {!prefersReduced &&
                [
                  { left: "14%", color: "#FDE68A", delay: 0 },
                  { left: "28%", color: "#EF4444", delay: 0.25 },
                  { left: "42%", color: "#FFFFFF", delay: 0.5 },
                  { left: "58%", color: "#F59E0B", delay: 0.15 },
                  { left: "72%", color: "#FB7185", delay: 0.4 },
                  { left: "86%", color: "#FDE68A", delay: 0.6 },
                ].map((dot, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 size-1.5 rounded-full"
                    style={{ left: dot.left, backgroundColor: dot.color }}
                    animate={{ y: [-8, 128], opacity: [0, 1, 1, 0], x: [0, idx % 2 === 0 ? 8 : -8] }}
                    transition={{ duration: 1.9, delay: dot.delay, repeat: 2, ease: "easeInOut" }}
                  />
                ))}

              <svg
                viewBox="0 0 320 132"
                className="relative z-10 h-full w-full"
                aria-hidden="true"
              >
                {/* Warm bokeh string lights */}
                <path
                  d="M 10 16 Q 160 36 310 16"
                  fill="none"
                  stroke="#FDE68A"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {[36, 78, 120, 160, 200, 242, 284].map((lx, i) => (
                  <circle
                    key={lx}
                    cx={lx}
                    cy={i === 3 ? 26 : i === 2 || i === 4 ? 24 : i === 1 || i === 5 ? 21 : 18}
                    r={i % 2 === 0 ? 2.4 : 2}
                    fill="#FDE68A"
                    fillOpacity="0.72"
                  />
                ))}

                {/* Floor line */}
                <line
                  x1="14"
                  y1="118"
                  x2="306"
                  y2="118"
                  stroke="#FDE68A"
                  strokeOpacity="0.22"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Back-row 3 chairs (subtle tops peeking behind table) */}
                {[110, 160, 210].map((cx) => (
                  <rect
                    key={`bc-${cx}`}
                    x={cx - 11}
                    y={58}
                    width="22"
                    height="20"
                    rx="4"
                    fill="none"
                    stroke="#D6B56D"
                    strokeOpacity="0.45"
                    strokeWidth="2.2"
                  />
                ))}

                {/* Back-row 3 friends raising glasses to the center */}
                {/* Friend 2: Back-Left */}
                <g>
                  <circle cx="110" cy="48" r="9.5" fill="#FDE68A" />
                  <path d="M 96 80 Q 98 61 110 61 Q 122 61 124 80" fill="#B91C1C" />
                  <motion.g
                    style={{ originX: "118px", originY: "66px" }}
                    initial={prefersReduced ? false : { rotate: -14 }}
                    animate={prefersReduced ? undefined : { rotate: [-14, 6, -12, 6, 0] }}
                    transition={{ duration: 1.05, repeat: 4, ease: "easeInOut" }}
                  >
                    <path d="M 118 66 L 138 52" stroke="#B91C1C" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(137 36)">
                      <rect x="0" y="4" width="10" height="14" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.1" />
                      <path d="M 0 4 Q 5 0 10 4 Z" fill="#FFFFFF" />
                    </g>
                  </motion.g>
                </g>

                {/* Friend 3: Center */}
                <g>
                  <circle cx="160" cy="43" r="10" fill="#FEF3C7" />
                  <path d="M 145 80 Q 147 57 160 57 Q 173 57 175 80" fill="#047857" />
                  <motion.g
                    style={{ originX: "160px", originY: "62px" }}
                    initial={prefersReduced ? false : { y: 4 }}
                    animate={prefersReduced ? undefined : { y: [4, -6, 3, -5, 0] }}
                    transition={{ duration: 1.0, repeat: 4, ease: "easeInOut" }}
                  >
                    <path d="M 160 62 L 160 48" stroke="#047857" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(155 30)">
                      <rect x="0" y="4" width="10" height="14" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.1" />
                      <path d="M 0 4 Q 5 0 10 4 Z" fill="#FFFFFF" />
                    </g>
                  </motion.g>
                </g>

                {/* Friend 4: Back-Right */}
                <g>
                  <circle cx="210" cy="48" r="9.5" fill="#FDE68A" />
                  <path d="M 196 80 Q 198 61 210 61 Q 222 61 224 80" fill="#1D4ED8" />
                  <motion.g
                    style={{ originX: "202px", originY: "66px" }}
                    initial={prefersReduced ? false : { rotate: 14 }}
                    animate={prefersReduced ? undefined : { rotate: [14, -6, 12, -6, 0] }}
                    transition={{ duration: 1.05, repeat: 4, ease: "easeInOut" }}
                  >
                    <path d="M 202 66 L 182 52" stroke="#1D4ED8" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(173 36)">
                      <rect x="0" y="4" width="10" height="14" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.1" />
                      <path d="M 0 4 Q 5 0 10 4 Z" fill="#FFFFFF" />
                    </g>
                  </motion.g>
                </g>

                {/* Side Chairs (Left & Right) */}
                <g stroke="#D6B56D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <path d="M 26 68 L 30 118" />
                  <path d="M 28 92 L 64 92 L 64 118" />
                </g>
                <g stroke="#D6B56D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <path d="M 294 68 L 290 118" />
                  <path d="M 292 92 L 256 92 L 256 118" />
                </g>

                {/* Long Party Table */}
                <g>
                  <rect x="74" y="78" width="172" height="7" rx="3" fill="#E3C275" />
                  <rect x="108" y="85" width="6" height="32" rx="2" fill="#C6A66B" />
                  <rect x="206" y="85" width="6" height="32" rx="2" fill="#C6A66B" />
                  <path d="M 94 118 L 128 118" stroke="#E3C275" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M 192 118 L 226 118" stroke="#E3C275" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Small candles on table */}
                  <rect x="132" y="72" width="4" height="6" rx="1" fill="#FFFBEB" />
                  <circle cx="134" cy="69" r="3" fill="#FDE68A" fillOpacity="0.85" />
                  <rect x="184" y="72" width="4" height="6" rx="1" fill="#FFFBEB" />
                  <circle cx="186" cy="69" r="3" fill="#FDE68A" fillOpacity="0.85" />
                </g>

                {/* Friend 1: Left End (seated on chair) */}
                <g>
                  <circle cx="52" cy="54" r="10.5" fill="#FDE68A" />
                  <path d="M 38 90 Q 40 67 55 68 L 68 85" fill="#DC2626" />
                  <path d="M 50 88 L 72 90 L 76 116" fill="none" stroke="#991B1B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <motion.g
                    style={{ originX: "62px", originY: "72px" }}
                    initial={prefersReduced ? false : { rotate: -16 }}
                    animate={prefersReduced ? undefined : { rotate: [-16, 8, -14, 8, 0] }}
                    transition={{ duration: 1.08, repeat: 4, ease: "easeInOut" }}
                  >
                    <path d="M 60 72 L 92 60" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
                    <g transform="translate(92 43)">
                      <rect x="0" y="5" width="11" height="15" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
                      <path d="M 0 5 Q 5.5 0 11 5 Z" fill="#FFFFFF" />
                      <path d="M 0 9 L -3.5 9 L -3.5 15 L 0 15" fill="none" stroke="#FEF3C7" strokeWidth="1.3" />
                    </g>
                  </motion.g>
                </g>

                {/* Friend 5: Right End (seated on chair) */}
                <g>
                  <circle cx="268" cy="54" r="10.5" fill="#FDE68A" />
                  <path d="M 282 90 Q 280 67 265 68 L 252 85" fill="#D97706" />
                  <path d="M 270 88 L 248 90 L 244 116" fill="none" stroke="#92400E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <motion.g
                    style={{ originX: "258px", originY: "72px" }}
                    initial={prefersReduced ? false : { rotate: 16 }}
                    animate={prefersReduced ? undefined : { rotate: [16, -8, 14, -8, 0] }}
                    transition={{ duration: 1.08, repeat: 4, ease: "easeInOut" }}
                  >
                    <path d="M 260 72 L 228 60" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
                    <g transform="translate(217 43)">
                      <rect x="0" y="5" width="11" height="15" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
                      <path d="M 0 5 Q 5.5 0 11 5 Z" fill="#FFFFFF" />
                      <path d="M 11 9 L 14.5 9 L 14.5 15 L 11 15" fill="none" stroke="#FEF3C7" strokeWidth="1.3" />
                    </g>
                  </motion.g>
                </g>
              </svg>
            </div>

            <p className="font-display text-lg font-extrabold tracking-tight text-[#FDE68A] sm:text-xl">
              {messageText}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Cheers Control Cluster */}
      <div
        className="fixed right-4 z-[56] flex flex-col items-end gap-2 sm:right-6"
        style={bottomStyle}
      >
        {showMuteToggle && (
          <motion.button
            type="button"
            onClick={toggleSound}
            aria-label={muteLabel}
            aria-pressed={soundEnabled}
            title={muteLabel}
            whileHover={prefersReduced ? undefined : { scale: 1.08 }}
            whileTap={prefersReduced ? undefined : { scale: 0.92 }}
            className={`grid size-8 place-items-center rounded-full border shadow-md backdrop-blur-sm transition ${
              soundEnabled
                ? "border-[#FDE68A] bg-white/95 text-[#92400E] hover:bg-[#FFFBEB]"
                : "border-[#E5E7EB] bg-white/90 text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            {soundEnabled ? <Volume2 size={15} strokeWidth={2.1} /> : <VolumeX size={15} strokeWidth={2.1} />}
          </motion.button>
        )}

        <div className="group relative flex items-center">
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[#171717]/92 px-3.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:inline-flex"
          >
            {tooltipText}
          </span>

          <motion.button
            type="button"
            onClick={triggerCheers}
            aria-label={tooltipText}
            title={tooltipText}
            animate={prefersReduced ? undefined : { y: [0, -3, 0] }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 3.6, delay: 0.5, repeat: Infinity, ease: "easeInOut" }
            }
            whileHover={prefersReduced ? undefined : { scale: 1.09, rotate: -6 }}
            whileTap={prefersReduced ? undefined : { scale: 0.9, rotate: 10 }}
            className="relative grid size-12 place-items-center rounded-full border-2 border-[#FDE68A]/80 bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#B45309] text-2xl shadow-[0_10px_24px_rgba(180,83,9,0.42),0_0_16px_rgba(253,230,138,0.28)] transition hover:border-[#FEF3C7] hover:shadow-[0_14px_30px_rgba(180,83,9,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:ring-offset-2 sm:size-[52px]"
          >
            <span aria-hidden="true" className="select-none leading-none">
              🍺
            </span>
          </motion.button>
        </div>
      </div>
    </>
  );
}

export default FloatingCheersButton;
