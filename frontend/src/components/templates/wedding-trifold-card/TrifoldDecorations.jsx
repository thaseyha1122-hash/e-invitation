import { motion, useReducedMotion } from "framer-motion";
import trifoldBgImage from "../../../assets/template/trifold/image.png";

/**
 * Decorative SVG & visual primitives for the Tri-fold Card wedding template.
 * Palette: Cream-sage paper (#FAF6EE / #E8EDE6), antique gold foil (#C6A66B / #9E7B3B),
 * and deep sage-charcoal ink (#2F352E).
 */

const AMBIENT_MOTES = [
  { id: "m1", left: "8%", top: "18%", size: 7, duration: 11, delay: 0 },
  { id: "m2", left: "22%", top: "68%", size: 5, duration: 14, delay: 1.5 },
  { id: "m3", left: "38%", top: "32%", size: 6, duration: 12, delay: 0.8 },
  { id: "m4", left: "54%", top: "78%", size: 8, duration: 15, delay: 2.2 },
  { id: "m5", left: "72%", top: "24%", size: 5, duration: 13, delay: 1.1 },
  { id: "m6", left: "86%", top: "62%", size: 7, duration: 11, delay: 0.4 },
  { id: "m7", left: "14%", top: "88%", size: 6, duration: 16, delay: 2.8 },
  { id: "m8", left: "92%", top: "14%", size: 6, duration: 13, delay: 1.9 },
];

export function TrifoldAmbientBackground() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F5EFE4]"
    >
      {/* Custom Khmer Kbach & Lotus Paper Background Asset — crisp on all devices */}
      <img
        src={trifoldBgImage}
        alt=""
        className="h-full w-full object-cover md:object-contain object-center opacity-95"
      />

      {/* Breathing warm sage & champagne-gold light washes */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.12, 1], opacity: [0.35, 0.6, 0.35] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,252,244,0.65)_0%,rgba(228,234,225,0)_70%)]"
      />
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.15, 1], opacity: [0.3, 0.55, 0.3] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -right-24 bottom-10 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(198,166,107,0.22)_0%,rgba(228,234,225,0)_72%)]"
      />

      {/* Slow-rotating botanical gold-foil watermark crest */}
      <motion.svg
        viewBox="0 0 400 400"
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={{ duration: 110, repeat: Infinity, ease: "linear" }}
        className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 text-[#B89352]/[0.08]"
        fill="none"
      >
        <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="200" cy="200" r="142" stroke="currentColor" strokeWidth="0.8" />
        <path
          d="M200 20C214 70 214 130 200 200C186 130 186 70 200 20ZM200 380C214 330 214 270 200 200C186 270 186 330 200 380ZM20 200C70 186 130 186 200 200C130 214 70 214 20 200ZM380 200C330 186 270 186 200 200C270 214 330 214 380 200Z"
          stroke="currentColor"
          strokeWidth="0.8"
        />
      </motion.svg>

      {/* Drifting gold-foil petals / light motes */}
      {!prefersReduced &&
        AMBIENT_MOTES.map((mote) => (
          <motion.span
            key={mote.id}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -34, 0],
              x: [0, 12, -8, 0],
              opacity: [0.15, 0.65, 0.15],
              scale: [0.9, 1.25, 0.9],
            }}
            transition={{
              duration: mote.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: mote.delay,
            }}
            className="absolute rounded-full bg-[#C6A66B] shadow-[0_0_8px_rgba(198,166,107,0.55)]"
          />
        ))}
    </div>
  );
}

const BURST_PARTICLES = [
  { id: "b1", left: "12%", xDrift: -28, rotate: 140, delay: 0.05, duration: 3.6, color: "#C6A66B", size: 9 },
  { id: "b2", left: "20%", xDrift: 24, rotate: -120, delay: 0.2, duration: 4.1, color: "#E6C98A", size: 7 },
  { id: "b3", left: "28%", xDrift: -18, rotate: 180, delay: 0.1, duration: 3.8, color: "#FAF6EE", size: 8 },
  { id: "b4", left: "36%", xDrift: 32, rotate: -160, delay: 0.35, duration: 4.3, color: "#C6A66B", size: 10 },
  { id: "b5", left: "44%", xDrift: -22, rotate: 110, delay: 0.15, duration: 3.9, color: "#D4AF37", size: 8 },
  { id: "b6", left: "50%", xDrift: 16, rotate: 200, delay: 0.0, duration: 4.0, color: "#FAF6EE", size: 9 },
  { id: "b7", left: "58%", xDrift: -30, rotate: -140, delay: 0.25, duration: 4.2, color: "#C6A66B", size: 7 },
  { id: "b8", left: "66%", xDrift: 26, rotate: 150, delay: 0.12, duration: 3.7, color: "#E6C98A", size: 9 },
  { id: "b9", left: "74%", xDrift: -20, rotate: -190, delay: 0.3, duration: 4.4, color: "#FAF6EE", size: 8 },
  { id: "b10", left: "82%", xDrift: 28, rotate: 130, delay: 0.18, duration: 3.8, color: "#C6A66B", size: 9 },
  { id: "b11", left: "90%", xDrift: -24, rotate: -110, delay: 0.28, duration: 4.1, color: "#D4AF37", size: 7 },
];

