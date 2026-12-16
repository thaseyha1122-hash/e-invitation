import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import heroEditorial from "../assets/hero-editorial.jpg";
import templateKhmerHeritage from "../assets/template-khmer-heritage.jpg";
import templateRoyalLavender from "../assets/template-royal-lavender.jpg";
import PublicFooter from "../components/layout/PublicFooter";
import PublicNavbar from "../components/layout/PublicNavbar";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

const fallbackCoverBySlug = {
  "royal-lavender": templateRoyalLavender,
  "lavender-promise": templateRoyalLavender,
  "khmer-heritage": templateKhmerHeritage,
  "golden-hour": heroEditorial,
};

const pageCopy = {
  en: {
    eyebrow: "Template Collection",
    titleHighlight: "Find a template",
    titleRest: "that fits your day",
    subtitle:
      "Pick a design you love, preview how it looks on mobile, and customize every detail in Khmer or English.",
    allCategories: "All",
    allPricing: "All Pricing",
    free: "Free",
    premium: "Premium",
    searchPlaceholder: "Search templates...",
    loading: "Loading templates...",
    emptyTitle: "No matching templates",
    emptySub: "Try clearing your search or picking a different category.",
    clearFilters: "Reset filters",
    preview: "Preview",
    useTemplate: "Use Template",
    interactiveDemo: "Interactive Demo",
    countLabel: (n) => `${n} ${n === 1 ? "template" : "templates"}`,
  },
  km: {
    eyebrow: "បណ្តុំគំរូសំបុត្រអញ្ជើញ",
    titleHighlight: "ជ្រើសរើសគំរូ",
    titleRest: "ដែលស័ក្តិសមនឹងថ្ងៃពិសេសរបស់អ្នក",
    subtitle:
      "ជ្រើសរើសម៉ូដដែលអ្នកពេញចិត្ត មើលគំរូលើទូរស័ព្ទ និងកែសម្រួលព័ត៌មានជាភាសាខ្មែរ ឬអង់គ្លេស។",
    allCategories: "ទាំងអស់",
    allPricing: "តម្លៃទាំងអស់",
    free: "ឥតគិតថ្លៃ",
    premium: "ពិសេស",
    searchPlaceholder: "ស្វែងរកគំរូ...",
    loading: "កំពុងផ្ទុកគំរូ...",
    emptyTitle: "មិនមានគំរូត្រូវនឹងការស្វែងរកទេ",
    emptySub: "សាកល្បងសម្អាតពាក្យស្វែងរក ឬជ្រើសរើសប្រភេទផ្សេង។",
    clearFilters: "កំណត់ឡើងវិញ",
    preview: "មើលគំរូ",
    useTemplate: "ប្រើគំរូនេះ",
    interactiveDemo: "មើលគំរូផ្ទាល់",
    countLabel: (n) => `${n} គំរូ`,
  },
};

function TemplatesPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = pageCopy[language] || pageCopy.en;

  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [pricingFilter, setPricingFilter] = useState("all");
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [tplRes, catRes] = await Promise.all([
          apiRequest("/templates"),
          apiRequest("/templates/categories"),
        ]);
        if (!active) return;
        setTemplates(tplRes.data || []);
        setCategories(catRes.data || []);
      } catch {
        // Keep empty state gracefully if API unreachable
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (selectedCategory !== "all") {
        const matchCat =
          tpl.categoryId === selectedCategory ||
          tpl.templateCategory?.slug === selectedCategory ||
          tpl.category === selectedCategory;
        if (!matchCat) return false;
      }
      if (pricingFilter === "free" && tpl.isPremium) return false;
      if (pricingFilter === "premium" && !tpl.isPremium) return false;
      if (q) {
        const matchName = tpl.name.toLowerCase().includes(q);
        const matchDesc = (tpl.description || "").toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [templates, selectedCategory, pricingFilter, search]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setPricingFilter("all");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]">
      <PublicNavbar />

      {/* Clean Light Editorial Header */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-soft-lavender)]/45 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="type-label uppercase tracking-[0.22em] text-[var(--color-gold-dark)]">
              {t.eyebrow}
            </p>
            <h1 className="type-section mt-3 text-[var(--color-text)]">
              <span className="font-editorial-accent font-normal text-[var(--color-primary)]">
                {t.titleHighlight}
              </span>{" "}
              {t.titleRest}
            </h1>
            <p className="type-body mt-4 text-[var(--color-text-body)]">{t.subtitle}</p>
            {!loading && (
              <p className="type-label mt-4 inline-block rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-[var(--color-text-secondary)]">
                {t.countLabel(filtered.length)}
              </p>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
        {/* Clean Filter & Search Toolbar */}
        <div className="flex flex-col gap-4 rounded-3xl border border-[var(--color-border)] bg-white p-4 shadow-[0_10px_30px_rgba(48,36,58,0.04)] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`type-label rounded-full px-4 py-2 transition ${
                selectedCategory === "all"
                  ? "bg-[var(--color-text)] text-white"
                  : "bg-[var(--color-soft-lavender)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              }`}
            >
              {t.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`type-label rounded-full px-4 py-2 transition ${
                  selectedCategory === cat.id
                    ? "bg-[var(--color-text)] text-white"
                    : "bg-[var(--color-soft-lavender)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={pricingFilter}
              onChange={(e) => setPricingFilter(e.target.value)}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-soft-lavender)]/60 px-4 py-2 text-xs font-semibold text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
            >
              <option value="all">{t.allPricing}</option>
              <option value="free">{t.free}</option>
              <option value="premium">{t.premium}</option>
            </select>

            <div className="relative flex-1 sm:flex-initial">
              <Search
                size={14}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-soft-lavender)]/60 py-2 pl-9 pr-8 text-xs text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] focus:bg-white sm:w-56"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[420px] animate-pulse rounded-3xl border border-[var(--color-border)] bg-white p-4"
              >
                <div className="aspect-[4/3] w-full rounded-2xl bg-[var(--color-soft-lavender)]" />
                <div className="mt-4 h-4 w-2/3 rounded-full bg-[var(--color-soft-lavender)]" />
                <div className="mt-2 h-3 w-1/3 rounded-full bg-[var(--color-soft-lavender)]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[var(--color-border)] bg-white p-14 text-center">
            <Sparkles size={24} className="mx-auto text-[var(--color-gold)]" />
            <p className="type-subheading mt-3 text-[var(--color-text)]">{t.emptyTitle}</p>
            <p className="type-body mt-1 text-[var(--color-text-muted)]">{t.emptySub}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="type-label mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-text)] px-6 py-2.5 text-white hover:bg-[var(--color-primary-dark)]"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl, index) => {
              const coverImage = tpl.coverImageUrl || fallbackCoverBySlug[tpl.slug];

              return (
                <motion.article
                  key={tpl.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                  className="group flex flex-col justify-between rounded-3xl border border-[var(--color-border)] bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold)] hover:shadow-[0_20px_50px_rgba(48,36,58,0.08)]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl text-left"
                    >
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={tpl.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="flex h-full flex-col items-center justify-between p-6 text-center text-white"
                          style={{ backgroundColor: tpl.previewColor || "#8F78A8" }}
                        >
                          <span className="text-[10px] uppercase tracking-[0.24em] text-white/85">
                            {tpl.templateCategory?.name || tpl.category}
                          </span>
                          <div className="w-full border-y border-white/25 py-5">
                            <p className="font-serif text-3xl font-semibold">Sokha &amp; Dara</p>
                            <p className="mt-1.5 text-xs text-white/80">{tpl.name}</p>
                          </div>
                          <p className="text-xs text-white/90">Sunday, 20 December 2026</p>
                        </div>
                      )}

                      <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[var(--color-text)] shadow-xs">
                        {tpl.isPremium ? `$${Number(tpl.price || 0)}` : t.free}
                      </span>
                    </button>

                    <div className="px-2 pt-4">
                      <p className="type-label uppercase tracking-[0.12em] text-[var(--color-primary)]">
                        {tpl.templateCategory?.name || tpl.category}
                      </p>
                      <h2 className="type-card mt-1 text-[var(--color-text)]">
                        {tpl.name}
                      </h2>
                      {tpl.description && (
                        <p className="type-body mt-1.5 line-clamp-2 text-sm text-[var(--color-text-body)]">
                          {tpl.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5 px-2 pb-1">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="type-label inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--color-border)] py-2.5 text-[var(--color-text)] transition hover:border-[var(--color-primary)]"
                    >
                      {t.preview} <ArrowUpRight size={14} />
                    </button>
                    <Link
                      to={user ? "/dashboard" : "/register"}
                      className="type-label inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--color-soft-lavender)] py-2.5 text-[var(--color-text)] transition hover:bg-[var(--color-text)] hover:text-white"
                    >
                      {t.useTemplate} <ArrowRight size={13} />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>

      {/* Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="type-subheading text-[var(--color-text)]">{previewTemplate.name}</h3>
                <p className="text-xs font-medium text-[var(--color-text-muted)]">
                  {previewTemplate.templateCategory?.name || previewTemplate.category} ·{" "}
                  {previewTemplate.isPremium ? `$${Number(previewTemplate.price)}` : t.free}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="grid size-8 place-items-center rounded-full border border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>

            {previewTemplate.coverImageUrl || fallbackCoverBySlug[previewTemplate.slug] ? (
              <img
                src={previewTemplate.coverImageUrl || fallbackCoverBySlug[previewTemplate.slug]}
                alt={previewTemplate.name}
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            ) : (
              <div
                className="flex aspect-[4/5] flex-col items-center justify-between rounded-2xl p-7 text-center text-white"
                style={{ backgroundColor: previewTemplate.previewColor || "#8F78A8" }}
              >
                <p className="text-xs uppercase tracking-[0.22em] text-white/85">
                  Together with our families
                </p>
                <div className="w-full border-y border-white/25 py-8">
                  <p className="font-serif text-3xl font-semibold">Sokha &amp; Dara</p>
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
              {(previewTemplate.slug === "royal-lavender" ||
                previewTemplate.slug === "lavender-promise") && (
                <Link
                  to="/templates/royal-lavender"
                  className="type-label flex-1 rounded-full border border-[var(--color-border)] py-3 text-center text-[var(--color-text)] hover:border-[var(--color-primary)]"
                >
                  {t.interactiveDemo}
                </Link>
              )}
              <Link
                to={user ? "/dashboard" : "/register"}
                className="type-label flex-1 rounded-full bg-[var(--color-text)] py-3 text-center text-white hover:bg-[var(--color-primary-dark)]"
              >
                {t.useTemplate}
              </Link>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  );
}

export default TemplatesPage;
