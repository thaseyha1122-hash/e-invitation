/**
 * Global Motion configuration for LIKHiT DIGITAL (Creative Edition).
 * Animates only transform and opacity for 60fps mobile performance.
 */

export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const DURATION = {
  fast: 0.45,
  base: 1.05,
  slow: 1.6,
};

export const REVEAL_VARIANTS = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.base,
      ease: EASE_OUT,
    },
  },
};

export const STAGGER_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.22,
};

/**
 * Split text by grapheme cluster using Intl.Segmenter so Khmer stacked
 * characters (coeng/subscripts and vowel signs) are never broken apart.
 */
export function splitGraphemes(text = "") {
  if (!text) return [];
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter("km", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}
