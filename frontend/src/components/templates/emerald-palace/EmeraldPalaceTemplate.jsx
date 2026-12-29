import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  Home,
  Images,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  QrCode,
  RotateCcw,
  RotateCw,
  Send,
  X,
  ZoomIn,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import brandLogo from "../../../assets/logo/second-logo.png";
import simpleWayLogo from "../../../assets/logo/simple_way.png";
import { usePublicSiteContent } from "../../../hooks/usePublicSiteContent";
import { EASE_IN_OUT, EASE_OUT } from "../../../motion/config";
import { Reveal } from "../../../motion/Reveal";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import { DiamondOrnament, KbachCorner, LotusDivider } from "./EmeraldDecorations";
import { emeraldPalaceLabels, sampleEmeraldPalaceData } from "./emeraldPalaceCopy";

const LANG_STORAGE_KEY = "evora_emerald_lang";
const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
const KHMER_WEEKDAYS = [
  "ថ្ងៃអាទិត្យ",
  "ថ្ងៃចន្ទ",
  "ថ្ងៃអង្គារ",
  "ថ្ងៃពុធ",
  "ថ្ងៃព្រហស្បតិ៍",
  "ថ្ងៃសុក្រ",
  "ថ្ងៃសៅរ៍",
];
const KHMER_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

function toKhmerDigits(value) {
  return String(value).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function formatKhmerDate(dateObj, startTime = "") {
  const weekday = KHMER_WEEKDAYS[dateObj.getDay()];
  const day = toKhmerDigits(dateObj.getDate());
  const month = KHMER_MONTHS[dateObj.getMonth()];
  const year = toKhmerDigits(dateObj.getFullYear());
  const base = `${weekday} ទី${day} ខែ${month} ឆ្នាំ${year}`;
  return startTime ? `${base} វេលាម៉ោង ${toKhmerDigits(startTime)}` : base;
}

function buildGoogleCalendarUrl({ title, details, location, eventDate }) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title || "Wedding Ceremony",
  });
  if (details) params.set("details", details);
  if (location) params.set("location", location);
  if (eventDate) {
    const start = new Date(eventDate);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
      const fmt = (d) =>
        d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      params.set("dates", `${fmt(start)}/${fmt(end)}`);
    }
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* -------------------------------------------------------------------------- */
/*  Sub-components for Emerald Palace (Olive-Gold Royal Edition)              */
/* -------------------------------------------------------------------------- */

function FallingPetalsOverlay({ active = true, embedded = false }) {
  const prefersReduced = useReducedMotion();
  const petalGradId = useId();
  const petals = useMemo(
    () => [
      { left: "6%", size: 15, dur: 11.5, delay: 0, sway: 22, rot: 25, opacity: 0.9 },
      { left: "18%", size: 12, dur: 14, delay: 2.2, sway: -18, rot: -40, opacity: 0.78 },
      { left: "29%", size: 17, dur: 12.5, delay: 5.1, sway: 26, rot: 55, opacity: 0.85 },
      { left: "41%", size: 13, dur: 15.5, delay: 1.4, sway: -20, rot: -15, opacity: 0.72 },
      { left: "53%", size: 16, dur: 13, delay: 6.4, sway: 24, rot: 35, opacity: 0.88 },
      { left: "66%", size: 11, dur: 16, delay: 3.3, sway: -24, rot: -55, opacity: 0.7 },
      { left: "77%", size: 15, dur: 12, delay: 0.8, sway: 20, rot: 45, opacity: 0.85 },
      { left: "89%", size: 13, dur: 14.5, delay: 4.5, sway: -16, rot: -30, opacity: 0.8 },
      { left: "12%", size: 11, dur: 16.5, delay: 7.2, sway: 18, rot: 15, opacity: 0.65 },
      { left: "36%", size: 14, dur: 13.5, delay: 8.6, sway: -22, rot: 60, opacity: 0.82 },
      { left: "61%", size: 16, dur: 12.8, delay: 9.4, sway: 20, rot: -25, opacity: 0.86 },
      { left: "83%", size: 12, dur: 15, delay: 6.9, sway: -18, rot: 30, opacity: 0.74 },
    ],
    []
  );

  if (prefersReduced || !active) return null;

  return (
    <div
      aria-hidden="true"
      className={`${
        embedded ? "absolute inset-0" : "fixed inset-y-0 left-1/2 w-full max-w-[480px] -translate-x-1/2"
      } pointer-events-none z-30 overflow-hidden`}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <radialGradient id={petalGradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE6ED" />
            <stop offset="55%" stopColor="#F4B2C5" />
            <stop offset="100%" stopColor="#D67C96" />
          </radialGradient>
        </defs>
      </svg>
      {petals.map((p, idx) => (
        <motion.svg
          key={`fall-petal-${idx}`}
          viewBox="0 0 28 22"
          className="absolute -top-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
          style={{ left: p.left, width: p.size, height: p.size * 0.82 }}
          initial={{ y: -24, x: 0, rotate: p.rot, opacity: 0 }}
          animate={{
            y: ["0vh", "108vh"],
            x: [0, p.sway, -p.sway * 0.6, p.sway * 0.35],
            rotate: [p.rot, p.rot + 160, p.rot + 320],
            rotateY: [0, 180, 360],
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <path
            d="M3 12 C5 2, 16 -1, 25 7 C23 15, 13 21, 5 18 C2 16, 2 14, 3 12 Z"
            fill={`url(#${petalGradId})`}
          />
          <path
            d="M6 12 C11 7, 17 6, 22 9"
            stroke="#FFF4F7"
            strokeWidth="0.9"
            fill="none"
            opacity="0.72"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </div>
  );
}

function KbachTileBackground({ accentHex = "#D5B16A", opacity = 0.16 }) {
  const patternId = useId();
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={accentHex} strokeWidth="0.9">
            <path d="M32 7 C38 18, 46 26, 57 32 C46 38, 38 46, 32 57 C26 46, 18 38, 7 32 C18 26, 26 18, 32 7 Z" />
            <path d="M32 16 C36 23, 41 28, 48 32 C41 36, 36 41, 32 48 C28 41, 23 36, 16 32 C23 28, 28 23, 32 16 Z" />
            <circle cx="32" cy="32" r="3.2" />
            <circle cx="0" cy="0" r="2.2" />
            <circle cx="64" cy="0" r="2.2" />
            <circle cx="0" cy="64" r="2.2" />
            <circle cx="64" cy="64" r="2.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

function GoldFloralDivider({ accentHex = "#D5B16A", className = "" }) {
  return (
    <svg
      viewBox="0 0 320 26"
      fill="none"
      className={`mx-auto h-6 w-full max-w-[280px] ${className}`}
      aria-hidden="true"
    >
      <circle cx="18" cy="13" r="2" fill={accentHex} />
      <circle cx="26" cy="13" r="1.4" fill={accentHex} />
      <line x1="32" y1="13" x2="144" y2="13" stroke={accentHex} strokeWidth="1.2" opacity="0.9" />
      <circle cx="144" cy="13" r="1.6" fill={accentHex} />

      {/* Center 4-petal lotus star */}
      <g transform="translate(160,13)">
        <path
          d="M0 -8 C2.2 -3, 3 -2.2, 8 0 C3 2.2, 2.2 3, 0 8 C-2.2 3, -3 2.2, -8 0 C-3 -2.2, -2.2 -3, 0 -8 Z"
          fill="#E8C374"
          stroke="#FFF3C7"
          strokeWidth="0.6"
        />
        <path
          d="M-5.5 -5.5 C-2 -3.5, -1 -2.5, 0 0 C-2.5 -1, -3.5 -2, -5.5 -5.5 Z"
          fill={accentHex}
          opacity="0.85"
        />
        <path
          d="M5.5 -5.5 C2 -3.5, 1 -2.5, 0 0 C2.5 -1, 3.5 -2, 5.5 -5.5 Z"
          fill={accentHex}
          opacity="0.85"
        />
        <path
          d="M-5.5 5.5 C-2 3.5, -1 2.5, 0 0 C-2.5 1, -3.5 2, -5.5 5.5 Z"
          fill={accentHex}
          opacity="0.85"
        />
        <path
          d="M5.5 5.5 C2 3.5, 1 2.5, 0 0 C2.5 1, 3.5 2, 5.5 5.5 Z"
          fill={accentHex}
          opacity="0.85"
        />
        <circle cx="0" cy="0" r="1.6" fill="#FFF8DD" />
      </g>

      <circle cx="176" cy="13" r="1.6" fill={accentHex} />
      <line x1="176" y1="13" x2="288" y2="13" stroke={accentHex} strokeWidth="1.2" opacity="0.9" />
      <circle cx="294" cy="13" r="1.4" fill={accentHex} />
      <circle cx="302" cy="13" r="2" fill={accentHex} />
    </svg>
  );
}

function KhmerGuestPlaque({ guestName, accentHex = "#B48E48", isKm = true, titleFont }) {
  return (
    <div className="relative mx-auto w-full max-w-[330px] px-2">
      <div
        className="relative flex min-h-[50px] items-center justify-center rounded-[4px] px-10 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.24)]"
        style={{
          background: "linear-gradient(180deg, #FDF9F0 0%, #F4ECDA 100%)",
        }}
      >
        {/* Decorated Khmer Ornamental Gold Frame SVG */}
        <svg
          viewBox="0 0 360 56"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Outer curved pointed bracket left & right */}
          <path
            d="M26 3 H334 C338 3, 341 7, 344 13 C347 19, 352 25, 357 28 C352 31, 347 37, 344 43 C341 49, 338 53, 334 53 H26 C22 53, 19 49, 16 43 C13 37, 8 31, 3 28 C8 25, 13 19, 16 13 C19 7, 22 3, 26 3 Z"
            fill="none"
            stroke={accentHex}
            strokeWidth="2.2"
          />
          {/* Inner thin ornamental border */}
          <path
            d="M31 7.5 H329 C332.5 7.5, 335 11, 338 16.5 C341 21.5, 345 25.5, 349.5 28 C345 30.5, 341 34.5, 338 39.5 C335 45, 332.5 48.5, 329 48.5 H31 C27.5 48.5, 25 45, 22 39.5 C19 34.5, 15 30.5, 10.5 28 C15 25.5, 19 21.5, 22 16.5 C25 11, 27.5 7.5, 31 7.5 Z"
            fill="none"
            stroke={accentHex}
            strokeWidth="1"
            opacity="0.72"
          />
          {/* Corner accent dots */}
          <circle cx="32" cy="11" r="1.4" fill={accentHex} opacity="0.85" />
          <circle cx="32" cy="45" r="1.4" fill={accentHex} opacity="0.85" />
          <circle cx="328" cy="11" r="1.4" fill={accentHex} opacity="0.85" />
          <circle cx="328" cy="45" r="1.4" fill={accentHex} opacity="0.85" />
          {/* Left lotus diamond ornament */}
          <path
            d="M19 22 L24 28 L19 34 L14 28 Z"
            fill={accentHex}
            opacity="0.92"
          />
          <circle cx="19" cy="28" r="1.4" fill="#FDF9F0" />
          {/* Right lotus diamond ornament */}
          <path
            d="M341 22 L346 28 L341 34 L336 28 Z"
            fill={accentHex}
            opacity="0.92"
          />
          <circle cx="341" cy="28" r="1.4" fill="#FDF9F0" />
        </svg>

        <p
          className="relative z-10 text-center text-[16px] font-bold leading-[1.6] tracking-[0.01em] sm:text-[17.5px]"
          style={{
            color: "#9A742E",
            fontFamily: isKm
              ? '"Moul", "Noto Serif Khmer", "Battambang", serif'
              : titleFont,
          }}
        >
          {guestName}
        </p>
      </div>
    </div>
  );
}

function CalendarPlaqueButton({ href, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group relative mt-7 inline-flex h-[50px] w-full max-w-[290px] items-center justify-center transition duration-200 hover:brightness-105 active:scale-[0.98]"
    >
      <svg
        viewBox="0 0 320 56"
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.32)]"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ep-plaque-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E9C77B" />
            <stop offset="48%" stopColor="#D3A959" />
            <stop offset="100%" stopColor="#BC8C3C" />
          </linearGradient>
        </defs>
        {/* Outer scalloped Khmer ticket shape */}
        <path
          d="M24 4 H296 C298 11, 304 17, 314 19 V37 C304 39, 298 45, 296 52 H24 C22 45, 16 39, 6 37 V19 C16 17, 22 11, 24 4 Z"
          fill="url(#ep-plaque-grad)"
          stroke="#F6DDA0"
          strokeWidth="1.6"
        />
        {/* Inner thin embossed frame */}
        <path
          d="M28 8 H292 C294 14, 299 19, 309 21 V35 C299 37, 294 42, 292 48 H28 C26 42, 21 37, 11 35 V21 C21 19, 26 14, 28 8 Z"
          fill="none"
          stroke="#FFF1C9"
          strokeWidth="0.9"
          opacity="0.7"
        />
      </svg>
      <span
        className="relative z-10 inline-flex items-center gap-2 px-6 text-[14px] font-bold tracking-wide text-white"
        style={{ textShadow: "0 1px 3px rgba(90,58,10,0.45)" }}
      >
        <CalendarDays size={15} className="opacity-95" />
        <span>{label}</span>
      </span>
    </a>
  );
}

function GoldDustParticles({ active }) {
  const prefersReduced = useReducedMotion();
  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        size: 2 + (i % 3),
        duration: 11 + (i % 7),
        delay: (i % 5) * 1.4,
      })),
    []
  );

  if (prefersReduced || !active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute bottom-0 rounded-full bg-[#C5A45B]"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -420, opacity: [0, 0.55, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

function OrnateOvalFrame({ idSuffix }) {
  const gradId = `ep-oval-gold-${idSuffix}`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 260"
      className="pointer-events-none absolute -inset-[10px] h-[calc(100%+20px)] w-[calc(100%+20px)] overflow-visible drop-shadow-[0_6px_16px_rgba(0,0,0,0.42)]"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6E3AD" />
          <stop offset="28%" stopColor="#D8B268" />
          <stop offset="52%" stopColor="#FFF0C4" />
          <stop offset="76%" stopColor="#B98E43" />
          <stop offset="100%" stopColor="#EED18B" />
        </linearGradient>
      </defs>
      {/* Outer scalloped filigree ellipse */}
      <ellipse
        cx="100"
        cy="130"
        rx="93"
        ry="122"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="3.5"
        strokeDasharray="6 4"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* Main solid gold ring */}
      <ellipse
        cx="100"
        cy="130"
        rx="88"
        ry="116"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="4.5"
      />
      {/* Fine inner highlight ring */}
      <ellipse
        cx="100"
        cy="130"
        rx="81"
        ry="109"
        fill="none"
        stroke="#FFF2CC"
        strokeWidth="1.2"
        opacity="0.82"
      />
      {/* Ornamental crown dots around cardinal & diagonal points */}
      {[
        [100, 6, 4.5],
        [100, 254, 4.5],
        [7, 130, 3.8],
        [193, 130, 3.8],
        [34, 44, 3.2],
        [166, 44, 3.2],
        [34, 216, 3.2],
        [166, 216, 3.2],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
      ))}
    </svg>
  );
}

