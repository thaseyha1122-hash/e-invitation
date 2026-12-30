import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { getNewYearTemplateById } from "../../config/newYear2027";

const POLAROID_TILTS = [-2.5, 1.8, -1.4, 2.2, -2.0, 1.4];

function LightboxModal({ memories, index, onClose, onSelect, template, isKm }) {
  const prefersReduced = useReducedMotion();
  const item = memories[index];
  if (!item) return null;

  const hasPrev = index > 0;
  const hasNext = index < memories.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.22 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-2xl border bg-[#111115] shadow-2xl"
          style={{ borderColor: template.theme.border }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={isKm ? "បិទ" : "Close"}
            className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80"
          >
            <X size={18} />
          </button>

          <div className="relative aspect-[4/3] w-full bg-black">
            <img
              src={item.url}
              alt={item.caption || (isKm ? "អនុស្សាវរីយ៍ ២០២៦" : "2026 Memory")}
              className="h-full w-full object-contain"
            />
            {hasPrev && (
              <button
                type="button"
                onClick={() => onSelect(index - 1)}
                aria-label="Previous memory"
                className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            {hasNext && (
              <button
                type="button"
                onClick={() => onSelect(index + 1)}
                aria-label="Next memory"
                className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          {(item.caption || item.date) && (
            <div className="flex flex-col gap-1 px-5 py-4 text-left text-white">
              {item.date && (
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: template.theme.accent }}
                >
                  <Calendar size={12} />
                  {item.date}
                </span>
              )}
              {item.caption && (
                <p className={`text-white/92 ${isKm ? "text-[15.5px] leading-relaxed" : "text-sm"}`}>
                  {item.caption}
                </p>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* 1. Featured Photo Gallery (Royal Gold) */
function FeaturedGalleryLayout({ memories, template, isKm, reduced, onOpen }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = Math.min(activeIdx, Math.max(0, memories.length - 1));
  const current = memories[safeIdx];
  const { theme } = template;

  const goPrev = () => setActiveIdx((i) => (i - 1 + memories.length) % memories.length);
  const goNext = () => setActiveIdx((i) => (i + 1) % memories.length);

  return (
    <div className="space-y-4">
      {/* Main Spotlight Frame */}
      <div
        className="relative overflow-hidden rounded-2xl p-2 shadow-[0_18px_45px_rgba(0,0,0,0.32)]"
        style={{
          border: `1px solid ${theme.border}`,
          background: "rgba(255,255,255,0.04)",
        }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpen(safeIdx)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(safeIdx);
            }
          }}
          className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl bg-black/30"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={current.id}
              src={current.url}
              alt={current.caption || "2026 Memory"}
              initial={reduced ? false : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.35 }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Subtle bottom gradient for caption readability */}
          {(current.caption || current.date) && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/82 via-black/40 to-transparent px-4 pb-3.5 pt-10 text-left">
              {current.date && (
                <p
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: theme.accent }}
                >
                  {current.date}
                </p>
              )}
              {current.caption && (
                <p className={`mt-0.5 text-white ${isKm ? "text-[14.5px] leading-relaxed" : "text-sm"}`}>
                  {current.caption}
                </p>
              )}
            </div>
          )}

          {memories.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/75 sm:size-9"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-black/75 sm:size-9"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Thumbnail Selector Strip */}
      {memories.length > 1 && (
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {memories.map((mem, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={mem.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg transition sm:h-16 sm:w-20 ${
                  active ? "scale-105 opacity-100 ring-2" : "opacity-55 hover:opacity-85"
                }`}
                style={active ? { "--tw-ring-color": theme.accent } : undefined}
              >
                <img
                  src={mem.thumbnailUrl || mem.url}
                  alt={mem.caption || `Memory ${idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* 2. Polaroid Photo Cards (Sweet Romance) */
function PolaroidLayout({ memories, template, isKm, reduced, onOpen }) {
  const { theme } = template;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
      {memories.map((mem, idx) => {
        const tilt = reduced ? 0 : POLAROID_TILTS[idx % POLAROID_TILTS.length];
        return (
          <motion.button
            key={mem.id}
            type="button"
            onClick={() => onOpen(idx)}
            initial={reduced ? false : { opacity: 0, y: 24, rotate: tilt * 1.6 }}
            whileInView={{ opacity: 1, y: 0, rotate: tilt }}
            viewport={{ once: true, margin: "-25px" }}
            transition={{ duration: 0.52, delay: 0.12 + idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -6, rotate: 0, scale: 1.03, zIndex: 10 }}
            className="group relative flex flex-col rounded-sm bg-[#FFFDF9] p-2.5 pb-4 text-left shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition"
          >
            {/* Translucent decorative tape strip */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rounded-[2px] opacity-65 shadow-xs"
              style={{ backgroundColor: theme.accent }}
            />

            <div className="relative aspect-[4/4] w-full overflow-hidden rounded-[2px] bg-[#F3E7EA]">
              <img
                src={mem.thumbnailUrl || mem.url}
                alt={mem.caption || `Memory ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="mt-2.5 flex min-h-[2.4rem] flex-col justify-center px-1 text-center">
              {mem.caption ? (
                <p
                  className={`line-clamp-2 font-medium text-[#3B1F27] ${
                    isKm ? "text-[13.5px] leading-snug" : "text-[12.5px] italic leading-snug"
                  }`}
                >
                  {mem.caption}
                </p>
              ) : (
                <p className="text-[11px] italic text-[#9C7680]">
                  {isKm ? "អនុស្សាវរីយ៍ ២០២៦" : "2026 Moment"}
                </p>
              )}
              {mem.date && (
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A25B70]">
                  {mem.date}
                </span>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

/* 3. Horizontal Film Strip (Happy Moments / Midnight Celebration) */
function FilmStripLayout({ memories, template, isKm, reduced, onOpen }) {
  const scrollRef = useRef(null);
  const { theme } = template;

  const scrollByAmount = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  };

  const holes = Array.from({ length: 18 });

  return (
    <div className="relative">
      <div
        className="overflow-hidden rounded-2xl bg-[#0E0E13]/92 shadow-[0_18px_42px_rgba(0,0,0,0.38)]"
        style={{ border: `1px solid ${theme.border}` }}
      >
        {/* Top sprocket perforations */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-2 overflow-hidden border-b border-white/10 px-3 py-2"
        >
          {holes.map((_, i) => (
            <span
              key={`top-${i}`}
              className="h-2 w-3.5 shrink-0 rounded-[2px] bg-white/16"
            />
          ))}
        </div>

        {/* Scrollable horizontal frames */}
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {memories.map((mem, idx) => (
            <motion.button
              key={mem.id}
              type="button"
              onClick={() => onOpen(idx)}
              initial={reduced ? false : { opacity: 0, x: 22, y: 10 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.5, delay: 0.12 + idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={reduced ? undefined : { y: -3 }}
              className="group flex w-[235px] shrink-0 snap-center flex-col overflow-hidden rounded-lg border bg-black/40 text-left transition sm:w-[255px]"
              style={{ borderColor: `${theme.accent}55` }}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={mem.thumbnailUrl || mem.url}
                  alt={mem.caption || `Memory ${idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute left-2 top-2 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[10px] font-bold backdrop-blur-xs"
                  style={{ color: theme.accent }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex min-h-[3.1rem] flex-col justify-center px-3 py-2">
                <p
                  className={`line-clamp-1 text-white/92 ${
                    isKm ? "text-[13.5px]" : "text-xs font-medium"
                  }`}
                >
                  {mem.caption || (isKm ? "អនុស្សាវរីយ៍ ២០២៦" : "2026 Memory")}
                </p>
                {mem.date && (
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] opacity-75" style={{ color: theme.accent }}>
                    {mem.date}
                  </p>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Bottom sprocket perforations */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-2 overflow-hidden border-t border-white/10 px-3 py-2"
        >
          {holes.map((_, i) => (
            <span
              key={`bot-${i}`}
              className="h-2 w-3.5 shrink-0 rounded-[2px] bg-white/16"
            />
          ))}
        </div>
      </div>

      {/* Desktop prev/next strip arrows */}
      {memories.length > 2 && (
        <>
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
            className="absolute -left-3 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-black/70 text-white shadow-lg backdrop-blur-sm transition hover:scale-105 sm:grid"
            style={{ borderColor: theme.border }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
            className="absolute -right-3 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border bg-black/70 text-white shadow-lg backdrop-blur-sm transition hover:scale-105 sm:grid"
            style={{ borderColor: theme.border }}
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}

/* 4. Elegant Photo Collage (Fresh Beginning / Family Blessings) */
function CollageLayout({ memories, template, isKm, reduced, onOpen }) {
  const { theme } = template;
  const isLightTheme = template.id === "fresh-beginning";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-3.5">
      {memories.map((mem, idx) => {
        const isHero = idx === 0 && memories.length >= 3;
        const spanClass = isHero
          ? "col-span-2 sm:col-span-4 aspect-[16/10]"
          : memories.length === 1
            ? "col-span-2 sm:col-span-6 aspect-[16/9]"
            : memories.length === 2
              ? "col-span-2 sm:col-span-3 aspect-[4/3]"
              : idx === 1
                ? "col-span-1 sm:col-span-2 aspect-[4/4] sm:aspect-auto sm:h-full"
                : "col-span-1 sm:col-span-2 aspect-[4/3]";

        return (
          <motion.button
            key={mem.id}
            type="button"
            onClick={() => onOpen(idx)}
            initial={reduced ? false : { opacity: 0, y: 22, scale: 0.96, rotate: idx % 2 === 0 ? -0.8 : 0.8 }}
            whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, margin: "-25px" }}
            transition={{ duration: 0.52, delay: 0.12 + idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduced ? undefined : { y: -3 }}
            className={`group relative overflow-hidden rounded-xl text-left shadow-[0_10px_26px_rgba(0,0,0,0.16)] ${spanClass}`}
            style={{
              border: `1.5px solid ${theme.border}`,
              backgroundColor: isLightTheme ? "#FFFFFF" : "rgba(0,0,0,0.22)",
            }}
          >
            <img
              src={mem.thumbnailUrl || mem.url}
              alt={mem.caption || `Memory ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {(mem.caption || mem.date) && (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pb-2.5 pt-8 text-white"
              >
                {mem.date && (
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.12em]"
                    style={{ color: isLightTheme ? "#D6F5E8" : theme.accent }}
                  >
                    {mem.date}
                  </p>
                )}
                {mem.caption && (
                  <p className={`mt-0.5 line-clamp-1 ${isKm ? "text-[13px]" : "text-xs font-medium"}`}>
                    {mem.caption}
                  </p>
                )}
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

function Memories2026Section({
  templateId,
  memories = [],
  language = "en",
  mode = "fullscreen", // "studio" | "fullscreen"
  layoutOverride = "",
}) {
  const prefersReduced = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const template = useMemo(() => getNewYearTemplateById(templateId), [templateId]);
  const { theme } = template;
  const isKm = language === "km";
  const layout = layoutOverride || template.memoryLayout || "collage";
  const isLightTheme = template.id === "fresh-beginning";

  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

  if (!Array.isArray(memories) || memories.length === 0) {
    if (mode !== "studio") return null;
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br px-6 py-8 text-center ${theme.gradient}`}
        style={{
          border: `1px dashed ${theme.border}`,
          color: theme.text,
        }}
      >
        <Sparkles size={20} className="mx-auto opacity-80" style={{ color: theme.accent }} />
        <p className="mt-2 font-semibold" style={{ fontFamily: displayFont, fontSize: isKm ? "18px" : "22px", color: theme.accent }}>
          {isKm ? "អនុស្សាវរីយ៍ ២០២៦" : "2026 Memories"}
        </p>
        <p className={`mt-1 opacity-80 ${isKm ? "text-[13.5px]" : "text-xs"}`} style={{ color: theme.muted }}>
          {isKm
            ? "សូមបញ្ចូលរូបថត ៣–៦ សន្លឹក ដើម្បីបង្ហាញផ្នែកអនុស្សាវរីយ៍"
            : `Upload 3–6 photos to preview the ${layout.replace("-", " ")} layout`}
        </p>
      </div>
    );
  }

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.48, ease: "easeOut" }}
      className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br shadow-[0_20px_56px_rgba(0,0,0,0.24)] ${theme.gradient} ${
        mode === "fullscreen" ? "px-5 py-9 sm:px-9 sm:py-12" : "px-4 py-7 sm:px-6 sm:py-8"
      }`}
      style={{
        border: `1px solid ${theme.border}`,
        color: theme.text,
      }}
    >
      {/* Separate Decorative Background Artwork Layer (never mixed with user photos) */}
      {template.backgroundImage && (
        <img
          src={template.backgroundImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-28"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLightTheme
            ? "radial-gradient(circle at 50% 35%, rgba(255,252,245,0.88), rgba(240,247,243,0.92))"
            : "radial-gradient(circle at 50% 30%, rgba(10,10,14,0.45), rgba(8,8,12,0.78))",
        }}
      />

      {/* Inner frame accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl sm:inset-4"
        style={{ border: `1px solid ${theme.border}`, opacity: 0.35 }}
      />

      {/* Soft Golden Nostalgic Ambient Particles */}
      {!prefersReduced &&
        [
          { left: "10%", top: "14%", size: 4, delay: 0 },
          { left: "26%", top: "8%", size: 3, delay: 0.8 },
          { left: "74%", top: "10%", size: 4, delay: 0.4 },
          { left: "88%", top: "20%", size: 3, delay: 1.2 },
          { left: "16%", top: "82%", size: 3, delay: 0.6 },
          { left: "84%", top: "80%", size: 4, delay: 1.0 },
        ].map((p, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: theme.accent,
            }}
            animate={{ y: [0, -10, 0], opacity: [0.18, 0.62, 0.18] }}
            transition={{ duration: 4.2 + idx * 0.4, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

      <div className="relative z-10">
        {/* Section Header with Staggered Nostalgic Typography Entrance */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-30px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-center sm:mb-8"
        >
          <p
            className={`inline-flex items-center gap-2 font-bold ${
              isKm ? "text-[13px]" : "text-[10.5px] uppercase tracking-[0.22em]"
            }`}
            style={{ color: theme.accent }}
          >
            <span className="h-px w-6" style={{ background: theme.divider }} />
            <span>{isKm ? "ដំណើររំលឹកអនុស្សាវរីយ៍" : "A Journey Through 2026"}</span>
            <span className="h-px w-6" style={{ background: theme.divider }} />
          </p>
          <h2
            className={`mt-2 ${
              isKm ? "font-normal leading-[1.68]" : "font-semibold leading-tight"
            } ${mode === "fullscreen" ? "text-xl sm:text-3xl" : "text-lg sm:text-2xl"}`}
            style={{ fontFamily: displayFont, color: isLightTheme ? theme.text : "#FFF9EF" }}
          >
            {isKm ? "អនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតក្នុងឆ្នាំ ២០២៦" : "Beautiful Memories of 2026"}
          </h2>
          <p
            className={`mx-auto mt-2 max-w-md ${isKm ? "text-[14px] leading-[1.85]" : "text-xs sm:text-sm"}`}
            style={{ color: theme.muted }}
          >
            {isKm
              ? "គ្រប់ពេលវេលា គ្រប់ស្នាមញញឹម សុទ្ធតែជាអនុស្សាវរីយ៍ដ៏មានតម្លៃ។"
              : "Every moment, every smile, becomes a beautiful memory."}
          </p>
        </motion.div>

        {/* Distinct Template-Matched Layout */}
        {layout === "featured-gallery" && (
          <FeaturedGalleryLayout
            memories={memories}
            template={template}
            isKm={isKm}
            reduced={prefersReduced}
            onOpen={setLightboxIndex}
          />
        )}
        {layout === "polaroid" && (
          <PolaroidLayout
            memories={memories}
            template={template}
            isKm={isKm}
            reduced={prefersReduced}
            onOpen={setLightboxIndex}
          />
        )}
        {layout === "film-strip" && (
          <FilmStripLayout
            memories={memories}
            template={template}
            isKm={isKm}
            reduced={prefersReduced}
            onOpen={setLightboxIndex}
          />
        )}
        {layout === "collage" && (
          <CollageLayout
            memories={memories}
            template={template}
            isKm={isKm}
            reduced={prefersReduced}
            onOpen={setLightboxIndex}
          />
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <LightboxModal
          memories={memories}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onSelect={setLightboxIndex}
          template={template}
          isKm={isKm}
        />
      )}
    </motion.section>
  );
}

export default Memories2026Section;
