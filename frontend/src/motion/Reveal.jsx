import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_OUT, VIEWPORT_CONFIG } from "./config";

/**
 * Shared scroll-reveal wrapper using transform + opacity only.
 * Renders immediately without motion when prefers-reduced-motion is enabled.
 */
export function Reveal({ children, delay = 0, y = 16, className = "" }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration: DURATION.base, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Thin gold line that draws across the section boundary once on scroll.
 */
export function SectionDividerLine({ className = "" }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={`mx-auto h-px w-full bg-[#C5A45B]/35 ${className}`} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 1.15, ease: EASE_OUT }}
      style={{ originX: 0.5 }}
      className={`mx-auto h-px w-full bg-gradient-to-r from-transparent via-[#C5A45B]/55 to-transparent ${className}`}
    />
  );
}
