import { motion } from "framer-motion";

function SectionHeading({ eyebrow, title, description, align = "center", tone = "light" }) {
  const alignment = align === "left" ? "text-left" : "mx-auto text-center";
  const isDark = tone === "dark";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`max-w-2xl ${alignment}`}
    >
      <p
        className={`type-label uppercase tracking-[0.2em] ${
          isDark ? "text-[var(--color-gold)]" : "text-[var(--color-gold-dark)]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`type-section mt-3.5 ${
          isDark ? "text-white" : "text-[var(--color-text)]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`type-body mt-4 ${
            isDark ? "text-white/75" : "text-[var(--color-text-body)]"
          }`}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

export default SectionHeading;