export function CelebrationBurst({ active = false }) {
  const prefersReduced = useReducedMotion();
  if (!active || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {BURST_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          style={{
            left: p.left,
            top: "-16px",
            width: p.size,
            height: p.size * 1.4,
            backgroundColor: p.color,
          }}
          initial={{ y: -20, x: 0, opacity: 0, rotate: 0, scale: 0.7 }}
          animate={{
            y: ["0vh", "52vh", "96vh"],
            x: [0, p.xDrift, p.xDrift * 0.5],
            opacity: [0, 0.9, 0.7, 0],
            rotate: [0, p.rotate, p.rotate * 1.6],
            scale: [0.7, 1.1, 0.9],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute rounded-[3px] shadow-[0_2px_6px_rgba(198,166,107,0.35)]"
        />
      ))}
    </div>
  );
}

export function FloralCorner({ position = "top-left", className = "" }) {
  const rotationMap = {
    "top-left": "rotate-0",
    "top-right": "scale-x-[-1]",
    "bottom-left": "scale-y-[-1]",
    "bottom-right": "scale-x-[-1] scale-y-[-1]",
  };

  const posMap = {
    "top-left": "top-2.5 left-2.5",
    "top-right": "top-2.5 right-2.5",
    "bottom-left": "bottom-2.5 left-2.5",
    "bottom-right": "bottom-2.5 right-2.5",
  };

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-16 w-16 sm:h-20 sm:w-20 text-[#B89352]/75 ${posMap[position] || ""} ${rotationMap[position] || ""} ${className}`}
    >
      {/* Outer hairline L-frame */}
      <path d="M6 72V12C6 8.686 8.686 6 12 6H72" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M12 58V16C12 13.791 13.791 12 16 12H58" stroke="currentColor" strokeWidth="0.75" opacity="0.4" />
      {/* Botanical stem & leaves */}
      <path
        d="M16 16C26 18 35 24 42 32M16 16C18 26 24 35 32 42"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M27 19C31 15 38 15 41 18C37 22 31 22 27 19Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M19 27C15 31 15 38 18 41C22 37 22 31 19 27Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      {/* Corner blossom */}
      <circle cx="16" cy="16" r="4.2" fill="#FAF6EE" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />
      <circle cx="24" cy="12" r="1.4" fill="currentColor" opacity="0.7" />
      <circle cx="12" cy="24" r="1.4" fill="currentColor" opacity="0.7" />
      <circle cx="46" cy="35" r="1.2" fill="currentColor" opacity="0.55" />
      <circle cx="35" cy="46" r="1.2" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

export function GoldFoilDivider({ className = "" }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#C6A66B]" />
      <svg viewBox="0 0 32 16" className="h-3.5 w-7 text-[#B89352]" fill="none">
        <path
          d="M16 2L20 8L16 14L12 8L16 2Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="5" cy="8" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="27" cy="8" r="1.5" fill="currentColor" opacity="0.7" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#C6A66B]" />
    </div>
  );
}

export function GoldWaxSeal({ initials = "S&M", onClick, label = "Open Invitation" }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      animate={
        prefersReduced
          ? undefined
          : {
              y: [0, -5, 0],
              scale: [1, 1.04, 1],
              rotate: [-1.5, 1.5, -1.5],
            }
      }
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      whileHover={prefersReduced ? undefined : { scale: 1.09 }}
      whileTap={prefersReduced ? undefined : { scale: 0.92 }}
      className="group relative inline-flex h-24 w-24 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C6A66B]/40 cursor-pointer"
    >
      {/* Expanding gold shimmer halo */}
      {!prefersReduced ? (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.95, 1.38], opacity: [0.55, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#C6A66B]/70"
        />
      ) : null}

      {/* Organic wax outer rim */}
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full drop-shadow-[0_10px_20px_rgba(74,56,28,0.34)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="waxGoldGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E6C98A" />
            <stop offset="55%" stopColor="#C6A66B" />
            <stop offset="100%" stopColor="#8E6C32" />
          </radialGradient>
        </defs>
        <path
          d="M60 4C70 3 79 8 88 12C97 16 107 23 111 34C115 44 117 55 114 66C111 77 109 89 100 97C91 106 79 112 66 114C53 116 40 113 29 106C18 99 10 89 7 77C4 65 4 51 9 39C14 27 23 17 34 11C43 6 51 5 60 4Z"
          fill="url(#waxGoldGrad)"
        />
        <circle
          cx="60"
          cy="60"
          r="41"
          fill="none"
          stroke="#F7E7C0"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <circle
          cx="60"
          cy="60"
          r="37"
          fill="none"
          stroke="#6E5122"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>

      {/* Embossed initials */}
      <span
        className="relative z-10 select-none text-lg font-semibold tracking-wider text-[#FFF7E2] drop-shadow-[0_1px_1px_rgba(92,66,22,0.75)]"
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
      >
        {initials}
      </span>
    </motion.button>
  );
}

export function ScallopedPortraitFrame({ imageUrl, alt, label, name, subName }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative p-2.5">
        {/* Scalloped gold border SVG */}
        <svg
          viewBox="0 0 220 220"
          className="pointer-events-none absolute inset-0 h-full w-full text-[#C6A66B]"
          aria-hidden="true"
        >
          <path
            d="M110 8 C121 8 128 15 138 17 C148 19 157 14 166 20 C175 26 177 36 185 43 C193 50 203 50 207 60 C211 70 207 80 211 90 C215 100 216 110 211 120 C207 130 211 140 207 150 C203 160 193 160 185 167 C177 174 175 184 166 190 C157 196 148 191 138 193 C128 195 121 202 110 202 C99 202 92 195 82 193 C72 191 63 196 54 190 C45 184 43 174 35 167 C27 160 17 160 13 150 C9 140 13 130 9 120 C4 110 5 100 9 90 C13 80 9 70 13 60 C17 50 27 50 35 43 C43 36 45 26 54 20 C63 14 72 19 82 17 C92 15 99 8 110 8 Z"
            fill="#FAF6EE"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>

        <div className="relative h-40 w-40 sm:h-48 sm:w-48 overflow-hidden rounded-full border-2 border-[#C6A66B]/50 bg-[#EDE6D8] shadow-inner">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={alt || name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-[#9E7B3B]">
              {name?.[0] || "♥"}
            </div>
          )}
        </div>
      </div>

      {label ? (
        <span className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9E7B3B]">
          {label}
        </span>
      ) : null}
      <h3
        className="mt-1 text-xl sm:text-2xl font-semibold text-[#2F352E]"
        style={{ fontFamily: "'Cormorant Garamond', 'Noto Serif Khmer', serif" }}
      >
        {name}
      </h3>
      {subName ? (
        <p className="mt-0.5 text-sm text-[#5A6158]">{subName}</p>
      ) : null}
    </div>
  );
}

