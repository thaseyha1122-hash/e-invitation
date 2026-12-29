import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Eye, MapPin, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";
import { apiRequest } from "../../services/api";
import { TEMPLATE_COVERS_BY_SLUG as fallbackCoverBySlug } from "../../utils/templateSampleMedia";

const sectionCopy = {
  en: {
    eyebrow: "Templates",
    headingTop: "Featured",
    headingAccent: "templates",
    subtitle: "Handcrafted designs ready to personalize in Khmer and English.",
    viewAll: "View All",
    free: "Free",
    preview: "Preview",
    useTemplate: "Use",
    interactiveDemo: "Live Demo",
  },
  km: {
    eyebrow: "គំរូលិខិតអញ្ជើញ",
    headingTop: "គំរូលិខិតអញ្ជើញ",
    headingAccent: "ពេញនិយម",
    subtitle: "ម៉ូដលិខិតអញ្ជើញដ៏ស្រស់ស្អាត អាចកែសម្រួលជាភាសាខ្មែរ និងអង់គ្លេស។",
    viewAll: "មើលទាំងអស់",
    free: "ឥតគិតថ្លៃ",
    preview: "មើលគំរូ",
    useTemplate: "ប្រើគំរូនេះ",
    interactiveDemo: "សាកល្បងផ្ទាល់",
  },
};