function FlipPortraitCard({
  imageUrl,
  name,
  roleLabel,
  parentsLabel,
  parents,
  intro,
  tapHint,
  tapBackHint,
  titleFont,
  titleWeightClass,
  direction = "left",
  showCaption = true,
}) {
  const [flipped, setFlipped] = useState(false);
  const prefersReduced = useReducedMotion();
  const initialX = prefersReduced ? 0 : direction === "left" ? -32 : 32;

  return (
    <motion.div
      initial={{ opacity: 0, x: initialX }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, delay: direction === "left" ? 0.08 : 0.22, ease: EASE_OUT }}
      className="flex w-full flex-col items-center text-center"
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={`${name} — ${flipped ? tapBackHint : tapHint}`}
        className="group relative w-full max-w-[164px] cursor-pointer focus:outline-none"
        style={{ perspective: 1000 }}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.85, ease: EASE_IN_OUT }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="relative aspect-[3/4] w-full"
        >
          {/* Front: Royal Oval Portrait inside Ornate Gold Frame */}
          <div
            className="absolute inset-0"
            style={{ backfaceVisibility: "hidden" }}
          >
            <OrnateOvalFrame idSuffix={`${direction}-front`} />
            <div className="relative h-full w-full overflow-hidden rounded-[50%] border border-[#F5DFA4]/70 bg-[#0D3326] shadow-inner">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0F3D2E] text-[#E8C374]">
                  <span className="text-3xl font-bold" style={{ fontFamily: titleFont }}>
                    {name.slice(0, 1)}
                  </span>
                </div>
              )}
              <span className="absolute bottom-3 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-[#0A291F]/80 text-[#F1D48A] ring-1 ring-[#E8C374]/50 backdrop-blur-xs">
                <RotateCw size={11} />
              </span>
            </div>
          </div>

          {/* Back: Personal Introduction inside matching Ornate Gold Oval */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <OrnateOvalFrame idSuffix={`${direction}-back`} />
            <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[50%] border border-[#E8C374]/70 bg-[#0B2D21] px-4 py-6 text-[#F8F4E9] shadow-lg">
              <p className="text-[11px] font-semibold text-[#F0CF82]">{roleLabel}</p>
              <p className="mt-1.5 text-[11.5px] leading-[1.6] text-[#F6EFE0]">
                {intro || name}
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[10px] text-[#E8C374]/85">
                <RotateCw size={10} />
                {tapBackHint}
              </span>
            </div>
          </div>
        </motion.div>
      </button>

      {showCaption && (
        <>
          <p className="mt-5 text-xs font-semibold text-[#E5CE8E]">{roleLabel}</p>
          <h3
            className={`mt-1 text-lg text-[#F0CF82] ${titleWeightClass}`}
            style={{ fontFamily: titleFont }}
          >
            {name}
          </h3>
          {parents && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#F6EFE0]/85">
              <span className="block text-[11px] font-semibold text-[#E8C374]">
                {parentsLabel}
              </span>
              {parents}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

function AgendaTimeline({ schedule, isKm, accentHex = "#D5B16A", titleFont }) {
  const prefersReduced = useReducedMotion();

  const rowHeight = 96;
  const svgWidth = 56;
  const cx = svgWidth / 2;
  const amp = 16;
  const totalHeight = Math.max(schedule.length * rowHeight, rowHeight);

  const timeFont = isKm
    ? "'Moul', 'Noto Serif Khmer', serif"
    : titleFont || "'Cormorant Garamond', 'Playfair Display', serif";
  const bodyFont = isKm
    ? "'Battambang', 'Kantumruy Pro', sans-serif"
    : "'Plus Jakarta Sans', 'Inter', sans-serif";

  const dots = schedule.map((_, idx) => {
    const isRight = idx % 2 === 0;
    return {
      x: isRight ? cx + amp : cx - amp,
      y: idx * rowHeight + rowHeight / 2,
      isRight,
    };
  });

  // Build a smooth vertical S-curve passing directly through every dot center
  let curvePath = "";
  if (dots.length > 0) {
    const first = dots[0];
    curvePath = `M ${cx} 0 C ${cx} ${first.y * 0.45}, ${first.x} ${first.y * 0.55}, ${first.x} ${first.y}`;
    for (let i = 0; i < dots.length - 1; i += 1) {
      const a = dots[i];
      const b = dots[i + 1];
      const midY = (a.y + b.y) / 2;
      curvePath += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
    }
    const last = dots[dots.length - 1];
    curvePath += ` C ${last.x} ${last.y + rowHeight * 0.34}, ${cx} ${totalHeight - rowHeight * 0.1}, ${cx} ${totalHeight}`;
  }

  return (
    <div className="relative mx-auto mt-7 max-w-[408px]">
      {/* Thin ornamental diamond divider above the wave */}
      <div className="mb-2.5 flex items-center justify-center gap-2.5" aria-hidden="true">
        <span
          className="h-[1px] w-14"
          style={{ background: `linear-gradient(90deg, transparent, ${accentHex}B8)` }}
        />
        <span
          className="size-1.5 rotate-45"
          style={{ backgroundColor: "#E8C374", boxShadow: `0 0 8px ${accentHex}99` }}
        />
        <span
          className="h-[1px] w-14"
          style={{ background: `linear-gradient(270deg, transparent, ${accentHex}B8)` }}
        />
      </div>

      <div className="relative" style={{ height: totalHeight }}>
        {/* Centered wavy gold S-curve SVG line with smooth top/bottom fade */}
        <svg
          aria-hidden="true"
          width={svgWidth}
          height={totalHeight}
          viewBox={`0 0 ${svgWidth} ${totalHeight}`}
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 overflow-visible"
        >
          <defs>
            <linearGradient id="ep-agenda-wave-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E8C374" stopOpacity="0.15" />
              <stop offset="10%" stopColor="#E8C374" stopOpacity="0.8" />
              <stop offset="90%" stopColor="#E8C374" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#E8C374" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path
            d={curvePath}
            fill="none"
            stroke="url(#ep-agenda-wave-grad)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {dots.map((dot, idx) => (
            <g key={`dot-${idx}`}>
              <circle cx={dot.x} cy={dot.y} r="7" fill="#E8C374" fillOpacity="0.18" />
              <circle cx={dot.x} cy={dot.y} r="3.6" fill="#F0CF82" />
            </g>
          ))}
        </svg>

        {/* Alternating left/right timeline entries aligned tightly to wave crests */}
        <ul className="relative z-10">
          {schedule.map((item, idx) => {
            const isRight = idx % 2 === 0;
            const timeLabel = isKm
              ? item.timeKm || item.time
              : item.timeEn || item.time;
            const title = isKm
              ? item.titleKm || item.titleEn || item.title
              : item.titleEn || item.title || item.titleKm;

            return (
              <motion.li
                key={`${item.time}-${idx}`}
                initial={prefersReduced ? false : { opacity: 0, x: isRight ? 12 : -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(idx * 0.045, 0.28),
                  ease: EASE_OUT,
                }}
                style={{ height: rowHeight }}
                className="relative flex items-center"
              >
                {isRight ? (
                  <div className="ml-auto w-[calc(50%-20px)] pl-2 text-left">
                    <p
                      className={
                        isKm
                          ? "text-[13px] font-normal leading-[1.7] tracking-[0.01em]"
                          : "text-[14.5px] font-semibold leading-[1.45] tracking-[0.01em] tabular-nums"
                      }
                      style={{
                        fontFamily: timeFont,
                        color: "#F0CF82",
                        textShadow: "0 1px 6px rgba(0,0,0,0.28)",
                      }}
                    >
                      {timeLabel}
                    </p>
                    <p
                      className="mt-1 text-balance text-[14.5px] font-normal leading-[1.65] text-[#F7F3E8]"
                      style={{ fontFamily: bodyFont }}
                    >
                      {title}
                    </p>
                  </div>
                ) : (
                  <div className="mr-auto w-[calc(50%-20px)] pr-2 text-right">
                    <p
                      className={
                        isKm
                          ? "text-[13px] font-normal leading-[1.7] tracking-[0.01em]"
                          : "text-[14.5px] font-semibold leading-[1.45] tracking-[0.01em] tabular-nums"
                      }
                      style={{
                        fontFamily: timeFont,
                        color: "#F0CF82",
                        textShadow: "0 1px 6px rgba(0,0,0,0.28)",
                      }}
                    >
                      {timeLabel}
                    </p>
                    <p
                      className="mt-1 text-balance text-[14.5px] font-normal leading-[1.65] text-[#F7F3E8]"
                      style={{ fontFamily: bodyFont }}
                    >
                      {title}
                    </p>
                  </div>
                )}
              </motion.li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function WishesWall({ wishes, title }) {
  if (!wishes || wishes.length === 0) return null;

  return (
    <div className="mt-8">
      <p
        className="mb-3 text-center text-sm font-bold text-[#E8C374]"
        style={{ fontFamily: '"Battambang", "Noto Serif Khmer", serif' }}
      >
        {title}
      </p>
      <div
        className="max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-[#D5B16A]/35 bg-black/15 p-3 space-y-2.5 [scrollbar-width:thin] [scrollbar-color:#D5B16A_transparent]"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {wishes.map((w, idx) => (
          <div
            key={`${w.id || w.guestName}-${idx}`}
            className="rounded-lg border border-[#D5B16A]/25 bg-white/10 px-3.5 py-2.5 text-left backdrop-blur-2xs"
          >
            <p
              className="text-xs font-bold text-[#F1D48A]"
              style={{ fontFamily: '"Inter", "Battambang", "Noto Serif Khmer", sans-serif' }}
            >
              {w.guestName}
            </p>
            {w.message && (
              <p
                className="mt-1 text-sm leading-[1.7] text-[#F6EFE0]/92"
                style={{ fontFamily: '"Inter", "Battambang", "Noto Serif Khmer", sans-serif' }}
              >
                {w.message}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AnimatedCheckmark() {
  const prefersReduced = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true">
      <motion.path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Emerald Palace Template                                              */
/* -------------------------------------------------------------------------- */

function EmeraldPalaceTemplate({
  data = {},
  defaultLanguage = "km",
  showCountdown = true,
  showGallery = true,
  showRsvp = true,
  musicUrl = "",
  guestName: guestNameProp = "",
  backHref = "",
  embedded = false,
  initialOpened,
  wishes: wishesProp,
  onSubmitRsvp,
  guestEntryPass = null,
}) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "km" || saved === "en") return saved;
    } catch {
      // ignore storage errors
    }
    return defaultLanguage;
  });

  // Read ?guest= query param when guestName prop is not provided
  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [gatesOpening, setGatesOpening] = useState(false);
  const [opened, setOpened] = useState(Boolean(initialOpened));
  const touchStartYRef = useRef(null);
  const openTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);
  const primaryHex = data.primaryColor || "#063F32";
  const accentHex = data.accentColor || "#C5A45B";
  const coverPhoto =
    data.coverImageUrl ||
    data.heroImageUrl ||
    (Array.isArray(data.gallery) && data.gallery[0]?.url) ||
    "";
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [coverLightboxOpen, setCoverLightboxOpen] = useState(false);
  const [partnerLogoOpen, setPartnerLogoOpen] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [khqrCurrency, setKhqrCurrency] = useState("USD");
  const [activeNav, setActiveNav] = useState("ep-home");
  const [chromeVisible, setChromeVisible] = useState(true);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isToday: false });
  const hideTimerRef = useRef(null);
  const lastScrollYRef = useRef(0);

  // Auto-hide header (KH/EN switch) & bottom nav after 4s or when scrolling down
  useEffect(() => {
    const scheduleHide = () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        setChromeVisible(false);
      }, 4000);
    };

    const showAndSchedule = () => {
      setChromeVisible(true);
      scheduleHide();
    };

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (currentY < 24) {
        showAndSchedule();
        return;
      }
      if (delta > 6) {
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        setChromeVisible(false);
      } else if (delta < -6) {
        showAndSchedule();
      }
    };

    const handlePointer = () => {
      showAndSchedule();
    };

    scheduleHide();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("touchstart", handlePointer, { passive: true });
    window.addEventListener("pointerdown", handlePointer, { passive: true });
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("touchstart", handlePointer);
      window.removeEventListener("pointerdown", handlePointer);
    };
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    if (sectionId === "ep-home") {
      heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const prefersReduced = useReducedMotion();
  const heroRef = useRef(null);
  const coupleSectionRef = useRef(null);
  const heroInView = useInView(heroRef, { amount: 0.2 });

  const { scrollYProgress: coupleScroll } = useScroll({
    target: coupleSectionRef,
    offset: ["start end", "end start"],
  });
  const coupleParallaxY = useTransform(coupleScroll, [0, 1], [-18, 18]);

  const [localWishes, setLocalWishes] = useState([]);
  const publicSite = usePublicSiteContent();
  const [rsvpForm, setRsvpForm] = useState({
    guestName: resolvedGuestName,
    phone: "",
    guestCount: 1,
    status: "ATTENDING",
    message: "",
  });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  useEffect(() => {
    if (resolvedGuestName) {
      setRsvpForm((f) => ({ ...f, guestName: f.guestName || resolvedGuestName }));
    }
  }, [resolvedGuestName]);

  useEffect(() => {
    const onVisChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  useEffect(() => {
    if (!data.eventDate) return undefined;
    const targetMs = new Date(data.eventDate).getTime();
    if (Number.isNaN(targetMs)) return undefined;
    const tick = () => {
      const now = Date.now();
      const diff = Math.max(0, targetMs - now);
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isToday: diff === 0,
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data.eventDate]);

  const isKm = lang === "km";
  const t = emeraldPalaceLabels[lang] || emeraldPalaceLabels.km;
  const platformEmail = data.platformEmail || publicSite.contactEmail || "hello@evorainvite.com";
  const platformPhone = String(data.platformPhone || publicSite.contactPhone || "").trim();
  const platformPhoneHref = platformPhone ? `tel:${platformPhone.replace(/[^\d+]/g, "")}` : "";
  const rawPlatformTelegram = String(data.platformTelegram || publicSite.contactTelegram || "").trim();
  const platformTelegramUrl = rawPlatformTelegram
    ? rawPlatformTelegram.startsWith("http://") || rawPlatformTelegram.startsWith("https://")
      ? rawPlatformTelegram
      : `https://t.me/${rawPlatformTelegram.replace(/^@/, "")}`
    : "";
  const platformWebsiteUrl = String(data.platformWebsiteUrl || publicSite.websiteUrl || "/").trim();
  const platformLocation = publicSite.contactLocation || t.promoLocation;
  const coverDateDisplay = useMemo(() => {
    if (!data.eventDate) {
      return isKm ? "ថ្ងៃអាទិត្យ ទី១៤ ខែកុម្ភៈ ឆ្នាំ២០២៧" : "Sunday, February 14, 2027";
    }
    const d = new Date(data.eventDate);
    if (Number.isNaN(d.getTime())) return String(data.eventDate);
    if (isKm) {
      return formatKhmerDate(d, data.startTime);
    }
    const formatted = d.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return data.startTime ? `${formatted} · ${data.startTime}` : formatted;
  }, [data.eventDate, data.startTime, isKm]);

  const coupleName = isKm && data.coupleKm ? data.coupleKm : data.coupleEn || "Odom & Sowon";
  const groomName = isKm && data.groomNameKm ? data.groomNameKm : data.groomNameEn || "Odom";
  const brideName = isKm && data.brideNameKm ? data.brideNameKm : data.brideNameEn || "Sowon";
  const groomParents = isKm && data.groomParentsKm ? data.groomParentsKm : data.groomParentsEn;
  const brideParents = isKm && data.brideParentsKm ? data.brideParentsKm : data.brideParentsEn;
  const groomIntro = isKm
    ? data.groomIntroKm || data.groomIntroEn || sampleEmeraldPalaceData.groomIntroKm
    : data.groomIntroEn || data.groomIntroKm || sampleEmeraldPalaceData.groomIntroEn;
  const brideIntro = isKm
    ? data.brideIntroKm || data.brideIntroEn || sampleEmeraldPalaceData.brideIntroKm
    : data.brideIntroEn || data.brideIntroKm || sampleEmeraldPalaceData.brideIntroEn;
  const introMessage = isKm && data.messageKm ? data.messageKm : data.messageEn;
  const venueName = isKm && data.venueNameKm ? data.venueNameKm : data.venueNameEn;
  const venueAddress = isKm && data.venueAddressKm ? data.venueAddressKm : data.venueAddressEn;
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  const khqrUsdUrl = data.khqrUsdUrl || data.khqrImageUrl || "";
  const khqrKhrUrl = data.khqrKhrUrl || "";
  const activeKhqrUrl = khqrCurrency === "USD" ? khqrUsdUrl || khqrKhrUrl : khqrKhrUrl || khqrUsdUrl;
  const wishes = useMemo(
    () => [...localWishes, ...(wishesProp || data.wishes || [])],
    [localWishes, wishesProp, data.wishes]
  );

  const calendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl({
        title: coupleName,
        details: venueName ? `${coupleName} — ${venueName}` : coupleName,
        location: venueAddress || venueName || "",
        eventDate: data.eventDate,
      }),
    [coupleName, venueName, venueAddress, data.eventDate]
  );

  // Scroll spy for floating bottom navigation
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const sectionIds = ["ep-home", "ep-agenda", "ep-gallery", "ep-venue", "ep-rsvp"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened, schedule.length, gallery.length, showRsvp]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!coverLightboxOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") setCoverLightboxOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [coverLightboxOpen]);

  useEffect(() => {
    if (lightboxIdx < 0 || gallery.length === 0) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIdx(-1);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % gallery.length);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIdx, gallery.length]);

  const toggleLanguage = () => {
    const next = isKm ? "en" : "km";
    setLang(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleReplayGates = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setGatesOpening(false);
    setOpened(false);
    setChromeVisible(true);
    if (!embedded && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const jumpToWelcomeContent = () => {
    if (typeof window === "undefined") return;
    requestAnimationFrame(() => {
      const target = document.getElementById("ep-welcome-content");
      if (target) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
      }
    });
  };

  const handleContinueToInvite = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setOpened(true);
    jumpToWelcomeContent();
  };

  const handleOpenGates = () => {
    if (gatesOpening || opened) return;
    if (prefersReduced) {
      handleContinueToInvite();
      return;
    }
    setGatesOpening(true);
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      handleContinueToInvite();
    }, 10000);
  };

  const handleCopyAddress = async () => {
    const text = [venueName, venueAddress].filter(Boolean).join(", ");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // ignore clipboard error
    }
  };

  const formattedDate = data.eventDate
    ? new Date(data.eventDate).toLocaleDateString(isKm ? "km-KH" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Date TBD";

  const mapQuery = encodeURIComponent(venueAddress || venueName || "Phnom Penh, Cambodia");
  const directionsUrl = data.mapUrl || `https://maps.google.com/?q=${mapQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const contactPhone = String(
    data.contactPhone || data.hostPhone || data.phone || ""
  ).trim();
  const contactPhoneHref = contactPhone
    ? `tel:${contactPhone.replace(/[^\d+]/g, "")}`
    : "";
  const rawTelegram = String(
    data.contactTelegram || data.telegramUrl || data.telegram || ""
  ).trim();
  const contactTelegramUrl = rawTelegram
    ? rawTelegram.startsWith("http://") || rawTelegram.startsWith("https://")
      ? rawTelegram
      : `https://t.me/${rawTelegram.replace(/^@/, "")}`
    : "";

  const handleRsvp = async (e) => {
    e.preventDefault();
    if (!rsvpForm.guestName.trim()) {
      setRsvpError(t.namePlaceholder);
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError("");
    setRsvpSuccess("");
    try {
      if (onSubmitRsvp) {
        await onSubmitRsvp(rsvpForm);
      }
      if (rsvpForm.message.trim()) {
        setLocalWishes((prev) => [
          {
            id: `local-${Date.now()}`,
            guestName: rsvpForm.guestName.trim(),
            message: rsvpForm.message.trim(),
          },
          ...prev,
        ]);
      }
      setRsvpSuccess(t.rsvpSent);
      setRsvpForm({
        guestName: resolvedGuestName,
        phone: "",
        guestCount: 1,
        status: "ATTENDING",
        message: "",
      });
    } catch (err) {
      setRsvpError(err.message || "Unable to submit RSVP");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Typography tokens (always include crisp Khmer fallbacks even in English mode)
  const titleFont = isKm
    ? '"Moul", "Battambang", serif'
    : '"Cormorant Garamond", "Moul", "Battambang", Georgia, serif';
  const bodyFont = isKm
    ? '"Battambang", "Noto Serif Khmer", serif'
    : '"Inter", "Battambang", "Noto Serif Khmer", sans-serif';
  const titleWeightClass = isKm
    ? "font-normal leading-[1.55]"
    : "font-semibold leading-tight tracking-[0.02em]";

  return (
    <div
      className={`${
        embedded ? "h-full min-h-full" : "min-h-screen"
      } relative overflow-x-hidden text-[#F8F5EC] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      style={{
        backgroundColor: primaryHex,
        fontFamily: bodyFont,
        lineHeight: isKm ? 1.75 : 1.6,
      }}
    >
      {/* Continuous Soft Falling Blossom Petals (បាចផ្កា) across entire invitation */}
      <FallingPetalsOverlay active={tabVisible} embedded={embedded} />

      {/* Persistent Top Header: Frosted KH/EN Switch (auto-hides after 4s or scroll down) */}
      <motion.header
        initial={false}
        animate={{
          opacity: chromeVisible ? 1 : 0,
          y: chromeVisible ? 0 : -16,
        }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={`${
          embedded
            ? "absolute inset-x-0 top-0 z-50 w-full"
            : "fixed left-1/2 top-0 z-50 w-full max-w-[480px] -translate-x-1/2"
        } pointer-events-none flex items-center justify-between px-4 py-3`}
      >
        <div className="flex items-center gap-2">
          {backHref && (
            <a
              href={backHref}
              aria-label="Back to templates"
              className={`${
                chromeVisible ? "pointer-events-auto" : "pointer-events-none"
              } inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D5B16A]/45 bg-black/40 px-3.5 text-xs font-semibold text-[#F1D48A] shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition hover:border-[#D5B16A]/85 hover:bg-black/55 active:scale-95`}
            >
              <ArrowLeft size={14} />
              <span>{isKm ? "ត្រឡប់" : "Back"}</span>
            </a>
          )}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isKm ? "Switch to English" : "ប្ដូរទៅភាសាខ្មែរ"}
            className={`${
              chromeVisible ? "pointer-events-auto" : "pointer-events-none"
            } inline-flex h-10 items-center gap-2 rounded-full border border-[#D5B16A]/45 bg-black/40 px-3 text-xs font-bold shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition hover:border-[#D5B16A]/80`}
          >
            <span
              className={isKm ? "text-[#F1D48A]" : "text-white/50"}
              style={{ fontFamily: '"Battambang", "Noto Serif Khmer", serif' }}
            >
              ខ្មែរ
            </span>
            <span className="relative flex h-5 w-9 items-center rounded-full border border-[#D5B16A]/50 bg-black/30 p-0.5">
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
                className={`size-3.5 rounded-full bg-gradient-to-b from-[#F4DDA0] to-[#C8A14B] shadow-xs ${
                  isKm ? "ml-0" : "ml-auto"
                }`}
              />
            </span>
            <span className={!isKm ? "text-[#F1D48A]" : "text-white/50"}>EN</span>
          </button>
        </div>

        {opened && (
          <button
            type="button"
            onClick={handleReplayGates}
            aria-label={isKm ? "មើលគម្របមុនបើកម្តងទៀត" : "Replay opening cover"}
            title={isKm ? "មើលគម្របមុនបើកម្តងទៀត" : "Replay opening cover"}
            className={`${
              chromeVisible ? "pointer-events-auto" : "pointer-events-none"
            } inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D5B16A]/45 bg-black/40 text-[#F1D48A] shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition hover:border-[#D5B16A]/85 hover:bg-black/55 active:scale-95`}
          >
            <RotateCcw size={16} />
          </button>
        )}
      </motion.header>

      {/* 1. THE GATES (Scalloped Cameo Opening Cover — identical on public & customer demo) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="palace-gates"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className={`${
              embedded ? "relative h-full min-h-[792px] w-full" : "relative min-h-screen w-full"
            } mx-auto flex max-w-[480px] items-center justify-center overflow-hidden shadow-2xl`}
            style={{ backgroundColor: primaryHex }}
          >
            {/* Rich Royal Sanctuary Backdrop Revealed Behind Sliding Doors */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 48%, rgba(213,177,106,0.16) 0%, ${primaryHex} 58%, rgba(0,0,0,0.34) 100%)`,
                backgroundColor: primaryHex,
              }}
            />
            <KbachTileBackground accentHex={accentHex} opacity={0.22} />
            {gatesOpening && (
              <>
                {/* Floating Memory Photo Columns (left drifts up, right drifts down) */}
                {gallery.length > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden px-4 py-6"
                  >
                    <div className="grid h-full grid-cols-2 gap-3.5 opacity-45">
                      <motion.div
                        initial={prefersReduced ? false : { y: "4%" }}
                        animate={prefersReduced ? undefined : { y: ["4%", "-24%", "4%"] }}
                        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
                        className="flex flex-col gap-3.5"
                      >
                        {gallery
                          .filter((_, idx) => idx % 2 === 0)
                          .map((photo, idx) => (
                            <div
                              key={`rev-l-${photo.id || idx}`}
                              className="aspect-[3/4] overflow-hidden rounded-[20px] border border-[#D5B16A]/55 bg-black/20 shadow-lg"
                            >
                              <img
                                src={photo.url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ))}
                      </motion.div>

                      <motion.div
                        initial={prefersReduced ? false : { y: "-24%" }}
                        animate={prefersReduced ? undefined : { y: ["-24%", "4%", "-24%"] }}
                        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
                        className="flex flex-col gap-3.5"
                      >
                        {gallery
                          .filter((_, idx) => idx % 2 === 1)
                          .map((photo, idx) => (
                            <div
                              key={`rev-r-${photo.id || idx}`}
                              className="aspect-[3/4] overflow-hidden rounded-[20px] border border-[#D5B16A]/55 bg-black/20 shadow-lg"
                            >
                              <img
                                src={photo.url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ))}
                      </motion.div>
                    </div>

                    {/* Soft Radial Emerald Veil so Center Gold Names Stay Ultra-Crisp */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse at center, ${primaryHex}E8 0%, ${primaryHex}99 48%, ${primaryHex}66 100%)`,
                      }}
                    />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#D5B16A]/55"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-[18px] border border-[#F3D38C]/30"
                />
                <div aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 opacity-85">
                  <KbachCorner position="top-left" className="h-9 w-9 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 opacity-85">
                  <KbachCorner position="top-right" className="h-9 w-9 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 opacity-85">
                  <KbachCorner position="bottom-left" className="h-9 w-9 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 opacity-85">
                  <KbachCorner position="bottom-right" className="h-9 w-9 text-[#E8C374]" />
                </div>
              </>
            )}

            {/* Left & Right Sliding Floral Kbach Doors */}
            <motion.div
              animate={gatesOpening ? { x: "-100%" } : { x: "0%" }}
              transition={{ duration: 2.6, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden"
              style={{ backgroundColor: primaryHex }}
            >
              <svg className="h-full w-full opacity-[0.18]" aria-hidden="true">
                <defs>
                  <pattern
                    id="ep-khmer-tile-l"
                    width="58"
                    height="58"
                    patternUnits="userSpaceOnUse"
                  >
                    <g fill="none" stroke={accentHex} strokeWidth="0.9">
                      <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                      <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                      <circle cx="29" cy="29" r="3.2" />
                      <circle cx="0" cy="0" r="2.2" />
                      <circle cx="58" cy="0" r="2.2" />
                      <circle cx="0" cy="58" r="2.2" />
                      <circle cx="58" cy="58" r="2.2" />
                    </g>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ep-khmer-tile-l)" />
              </svg>
              {/* Crisp Gold Door Edge Trim */}
              {gatesOpening && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[3px]"
                  style={{
                    background: `linear-gradient(180deg, transparent 0%, ${accentHex} 20%, #FFF3C7 50%, ${accentHex} 80%, transparent 100%)`,
                    boxShadow: `0 0 18px ${accentHex}`,
                  }}
                />
              )}
            </motion.div>

            <motion.div
              animate={gatesOpening ? { x: "100%" } : { x: "0%" }}
              transition={{ duration: 2.6, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden"
              style={{ backgroundColor: primaryHex }}
            >
              <svg className="h-full w-full opacity-[0.18]" aria-hidden="true">
                <defs>
                  <pattern
                    id="ep-khmer-tile-r"
                    width="58"
                    height="58"
                    patternUnits="userSpaceOnUse"
                  >
                    <g fill="none" stroke={accentHex} strokeWidth="0.9">
                      <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                      <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                      <circle cx="29" cy="29" r="3.2" />
                      <circle cx="0" cy="0" r="2.2" />
                      <circle cx="58" cy="0" r="2.2" />
                      <circle cx="0" cy="58" r="2.2" />
                      <circle cx="58" cy="58" r="2.2" />
                    </g>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ep-khmer-tile-r)" />
              </svg>
              {/* Crisp Gold Door Edge Trim */}
              {gatesOpening && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
                  style={{
                    background: `linear-gradient(180deg, transparent 0%, ${accentHex} 20%, #FFF3C7 50%, ${accentHex} 80%, transparent 100%)`,
                    boxShadow: `0 0 18px ${accentHex}`,
                  }}
                />
              )}
            </motion.div>

            {/* Floating Pink Blossom Petals & Twinkling Gold Sparkles */}
            {!prefersReduced && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {[
                  { left: "10%", top: "6%", delay: 0, dur: 11, rot: 25, s: 1 },
                  { left: "82%", top: "14%", delay: 1.5, dur: 13, rot: -35, s: 0.9 },
                  { left: "18%", top: "38%", delay: 0.8, dur: 10, rot: 50, s: 1.1 },
                  { left: "88%", top: "40%", delay: 2.2, dur: 12, rot: -20, s: 0.85 },
                  { left: "6%", top: "68%", delay: 3.1, dur: 11.5, rot: 40, s: 0.8 },
                  { left: "56%", top: "24%", delay: 1.2, dur: 14, rot: -45, s: 0.95 },
                  { left: "71%", top: "56%", delay: 2.8, dur: 12.5, rot: 60, s: 0.75 },
                ].map((p, idx) => (
                  <motion.svg
                    key={`petal-${idx}`}
                    viewBox="0 0 24 18"
                    className="absolute"
                    style={{ left: p.left, top: p.top, width: 14 * p.s, height: 11 * p.s }}
                    animate={{
                      y: [0, 34, 64],
                      x: [0, idx % 2 === 0 ? 12 : -12, idx % 2 === 0 ? -6 : 6],
                      rotate: [p.rot, p.rot + 45, p.rot + 90],
                      opacity: [0.35, 0.92, 0.2],
                    }}
                    transition={{
                      duration: p.dur,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z"
                      fill="#F3B8C8"
                    />
                    <path
                      d="M5 10 C9 6, 15 5, 19 7"
                      stroke="#FFE5EC"
                      strokeWidth="0.9"
                      fill="none"
                      opacity="0.7"
                    />
                  </motion.svg>
                ))}

                {[
                  { left: "46%", top: "17%", s: 12, d: 0 },
                  { left: "78%", top: "12%", s: 8, d: 1.1 },
                  { left: "86%", top: "48%", s: 10, d: 0.6 },
                  { left: "34%", top: "73%", s: 9, d: 1.8 },
                  { left: "14%", top: "86%", s: 11, d: 0.9 },
                  { left: "24%", top: "82%", s: 13, d: 2.1 },
                ].map((st, idx) => (
                  <motion.svg
                    key={`spark-${idx}`}
                    viewBox="0 0 24 24"
                    className="absolute"
                    style={{ left: st.left, top: st.top, width: st.s, height: st.s }}
                    animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.15, 0.7] }}
                    transition={{ duration: 2.8, delay: st.d, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path
                      d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
                      fill="#FFF5D6"
                    />
                  </motion.svg>
                ))}
              </div>
            )}

            {/* Soft vignette for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, rgba(255,244,210,0.08) 0%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0.28) 100%)",
              }}
            />

            {/* Soft Gold Glow revealed as doors part */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={gatesOpening ? { opacity: 1, scale: 1.15 } : { opacity: 0 }}
              transition={{ delay: 0.35, duration: 1.3, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${accentHex}55, transparent 65%)`,
              }}
            />

            {/* Cinematic Center Reveal while Royal Doors Part */}
            {gatesOpening && (
              <>
                {/* Golden Center Light Beam splitting outward */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 0.02, opacity: 0.9 }}
                  animate={{ scaleX: 1, opacity: 0 }}
                  transition={{ duration: 1.5, ease: EASE_OUT }}
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-full -translate-x-1/2"
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(255,243,199,0.55) 0%, ${accentHex}33 36%, transparent 72%)`,
                  }}
                />

                {/* Royal Floating Petal & Gold Spark Burst */}
                {!prefersReduced && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    {[
                      { x: -130, y: -140, d: 0.08, s: 10 },
                      { x: 120, y: -120, d: 0.14, s: 9 },
                      { x: -155, y: 15, d: 0.18, s: 8 },
                      { x: 150, y: 25, d: 0.12, s: 11 },
                      { x: -115, y: 145, d: 0.22, s: 9 },
                      { x: 125, y: 135, d: 0.16, s: 10 },
                      { x: -55, y: -185, d: 0.2, s: 7 },
                      { x: 65, y: 180, d: 0.24, s: 8 },
                    ].map((sp, i) => (
                      <motion.span
                        key={`burst-${i}`}
                        className="absolute left-1/2 top-1/2 rounded-full bg-[#FFF0B8]"
                        style={{
                          width: sp.s,
                          height: sp.s,
                          boxShadow: `0 0 12px ${accentHex}`,
                        }}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                        animate={{ x: sp.x, y: sp.y, scale: [0, 1.2, 0.4], opacity: [0, 1, 0] }}
                        transition={{ delay: sp.d, duration: 1.55, ease: EASE_OUT }}
                      />
                    ))}
                  </div>
                )}

                {/* Royal Crest + Couple Names + Date Reveal */}
                <div className="relative z-10 mx-auto flex max-w-[380px] flex-col items-center px-6 text-center text-[#F8F4E9]">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.22, duration: 0.7, ease: EASE_OUT }}
                  >
                    <LotusDivider className="mb-3 h-7 w-48 text-[#F5DC9B]" />
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.65, ease: EASE_OUT }}
                    className={`font-semibold tracking-[0.06em] text-[#F0D58C] ${
                      embedded ? "text-[15px]" : "text-[16px] sm:text-[18px]"
                    }`}
                    style={{
                      fontFamily: isKm ? titleFont : bodyFont,
                      textShadow: "0 2px 10px rgba(0,0,0,0.45)",
                    }}
                  >
                    {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.eyebrow}
                  </motion.p>

                  <motion.p
                    initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    transition={{ delay: 0.5, duration: 0.85, ease: EASE_OUT }}
                    className={`mt-3 leading-[1.45] ${
                      embedded ? "text-[30px]" : "text-[36px] sm:text-[42px]"
                    } ${titleWeightClass}`}
                    style={{
                      fontFamily: titleFont,
                      color: "#FFF4CC",
                      textShadow: "0 4px 22px rgba(0,0,0,0.5), 0 0 26px rgba(232,195,116,0.48)",
                    }}
                  >
                    {coupleName}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.65, duration: 0.65, ease: EASE_OUT }}
                    className="mt-3.5 w-full max-w-[260px]"
                  >
                    <GoldFloralDivider accentHex={accentHex} />
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.82, duration: 0.65, ease: EASE_OUT }}
                    className={`mt-2.5 font-medium text-[#F1DDA2] ${
                      embedded ? "text-[14px]" : "text-[15px] sm:text-[16px]"
                    }`}
                    style={{ textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
                  >
                    {coverDateDisplay}
                  </motion.p>

                  {/* Romantic Heart Continue Button + 10s Gliding-Heart Progress Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.15, duration: 0.65, ease: EASE_OUT }}
                    className="mt-7 flex flex-col items-center gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={handleContinueToInvite}
                      className="group relative inline-flex min-h-[46px] items-center gap-2.5 overflow-hidden rounded-full border border-[#F8E2A6]/90 px-7 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.38),0_0_20px_rgba(232,195,116,0.28)] transition hover:brightness-105 active:scale-[0.98]"
                      style={{
                        background: "linear-gradient(135deg, #E8C574 0%, #C69844 55%, #B88735 100%)",
                      }}
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={
                          prefersReduced ? undefined : { scale: [1, 1.2, 1] }
                        }
                        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        className="flex items-center justify-center"
                      >
                        <Heart size={15} fill="#FFF2F5" stroke="#FFF2F5" strokeWidth={1.5} />
                      </motion.span>
                      <span
                        className="tracking-[0.01em]"
                        style={{
                          fontFamily: isKm ? "'Battambang', 'Kantumruy Pro', sans-serif" : undefined,
                          textShadow: "0 1px 4px rgba(0,0,0,0.22)",
                        }}
                      >
                        {isKm ? "បន្តទៅទំព័រអញ្ជើញ" : "Continue to Invitation"}
                      </span>
                      <ChevronUp size={15} className="rotate-180 opacity-90 transition-transform group-hover:translate-y-0.5" />
                    </button>

                    {/* Gliding Heart Progress Track */}
                    <div className="relative flex w-44 items-center">
                      <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 10, ease: "linear" }}
                          style={{
                            originX: 0,
                            background: "linear-gradient(90deg, #E8C374, #FBE2A4)",
                          }}
                          className="h-full w-full"
                        />
                      </div>

                      {/* Moving glowing heart tip */}
                      <motion.span
                        aria-hidden="true"
                        initial={{ left: "0%" }}
                        animate={{ left: "100%" }}
                        transition={{ duration: 10, ease: "linear" }}
                        className="pointer-events-none absolute -translate-x-1/2 drop-shadow-[0_0_8px_rgba(243,184,200,0.9)]"
                      >
                        <Heart size={14} fill="#F5B8C8" stroke="#FFF2CC" strokeWidth={1.4} />
                      </motion.span>

                      {/* Soft outline heart waiting at the end */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-1.5 opacity-60"
                      >
                        <Heart size={11} stroke="#F5DC9B" strokeWidth={1.5} />
                      </span>
                    </div>
                  </motion.div>
                </div>
              </>
            )}

            {/* Center Scalloped Cameo Cover Design (Royal Edition) */}
            {!gatesOpening && (
              <>
                {/* Royal Double Gold Frame + 4 Kbach Corner Ornaments */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 z-[5] rounded-[22px] border border-[#D5B16A]/55"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 z-[5] rounded-[18px] border border-[#F3D38C]/30"
                />
                <div aria-hidden="true" className="pointer-events-none absolute left-2 top-2 z-[6] opacity-90">
                  <KbachCorner position="top-left" className="h-10 w-10 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 z-[6] opacity-90">
                  <KbachCorner position="top-right" className="h-10 w-10 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 z-[6] opacity-90">
                  <KbachCorner position="bottom-left" className="h-10 w-10 text-[#E8C374]" />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 z-[6] opacity-90">
                  <KbachCorner position="bottom-right" className="h-10 w-10 text-[#E8C374]" />
                </div>

                <div
                  className={`relative z-10 mx-auto flex h-full w-full max-w-[390px] flex-col items-center justify-between px-6 text-center ${
                    embedded ? "min-h-full pb-6 pt-12" : "min-h-[760px] pb-10 pt-16"
                  }`}
                >
                  {/* 1. Royal Top Crest + Embossed Shimmering Gold Title */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE_OUT }}
                    className="flex flex-col items-center"
                  >
                    <LotusDivider className="mb-2 h-5 w-36 text-[#E8C374]/90" />
                    <h1
                      className="text-[26px] leading-[1.48] sm:text-[30px]"
                      style={{
                        fontFamily: titleFont,
                        color: "#F0CF82",
                        textShadow:
                          "0 2px 12px rgba(0,0,0,0.4), 0 0 18px rgba(232,195,116,0.28)",
                      }}
                    >
                      {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.eyebrow}
                    </h1>
                  </motion.div>

                  {/* 2. Scalloped Quatrefoil Couple Portrait Frame + Warm Candlelight Halo */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.85, delay: 0.14, ease: EASE_OUT }}
                    className="relative my-2 flex items-center justify-center"
                  >
                    {/* Pulsing warm candlelight glow behind cameo */}
                    <motion.span
                      aria-hidden="true"
                      animate={
                        prefersReduced
                          ? undefined
                          : { opacity: [0.45, 0.78, 0.45], scale: [0.96, 1.05, 0.96] }
                      }
                      transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
                      className="pointer-events-none absolute h-[280px] w-[260px] rounded-full"
                      style={{
                        background: `radial-gradient(circle, ${accentHex}55 0%, ${accentHex}18 48%, transparent 74%)`,
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => coverPhoto && setCoverLightboxOpen(true)}
                      aria-label={isKm ? "ចុចមើលរូបភាពពេញ" : "View full photo"}
                      title={isKm ? "ចុចមើលរូបភាពពេញ" : "Tap to view full photo"}
                      className={`group relative flex w-[clamp(180px,30vh,250px)] items-center justify-center focus:outline-none ${
                        coverPhoto ? "cursor-zoom-in" : "cursor-default"
                      }`}
                    >
                  {/* Silk Bow Sitting gracefully on top */}
                  <svg
                    viewBox="0 0 220 68"
                    className="pointer-events-none absolute -top-7 left-1/2 z-20 w-[180px] -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)]"
                    aria-hidden="true"
                  >
                    {/* Left & Right Ribbons trailing down */}
                    <path
                      d="M105 32 C76 42, 46 52, 22 64 C42 60, 72 48, 102 36 Z"
                      fill="#C9C7A3"
                    />
                    <path
                      d="M115 32 C144 42, 174 52, 198 64 C178 60, 148 48, 118 36 Z"
                      fill="#B9B891"
                    />
                    {/* Left Bow Loop */}
                    <path
                      d="M106 28 C82 2, 42 10, 52 28 C58 38, 86 38, 106 31 Z"
                      fill="url(#ep-bow-grad)"
                      stroke="#E9E7CC"
                      strokeWidth="1"
                    />
                    {/* Right Bow Loop */}
                    <path
                      d="M114 28 C138 2, 178 10, 168 28 C162 38, 134 38, 114 31 Z"
                      fill="url(#ep-bow-grad)"
                      stroke="#E9E7CC"
                      strokeWidth="1"
                    />
                    {/* Center Knot */}
                    <ellipse cx="110" cy="29" rx="10" ry="8" fill="#DEDCB8" stroke="#F4F2DA" strokeWidth="1" />
                    <defs>
                      <linearGradient id="ep-bow-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#E6E4C5" />
                        <stop offset="55%" stopColor="#C4C29B" />
                        <stop offset="100%" stopColor="#9A9A76" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Scalloped Mirror ClipPath SVG Frame */}
                  <svg viewBox="0 0 260 310" className="w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.32)]">
                    <defs>
                      <clipPath id="ep-cameo-clip">
                        <path d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z" />
                      </clipPath>
                      <linearGradient id="ep-cameo-border" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#DFDEBC" />
                        <stop offset="50%" stopColor="#B8B692" />
                        <stop offset="100%" stopColor="#8E8E6E" />
                      </linearGradient>
                    </defs>

                    {/* Outer double border */}
                    <path
                      d="M130 8 C158 8, 176 26, 191 37 C212 52, 231 63, 233 97 C235 118, 247 136, 247 156 C247 176, 235 194, 233 215 C231 249, 212 260, 191 275 C176 286, 158 302, 130 302 C102 302, 84 286, 69 275 C48 260, 29 249, 27 215 C25 194, 13 176, 13 156 C13 136, 25 118, 27 97 C29 63, 48 52, 69 37 C84 26, 102 8, 130 8 Z"
                      fill="none"
                      stroke="url(#ep-cameo-border)"
                      strokeWidth="2.5"
                      opacity="0.9"
                    />

                    {/* Soft backdrop behind portrait */}
                    <rect
                      x="0"
                      y="0"
                      width="260"
                      height="310"
                      fill="#5A5F62"
                      clipPath="url(#ep-cameo-clip)"
                    />

                    {coverPhoto ? (
                      <image
                        href={coverPhoto}
                        x="0"
                        y="0"
                        width="260"
                        height="310"
                        preserveAspectRatio="xMidYMin slice"
                        clipPath="url(#ep-cameo-clip)"
                      />
                    ) : (
                      <g clipPath="url(#ep-cameo-clip)">
                        <rect width="260" height="310" fill={primaryHex} />
                        <text
                          x="130"
                          y="162"
                          textAnchor="middle"
                          fill={accentHex}
                          fontSize="22"
                          fontFamily={titleFont}
                        >
                          {coupleName}
                        </text>
                      </g>
                    )}

                    {/* Inner crisp rim */}
                    <path
                      d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z"
                      fill="none"
                      stroke="#E9E7CC"
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  </svg>

                  {/* Tiny Blush Heart Accent at bottom tip */}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[#F3B8C8] drop-shadow-sm"
                  >
                    <Heart size={18} fill="#F3B8C8" stroke="#FFE5EC" strokeWidth={1.2} />
                  </span>
                  {coverPhoto && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-5 bottom-8 grid size-7 place-items-center rounded-full border border-white/25 bg-black/40 text-white opacity-0 shadow-md backdrop-blur-xs transition group-hover:opacity-100"
                    >
                      <ZoomIn size={13} />
                    </span>
                  )}
                    </button>
                  </motion.div>

                  {/* 3. Greeting, Gold Flourish, VIP Guest Plaque & Khmer Date */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.28, ease: EASE_OUT }}
                    className="w-full space-y-2.5"
                  >
                    <p
                      className="text-[19px] leading-[1.5]"
                      style={{
                        fontFamily: titleFont,
                        color: "#F0CF82",
                        textShadow: "0 2px 8px rgba(0,0,0,0.32)",
                      }}
                    >
                      {(isKm ? data.hostPrefixKm : data.hostPrefixEn) || t.honoredGuestPrefix}
                    </p>

                    {/* Delicate Horizontal Gold Flourish Divider */}
                    <svg
                      viewBox="0 0 260 22"
                      className="mx-auto w-[210px]"
                      aria-hidden="true"
                    >
                      <line x1="6" y1="11" x2="92" y2="11" stroke={accentHex} strokeWidth="0.9" opacity="0.75" />
                      <line x1="168" y1="11" x2="254" y2="11" stroke={accentHex} strokeWidth="0.9" opacity="0.75" />
                      <path
                        d="M94 11 C102 3, 114 3, 122 11 C126 15, 134 15, 138 11 C146 3, 158 3, 166 11 M130 3 L130 19 M118 11 C122 18, 138 18, 142 11"
                        fill="none"
                        stroke={accentHex}
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Traditional Khmer Ornamental Guest Name Plaque */}
                    <KhmerGuestPlaque
                      guestName={
                        resolvedGuestName ||
                        (isKm ? data.guestFallbackKm : data.guestFallbackEn) ||
                        t.guestFallback
                      }
                      accentHex={accentHex}
                      isKm={isKm}
                      titleFont={titleFont}
                    />

                    <p
                      className="pt-0.5 text-[13px] font-medium leading-[1.7] tracking-[0.02em]"
                      style={{
                        color: "#E8D296",
                        textShadow: "0 1px 6px rgba(0,0,0,0.3)",
                      }}
                    >
                      {coverDateDisplay}
                    </p>
                  </motion.div>

                  {/* 4. Ornamental Gold Plaque "Open Invitation" Button with Subtle Halo */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.42, ease: EASE_OUT }}
                    className="relative mt-4 flex w-full max-w-[260px] justify-center"
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={
                        prefersReduced
                          ? undefined
                          : { opacity: [0.3, 0.7, 0.3], scale: [0.98, 1.06, 0.98] }
                      }
                      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                      className="pointer-events-none absolute inset-0 rounded-full blur-md"
                      style={{ backgroundColor: `${accentHex}55` }}
                    />
                    <button
                      type="button"
                      onClick={handleOpenGates}
                      className="relative inline-flex h-[50px] w-full items-center justify-center transition duration-200 hover:brightness-105 active:scale-[0.98]"
                    >
                      <svg
                        viewBox="0 0 320 56"
                        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.36)]"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="ep-open-plaque-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#ECCB80" />
                            <stop offset="50%" stopColor="#D1A655" />
                            <stop offset="100%" stopColor="#B68536" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M24 4 H296 C298 11, 304 17, 314 19 V37 C304 39, 298 45, 296 52 H24 C22 45, 16 39, 6 37 V19 C16 17, 22 11, 24 4 Z"
                          fill="url(#ep-open-plaque-grad)"
                          stroke="#F8E2A8"
                          strokeWidth="1.6"
                        />
                        <path
                          d="M28 8 H292 C294 14, 299 19, 309 21 V35 C299 37, 294 42, 292 48 H28 C26 42, 21 37, 11 35 V21 C21 19, 26 14, 28 8 Z"
                          fill="none"
                          stroke="#FFF5D6"
                          strokeWidth="0.9"
                          opacity="0.72"
                        />
                      </svg>
                      <span
                        className="relative z-10 inline-flex items-center gap-2.5 text-white"
                        style={{ textShadow: "0 1px 3px rgba(85,55,8,0.45)" }}
                      >
                        <span className="text-[14px] font-bold">
                          {isKm ? "បើកសំបុត្រអញ្ជើញ" : t.openEnvelope}
                        </span>
                        <motion.span
                          animate={prefersReduced ? undefined : { y: [0, 2, 0] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                          className="inline-flex"
                        >
                          <ChevronUp size={16} className="rotate-180" />
                        </motion.span>
                      </span>
                    </button>
                  </motion.div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-first 480px centered palace column */}
      <main
        className={`mx-auto min-h-screen w-full max-w-[480px] shadow-2xl ${
          !opened ? "hidden" : ""
        }`}
        style={{ backgroundColor: primaryHex }}
      >
        {/* 2. WELCOME HALL (Formal Khmer Olive-Gold Editorial Layout) */}
        <section
          id="ep-home"
          ref={heroRef}
          className="relative overflow-hidden px-5 pb-16 pt-5 text-center text-[#F8F4E9]"
          style={{ backgroundColor: primaryHex }}
        >
          {/* Seamless Khmer Floral Diamond Kbach Pattern */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true">
            <defs>
              <pattern
                id="ep-welcome-tile"
                width="58"
                height="58"
                patternUnits="userSpaceOnUse"
              >
                <g fill="none" stroke={accentHex} strokeWidth="0.9">
                  <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                  <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                  <circle cx="29" cy="29" r="3.2" />
                  <circle cx="0" cy="0" r="2.2" />
                  <circle cx="58" cy="0" r="2.2" />
                  <circle cx="0" cy="58" r="2.2" />
                  <circle cx="58" cy="58" r="2.2" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ep-welcome-tile)" />
          </svg>

          {/* Ambient soft petals & gold dust */}
          <GoldDustParticles active={opened && heroInView && tabVisible} />
          {!prefersReduced && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[
                { left: "16%", top: "10%", r: 22, d: 0 },
                { left: "84%", top: "24%", r: -30, d: 1.4 },
                { left: "12%", top: "62%", r: 40, d: 0.7 },
                { left: "88%", top: "68%", r: -18, d: 2.1 },
              ].map((p, idx) => (
                <motion.svg
                  key={`wp-${idx}`}
                  viewBox="0 0 24 18"
                  className="absolute w-3.5"
                  style={{ left: p.left, top: p.top }}
                  animate={{ y: [0, 26, 50], rotate: [p.r, p.r + 35, p.r + 70], opacity: [0.35, 0.85, 0.2] }}
                  transition={{ duration: 11 + idx, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
                >
                  <path d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z" fill="#F3B8C8" />
                </motion.svg>
              ))}
            </div>
          )}

          {/* Full Royal Cover Page (stays right on top after opening) */}
          <div className="relative z-10 mx-auto mb-12 flex min-h-[700px] w-full max-w-[420px] flex-col items-center justify-between px-5 pb-10 pt-14 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[22px] border border-[#D5B16A]/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-[18px] border border-[#F3D38C]/30"
            />
            <div aria-hidden="true" className="pointer-events-none absolute -left-0.5 -top-0.5 opacity-90">
              <KbachCorner position="top-left" className="h-9 w-9 text-[#E8C374]" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -right-0.5 -top-0.5 opacity-90">
              <KbachCorner position="top-right" className="h-9 w-9 text-[#E8C374]" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-0.5 -left-0.5 opacity-90">
              <KbachCorner position="bottom-left" className="h-9 w-9 text-[#E8C374]" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-0.5 -right-0.5 opacity-90">
              <KbachCorner position="bottom-right" className="h-9 w-9 text-[#E8C374]" />
            </div>

            <div className="flex flex-col items-center">
              <LotusDivider className="mb-2 h-5 w-36 text-[#E8C374]/90" />
              <h1
                className="text-[26px] leading-[1.48] sm:text-[30px]"
                style={{
                  fontFamily: titleFont,
                  color: "#F0CF82",
                  textShadow: "0 2px 12px rgba(0,0,0,0.4), 0 0 18px rgba(232,195,116,0.28)",
                }}
              >
                {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.eyebrow}
              </h1>
            </div>

            <div className="relative my-3 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[250px] w-[235px] rounded-full opacity-60"
                style={{
                  background: `radial-gradient(circle, ${accentHex}55 0%, ${accentHex}18 48%, transparent 74%)`,
                }}
              />
              <button
                type="button"
                onClick={() => coverPhoto && setCoverLightboxOpen(true)}
                aria-label={isKm ? "ចុចមើលរូបភាពពេញ" : "View full photo"}
                className={`group relative flex w-[236px] items-center justify-center focus:outline-none ${
                  coverPhoto ? "cursor-zoom-in" : "cursor-default"
                }`}
              >
                <svg
                  viewBox="0 0 220 68"
                  className="pointer-events-none absolute -top-6 left-1/2 z-20 w-[168px] -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)]"
                  aria-hidden="true"
                >
                  <path d="M105 32 C76 42, 46 52, 22 64 C42 60, 72 48, 102 36 Z" fill="#C9C7A3" />
                  <path d="M115 32 C144 42, 174 52, 198 64 C178 60, 148 48, 118 36 Z" fill="#B9B891" />
                  <path d="M106 28 C82 2, 42 10, 52 28 C58 38, 86 38, 106 31 Z" fill="#DEDCB8" stroke="#F4F2DA" strokeWidth="1" />
                  <path d="M114 28 C138 2, 178 10, 168 28 C162 38, 134 38, 114 31 Z" fill="#DEDCB8" stroke="#F4F2DA" strokeWidth="1" />
                  <ellipse cx="110" cy="29" rx="10" ry="8" fill="#E9E7CC" stroke="#FFF8DE" strokeWidth="1" />
                </svg>

                <svg viewBox="0 0 260 310" className="w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.34)]">
                  <defs>
                    <clipPath id="ep-top-cameo-clip">
                      <path d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z" />
                    </clipPath>
                  </defs>
                  <path
                    d="M130 8 C158 8, 176 26, 191 37 C212 52, 231 63, 233 97 C235 118, 247 136, 247 156 C247 176, 235 194, 233 215 C231 249, 212 260, 191 275 C176 286, 158 302, 130 302 C102 302, 84 286, 69 275 C48 260, 29 249, 27 215 C25 194, 13 176, 13 156 C13 136, 25 118, 27 97 C29 63, 48 52, 69 37 C84 26, 102 8, 130 8 Z"
                    fill="none"
                    stroke={accentHex}
                    strokeWidth="2.4"
                    opacity="0.9"
                  />
                  <rect x="0" y="0" width="260" height="310" fill={primaryHex} clipPath="url(#ep-top-cameo-clip)" />
                  {coverPhoto ? (
                    <image
                      href={coverPhoto}
                      x="0"
                      y="0"
                      width="260"
                      height="310"
                      preserveAspectRatio="xMidYMin slice"
                      clipPath="url(#ep-top-cameo-clip)"
                    />
                  ) : (
                    <text
                      x="130"
                      y="162"
                      textAnchor="middle"
                      fill={accentHex}
                      fontSize="22"
                      fontFamily={titleFont}
                      clipPath="url(#ep-top-cameo-clip)"
                    >
                      {coupleName}
                    </text>
                  )}
                  <path
                    d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z"
                    fill="none"
                    stroke="#F3E6BE"
                    strokeWidth="1.4"
                    opacity="0.7"
                  />
                </svg>

                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[#F3B8C8]"
                >
                  <Heart size={18} fill="#F3B8C8" stroke="#FFE5EC" strokeWidth={1.2} />
                </span>
              </button>
            </div>

            <div className="w-full space-y-2.5">
              <p
                className="text-[19px] leading-[1.5]"
                style={{ fontFamily: titleFont, color: "#F0CF82", textShadow: "0 2px 8px rgba(0,0,0,0.32)" }}
              >
                {(isKm ? data.hostPrefixKm : data.hostPrefixEn) || t.honoredGuestPrefix}
              </p>

              <GoldFloralDivider accentHex={accentHex} className="max-w-[220px]" />

              <KhmerGuestPlaque
                guestName={
                  resolvedGuestName ||
                  (isKm ? data.guestFallbackKm : data.guestFallbackEn) ||
                  t.guestFallback
                }
                accentHex={accentHex}
                isKm={isKm}
                titleFont={titleFont}
              />

              <p
                className="pt-0.5 text-[13px] font-medium leading-[1.7]"
                style={{ color: "#E8D296", textShadow: "0 1px 6px rgba(0,0,0,0.3)" }}
              >
                {coverDateDisplay}
              </p>
            </div>
          </div>

          <div id="ep-welcome-content" className="relative z-10 mx-auto max-w-[420px] pt-10 scroll-mt-4">

            {/* Embossed Gold Khmer Display Heading */}
            <Reveal delay={0.08}>
              <h1
                className="text-[24px] leading-[1.5] sm:text-[26px]"
                style={{
                  fontFamily: titleFont,
                  color: "#E8C374",
                  textShadow: "0 2px 10px rgba(0,0,0,0.32), 0 0 1px rgba(255,244,200,0.55)",
                }}
              >
                {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.welcomeEyebrow}
              </h1>
            </Reveal>

            {/* 2-Column Parents Row (2 clean lines per side) */}
            {(groomParents || brideParents) && (
              <Reveal delay={0.18}>
                <div className="mt-5 grid grid-cols-2 gap-3 text-[13px] font-semibold leading-[1.85] text-[#F1D48A]">
                  <p className="whitespace-pre-line">{groomParents}</p>
                  <p className="whitespace-pre-line">{brideParents}</p>
                </div>
              </Reveal>
            )}

            {/* Formal Invitation Heading (single clean line) */}
            <Reveal delay={0.28}>
              <h2
                className="mt-6 text-[17.5px] leading-[1.6] sm:text-[19px]"
                style={{
                  fontFamily: titleFont,
                  color: "#E8C374",
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                {(isKm ? data.greetingTitleKm : data.greetingTitleEn) ||
                  (isKm ? "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ" : "We Cordially Invite You")}
              </h2>
            </Reveal>

            {/* Formal Greeting Paragraph */}
            {introMessage && (
              <Reveal delay={0.36}>
                <p className="mt-3 text-[13.5px] leading-[1.95] text-[#F6EFE0]/92">
                  {introMessage}
                </p>
              </Reveal>
            )}

            {/* Groom & Bride Names with Floating Gold Heart */}
            <Reveal delay={0.44}>
              <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div>
                  <p className="text-[12px] font-semibold text-[#E8C374]/90">
                    {isKm ? "កូនប្រុសនាម" : "Groom"}
                  </p>
                  <p
                    className="mt-1 text-[17px] leading-[1.5] text-[#FFFFFF]"
                    style={{ fontFamily: titleFont }}
                  >
                    {groomName}
                  </p>
                </div>

                <div className="flex flex-col items-center px-1">
                  <motion.span
                    animate={prefersReduced ? undefined : { scale: [1, 1.12, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="drop-shadow-[0_4px_12px_rgba(232,195,116,0.5)]"
                  >
                    <Heart size={26} fill="#E8C374" stroke="#FFF3C7" strokeWidth={1.2} />
                  </motion.span>
                  <span
                    aria-hidden="true"
                    className="mt-1 h-[2px] w-7 rounded-full opacity-60"
                    style={{ backgroundColor: accentHex }}
                  />
                </div>

                <div>
                  <p className="text-[12px] font-semibold text-[#E8C374]/90">
                    {isKm ? "កូនស្រីនាម" : "Bride"}
                  </p>
                  <p
                    className="mt-1 text-[17px] leading-[1.5] text-[#FFFFFF]"
                    style={{ fontFamily: titleFont }}
                  >
                    {brideName}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Date, Time & Venue */}
            <Reveal delay={0.54}>
              <div className="mt-7 space-y-1.5">
                <p
                  className="text-[18px] leading-[1.55]"
                  style={{
                    fontFamily: titleFont,
                    color: "#E8C374",
                    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                >
                  {coverDateDisplay}
                </p>
                {venueName && (
                  <p className="pt-1 text-[13px] font-semibold text-[#F1D48A]">
                    {venueName}
                  </p>
                )}
                {venueAddress && (
                  <p className="text-[12px] leading-[1.75] text-[#F1D48A]/85">
                    {venueAddress}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 5. COUNTDOWN (Capsule Counters + Ornamental Gold Calendar Plaque) */}
        {showCountdown && data.eventDate && (
          <section
            className="relative overflow-hidden px-5 pb-12 pt-10 text-center text-[#F8F4E9]"
            style={{ backgroundColor: primaryHex }}
          >
            <KbachTileBackground accentHex={accentHex} opacity={0.16} />

            {/* Subtle drifting pink petals & gold sparkles */}
            {!prefersReduced && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {[
                  { left: "6%", top: "24%", r: 28, d: 0 },
                  { left: "88%", top: "62%", r: -24, d: 1.4 },
                ].map((p, idx) => (
                  <motion.svg
                    key={`cdp-${idx}`}
                    viewBox="0 0 24 18"
                    className="absolute w-3.5"
                    style={{ left: p.left, top: p.top }}
                    animate={{ y: [0, 20, 42], rotate: [p.r, p.r + 30, p.r + 60], opacity: [0.35, 0.85, 0.2] }}
                    transition={{ duration: 11 + idx * 2, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z" fill="#F3B8C8" />
                  </motion.svg>
                ))}
                <motion.svg
                  viewBox="0 0 24 24"
                  className="absolute left-[14%] top-[44%] w-3"
                  animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.2, 0.8] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFF5D6" />
                </motion.svg>
              </div>
            )}

            <Reveal className="relative z-10 mx-auto max-w-[360px]">
              <p
                className="text-[16px] leading-[1.6] text-white sm:text-[17px]"
                style={{
                  fontFamily: titleFont,
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                {coverDateDisplay}
              </p>

              {countdown.isToday ? (
                <p
                  className="mt-6 text-2xl text-[#E8C374]"
                  style={{ fontFamily: titleFont }}
                >
                  {t.todayIsTheDay}
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-3">
                  {[
                    { value: countdown.days, label: t.days },
                    { value: countdown.hours, label: t.hours },
                    { value: countdown.minutes, label: t.minutes },
                    { value: countdown.seconds, label: t.seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex min-h-[88px] flex-col items-center justify-center rounded-[34px] border px-1 py-3.5"
                      style={{
                        borderColor: `${accentHex}D9`,
                        backgroundColor: "rgba(0,0,0,0.08)",
                      }}
                    >
                      <span
                        className="text-[23px] font-bold leading-none tabular-nums"
                        style={{
                          fontFamily: titleFont,
                          color: "#F3D38C",
                          textShadow: "0 2px 6px rgba(0,0,0,0.28)",
                        }}
                      >
                        {isKm ? toKhmerDigits(item.value) : item.value}
                      </span>
                      <span className="mt-2 text-[11px] font-medium text-[#F6EFE0]/90">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Ornamental Gold Notched Plaque Button */}
              <CalendarPlaqueButton href={calendarUrl} label={t.addToCalendar} />
            </Reveal>
          </section>
        )}

        {/* 6. CEREMONY TIMELINE (2-Column Vertical Gold Center-Line) */}
        {schedule.length > 0 && (
          <section
            id="ep-agenda"
            className="relative overflow-hidden px-5 pb-16 pt-6 text-white"
            style={{ backgroundColor: primaryHex }}
          >
            <KbachTileBackground accentHex={accentHex} opacity={0.16} />

            {/* Subtle drifting pink petals */}
            {!prefersReduced && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {[
                  { left: "72%", top: "48%", r: -18, d: 0.4 },
                  { left: "44%", top: "74%", r: 32, d: 1.5 },
                  { left: "70%", top: "80%", r: -42, d: 2.2 },
                ].map((p, idx) => (
                  <motion.svg
                    key={`agp-${idx}`}
                    viewBox="0 0 24 18"
                    className="absolute w-3.5"
                    style={{ left: p.left, top: p.top }}
                    animate={{ y: [0, 18, 36], rotate: [p.r, p.r + 30, p.r + 55], opacity: [0.3, 0.85, 0.2] }}
                    transition={{ duration: 12 + idx, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z" fill="#F3B8C8" />
                  </motion.svg>
                ))}
              </div>
            )}

            <div className="relative z-10 mx-auto max-w-[420px]">
              <Reveal className="text-center">
                <h2
                  className="text-[24px] leading-[1.5] text-white"
                  style={{
                    fontFamily: titleFont,
                    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                >
                  {t.programEyebrow}
                </h2>
                <p
                  className="mt-1.5 text-[14px] leading-[1.6]"
                  style={{
                    fontFamily: titleFont,
                    color: "#E8C374",
                    textShadow: "0 1px 6px rgba(0,0,0,0.28)",
                  }}
                >
                  {isKm
                    ? `${t.programDatePrefix} ${coverDateDisplay}`
                    : `${t.programDatePrefix} ${coverDateDisplay}`}
                </p>
              </Reveal>

              <AgendaTimeline
                schedule={schedule}
                isKm={isKm}
                accentHex={accentHex}
                titleFont={titleFont}
              />
            </div>
          </section>
        )}

        {/* 6.5. COUPLE PORTRAITS (Arched Tap-to-Flip Cards on Olive Kbach Canvas) */}
        <section
          ref={coupleSectionRef}
          className="relative overflow-hidden px-5 py-14"
          style={{ backgroundColor: primaryHex }}
        >
          <KbachTileBackground accentHex={accentHex} opacity={0.14} />
          <div className="relative z-10">
            <GoldFloralDivider accentHex={accentHex} className="mb-8" />
            <Reveal>
              <p
                className="text-center text-[20px] text-white"
                style={{ fontFamily: titleFont, textShadow: "0 2px 8px rgba(0,0,0,0.28)" }}
              >
                {t.coupleEyebrow}
              </p>
              <p className="mt-1.5 text-center text-xs text-[#E5CE8E]/90">{t.tapToFlip}</p>
            </Reveal>

            <motion.div
              style={prefersReduced ? undefined : { y: coupleParallaxY }}
              className="mx-auto mt-9 grid max-w-[400px] grid-cols-2 items-center gap-x-4 gap-y-2"
            >
              {/* Top-left: Groom Oval Portrait */}
              <div className="flex w-full justify-center">
                <FlipPortraitCard
                  imageUrl={data.groomImageUrl || data.coverImageUrl}
                  name={groomName}
                  roleLabel={t.groomLabel}
                  parentsLabel=""
                  parents=""
                  intro={groomIntro}
                  tapHint={t.tapToFlip}
                  tapBackHint={t.tapBack}
                  titleFont={titleFont}
                  titleWeightClass={titleWeightClass}
                  direction="left"
                  showCaption={false}
                />
              </div>

              {/* Top-right: Bride Name (aligned above her portrait) */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT }}
                className="self-end pb-5 text-center"
              >
                <p
                  className="text-xs font-medium tracking-[0.04em] text-[#E5CE8E]/90"
                  style={{ fontFamily: bodyFont }}
                >
                  {isKm ? "កូនស្រីនាម" : t.brideLabel}
                </p>
                <h3
                  className={`mt-1.5 text-balance text-[20px] leading-[1.45] text-[#F0CF82] ${titleWeightClass}`}
                  style={{
                    fontFamily: titleFont,
                    textShadow: "0 2px 8px rgba(0,0,0,0.28)",
                  }}
                >
                  {brideName}
                </h3>
              </motion.div>

              {/* Bottom-left: Groom Name (aligned below his portrait) */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, delay: 0.22, ease: EASE_OUT }}
                className="self-start pt-5 text-center"
              >
                <p
                  className="text-xs font-medium tracking-[0.04em] text-[#E5CE8E]/90"
                  style={{ fontFamily: bodyFont }}
                >
                  {isKm ? "កូនប្រុសនាម" : t.groomLabel}
                </p>
                <h3
                  className={`mt-1.5 text-balance text-[20px] leading-[1.45] text-[#F0CF82] ${titleWeightClass}`}
                  style={{
                    fontFamily: titleFont,
                    textShadow: "0 2px 8px rgba(0,0,0,0.28)",
                  }}
                >
                  {groomName}
                </h3>
              </motion.div>

              {/* Bottom-right: Bride Oval Portrait */}
              <div className="-mt-6 flex w-full justify-center">
                <FlipPortraitCard
                  imageUrl={data.brideImageUrl || data.coverImageUrl}
                  name={brideName}
                  roleLabel={t.brideLabel}
                  parentsLabel=""
                  parents=""
                  intro={brideIntro}
                  tapHint={t.tapToFlip}
                  tapBackHint={t.tapBack}
                  titleFont={titleFont}
                  titleWeightClass={titleWeightClass}
                  direction="right"
                  showCaption={false}
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 7. PHOTO GALLERY (Editorial Magazine Masonry Grid) */}
        {showGallery && gallery.length > 0 && (
          <section
            id="ep-gallery"
            className="relative overflow-hidden px-5 pb-12 pt-4"
            style={{ backgroundColor: primaryHex }}
          >
            <KbachTileBackground accentHex={accentHex} opacity={0.16} />
            <div className="relative z-10 mx-auto max-w-[420px]">
              <Reveal className="text-center">
                <p
                  className="text-[22px] leading-[1.5] text-white"
                  style={{ fontFamily: titleFont, textShadow: "0 2px 8px rgba(0,0,0,0.28)" }}
                >
                  {t.galleryTitle}
                </p>
                <p className="mt-1 text-xs text-[#E5CE8E]/90">{t.gallerySubtitle}</p>
              </Reveal>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {gallery.map((item, idx) => {
                  // Editorial rhythm: 1 wide hero, then 2 side-by-side portraits, repeating
                  const isHero = idx % 3 === 0;
                  const isOrphanLast =
                    !isHero && idx === gallery.length - 1 && idx % 3 === 1;
                  const spanFull = isHero || isOrphanLast;

                  return (
                    <motion.button
                      key={item.id || `${item.url}-${idx}`}
                      layoutId={`ep-gallery-${item.id || idx}`}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(idx * 0.06, 0.24),
                        ease: EASE_OUT,
                      }}
                      className={`group relative overflow-hidden border border-[#E8C374]/55 bg-[#0D3326] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.28)] focus:outline-none ${
                        spanFull
                          ? "col-span-2 aspect-[16/10] rounded-[20px]"
                          : "aspect-[3/4] rounded-[18px]"
                      }`}
                    >
                      <div
                        className={`relative h-full w-full overflow-hidden ${
                          spanFull ? "rounded-[16px]" : "rounded-[14px]"
                        }`}
                      >
                        <img
                          src={item.url}
                          alt={item.caption || `${coupleName} ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                        />

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                        />

                        {/* Subtle photo index badge on hero shots */}
                        {isHero && (
                          <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full border border-[#E8C374]/45 bg-[#0A291F]/70 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#F0CF82] backdrop-blur-xs">
                            {String(idx + 1).padStart(2, "0")} /{" "}
                            {String(gallery.length).padStart(2, "0")}
                          </span>
                        )}

                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-2.5 right-2.5 grid size-7 place-items-center rounded-full border border-[#E8C374]/40 bg-[#0A291F]/65 text-[#F0CF82] backdrop-blur-xs transition group-hover:scale-105"
                        >
                          <ZoomIn size={13} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 7.5. THANK YOU & APOLOGY + KHQR GIFT SECTION */}
        <section
          id="ep-gift"
          className="relative overflow-hidden px-5 pb-16 pt-6 text-center text-[#F8F5EC]"
          style={{ backgroundColor: primaryHex }}
        >
          <KbachTileBackground accentHex={accentHex} opacity={0.16} />

          {/* Ambient drifting pink petals & gold sparkles */}
          {!prefersReduced && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[
                { left: "5%", top: "20%", r: 22, d: 0.2 },
                { left: "78%", top: "58%", r: -28, d: 1.1 },
                { left: "22%", top: "68%", r: 44, d: 0.8 },
              ].map((p, idx) => (
                <motion.svg
                  key={`gfp-${idx}`}
                  viewBox="0 0 24 18"
                  className="absolute w-3.5"
                  style={{ left: p.left, top: p.top }}
                  animate={{ y: [0, 18, 36], rotate: [p.r, p.r + 25, p.r + 50], opacity: [0.3, 0.85, 0.2] }}
                  transition={{ duration: 12 + idx, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
                >
                  <path d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z" fill="#F3B8C8" />
                </motion.svg>
              ))}
            </div>
          )}

          <div className="relative z-10 mx-auto max-w-[400px]">
            {/* Gold Floral Divider */}
            <GoldFloralDivider accentHex={accentHex} className="mb-10" />

            {/* KHQR Gift Section */}
            <Reveal delay={0.12}>
              <h3
                className="text-[21px] leading-[1.5] text-white"
                style={{
                  fontFamily: titleFont,
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                {t.khqrTitle}
              </h3>

              {/* USD | រៀល Pill Toggle */}
              <div className="mx-auto mt-5 inline-flex items-center rounded-full bg-white/15 p-1 backdrop-blur-xs">
                {[
                  { key: "USD", label: t.khqrUsd },
                  { key: "KHR", label: t.khqrKhr },
                ].map((opt) => {
                  const active = khqrCurrency === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setKhqrCurrency(opt.key)}
                      className={`relative min-w-[66px] rounded-full px-4 py-1.5 text-[13px] font-bold transition ${
                        active ? "text-[#3B442A]" : "text-white/90 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="ep-khqr-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#F8F5EE] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean White Rounded KHQR Card (Full Frame) */}
              <div className="mx-auto mt-5 max-w-[296px] rounded-[24px] bg-white px-4 pb-5 pt-4 text-[#1F241D] shadow-[0_14px_34px_rgba(0,0,0,0.28)]">
                <p className="text-[13px] font-medium italic text-[#2B3028]">
                  {t.khqrScanSubtitle}
                </p>

                <div className="mt-3 flex flex-col items-center justify-center">
                  {activeKhqrUrl ? (
                    <a
                      href={activeKhqrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={isKm ? "ចុចដើម្បីមើលរូបភាពពេញ" : "Tap to view full QR"}
                      className="block w-full overflow-hidden rounded-2xl border border-[#EAE5D9] bg-white"
                    >
                      <img
                        src={activeKhqrUrl}
                        alt={`KHQR ${khqrCurrency}`}
                        className="h-auto max-h-[380px] w-full object-contain"
                      />
                    </a>
                  ) : (
                    <div className="relative flex h-48 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5B16A]/70 bg-[#FAF7F0] p-4 text-center">
                      <QrCode size={78} strokeWidth={1.2} className="text-[#4B5637]/75" />
                      <span className="mt-2 text-[11px] font-semibold text-[#6A6E5C]">
                        {t.khqrEmptyHint}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#F2EFE6] px-3 py-1 text-[11px] font-bold tracking-wide text-[#4B5637]">
                      {khqrCurrency === "USD" ? t.khqrUsd : `${t.khqrKhr} (KHR)`}
                    </span>
                    {activeKhqrUrl && (
                      <a
                        href={activeKhqrUrl}
                        download={`khqr-${khqrCurrency.toLowerCase()}.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#3B442A] px-3 py-1 text-[11px] font-semibold text-[#F8F5EE] transition hover:brightness-110"
                      >
                        <ExternalLink size={11} />
                        <span>{isKm ? "រក្សាទុក QR" : "Save QR"}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8. VENUE (Upgraded Map Frame + Navigate + Copy Address + Host Contact) */}
        <section
          id="ep-venue"
          className="relative overflow-hidden px-5 py-12 text-center"
          style={{ backgroundColor: primaryHex }}
        >
          <KbachTileBackground accentHex={accentHex} opacity={0.14} />
          <Reveal className="relative z-10 mx-auto max-w-[420px]">
            <GoldFloralDivider accentHex={accentHex} className="mb-9" />
            <div className="overflow-hidden rounded-[24px] border border-[#D5B16A]/55 bg-black/22 p-5 text-[#F8F5EC] shadow-[0_14px_34px_rgba(0,0,0,0.28)] backdrop-blur-xs">
              {/* Medallion Icon + Title */}
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D5B16A]/55 bg-[#D5B16A]/15 text-[#F1D48A] shadow-inner">
                <MapPin size={22} />
              </div>
              <p
                className="mt-3 text-[20px] leading-[1.45] text-white"
                style={{ fontFamily: titleFont, textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
              >
                {t.venueEyebrow}
              </p>
              <h3 className="mt-2 text-[17px] font-bold text-[#F3D38C]">{venueName}</h3>
              {venueAddress && (
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#F6EFE0]/85">
                  {venueAddress}
                </p>
              )}

              {/* Inset Rounded Map Frame (mounts only after open so Google Maps sizes correctly) */}
              <div className="mt-5 overflow-hidden rounded-[18px] border border-[#D5B16A]/50 bg-[#EEF2F1] shadow-md">
                <div className="relative h-60 w-full">
                  {opened ? (
                    <iframe
                      title="Venue map"
                      src={mapEmbedUrl}
                      width="100%"
                      height="240"
                      className="block h-full w-full border-0"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#4B5637]">
                      {venueName}
                    </div>
                  )}
                </div>
              </div>

              {/* Navigate & Copy Address Buttons */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#F5DC9B]/75 px-4 py-2.5 text-[13px] font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(180deg, #E2BE6F 0%, #C69844 100%)",
                  }}
                >
                  <ExternalLink size={14} />
                  <span>{t.openMap}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#D5B16A]/60 bg-white/10 px-4 py-2.5 text-[13px] font-semibold text-[#F6EFE0] transition hover:bg-white/20 active:scale-[0.98]"
                >
                  {copiedAddress ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
                  <span className="truncate">{copiedAddress ? t.copiedAddress : t.copyAddress}</span>
                </button>
              </div>

              {/* Optional Uploaded Map QR Code Card */}
              {data.mapQrImageUrl && (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#D5B16A]/55 bg-white/10 p-4 text-center backdrop-blur-xs">
                  <p className="text-[12px] font-semibold tracking-wide text-[#E8D296]">
                    {isKm ? "ស្កេន QR ដើម្បីមើលផែនទី" : "Scan QR for Map Directions"}
                  </p>
                  <div className="mt-2.5 overflow-hidden rounded-xl border-2 border-[#D5B16A]/75 bg-white p-2 shadow-md">
                    <img
                      src={data.mapQrImageUrl}
                      alt={isKm ? "QR ផែនទី" : "Map QR Code"}
                      className="h-36 w-36 object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Owner Event Contact (Phone & Official Telegram Blue) */}
              {(contactPhoneHref || contactTelegramUrl) && (
                <div className="mt-5 border-t border-[#D5B16A]/25 pt-4">
                  <p className="text-[12px] font-semibold tracking-wide text-[#E8D296]">
                    {t.contactHostTitle}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {contactPhoneHref && (
                      <a
                        href={contactPhoneHref}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#D5B16A]/60 bg-white/10 px-4 py-2 text-[13px] font-semibold text-[#F8F5EC] shadow-sm transition hover:border-[#F1D48A] hover:bg-white/18 active:scale-[0.98]"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#D5B16A]/25 text-[#F1D48A]">
                          <Phone size={12} />
                        </span>
                        <span className="truncate tabular-nums">{contactPhone}</span>
                      </a>
                    )}
                    {contactTelegramUrl && (
                      <a
                        href={contactTelegramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#56C2F6]/60 px-4 py-2 text-[13px] font-bold text-white shadow-[0_6px_18px_rgba(34,158,217,0.38)] transition hover:brightness-105 active:scale-[0.98]"
                        style={{
                          background: "linear-gradient(180deg, #2AABEE 0%, #1E8EC8 100%)",
                        }}
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/20 text-white">
                          <Send size={12} />
                        </span>
                        <span className="truncate">{t.telegramHost}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        {/* 9. GUEST BOOK (RSVP + Wishes Wall) */}
        {showRsvp && (
          <section
            id="ep-rsvp"
            className="relative overflow-hidden px-5 py-12"
            style={{ backgroundColor: primaryHex }}
          >
            <KbachTileBackground accentHex={accentHex} opacity={0.14} />
            <Reveal className="relative z-10 mx-auto max-w-[420px]">
              <div className="rounded-[22px] border border-[#D5B16A]/45 bg-black/20 p-6 text-[#F8F5EC] shadow-lg backdrop-blur-xs">
                <p
                  className="text-center text-[19px] text-white"
                  style={{ fontFamily: titleFont }}
                >
                  {t.rsvpEyebrow}
                </p>

                {rsvpSuccess ? (
                  <div className="mt-5 flex items-center justify-center gap-2.5 rounded-xl bg-emerald-900/40 border border-emerald-400/40 p-4 text-sm font-semibold text-emerald-100">
                    <AnimatedCheckmark />
                    <span>{rsvpSuccess}</span>
                  </div>
                ) : (
                  <form onSubmit={handleRsvp} className="mt-6 space-y-4">
                    {rsvpError && (
                      <p className="rounded-lg bg-rose-900/40 border border-rose-400/40 px-3 py-2 text-sm text-rose-100">
                        {rsvpError}
                      </p>
                    )}
                    <input
                      type="text"
                      required
                      value={rsvpForm.guestName}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, guestName: e.target.value }))}
                      placeholder={t.namePlaceholder}
                      className="min-h-[44px] w-full rounded-xl border border-[#D5B16A]/45 bg-[#FDFBF6] px-3.5 py-2.5 text-base text-[#2D3520] placeholder:text-[#6A715F] outline-none transition focus:border-[#E8C374] focus:ring-2 focus:ring-[#E8C374]/40"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={rsvpForm.status}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                        aria-label="Attendance status"
                        className="min-h-[44px] rounded-xl border border-[#D5B16A]/45 bg-[#FDFBF6] px-3 py-2.5 text-sm text-[#2D3520] outline-none transition focus:border-[#E8C374] focus:ring-2 focus:ring-[#E8C374]/40"
                      >
                        <option value="ATTENDING">{t.attending}</option>
                        <option value="DECLINED">{t.declined}</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={rsvpForm.guestCount}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, guestCount: e.target.value }))}
                        placeholder={t.guestCount}
                        aria-label={t.guestCount}
                        className="min-h-[44px] rounded-xl border border-[#D5B16A]/45 bg-[#FDFBF6] px-3.5 py-2.5 text-sm text-[#2D3520] outline-none transition focus:border-[#E8C374] focus:ring-2 focus:ring-[#E8C374]/40"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={rsvpForm.message}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder={t.messagePlaceholder}
                      className="w-full rounded-xl border border-[#D5B16A]/45 bg-[#FDFBF6] px-3.5 py-2.5 text-sm text-[#2D3520] placeholder:text-[#6A715F] outline-none transition focus:border-[#E8C374] focus:ring-2 focus:ring-[#E8C374]/40"
                    />
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#F5DC9B]/70 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
                      style={{
                        background: "linear-gradient(180deg, #E2BE6F 0%, #C69844 100%)",
                      }}
                    >
                      <Send size={15} />
                      <span>{t.submitRsvp}</span>
                    </button>
                  </form>
                )}

                <WishesWall wishes={wishes} title={t.wishesWallTitle} />
              </div>
            </Reveal>
          </section>
        )}

        {/* Guest VIP Entry Pass QR (rendered before Thank You closing footer when present) */}
        {guestEntryPass}

        {/* 10. CLOSING (Royal Emerald-Gold Harmony) */}
        <footer
          className="relative overflow-hidden px-5 pb-24 pt-12 text-center text-[#F8F5EC]"
          style={{
            background: `linear-gradient(180deg, ${primaryHex} 0%, rgba(0,0,0,0.32) 100%)`,
            backgroundColor: primaryHex,
          }}
        >
          <KbachTileBackground accentHex={accentHex} opacity={0.12} />
          <Reveal className="relative z-10 mx-auto max-w-[380px]">
            <Heart size={20} className="mx-auto text-[#E8C374]" />
            <h3
              className={`mt-3 text-[22px] leading-[1.55] text-white sm:text-[24px] ${titleWeightClass}`}
              style={{ fontFamily: titleFont, textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
            >
              {t.thankYouTitle}
            </h3>
            <p className="mt-3.5 text-[13.5px] leading-[1.95] text-[#F6EFE0]/92">
              {t.thankYouBody}
            </p>
            <div className="mt-6">
              <DiamondOrnament draw />
            </div>

            {/* Brand Attribution Badge & Social Links (matches luxury Khmer footer card) */}
            <div className="mt-11 space-y-5 text-center">
              <div>
                <p
                  className="text-[16px] font-bold leading-[1.6] text-[#F1D48A]"
                  style={{ fontFamily: '"Battambang", "Noto Serif Khmer", sans-serif' }}
                >
                  {t.promoCraftedBy}
                </p>
                {/* Delicate hairline dot divider */}
                <div className="mx-auto mt-2 flex max-w-[140px] items-center justify-center gap-2.5" aria-hidden="true">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E8C374]/65" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F1D48A]/80" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E8C374]/65" />
                </div>
              </div>

              {/* Frosted Partner Logo Card (LIKHiT Digital x Simple Way Digital Solution) */}
              <div className="relative mx-auto max-w-[330px] rounded-[20px] border border-white/25 bg-white/14 px-5 py-4 shadow-[0_12px_30px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md">
                {/* Subtle rounded corner frames */}
                <span aria-hidden="true" className="pointer-events-none absolute -left-1.5 -top-1.5 h-5 w-5 rounded-tl-xl border-l border-t border-[#E8C374]/35" />
                <span aria-hidden="true" className="pointer-events-none absolute -right-1.5 -top-1.5 h-5 w-5 rounded-tr-xl border-r border-t border-[#E8C374]/35" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-5 w-5 rounded-bl-xl border-b border-l border-[#E8C374]/35" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-br-xl border-b border-r border-[#E8C374]/35" />

                <div className="flex items-center justify-center gap-4">
                  <div className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
                    <img
                      src={brandLogo}
                      alt="Likhit Digital"
                      className="h-10 w-auto shrink-0 object-contain"
                    />
                  </div>

                  <span className="text-lg font-bold text-[#F1D48A]/90" aria-hidden="true">×</span>

                  <button
                    type="button"
                    onClick={() => setPartnerLogoOpen(true)}
                    title="View Simple Way Digital Solution logo"
                    className="flex cursor-zoom-in items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm transition hover:scale-105"
                  >
                    <img
                      src={simpleWayLogo}
                      alt="Simple Way Digital Solution"
                      className="h-8 w-auto shrink-0 object-contain"
                    />
                    <span className="text-left leading-tight">
                      <span className="block text-[12px] font-extrabold text-[#191919]">
                        Simple Way
                      </span>
                      <span className="block text-[9px] font-semibold text-[#667085]">
                        Digital Solution
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* Follow Us On Social Media */}
              <div className="pt-1">
                <p
                  className="text-[14px] font-semibold text-[#F1D48A]"
                  style={{ fontFamily: '"Battambang", "Noto Serif Khmer", sans-serif' }}
                >
                  {t.promoFollowUs}
                </p>
                <div className="mt-3.5 flex items-center justify-center gap-3">
                  <a
                    href={platformTelegramUrl || "https://t.me/evorainvite"}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Telegram"
                    className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/14 text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white/24 active:scale-95"
                  >
                    <Send size={18} />
                  </a>
                  <a
                    href={publicSite.facebookUrl || platformWebsiteUrl}
                    target={String(publicSite.facebookUrl || platformWebsiteUrl).startsWith("http") ? "_blank" : undefined}
                    rel={String(publicSite.facebookUrl || platformWebsiteUrl).startsWith("http") ? "noreferrer" : undefined}
                    aria-label="Facebook"
                    className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/14 text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white/24 active:scale-95"
                  >
                    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                    </svg>
                  </a>
                  <a
                    href={publicSite.tiktokUrl || platformWebsiteUrl}
                    target={String(publicSite.tiktokUrl || platformWebsiteUrl).startsWith("http") ? "_blank" : undefined}
                    rel={String(publicSite.tiktokUrl || platformWebsiteUrl).startsWith("http") ? "noreferrer" : undefined}
                    aria-label="TikTok"
                    className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/14 text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white/24 active:scale-95"
                  >
                    <svg viewBox="0 0 24 24" className="size-[18px] fill-current" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                  </a>
                  <a
                    href={publicSite.instagramUrl || platformWebsiteUrl}
                    target={String(publicSite.instagramUrl || platformWebsiteUrl).startsWith("http") ? "_blank" : undefined}
                    rel={String(publicSite.instagramUrl || platformWebsiteUrl).startsWith("http") ? "noreferrer" : undefined}
                    aria-label="Instagram"
                    className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/14 text-white shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white/24 active:scale-95"
                  >
                    <svg viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Action Buttons: Create Yours & View Website */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <a
                  href="/templates"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#F5DC9B]/75 px-5 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(180deg, #E2BE6F 0%, #C69844 100%)",
                  }}
                >
                  <span>{t.promoCta}</span>
                  <ExternalLink size={13} />
                </a>
                <a
                  href={platformWebsiteUrl}
                  target={platformWebsiteUrl.startsWith("http") ? "_blank" : undefined}
                  rel={platformWebsiteUrl.startsWith("http") ? "noreferrer" : undefined}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#D5B16A]/55 bg-white/10 px-4 py-2 text-xs font-semibold text-[#F6EFE0] transition hover:bg-white/20 active:scale-[0.98]"
                >
                  <Globe size={13} className="text-[#F1D48A]" />
                  <span>{t.promoViewWebsite}</span>
                </a>
              </div>

              {/* Admin-Customizable Contact Chips */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {platformEmail && (
                  <a
                    href={`mailto:${platformEmail}`}
                    className="inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-full border border-[#D5B16A]/30 bg-white/8 px-3 py-1 text-[11px] font-medium text-[#F6EFE0]/88 transition hover:bg-white/16"
                  >
                    <Mail size={12} className="text-[#F1D48A]" />
                    <span>{platformEmail}</span>
                  </a>
                )}
                {platformPhoneHref && (
                  <a
                    href={platformPhoneHref}
                    className="inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-full border border-[#D5B16A]/30 bg-white/8 px-3 py-1 text-[11px] font-medium text-[#F6EFE0]/88 transition hover:bg-white/16"
                  >
                    <Phone size={12} className="text-[#F1D48A]" />
                    <span>{platformPhone}</span>
                  </a>
                )}
              </div>

              <p className="text-[11px] text-[#E8D296]/75">
                {platformLocation}
              </p>
            </div>
          </Reveal>
        </footer>
      </main>

      {/* Real Floating Glass Bottom Navigation Bar (auto-hides after 4s or scroll down) */}
      {opened && (
        <motion.nav
          aria-label="Invitation sections"
          initial={false}
          animate={{
            opacity: chromeVisible ? 1 : 0,
            y: chromeVisible ? 0 : 20,
          }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
          className={`${
            embedded
              ? "sticky bottom-3 z-40 mt-[-68px] pb-3"
              : "fixed bottom-4 left-1/2 z-40 -translate-x-1/2"
          } ${
            chromeVisible ? "pointer-events-auto" : "pointer-events-none"
          } flex w-full max-w-[440px] items-center justify-center gap-2 px-3`}
        >
          <div className="inline-flex h-12 items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 shadow-[0_10px_30px_rgba(0,0,0,0.32)] backdrop-blur-md">
            {[
              { id: "ep-home", icon: Home, label: isKm ? "ទំព័រដើម" : "Home", show: true },
              { id: "ep-agenda", icon: CalendarDays, label: isKm ? "កម្មវិធី" : "Agenda", show: schedule.length > 0 },
              { id: "ep-gallery", icon: Images, label: isKm ? "រូបភាព" : "Gallery", show: showGallery && gallery.length > 0 },
              { id: "ep-venue", icon: MapPin, label: isKm ? "ទីតាំង" : "Venue", show: true },
              { id: "ep-rsvp", icon: MessageCircleHeart, label: isKm ? "ជូនពរ" : "RSVP", show: showRsvp },
            ]
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`grid size-9 place-items-center rounded-full transition ${
                      active
                        ? "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                        : "text-[#E5CE8E]/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={17} strokeWidth={active ? 2.25 : 1.75} />
                  </button>
                );
              })}
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("ep-home")}
            title={isKm ? "ទៅខាងលើ" : "Back to top"}
            aria-label={isKm ? "ទៅខាងលើ" : "Back to top"}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-black/45 text-[#F1D48A] shadow-[0_10px_30px_rgba(0,0,0,0.32)] backdrop-blur-md transition hover:bg-black/60 active:scale-95"
          >
            <ChevronUp size={18} strokeWidth={2.25} />
          </button>
        </motion.nav>
      )}

      {/* Fullscreen Lightbox with Shared layoutId & Swipe Drag */}
      <AnimatePresence>
        {lightboxIdx >= 0 && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(-1)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close gallery"
              className="absolute right-4 top-4 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
            >
              <X size={20} />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i + 1) % gallery.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <motion.div
              layoutId={`ep-gallery-${gallery[lightboxIdx].id || lightboxIdx}`}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (gallery.length <= 1) return;
                if (info.offset.x < -60) {
                  setLightboxIdx((i) => (i + 1) % gallery.length);
                } else if (info.offset.x > 60) {
                  setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
                }
              }}
              className="relative flex max-h-[90vh] max-w-4xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={gallery[lightboxIdx].url}
                alt={gallery[lightboxIdx].caption || "Full view"}
                className="max-h-[78vh] max-w-full rounded-xl border border-[#C5A45B]/45 object-contain shadow-2xl"
              />
              <div className="mt-3 flex items-center gap-3 rounded-full bg-black/60 px-4 py-1.5 text-xs sm:text-sm text-[#E8DCC1] backdrop-blur-xs">
                <span className="font-semibold text-[#C5A45B]">
                  {lightboxIdx + 1} / {gallery.length}
                </span>
                {gallery[lightboxIdx].caption && (
                  <>
                    <span className="text-white/30">•</span>
                    <span>{gallery[lightboxIdx].caption}</span>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Cover Photo Lightbox */}
      <AnimatePresence>
        {coverLightboxOpen && coverPhoto && (
          <motion.div
            key="ep-cover-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={coupleName}
            onClick={() => setCoverLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCoverLightboxOpen(false)}
              aria-label="Close photo"
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X size={20} />
            </button>
            <motion.img
              src={coverPhoto}
              alt={coupleName}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] rounded-2xl border border-[#D5B16A]/50 object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {partnerLogoOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setPartnerLogoOpen(false)}
        >
          <button
            type="button"
            onClick={() => setPartnerLogoOpen(false)}
            aria-label="Close logo preview"
            className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={20} />
          </button>
          <div
            className="flex max-h-[92vh] max-w-3xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={simpleWayLogo}
              alt="Simple Way Digital Solution"
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <p className="text-sm font-bold text-white/95">Simple Way Digital Solution</p>
          </div>
        </div>
      )}

      {/* Floating Equalizer Music Player (plays by default until user pauses) */}
      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay
        primaryColor={primaryHex}
        accentColor={accentHex}
      />
    </div>
  );
}

export default EmeraldPalaceTemplate;
