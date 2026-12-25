import { motion } from "framer-motion";

function SectionHeading({ eyebrow, title, description, align = "center", tone = "light" }) {
  const alignment = align === "left" ? "text-left" : "mx-auto text-center";
  const isDark = tone === "dark";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`max-w-2xl ${alignment}`}
    >
      <p
        className={`type-label inline-flex items-center gap-2 uppercase tracking-[0.16em] ${
          isDark ? "text-[var(--color-primary)]" : "text-[var(--color-primary)]"
        }`}
      >
        <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
        <span>{eyebrow}</span>
      </p>
      <h2
        className={`type-section mt-4 ${
          isDark ? "text-white" : "text-[var(--color-text)]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`type-body mt-4 ${
            isDark ? "text-white/75" : "text-[var(--color-text-muted)]"
          }`}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

export default SectionHeading;
