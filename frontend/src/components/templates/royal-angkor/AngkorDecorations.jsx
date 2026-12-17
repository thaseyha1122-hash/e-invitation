import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { EASE_OUT } from "../../../motion/config";

/**
 * Corner Kbach filigree ornament for the center welcome card & doors.
 */
export function AngkorCornerFiligree({ position = "top-left", color = "#D4AF37", className = "" }) {
  const flip = {
    "top-left": "",
    "top-right": "scale-x-[-1]",
    "bottom-left": "scale-y-[-1]",
    "bottom-right": "scale-[-1]",
  }[position] || "";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`h-12 w-12 ${flip} ${className}`}
    >
      <path d="M4 58V18C4 10.268 10.268 4 18 4H58" stroke={color} strokeWidth="1.4" strokeOpacity="0.85" />
      <path d="M10 46V20C10 14.477 14.477 10 20 10H46" stroke={color} strokeWidth="0.9" strokeOpacity="0.55" />
      <path
        d="M14 14C20 9 28 11 29 17C23 19 19 23 17 29C11 28 9 20 14 14Z"
        stroke={color}
        strokeWidth="1.2"
        fill={color}
        fillOpacity="0.2"
      />
      <path d="M29 13C35 9 41 11 43 15" stroke={color} strokeWidth="1" strokeLinecap="round" />
      <path d="M13 29C9 35 11 41 15 43" stroke={color} strokeWidth="1" strokeLinecap="round" />
      <circle cx="48" cy="14" r="1.6" fill={color} />
      <circle cx="14" cy="48" r="1.6" fill={color} />
    </svg>
  );
}

/**
 * Sacred golden Cambodian lotus emblem with flanking filigree.
 */
export function AngkorSacredLotus({ color = "#D4AF37", className = "" }) {
  return (
    <svg
      viewBox="0 0 220 56"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-12 w-48 ${className}`}
    >
      <path d="M14 38C44 38 66 36 82 32" stroke={color} strokeWidth="1" strokeOpacity="0.6" />
      <path d="M206 38C176 38 154 36 138 32" stroke={color} strokeWidth="1" strokeOpacity="0.6" />
      {/* Center petal */}
      <path
        d="M110 6C116 18 117 30 110 42C103 30 104 18 110 6Z"
        stroke={color}
        strokeWidth="1.4"
        fill={color}
        fillOpacity="0.32"
      />
      {/* Inner side petals */}
      <path
        d="M107 40C95 35 90 24 94 14C102 19 106 29 107 40Z"
        stroke={color}
        strokeWidth="1.25"
        fill={color}
        fillOpacity="0.22"
      />
      <path
        d="M113 40C125 35 130 24 126 14C118 19 114 29 113 40Z"
        stroke={color}
        strokeWidth="1.25"
        fill={color}
        fillOpacity="0.22"
      />
      {/* Outer petals */}
      <path
        d="M104 42C89 41 80 34 79 25C89 27 97 33 104 42Z"
        stroke={color}
        strokeWidth="1.1"
        fill={color}
        fillOpacity="0.12"
      />
      <path
        d="M116 42C131 41 140 34 141 25C131 27 123 33 116 42Z"
        stroke={color}
        strokeWidth="1.1"
        fill={color}
        fillOpacity="0.12"
      />
      <circle cx="72" cy="36" r="1.8" fill={color} />
      <circle cx="148" cy="36" r="1.8" fill={color} />
    </svg>
  );
}

/**
 * Delicate golden ornamental heart/infinity Kbach flourish.
 */
export function AngkorFlourish({ color = "#D4AF37", className = "" }) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-6 w-48 ${className}`}
    >
      <path d="M12 13H84M136 13H208" stroke={color} strokeWidth="0.9" strokeOpacity="0.6" />
      <path
        d="M90 13C96 5 104 5 110 13C116 21 124 21 130 13C124 5 116 5 110 13C104 21 96 21 90 13Z"
        stroke={color}
        strokeWidth="1.3"
        fill={color}
        fillOpacity="0.14"
      />
      <circle cx="110" cy="13" r="2.2" fill={color} />
    </svg>
  );
}

/**
 * Subtle silk damask background texture for deep royal burgundy walls.
 */
export function BurgundyDamask({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-[0.07] ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='72' height='72' viewBox='0 0 72 72' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M36 8C42 18 42 26 36 34C30 26 30 18 36 8ZM36 38C42 46 42 54 36 64C30 54 30 46 36 38ZM8 36C18 30 26 30 34 36C26 42 18 42 8 36ZM38 36C46 30 54 30 64 36C54 42 46 42 38 36Z' fill='none' stroke='%23D4AF37' stroke-width='1'/%3E%3C/svg%3E")`,
        backgroundSize: "72px 72px",
      }}
    />
  );
}

/**
 * Self-drawing Khmer ornamental divider line (pathLength 0 -> 1).
 */
export function AngkorDrawLine({ className = "", color = "#D4AF37" }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div
        aria-hidden="true"
        className={`mx-auto h-px w-48 ${className}`}
        style={{ backgroundColor: color, opacity: 0.6 }}
      />
    );
  }

  return (
    <motion.svg
      viewBox="0 0 260 20"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-5 w-56 ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.path
        d="M8 10H108"
        stroke={color}
        strokeWidth="1.1"
        strokeOpacity="0.7"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 1.1, ease: EASE_OUT } },
        }}
      />
      <motion.path
        d="M252 10H152"
        stroke={color}
        strokeWidth="1.1"
        strokeOpacity="0.7"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 1.1, ease: EASE_OUT } },
        }}
      />
      <motion.path
        d="M130 2L138 10L130 18L122 10L130 2Z"
        stroke={color}
        strokeWidth="1.3"
        fill={color}
        fillOpacity="0.18"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1, transition: { duration: 1.3, ease: EASE_OUT } },
        }}
      />
    </motion.svg>
  );
}

