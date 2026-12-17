import { motion, useReducedMotion } from "framer-motion";
import { EASE_IN_OUT, EASE_OUT } from "../../../motion/config";

const CORNER_ROTATIONS = {
  "top-left": "",
  "top-right": "scale-x-[-1]",
  "bottom-left": "scale-y-[-1]",
  "bottom-right": "scale-[-1]",
};

/**
 * Corner Kbach ornament with curls, small flame leaf, and dot.
 * Uses currentColor so it can be recolored via CSS text-* classes.
 */
export function KbachCorner({ position = "top-left", className = "", animate = true }) {
  const prefersReduced = useReducedMotion();
  const flipClass = CORNER_ROTATIONS[position] || "";

  const svg = (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`h-9 w-9 text-[#C5A45B] ${flipClass} ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 42V14C3 7.925 7.925 3 14 3H42"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M8 34V16C8 11.582 11.582 8 16 8H34"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M12 12C15.5 8.5 21 9.5 22 13.5C18 14.5 14.5 18 13.5 22C9.5 21 8.5 15.5 12 12Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="27" cy="11" r="1.4" fill="currentColor" />
      <circle cx="11" cy="27" r="1.4" fill="currentColor" />
    </svg>
  );

  if (!animate || prefersReduced) return svg;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.8, ease: EASE_OUT }}
      className="pointer-events-none inline-block"
    >
      {svg}
    </motion.div>
  );
}

/**
 * Small lotus ornament (center petal + two side petals) with thin flanking lines.
 */
export function LotusDivider({ className = "" }) {
  return (
    <svg
      viewBox="0 0 240 28"
      fill="none"
      className={`mx-auto h-6 w-48 text-[#C5A45B] ${className}`}
      aria-hidden="true"
    >
      <path d="M10 15H92M148 15H230" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.65" />
      <path
        d="M120 4C123.5 9.5 124 15.5 120 21C116 15.5 116.5 9.5 120 4Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M118.5 20.5C112 19.5 107.5 14.5 108 9.5C112.5 10.5 116.5 14.5 118.5 20.5Z"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path
        d="M121.5 20.5C128 19.5 132.5 14.5 132 9.5C127.5 10.5 123.5 14.5 121.5 20.5Z"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <circle cx="99" cy="15" r="1.5" fill="currentColor" />
      <circle cx="141" cy="15" r="1.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Diamond ornament with two dots and thin lines.
 * Supports self-drawing pathLength animation (for Closing) or gentle pulse (for Opening).
 */
export function DiamondOrnament({ className = "", draw = false, pulse = false }) {
  const prefersReduced = useReducedMotion();

  if (draw && !prefersReduced) {
    return (
      <motion.svg
        viewBox="0 0 220 28"
        fill="none"
        className={`mx-auto h-6 w-44 text-[#C5A45B] ${className}`}
        aria-hidden="true"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.path
          d="M12 14H86"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { duration: 1.8, ease: EASE_OUT } },
          }}
        />
        <motion.path
          d="M134 14H208"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { duration: 1.8, ease: EASE_OUT } },
          }}
        />
        <motion.path
          d="M110 3L119 14L110 25L101 14L110 3Z"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="currentColor"
          fillOpacity="0.16"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            visible: { pathLength: 1, opacity: 1, transition: { duration: 2.5, ease: EASE_OUT } },
          }}
        />
        <circle cx="93" cy="14" r="1.8" fill="currentColor" />
        <circle cx="127" cy="14" r="1.8" fill="currentColor" />
      </motion.svg>
    );
  }

  return (
    <motion.svg
      viewBox="0 0 220 28"
      fill="none"
      className={`mx-auto h-6 w-44 text-[#C5A45B] ${className}`}
      aria-hidden="true"
      animate={
        pulse && !prefersReduced
          ? { scale: [1, 1.12, 1] }
          : undefined
      }
      transition={
        pulse && !prefersReduced
          ? { duration: 4.2, repeat: Infinity, ease: EASE_IN_OUT }
          : undefined
      }
    >
      <path d="M12 14H86M134 14H208" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
      <path
        d="M110 3L119 14L110 25L101 14L110 3Z"
        stroke="currentColor"
        strokeWidth="1.25"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <circle cx="93" cy="14" r="1.8" fill="currentColor" />
      <circle cx="127" cy="14" r="1.8" fill="currentColor" />
    </motion.svg>
  );
}

/**
 * Double gold border: 2px outer gold border and 1px inner border with 6px gap.
 */
export function DoubleBorder({ children, className = "", innerClassName = "" }) {
  return (
    <div className={`border-2 border-[#C5A45B]/75 p-[6px] ${className}`}>
      <div className={`border border-[#C5A45B]/55 ${innerClassName}`}>{children}</div>
    </div>
  );
}

/**
 * Subtle 6% opacity repeating Kbach lattice texture for emerald sections only.
 */
export function KbachTexture({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-[0.06] ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='56' viewBox='0 0 56 56' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M28 6L34 14L28 22L22 14L28 6ZM28 34L34 42L28 50L22 42L28 34ZM6 28L14 22L22 28L14 34L6 28ZM34 28L42 22L50 28L42 34L34 28Z' fill='none' stroke='%23C5A45B' stroke-width='1'/%3E%3C/svg%3E")`,
        backgroundSize: "56px 56px",
      }}
    />
  );
}