const defaultTemplates = [
  {
    id: "royal-lavender",
    slug: "royal-lavender",
    name: "Royal Lavender",
    category: "Luxury Floral",
    price: 15,
    isPremium: true,
    previewColor: "#4A3549",
    coverImageUrl: fallbackCoverBySlug["royal-lavender"],
    defaultConfigJson: { subtitleEn: "Together with our families", subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍" },
  },
  {
    id: "khmer-heritage",
    slug: "khmer-heritage",
    name: "Khmer Heritage",
    category: "Traditional Khmer",
    price: 15,
    isPremium: true,
    previewColor: "#6B2D26",
    coverImageUrl: fallbackCoverBySlug["khmer-heritage"],
    defaultConfigJson: { subtitleEn: "With joyful blessings", subtitleKm: "ពិធីមង្គលការប្រពៃណីខ្មែរ" },
  },
  {
    id: "golden-hour",
    slug: "golden-hour",
    name: "Golden Hour",
    category: "Luxury",
    price: 18,
    isPremium: true,
    previewColor: "#8A6D3B",
    coverImageUrl: fallbackCoverBySlug["golden-hour"],
    defaultConfigJson: { subtitleEn: "Save the date", subtitleKm: "សូមគោរពអញ្ជើញ" },
  },
  {
    id: "scratch-of-love",
    slug: "scratch-of-love",
    name: "Scratch of Love",
    category: "Luxury Floral",
    price: 18,
    isPremium: true,
    previewColor: "#B86B77",
    coverImageUrl: fallbackCoverBySlug["scratch-of-love"],
    defaultConfigJson: { subtitleEn: "Save the date", subtitleKm: "សូមគោរពអញ្ជើញ" },
  },
];

const DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

function FeaturedTemplates() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const baseT = sectionCopy[language] || sectionCopy.en;
  const siteContent = usePublicSiteContent();
  const t = {
    ...baseT,
    headingTop:
      language === "km"
        ? siteContent.templatesHeadingTopKm || baseT.headingTop
        : siteContent.templatesHeadingTop || baseT.headingTop,
    subtitle:
      language === "km"
        ? siteContent.templatesSubtitleKm || baseT.subtitle
        : siteContent.templatesSubtitle || baseT.subtitle,
  };
  const isKm = language === "km";

  const [templates, setTemplates] = useState(defaultTemplates);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [previewLang, setPreviewLang] = useState("en");

  useEffect(() => {
    let active = true;
    async function loadTemplates() {
      try {
        const res = await apiRequest("/templates?featured=true");
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setTemplates(res.data.slice(0, 8));
          return;
        }
        const allRes = await apiRequest("/templates");
        if (active && Array.isArray(allRes.data) && allRes.data.length > 0) {
          setTemplates(allRes.data.slice(0, 8));
        }
      } catch {
        // Keep defaultTemplates when API is offline
      }
    }
    loadTemplates();
    return () => {
      active = false;
    };
  }, []);

  const visibleTemplates = templates.slice(activeIndex, activeIndex + 4);
  const displayTemplates =
    visibleTemplates.length >= 2 ? visibleTemplates : templates.slice(0, 4);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? Math.max(0, templates.length - 4) : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 4 >= templates.length ? 0 : prev + 1));
  };

  const openPreview = (template) => {
    setPreviewLang(language);
    setSelectedTemplate(template);
  };

  return (
    <section
      id="templates"
      className="border-b border-[var(--color-border)] bg-white py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Header Row + Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:gap-5 sm:pb-6">
          <div>
            <p className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]">
              <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
              <span>{t.eyebrow}</span>
            </p>
            <h2 className="type-section mt-3 text-[var(--color-text)] sm:mt-4">
              {t.headingTop}{" "}
              <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
            </h2>
            <p className="type-body mt-1.5 max-w-lg text-sm text-[var(--color-text-muted)] sm:mt-2 sm:text-base">
              {t.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={handlePrev}
                className="grid size-10 place-items-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                aria-label="Previous templates"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="grid size-10 place-items-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                aria-label="Next templates"
              >
                <ArrowRight size={16} />
              </button>
            </div>
            <Link
              to="/templates"
              className="type-nav inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:min-h-[42px] sm:px-5 sm:text-sm"
            >
              <span>{t.viewAll}</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Mobile 2-Column / Desktop 4-Column Compact Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
          {displayTemplates.map((template, idx) => {
            const cfg = template.defaultConfigJson || {};
            const priceLabel = template.isPremium ? `$${Number(template.price || 0)}` : t.free;
            const coverImage = template.coverImageUrl || fallbackCoverBySlug[template.slug];
            return (
              <motion.article
                key={template.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                className="group flex flex-col rounded-lg border border-[var(--color-border)] bg-white p-2 transition duration-200 hover:border-[var(--color-primary)]/40 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)] sm:p-3"
              >
                <button
                  type="button"
                  onClick={() => openPreview({ ...template, coverImageUrl: coverImage })}
                  aria-label={`${t.preview} ${template.name}`}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-md text-left"
                >
                  {coverImage ? (
                    <>
                      <img
                        src={coverImage}
                        alt={template.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#191919]/80 via-[#191919]/10 to-transparent p-2.5 text-center text-white sm:p-4">
                        <span className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-white/85 sm:block">
                          {isKm
                            ? cfg.subtitleKm || "សិរីមង្គលអាពាហ៍ពិពាហ៍"
                            : cfg.subtitleEn || "Together with our families"}
                        </span>
                        <p className="mt-0.5 font-display text-sm font-bold leading-tight sm:text-lg">
                          {isKm ? "សុខា និង តារា" : "Sokha & Dara"}
                        </p>
                        <span className="mt-0.5 text-[9px] font-medium tracking-[0.14em] text-white/80 sm:text-[10px]">
                          20.12.2026
                        </span>
                      </div>
                    </>
                  ) : (
                    <div
                      className="flex h-full flex-col items-center justify-between p-4 text-center text-white"
                      style={{ backgroundColor: template.previewColor || "#191919" }}
                    >
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/80">
                        {isKm ? cfg.subtitleKm || "សិរីមង្គលអាពាហ៍ពិពាហ៍" : cfg.subtitleEn || "The celebration of"}
                      </span>
                      <p className="font-display text-lg font-bold">
                        {isKm ? "សុខា និង តារា" : "Sokha & Dara"}
                      </p>
                      <span className="text-[10px] text-white/85">20.12.2026</span>
                    </div>
                  )}

                  <span
                    className={`absolute right-2 top-2 rounded-sm px-2 py-0.5 text-[10px] font-bold sm:right-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[11px] ${
                      template.isPremium
                        ? "bg-[#191919] text-white"
                        : "bg-[var(--color-primary)] text-white"
                    }`}
                  >
                    {priceLabel}
                  </span>
                </button>

                <div className="flex flex-1 flex-col pt-2.5 sm:pt-3.5">
                  <p className="truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)] sm:text-[10px]">
                    {template.templateCategory?.name || template.category}
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-[13px] font-bold text-[var(--color-text)] sm:text-base">
                    {template.name}
                  </h3>

                  {/* Compact Mobile Actions: Preview icon + Use button */}
                  <div className="mt-auto flex items-center gap-1.5 pt-2.5 sm:hidden">
                    <button
                      type="button"
                      onClick={() => openPreview({ ...template, coverImageUrl: coverImage })}
                      aria-label={`${t.preview} ${template.name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-text)]"
                    >
                      <Eye size={14} />
                    </button>
                    <Link
                      to={user ? "/dashboard" : "/register"}
                      className="flex h-9 flex-1 items-center justify-center rounded-md bg-[var(--color-primary)] px-2 text-[11px] font-semibold text-white"
                    >
                      {t.useTemplate}
                    </Link>
                  </div>

                  {/* Tablet / Desktop: Preview + Use Template */}
                  <div className="mt-auto hidden gap-2 pt-3.5 sm:grid sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => openPreview({ ...template, coverImageUrl: coverImage })}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)]"
                    >
                      <Eye size={13} />
                      <span>{t.preview}</span>
                    </button>
                    <Link
                      to={user ? "/dashboard" : "/register"}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-[var(--color-primary)] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[var(--color-primary-dark)]"
                    >
                      {t.useTemplate}
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Preview Modal */}
      {selectedTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedTemplate(null)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <div>
                <h3 className="type-subheading text-[var(--color-text)]">{selectedTemplate.name}</h3>
                <p className="type-label mt-0.5 uppercase tracking-[0.12em] text-[var(--color-primary)]">
                  {selectedTemplate.templateCategory?.name || selectedTemplate.category} ·{" "}
                  {selectedTemplate.isPremium ? `$${Number(selectedTemplate.price)}` : t.free}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewLang("en")}
                    className={`rounded-[4px] px-2.5 py-1 ${
                      previewLang === "en" ? "bg-white text-[var(--color-text)] shadow-xs" : "text-[var(--color-text-muted)]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("km")}
                    className={`rounded-[4px] px-2.5 py-1 ${
                      previewLang === "km" ? "bg-white text-[var(--color-text)] shadow-xs" : "text-[var(--color-text-muted)]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTemplate(null)}
                  className="grid size-9 place-items-center rounded-md border border-[var(--color-border)] text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  aria-label="Close preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="mt-4">
              {selectedTemplate.coverImageUrl ? (
                <img
                  src={selectedTemplate.coverImageUrl}
                  alt={selectedTemplate.name}
                  className="aspect-[4/5] w-full rounded-md object-cover"
                />
              ) : (
                <div
                  className="flex aspect-[4/5] flex-col items-center justify-between rounded-md p-7 text-center text-white"
                  style={{ backgroundColor: selectedTemplate.previewColor || "#191919" }}
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-white/85">
                    {previewLang === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "Together with our families"}
                  </p>
                  <div className="w-full border-y border-white/25 py-8">
                    <p className="font-display text-3xl font-bold">
                      {previewLang === "km" ? "សុខា និង តារា" : "Sokha & Dara"}
                    </p>
                  </div>
                  <div className="space-y-2 text-xs text-white/90">
                    <p className="flex items-center justify-center gap-2">
                      <CalendarDays size={14} /> Sunday, 20 December 2026
                    </p>
                    <p className="flex items-center justify-center gap-2">
                      <MapPin size={14} /> Phnom Penh, Cambodia
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex gap-2.5">
              {DEMO_ROUTES[selectedTemplate.slug] && (
                <Link
                  to={DEMO_ROUTES[selectedTemplate.slug]}
                  className="type-label flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-[var(--color-border)] px-4 py-2.5 text-center font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)]"
                >
                  {t.interactiveDemo}
                </Link>
              )}
              <Link
                to={user ? "/dashboard" : "/register"}
                className="type-label flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-[var(--color-primary)] px-4 py-2.5 text-center font-semibold text-white transition hover:bg-[var(--color-primary-dark)]"
              >
                {t.useTemplate}
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default FeaturedTemplates;