/**
 * Interactive / animated Golden Lotus Bloom.
 */
export function AngkorLotusBloom({
  className = "",
  color = "#D4AF37",
  interactive = false,
  onClick,
  ariaLabel = "Tap golden lotus",
}) {
  const prefersReduced = useReducedMotion();

  const inner = (
    <motion.svg
      viewBox="0 0 120 68"
      fill="none"
      className={`mx-auto h-14 w-28 ${className}`}
      initial={prefersReduced ? false : { scale: 0.72, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
    >
      <path
        d="M60 6C68 20 69 36 60 52C51 36 52 20 60 6Z"
        stroke={color}
        strokeWidth="1.5"
        fill={color}
        fillOpacity="0.24"
      />
      <path
        d="M57 50C43 44 37 31 41 18C50 24 55 36 57 50Z"
        stroke={color}
        strokeWidth="1.3"
        fill={color}
        fillOpacity="0.14"
      />
      <path
        d="M63 50C77 44 83 31 79 18C70 24 65 36 63 50Z"
        stroke={color}
        strokeWidth="1.3"
        fill={color}
        fillOpacity="0.14"
      />
      <path d="M54 52C36 50 25 41 24 30C35 32 45 40 54 52Z" stroke={color} strokeWidth="1.15" />
      <path d="M66 52C84 50 95 41 96 30C85 32 75 40 66 52Z" stroke={color} strokeWidth="1.15" />
      <path d="M18 58H102" stroke={color} strokeWidth="1" strokeOpacity="0.55" />
    </motion.svg>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="group inline-flex flex-col items-center rounded-xl px-3 py-1 transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
      >
        {inner}
      </button>
    );
  }

  return inner;
}

export function AngkorCrest({ className = "", color = "#D4AF37" }) {
  return <AngkorSacredLotus color={color} className={className} />;
}

/**
 * Ornate Khmer palace door panel with arched gateway, diamond medallion, and glowing lotus silhouette.
 */
export function DoorCarving({ side = "left", color = "#D4AF37" }) {
  return (
    <svg
      viewBox="0 0 260 480"
      fill="none"
      aria-hidden="true"
      className={`h-full w-full ${side === "right" ? "scale-x-[-1]" : ""}`}
      preserveAspectRatio="none"
    >
      {/* Outer golden filigree frame */}
      <rect x="8" y="8" width="244" height="464" rx="4" stroke={color} strokeWidth="1.6" strokeOpacity="0.65" />
      <rect x="16" y="16" width="228" height="448" rx="2" stroke={color} strokeWidth="0.9" strokeOpacity="0.4" />

      {/* Upper arched gateway */}
      <path
        d="M28 118C28 66 80 34 130 34C180 34 232 66 232 118V216H28V118Z"
        stroke={color}
        strokeWidth="1.5"
        strokeOpacity="0.7"
        fill={color}
        fillOpacity="0.04"
      />
      {/* Diamond Kbach lotus medallion */}
      <path
        d="M130 68L164 122L130 176L96 122L130 68Z"
        stroke={color}
        strokeWidth="1.5"
        strokeOpacity="0.8"
        fill={color}
        fillOpacity="0.14"
      />
      <circle cx="130" cy="122" r="14" stroke={color} strokeWidth="1.3" strokeOpacity="0.8" />

      {/* Horizontal ornamental band */}
      <rect x="24" y="226" width="212" height="14" stroke={color} strokeWidth="1" strokeOpacity="0.55" fill={color} fillOpacity="0.08" />

      {/* Lower coffered panel with subtle glowing lotus */}
      <rect
        x="28"
        y="252"
        width="204"
        height="198"
        rx="2"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.6"
        fill={color}
        fillOpacity="0.03"
      />
      <path
        d="M172 320C180 340 180 364 172 386C164 364 164 340 172 320Z"
        stroke={color}
        strokeWidth="1.1"
        strokeOpacity="0.45"
        fill={color}
        fillOpacity="0.12"
      />
      <path
        d="M168 382C152 374 146 358 152 342C162 350 166 364 168 382Z"
        stroke={color}
        strokeWidth="1"
        strokeOpacity="0.38"
      />
      <path
        d="M176 382C192 374 198 358 192 342C182 350 178 364 176 382Z"
        stroke={color}
        strokeWidth="1"
        strokeOpacity="0.38"
      />
    </svg>
  );
}

/**
 * Floating golden dust particles.
 */
export function GoldenParticles({ active = true, count = 14, color = "#D4AF37" }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        bottom: `${6 + ((i * 13) % 50)}%`,
        size: 2.5 + (i % 3),
        duration: `${8 + (i % 5)}s`,
        delay: `${(i % 4) * 1.1}s`,
      })),
    [count]
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes angkorFloatUp {
          0% { transform: translateY(0px) scale(0.85); opacity: 0; }
          25% { opacity: 0.75; }
          80% { opacity: 0.4; }
          100% { transform: translateY(-280px) scale(1.1); opacity: 0; }
        }
      `}</style>
      {dots.map((d) => (
        <span
          key={d.id}
          className="absolute rounded-full"
          style={{
            left: d.left,
            bottom: d.bottom,
            width: d.size,
            height: d.size,
            backgroundColor: color,
            animation: `angkorFloatUp ${d.duration} linear ${d.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