export function GuestInviteBanner({
  title,
  honorifics,
  prefix,
  guestName = "",
  isKm = true,
  compact = false,
}) {
  return (
    <div
      className={
        compact
          ? "relative w-full py-2 text-center"
          : "relative overflow-hidden rounded-2xl border border-[#C6A66B]/75 bg-[#FAF6EE]/45 px-5 py-6 sm:px-8 sm:py-7 text-center shadow-[0_12px_32px_rgba(47,53,46,0.08)]"
      }
    >
      {!compact ? (
        <>
          <FloralCorner position="top-left" className="scale-75 origin-top-left" />
          <FloralCorner position="top-right" className="scale-75 origin-top-right" />
          <FloralCorner position="bottom-left" className="scale-75 origin-bottom-left" />
          <FloralCorner position="bottom-right" className="scale-75 origin-bottom-right" />
        </>
      ) : null}

      <div className="relative z-10 flex flex-col items-center">
        <h2
          className={`${compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"} font-semibold leading-relaxed text-[#9E7B3B]`}
          style={{
            fontFamily: isKm
              ? "'Moul', 'Noto Serif Khmer', serif"
              : "'Cormorant Garamond', Georgia, serif",
          }}
        >
          {title}
        </h2>

        {honorifics ? (
          <p
            className={`${compact ? "mt-1 text-xs sm:text-sm" : "mt-2 text-sm sm:text-base"} font-medium leading-relaxed text-[#4E564D]`}
            style={{
              fontFamily: isKm
                ? "'Kantumruy Pro', 'Battambang', sans-serif"
                : "'Cormorant Garamond', Georgia, serif",
            }}
          >
            {honorifics}
          </p>
        ) : null}

        {/* Ornate Gold Cartouche Nameplate */}
        <div className={`${compact ? "mt-3" : "mt-4"} flex w-full max-w-md items-center justify-center`}>
          {/* Left Kbach Tip */}
          <svg
            viewBox="0 0 24 44"
            className="h-10 w-5 shrink-0 text-[#B89352]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M24 2C16 2 12 10 4 22C12 34 16 42 24 42"
              fill="#FAF6EE"
              fillOpacity="0.85"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="14" cy="22" r="2.2" fill="currentColor" />
          </svg>

          <div className="flex min-h-[40px] flex-1 items-center justify-center gap-2 border-y-[1.8px] border-[#B89352] bg-[#FAF6EE]/85 px-3 py-1.5 text-xs sm:text-sm">
            <span className="shrink-0 font-semibold text-[#2F352E]">{prefix}</span>
            {guestName ? (
              <span className="truncate font-semibold text-[#9E7B3B]">{guestName}</span>
            ) : (
              <span className="flex-1 border-b border-dotted border-[#5A6158]/70 pb-1" />
            )}
          </div>

          {/* Right Kbach Tip */}
          <svg
            viewBox="0 0 24 44"
            className="h-10 w-5 shrink-0 scale-x-[-1] text-[#B89352]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M24 2C16 2 12 10 4 22C12 34 16 42 24 42"
              fill="#FAF6EE"
              fillOpacity="0.85"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="14" cy="22" r="2.2" fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  );
}
