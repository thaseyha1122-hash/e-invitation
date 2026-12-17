import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { EASE_IN_OUT, EASE_OUT } from "../../../motion/config";

/**
 * Reusable SVG <symbol> for LavenderSprig + <use> instance.
 * Supports gentle swaying (rotate +-2 deg, 6s loop, transform-origin at base).
 */
export function LavenderSprigDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <symbol id="rl-lavender-sprig" viewBox="0 0 120 150">
          {/* Green curved stem */}
          <path
            d="M22 142C44 106 68 68 96 18"
            stroke="#7E9A6B"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Base leaf */}
          <path
            d="M32 128C22 110 24 94 34 86C40 98 38 114 32 128Z"
            fill="#7E9A6B"
            fillOpacity="0.4"
            stroke="#7E9A6B"
            strokeWidth="1.2"
          />
          <path
            d="M42 114C56 114 68 106 72 94C60 92 48 100 42 114Z"
            fill="#7E9A6B"
            fillOpacity="0.32"
            stroke="#7E9A6B"
            strokeWidth="1.2"
          />
          {/* Pairs of purple buds up the stem */}
          <ellipse cx="56" cy="78" rx="5.5" ry="10" transform="rotate(-32 56 78)" fill="#B9A3DB" />
          <ellipse cx="69" cy="82" rx="5.5" ry="10" transform="rotate(24 69 82)" fill="#9B7FCB" />
          <ellipse cx="68" cy="60" rx="5" ry="9.5" transform="rotate(-28 68 60)" fill="#9B7FCB" />
          <ellipse cx="81" cy="64" rx="5" ry="9.5" transform="rotate(22 81 64)" fill="#B9A3DB" />
          <ellipse cx="79" cy="42" rx="4.5" ry="8.5" transform="rotate(-24 79 42)" fill="#B9A3DB" />
          <ellipse cx="90" cy="46" rx="4.5" ry="8.5" transform="rotate(20 90 46)" fill="#9B7FCB" />
          <ellipse cx="93" cy="24" rx="4.5" ry="8.5" transform="rotate(14 93 24)" fill="#9B7FCB" />
        </symbol>
      </defs>
    </svg>
  );
}

export function LavenderSprig({ className = "", sway = false, active = true, mirror = false }) {
  const prefersReduced = useReducedMotion();

  const content = (
    <svg
      viewBox="0 0 120 150"
      className={`h-24 w-20 ${mirror ? "scale-x-[-1]" : ""} ${className}`}
      aria-hidden="true"
    >
      <use href="#rl-lavender-sprig" />
    </svg>
  );

  if (!sway || prefersReduced || !active) {
    return content;
  }

  return (
    <motion.div
      aria-hidden="true"
      className="inline-block"
      style={{ transformOrigin: "25% 95%" }}
      animate={{ rotate: [-2, 2, -2] }}
      transition={{ duration: 6, repeat: Infinity, ease: EASE_IN_OUT }}
    >
      {content}
    </motion.div>
  );
}

/**
 * Arched window frame (rounded top, 1.5px champagne border, 1px inner border with 6px gap)
 * with Petal #E9E1F5 to Blush #F7E9EE gradient fill.
 */
