import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import heroEditorial from "../../assets/hero-editorial.jpg";
import templateKhmerHeritage from "../../assets/template-khmer-heritage.jpg";
import templateRoyalLavender from "../../assets/template-royal-lavender.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";

const sectionCopy = {
  en: {
    headingTop: "Popular",
    headingAccent: "templates",
    subtitle: "Handcrafted designs ready to personalize in Khmer and English.",
    viewAll: "View All Templates",
    free: "Free",
    useTemplate: "Use Template",
  },
  km: {
    headingTop: "ស្វែងរកគំរូ",
    headingAccent: "ពេញនិយម",
    subtitle: "ម៉ូដលិខិតអញ្ជើញដ៏ស្រស់ស្អាត អាចកែសម្រួលជាភាសាខ្មែរ និងអង់គ្លេស។",
    viewAll: "មើលគំរូទាំងអស់",
    free: "ឥតគិតថ្លៃ",
    useTemplate: "ប្រើគំរូនេះ",
  },
};

const fallbackCoverBySlug = {
  "royal-lavender": templateRoyalLavender,
  "lavender-promise": templateRoyalLavender,
  "khmer-heritage": templateKhmerHeritage,
  "golden-hour": heroEditorial,
};

const defaultTemplates = [
  {
    id: "royal-lavender",
    slug: "royal-lavender",
    name: "Royal Lavender",
    category: "Luxury Floral",
    price: 15,
    isPremium: true,
    previewColor: "#8F78A8",
    coverImageUrl: templateRoyalLavender,
    defaultConfigJson: { subtitleEn: "Together with our families", subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍" },
  },
  {
    id: "khmer-heritage",
    slug: "khmer-heritage",
    name: "Khmer Heritage",
    category: "Traditional Khmer",
    price: 15,
    isPremium: true,
    previewColor: "#9A5B48",
    coverImageUrl: templateKhmerHeritage,
    defaultConfigJson: { subtitleEn: "With joyful blessings", subtitleKm: "ពិធីមង្គលការប្រពៃណីខ្មែរ" },
  },
  {
    id: "golden-hour",
    slug: "golden-hour",
    name: "Golden Hour",
    category: "Luxury",
    price: 18,
    isPremium: true,
    previewColor: "#B69354",
    coverImageUrl: heroEditorial,
    defaultConfigJson: { subtitleEn: "Save the date", subtitleKm: "សូមគោរពអញ្ជើញ" },
  },
];

function FeaturedTemplates() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = sectionCopy[language] || sectionCopy.en;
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
          setTemplates(res.data.slice(0, 6));
          return;
        }
        const allRes = await apiRequest("/templates");
        if (active && Array.isArray(allRes.data) && allRes.data.length > 0) {
          setTemplates(allRes.data.slice(0, 6));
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

  const visibleTemplates = templates.slice(activeIndex, activeIndex + 3);
  const displayTemplates =
    visibleTemplates.length === 3 ? visibleTemplates : templates.slice(0, 3);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? Math.max(0, templates.length - 3) : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 3 >= templates.length ? 0 : prev + 1));
  };

  const openPreview = (template) => {
    setPreviewLang(language);
    setSelectedTemplate(template);
  };

  return (
    <section id="templates" className="bg-[#FAF7F2] py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-12 lg:px-8">
        {/* Left Title & Pager Controls */}
        <div className="flex flex-col justify-between lg:col-span-3">
          <div>
            <h2 className="type-section text-[var(--color-text)]">
              {t.headingTop}{" "}
              <span className="font-editorial-accent font-normal text-[var(--color-primary)]">
                {t.headingAccent}
              </span>
            </h2>
            <p className="type-body mt-3 text-sm text-[var(--color-text-body)]">
              {t.subtitle}
            </p>
            <Link
              to="/templates"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
            >
              {t.viewAll} <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-8 flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="grid size-8 place-items-center border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]"
              aria-label="Previous templates"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="grid size-8 place-items-center border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]"
              aria-label="Next templates"
            >
              <ArrowRight size={14} />
            </button>
            <span className="ml-2 text-xs font-medium text-[var(--color-text-muted)]">
              {activeIndex + 1} of {templates.length}
            </span>
          </div>
        </div>

        {/* Right 3 Minimal White Framed Cards */}
        <div className="grid gap-5 sm:grid-cols-3 lg:col-span-9">
          {displayTemplates.map((template, idx) => {
            const cfg = template.defaultConfigJson || {};
            const priceLabel = template.isPremium ? `$${Number(template.price || 0)}` : t.free;
            const coverImage = template.coverImageUrl || fallbackCoverBySlug[template.slug];
            return (
              <motion.article
                key={template.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group rounded-3xl border border-[var(--color-border)] bg-white p-4 text-center shadow-[0_6px_24px_rgba(48,36,58,0.04)] transition hover:-translate-y-1 hover:border-[var(--color-gold)] hover:shadow-[0_14px_34px_rgba(48,36,58,0.08)]"
              >
                <button
                  type="button"
                  onClick={() => openPreview({ ...template, coverImageUrl: coverImage })}
                  className="relative aspect-square w-full overflow-hidden rounded-2xl text-left"
                >
                  {coverImage ? (
                    <>
                      <img
                        src={coverImage}
                        alt={template.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/45 via-black/15 to-transparent p-5 text-center text-white">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 drop-shadow-xs">
                          {isKm
                            ? cfg.subtitleKm || "សិរីមង្គលអាពាហ៍ពិពាហ៍"
                            : cfg.subtitleEn || "Together with our families"}
                        </span>
                        <p className="mt-1.5 font-serif text-2xl font-semibold drop-shadow-sm">
                          {isKm ? "សុខា និង តារា" : "Sokha & Dara"}
                        </p>
                        <span className="mt-1 text-[11px] font-medium tracking-wider text-white/90 drop-shadow-xs">
                          20.12.2026
                        </span>
                      </div>
                    </>
                  ) : (
                    <div
                      className="flex h-full flex-col items-center justify-between p-5 text-center text-white"
                      style={{ backgroundColor: template.previewColor || "#76539A" }}
                    >
                      <span className="text-[9px] uppercase tracking-[0.22em] text-white/80">
                        {isKm ? cfg.subtitleKm || "សិរីមង្គលអាពាហ៍ពិពាហ៍" : cfg.subtitleEn || "The celebration of"}
                      </span>
                      <p className="font-serif text-2xl font-semibold">
                        {isKm ? "សុខា និង តារា" : "Sokha & Dara"}
                      </p>
                      <span className="text-[10px] text-white/85">20.12.2026</span>
                    </div>
                  )}
                </button>

                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                  {template.templateCategory?.name || template.category}
                </p>
                <h3 className="type-card mt-0.5 text-[var(--color-text)]">{template.name}</h3>
                <p className="mt-1 text-sm font-bold text-[var(--color-text)]">{priceLabel}</p>
              </motion.article>
            );
          })}
        </div>
      </div>

      {selectedTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedTemplate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="type-subheading text-[var(--color-text)]">{selectedTemplate.name}</h3>
                <p className="type-label text-[var(--color-text-muted)]">
                  {selectedTemplate.templateCategory?.name || selectedTemplate.category} ·{" "}
                  {selectedTemplate.isPremium ? `$${Number(selectedTemplate.price)}` : t.free}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-soft-lavender)] p-0.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setPreviewLang("en")}
                    className={`rounded-full px-2.5 py-1 ${
                      previewLang === "en" ? "bg-white text-[var(--color-text)]" : "text-[var(--color-text-muted)]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewLang("km")}
                    className={`rounded-full px-2.5 py-1 ${
                      previewLang === "km" ? "bg-white text-[var(--color-text)]" : "text-[var(--color-text-muted)]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTemplate(null)}
                  className="grid size-8 place-items-center rounded-full border border-[var(--color-border)]"
                  aria-label="Close preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {selectedTemplate.coverImageUrl ? (
              <img
                src={selectedTemplate.coverImageUrl}
                alt={selectedTemplate.name}
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
            ) : (
              <div
                className="flex aspect-[4/5] flex-col items-center justify-between rounded-xl p-7 text-center text-white"
                style={{ backgroundColor: selectedTemplate.previewColor || "#76539A" }}
              >
                <p className="text-xs uppercase tracking-[0.2em] text-white/85">
                  {previewLang === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "Together with our families"}
                </p>
                <div className="w-full border-y border-white/25 py-8">
                  <p className="font-serif text-3xl font-semibold">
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

            <div className="mt-4 flex gap-2.5">
              {(selectedTemplate.slug === "royal-lavender" || selectedTemplate.slug === "lavender-promise") && (
                <Link
                  to="/templates/royal-lavender"
                  className="type-label flex-1 rounded-sm border border-[var(--color-border)] py-3 text-center text-[var(--color-text)]"
                >
                  Interactive Demo
                </Link>
              )}
              <Link
                to={user ? "/dashboard" : "/register"}
                className="type-label flex-1 rounded-sm bg-[var(--color-gold)] py-3 text-center font-semibold text-[var(--color-text)]"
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
