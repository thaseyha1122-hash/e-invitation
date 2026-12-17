import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

export const ENTRANCE_ANIMATIONS = [
  { id: "fadeIn", label: "Fade In" },
  { id: "slideUp", label: "Slide Up" },
  { id: "slideDown", label: "Slide Down" },
  { id: "slideLeft", label: "Slide Left" },
  { id: "slideRight", label: "Slide Right" },
  { id: "zoomIn", label: "Zoom In" },
  { id: "zoomOut", label: "Zoom Out" },
  { id: "rotateIn", label: "Rotate In" },
  { id: "flipIn", label: "Flip In" },
  { id: "blurReveal", label: "Blur Reveal" },
  { id: "typewriter", label: "Typewriter" },
  { id: "letterReveal", label: "Letter Reveal" },
  { id: "none", label: "None" },
];

export const DECORATIVE_ANIMATIONS = [
  { id: "none", label: "None" },
  { id: "floatingFlowers", label: "Floating Flowers" },
  { id: "fallingPetals", label: "Falling Petals" },
  { id: "floatingHearts", label: "Floating Hearts" },
  { id: "goldenSparkles", label: "Golden Sparkles" },
  { id: "gentleLight", label: "Gentle Light" },
  { id: "floatingLeaves", label: "Floating Leaves" },
  { id: "shimmer", label: "Shimmer" },
];

export const OPENING_ANIMATIONS = [
  { id: "curtain", label: "Curtain Reveal" },
  { id: "envelope", label: "Envelope Opening" },
  { id: "letterReveal", label: "Letter Reveal" },
  { id: "book", label: "Book Opening" },
  { id: "card", label: "Elegant Card Reveal" },
];

export const EASING_MAP = {
  easeOut: [0.22, 1, 0.36, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  linear: "linear",
  spring: [0.34, 1.56, 0.64, 1],
};

function getVariantStates(type) {
  switch (type) {
    case "slideUp":
      return { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 } };
    case "slideDown":
      return { initial: { opacity: 0, y: -26 }, animate: { opacity: 1, y: 0 } };
    case "slideLeft":
      return { initial: { opacity: 0, x: 28 }, animate: { opacity: 1, x: 0 } };
    case "slideRight":
      return { initial: { opacity: 0, x: -28 }, animate: { opacity: 1, x: 0 } };
    case "zoomIn":
      return { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 } };
    case "zoomOut":
      return { initial: { opacity: 0, scale: 1.08 }, animate: { opacity: 1, scale: 1 } };
    case "rotateIn":
      return { initial: { opacity: 0, rotate: -4, scale: 0.96 }, animate: { opacity: 1, rotate: 0, scale: 1 } };
    case "flipIn":
      return { initial: { opacity: 0, rotateX: 25 }, animate: { opacity: 1, rotateX: 0 } };
    case "blurReveal":
      return {
        initial: { opacity: 0, filter: "blur(6px)", y: 8 },
        animate: { opacity: 1, filter: "blur(0px)", y: 0 },
      };
    case "typewriter":
    case "letterReveal":
      return { initial: { opacity: 0, letterSpacing: "0.08em" }, animate: { opacity: 1, letterSpacing: "0em" } };
    case "none":
      return { initial: {}, animate: {} };
    case "fadeIn":
    default:
      return { initial: { opacity: 0 }, animate: { opacity: 1 } };
  }
}

export function AnimatedBlock({
  children,
  config = {},
  className = "",
  onClick,
  dataSection,
}) {
  const prefersReduced = useReducedMotion();
  const [clicked, setClicked] = useState(false);

  const type = prefersReduced ? "none" : config.type || "fadeIn";
  const duration = Number(config.duration) || 0.55;
  const delay = Number(config.delay) || 0;
  const repeat = Number(config.repeat) || 0;
  const easing = EASING_MAP[config.easing] || EASING_MAP.easeOut;
  const trigger = config.trigger || "on-scroll";

  if (type === "none") {
    return (
      <section data-section={dataSection} onClick={onClick} className={className}>
        {children}
      </section>
    );
  }

  const { initial, animate } = getVariantStates(type);
  const transition = { duration, delay, ease: easing, repeat };

  const triggerProps =
    trigger === "on-load" || trigger === "on-open"
      ? { initial, animate, transition }
      : trigger === "on-hover"
        ? { initial: { opacity: 1 }, whileHover: animate, transition }
        : trigger === "on-click"
          ? { initial, animate: clicked ? animate : initial, transition }
          : { initial, whileInView: animate, viewport: { once: true, amount: 0.15 }, transition };

  return (
    <motion.section
      data-section={dataSection}
      onClick={(e) => {
        if (trigger === "on-click") setClicked((c) => !c);
        onClick?.(e);
      }}
      className={className}
      {...triggerProps}
    >
      {children}
    </motion.section>
  );
}

const PARTICLE_POSITIONS = [
  { left: "10%", delay: 0, dur: 6.5 },
  { left: "26%", delay: 1.2, dur: 7.5 },
  { left: "44%", delay: 0.6, dur: 6.8 },
  { left: "65%", delay: 1.8, dur: 7.2 },
  { left: "82%", delay: 0.9, dur: 6.2 },
  { left: "92%", delay: 2.1, dur: 7.8 },
];

export function DecorativeLayer({ effect = "none", accentColor = "#C6A66B" }) {
  const prefersReduced = useReducedMotion();
  if (!effect || effect === "none" || prefersReduced) return null;

  if (effect === "gentleLight") {
    return (
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.18, 0.36, 0.18] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${accentColor}40 0%, transparent 65%)`,
        }}
      />
    );
  }

  if (effect === "shimmer") {
    return (
      <motion.div
        aria-hidden="true"
        animate={{ x: ["-100%", "150%"] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "linear", repeatDelay: 1.5 }}
        className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-12"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor}24, transparent)`,
        }}
      />
    );
  }

  const symbol =
    effect === "floatingHearts"
      ? "♥"
      : effect === "goldenSparkles"
        ? "✦"
        : effect === "floatingFlowers"
          ? "✿"
          : effect === "floatingLeaves"
            ? "🍃"
            : "❀";

  const isRising = effect === "floatingHearts" || effect === "goldenSparkles";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLE_POSITIONS.map((p, idx) => (
        <motion.span
          key={`${effect}-${idx}`}
          initial={{
            y: isRising ? 420 : -24,
            opacity: 0,
            rotate: 0,
          }}
          animate={{
            y: isRising ? -40 : 480,
            opacity: [0, 0.75, 0.75, 0],
            rotate: isRising ? 15 : 180,
          }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute text-xs select-none"
          style={{
            left: p.left,
            color: effect === "floatingHearts" ? "#E17B93" : accentColor,
          }}
        >
          {symbol}
        </motion.span>
      ))}
    </div>
  );
}