export function ArchFrame({
  children,
  className = "",
  innerClassName = "",
  drawBorder = false,
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={`relative rounded-t-[999px] border-[1.5px] border-[#BA9C68] p-[6px] shadow-sm ${className}`}
      style={{
        background: "linear-gradient(180deg, #E9E1F5 0%, #F7E9EE 100%)",
      }}
    >
      {drawBorder && !prefersReduced && (
        <motion.svg
          viewBox="0 0 250 300"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.path
            d="M2 298V125C2 57 57 2 125 2C193 2 248 57 248 125V298H2Z"
            stroke="#BA9C68"
            strokeWidth="1.5"
            variants={{
              hidden: { pathLength: 0, opacity: 0 },
              visible: {
                pathLength: 1,
                opacity: 1,
                transition: { duration: 1.2, ease: EASE_OUT },
              },
            }}
          />
        </motion.svg>
      )}
      <div
        className={`relative h-full w-full overflow-hidden rounded-t-[999px] border border-[#BA9C68]/75 ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 5 to 6 soft leaf-shaped petals (12x18px, #CDBBE8) falling slowly (12s loops).
 */
export function PetalField({ active = true, count = 6 }) {
  const prefersReduced = useReducedMotion();
  const petals = useMemo(
    () =>
      Array.from({ length: Math.min(6, count) }, (_, i) => ({
        id: i,
        left: `${10 + ((i * 17) % 80)}%`,
        delay: i * 1.9,
        rotate: -25 + (i % 3) * 24,
      })),
    [count]
  );

  if (prefersReduced || !active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p) => (
        <motion.span
          key={p.id}
          className="absolute -top-6 h-[18px] w-[12px] rounded-tl-full rounded-br-full bg-[#CDBBE8]"
          style={{ left: p.left }}
          initial={{ y: -20, opacity: 0, rotate: p.rotate }}
          animate={{
            y: 520,
            opacity: [0, 0.75, 0.75, 0],
            rotate: p.rotate + 65,
          }}
          transition={{
            duration: 12,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

/**
 * Wax seal with radial purple gradient, 2px gold border, and couple initials.
 * Supports cracked state (two halves with small gap and gold crack line) and gentle pulse.
 */
export function WaxSeal({
  initials = "S & D",
  cracked = false,
  pulse = false,
  size = 92,
  className = "",
}) {
  const prefersReduced = useReducedMotion();
  const [first = "S", second = "D"] = initials.split("&").map((s) => s.trim());

  if (cracked) {
    return (
      <div
        className={`relative inline-flex items-center justify-center ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <div className="flex h-full w-full items-center justify-center gap-1">
          <div
            className="flex h-full w-1/2 items-center justify-end rounded-l-full border-2 border-r-0 border-[#BA9C68] pr-1.5 text-lg font-semibold text-[#FBF8F4] shadow-md"
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              background: "radial-gradient(circle at 70% 35%, #8B6BB8, #6F4E9C)",
              transform: "rotate(-4deg) translateX(-1px)",
            }}
          >
            {first}
          </div>
          <div
            className="flex h-full w-1/2 items-center justify-start rounded-r-full border-2 border-l-0 border-[#BA9C68] pl-1.5 text-lg font-semibold text-[#FBF8F4] shadow-md"
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              background: "radial-gradient(circle at 30% 35%, #8B6BB8, #6F4E9C)",
              transform: "rotate(4deg) translateX(1px)",
            }}
          >
            {second}
          </div>
        </div>
        {/* Gold crack line */}
        <svg
          viewBox="0 0 24 80"
          className="pointer-events-none absolute inset-y-1 left-1/2 h-[88%] w-4 -translate-x-1/2"
          fill="none"
        >
          <path
            d="M12 2L9 22L15 40L10 58L13 78"
            stroke="#BA9C68"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      animate={
        pulse && !prefersReduced
          ? { scale: [1, 1.06, 1] }
          : undefined
      }
      transition={
        pulse && !prefersReduced
          ? { duration: 2.8, repeat: Infinity, ease: EASE_IN_OUT }
          : undefined
      }
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#BA9C68] text-xl font-semibold text-[#FBF8F4] shadow-lg ${className}`}
      style={{
        width: size,
        height: size,
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        background: "radial-gradient(circle at 35% 30%, #8B6BB8, var(--rl-accent, #6F4E9C))",
      }}
    >
      {initials}
    </motion.div>
  );
}

/**
 * Retained GoldDivider for backward compatibility with InvitationRenderer.jsx
 * and used between couple portraits and text.
 */
export function GoldDivider({ withSprig = false }) {
  return (
    <div className="my-5 flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-16 bg-[#BA9C68]/55" />
      {withSprig ? (
        <svg viewBox="0 0 120 150" className="h-7 w-6 text-[#7E9A6B]">
          <use href="#rl-lavender-sprig" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-4 text-[#BA9C68]" fill="currentColor">
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
      )}
      <span className="h-px w-16 bg-[#BA9C68]/55" />
    </div>
  );
}
