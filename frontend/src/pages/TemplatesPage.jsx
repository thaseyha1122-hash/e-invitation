import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import heroEditorial from "../assets/hero-editorial.jpg";
import templateEmeraldPalace from "../assets/template-emerald-palace.png";
import templateKhmerHeritage from "../assets/template-khmer-heritage.jpg";
import templateRoyalLavender from "../assets/template-royal-lavender.jpg";
import InvitationRenderer from "../components/invitation/InvitationRenderer";
import PublicFooter from "../components/layout/PublicFooter";
import PublicNavbar from "../components/layout/PublicNavbar";
import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../components/templates/emerald-palace/emeraldPalaceCopy";
import RoyalAngkorTemplate from "../components/templates/royal-angkor/RoyalAngkorTemplate";
import { sampleRoyalAngkorData } from "../components/templates/royal-angkor/royalAngkorCopy";
import RoyalLavenderTemplate from "../components/templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../components/templates/royal-lavender/royalLavenderCopy";
import ScratchOfLoveTemplate from "../components/templates/scratch-of-love/ScratchOfLoveTemplate";
import { sampleScratchOfLoveData } from "../components/templates/scratch-of-love/scratchOfLoveCopy";
import TrifoldCardTemplate from "../components/templates/wedding-trifold-card/TrifoldCardTemplate";
import { sampleTrifoldCardData } from "../components/templates/wedding-trifold-card/trifoldCardCopy";
import { getTemplateSampleMedia } from "../utils/templateSampleMedia";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

const fallbackCoverBySlug = {
  "emerald-palace": templateEmeraldPalace,
  "royal-angkor": templateKhmerHeritage,
  "scratch-of-love": heroEditorial,
  "wedding-trifold-card": templateKhmerHeritage,
  "royal-lavender": templateRoyalLavender,
  "lavender-promise": templateRoyalLavender,
  "khmer-heritage": templateKhmerHeritage,
  "golden-hour": heroEditorial,
};

const DEFAULT_CATEGORIES = [
  { id: "luxury-floral", slug: "luxury-floral", name: "Luxury Floral" },
  { id: "modern", slug: "modern", name: "Modern" },
  { id: "traditional-khmer", slug: "traditional-khmer", name: "Traditional Khmer" },
  { id: "luxury", slug: "luxury", name: "Luxury" },
];

const FALLBACK_TEMPLATES = [
  {
    id: "emerald-palace",
    slug: "emerald-palace",
    name: "Emerald Palace",
    category: "Traditional Khmer",
    isPremium: true,
    price: 18,
    popular: true,
    description:
      "A royal Khmer palace journey in deep emerald and antique gold with Kbach ornaments, bilingual typography, and interactive guest wishes.",
    previewColor: "#063F32",
    accentColor: "#C5A45B",
    coverImageUrl: templateEmeraldPalace,
  },
  {
    id: "royal-angkor",
    slug: "royal-angkor",
    name: "Royal Angkor",
    category: "Traditional Khmer",
    isPremium: true,
    price: 18,
    popular: false,
    description:
      "Interactive 3D Khmer royal palace door reveal in deep burgundy and royal gold with traditional Kbach carvings and golden particles.",
    previewColor: "#641C32",
    accentColor: "#D4AF37",
    coverImageUrl: templateKhmerHeritage,
  },
  {
    id: "scratch-of-love",
    slug: "scratch-of-love",
    name: "Scratch of Love",
    category: "Luxury Floral",
    isPremium: true,
    price: 18,
    popular: false,
    description:
      "Interactive gold-foil scratch-to-reveal wedding invitation in soft blush rose and champagne gold with full Khmer & English experience.",
    previewColor: "#B86B77",
    accentColor: "#C9A46A",
    coverImageUrl: heroEditorial,
  },
  {
    id: "wedding-trifold-card",
    slug: "wedding-trifold-card",
    name: "Tri-fold Card",
    category: "Traditional Khmer",
    isPremium: false,
    price: 0,
    popular: true,
    description:
      "Pale sage paper, cream card stock, gold foil lettering, and a wax-sealed envelope that unfolds into three traditional panels with scalloped portraits, flip countdown, and gold-thread programme.",
    previewColor: "#E4EAE1",
    accentColor: "#C6A66B",
    coverImageUrl: templateKhmerHeritage,
  },
  {
    id: "royal-lavender",
    slug: "royal-lavender",
    name: "Royal Lavender",
    category: "Luxury Floral",
    isPremium: true,
    price: 18,
    popular: false,
    description:
      "Romantic botanical wedding suite with soft lavender florals, live countdown, bilingual schedule, and guest RSVP.",
    previewColor: "#6F4E9C",
    accentColor: "#BA9C68",
    coverImageUrl: templateRoyalLavender,
  },
  {
    id: "lavender-promise",
    slug: "lavender-promise",
    name: "Lavender Promise",
    category: "Modern",
    isPremium: false,
    price: 0,
    popular: false,
    description:
      "Clean minimalist layout crafted for modern Cambodian weddings, engagements, and intimate celebrations.",
    previewColor: "#2B2438",
    accentColor: "#E6DEF2",
    coverImageUrl: templateRoyalLavender,
  },
  {
    id: "khmer-heritage",
    slug: "khmer-heritage",
    name: "Khmer Heritage",
    category: "Traditional Khmer",
    isPremium: true,
    price: 15,
    popular: false,
    description:
      "Classic Cambodian wedding stationery honoring traditional ceremony schedules, family blessings, and Khmer display typography.",
    previewColor: "#6B2D26",
    accentColor: "#BA9C68",
    coverImageUrl: templateKhmerHeritage,
  },
  {
    id: "golden-hour",
    slug: "golden-hour",
    name: "Golden Hour",
    category: "Luxury",
    isPremium: true,
    price: 20,
    popular: false,
    description:
      "Champagne gold editorial layout designed for evening receptions, milestone galas, and luxury celebrations.",
    previewColor: "#2C241E",
    accentColor: "#BA9C68",
    coverImageUrl: heroEditorial,
  },
];

const pageCopy = {
  en: {
    eyebrow: "Template Collection",
    titlePrefix: "Find a template that",
    titleHighlight: "fits your day",
    subtitle:
      "Curated Khmer and English digital invitations crafted for mobile elegance.",
    allCategories: "All",
    mostPopular: "Most popular",
    free: "Free",
    emptyTitle: "No matching templates",
    emptySub: "Try selecting another category to view all available designs.",
    clearFilters: "Show all templates",
    preview: "Preview",
    useTemplate: "Use Template",
    interactiveDemo: "Demo",
    countLabel: (n) => `${n} ${n === 1 ? "template" : "templates"}`,
  },
  km: {
    eyebrow: "Template Collection",
    titlePrefix: "Find a template that",
    titleHighlight: "fits your day",
    subtitle:
      "ជ្រើសរើសម៉ូដសំបុត្រអញ្ជើញឌីជីថលភាសាខ្មែរ និងអង់គ្លេស ដែលស័ក្តិសមនឹងថ្ងៃពិសេសរបស់អ្នក។",
    allCategories: "All",
    mostPopular: "Most popular",
    free: "Free",
    emptyTitle: "មិនមានគំរូក្នុងប្រភេទនេះទេ",
    emptySub: "សាកល្បងជ្រើសរើសប្រភេទផ្សេង ឬមើលគំរូទាំងអស់។",
    clearFilters: "បង្ហាញគំរូទាំងអស់",
    preview: "Preview",
    useTemplate: "Use Template",
    interactiveDemo: "Demo",
    countLabel: (n) => `${n} ${n === 1 ? "template" : "templates"}`,
  },
};

const INTERACTIVE_DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

function TemplatesPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const prefersReduced = useReducedMotion();
  const t = pageCopy[language] || pageCopy.en;

  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const [rawTemplates, setRawTemplates] = useState(FALLBACK_TEMPLATES);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [tplRes, catRes] = await Promise.all([
          apiRequest("/templates"),
          apiRequest("/templates/categories"),
        ]);
        if (!active) return;
        const apiList =
          Array.isArray(tplRes.data) && tplRes.data.length > 0
            ? tplRes.data
            : FALLBACK_TEMPLATES;
        const existingSlugs = new Set(apiList.map((item) => item.slug));
        const missingLocal = FALLBACK_TEMPLATES.filter(
          (item) => item.slug === "wedding-trifold-card" && !existingSlugs.has(item.slug)
        );
        const apiTemplates = [...missingLocal, ...apiList];
        const apiCategories =
          Array.isArray(catRes.data) && catRes.data.length > 0
            ? catRes.data
            : DEFAULT_CATEGORIES;
        setRawTemplates(apiTemplates);
        setCategories(apiCategories);
      } catch {
        if (active) {
          setRawTemplates(FALLBACK_TEMPLATES);
          setCategories(DEFAULT_CATEGORIES);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Unified normalized templates array
  const templates = useMemo(() => {
    return rawTemplates.map((tpl) => {
      const categoryName = tpl.templateCategory?.name || tpl.category || "Luxury";
      const priceValue = tpl.isPremium ? Number(tpl.price || 18) : 0;
      return {
        ...tpl,
        name: tpl.name,
        category: categoryName,
        categoryId: tpl.categoryId || tpl.templateCategory?.id || "",
        categorySlug:
          tpl.templateCategory?.slug || categoryName.toLowerCase().replace(/\s+/g, "-"),
        price: priceValue,
        isFree: priceValue === 0,
        priceLabel: priceValue > 0 ? `$${priceValue}` : t.free,
        description:
          tpl.description ||
          "Thoughtfully crafted digital invitation with Khmer and English support, live countdown, and RSVP.",
        colors: {
          primary: tpl.previewColor || "#6F4E9C",
          accent: tpl.accentColor || "#BA9C68",
        },
        thumbnail: tpl.coverImageUrl || fallbackCoverBySlug[tpl.slug] || "",
        popular: Boolean(tpl.popular || tpl.slug === "emerald-palace"),
      };
    });
  }, [rawTemplates, t.free]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return templates;
    const target = selectedCategory.toLowerCase();
    return templates.filter(
      (tpl) =>
        tpl.categoryId === selectedCategory ||
        tpl.categorySlug === target ||
        tpl.category.toLowerCase() === target
    );
  }, [templates, selectedCategory]);

  const headingFont = '"Plus Jakarta Sans", "Inter", sans-serif';
  const bodyFont = '"Inter", "Kantumruy Pro", sans-serif';

  return (
    <div className="min-h-screen bg-white text-[#2B2438]" style={{ fontFamily: bodyFont }}>
      <PublicNavbar />

      <main className="mx-auto max-w-[1180px] px-5 py-12 md:py-16">
        {/* Centered Header */}
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6F4E9C]">
            {t.eyebrow}
          </p>
          <h1
            className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.03em] text-[#2B2438] sm:text-5xl"
            style={{ fontFamily: headingFont }}
          >
            {t.titlePrefix}{" "}
            <span className="text-[#6F4E9C]">{t.titleHighlight}</span>
          </h1>
          <p className="mt-3 text-base text-[#5E5870]">{t.subtitle}</p>
        </header>

        {/* Filter Chips + Live Count */}
        <div className="mt-10 flex flex-col gap-4 border-b border-[#E6DEF2] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-2.5"
            role="group"
            aria-label="Filter templates by category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[44px] rounded-[8px] px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2 ${
                selectedCategory === "all"
                  ? "bg-[#6F4E9C] text-white"
                  : "border border-[#E6DEF2] bg-[#F3EEFA] text-[#2B2438] hover:border-[#6F4E9C]"
              }`}
            >
              {t.allCategories}
            </button>
            {categories.map((cat) => {
              const isActive =
                selectedCategory === cat.id ||
                selectedCategory === cat.slug ||
                selectedCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[44px] rounded-[8px] px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2 ${
                    isActive
                      ? "bg-[#6F4E9C] text-white"
                      : "border border-[#E6DEF2] bg-[#F3EEFA] text-[#2B2438] hover:border-[#6F4E9C]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <p className="inline-flex min-h-[44px] shrink-0 items-center self-start rounded-[8px] border border-[#E6DEF2] bg-[#F3EEFA] px-4 text-sm font-semibold text-[#2B2438] sm:self-auto">
            {t.countLabel(filtered.length)}
          </p>
        </div>

        {/* Responsive Grid (1 / 2 / 3 columns, 32px gap) */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[520px] rounded-[6px] border border-[#E6DEF2] bg-white p-4 shadow-[0_10px_30px_rgba(111,78,156,0.08)]"
              >
                <div className="h-[320px] w-full rounded-[6px] bg-[#F3EEFA]" />
                <div className="mt-5 h-3 w-24 rounded bg-[#F3EEFA]" />
                <div className="mt-3 h-6 w-2/3 rounded bg-[#F3EEFA]" />
                <div className="mt-3 h-4 w-full rounded bg-[#F3EEFA]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-[6px] border border-[#E6DEF2] bg-[#F3EEFA]/55 p-14 text-center">
            <Sparkles size={24} className="mx-auto text-[#6F4E9C]" />
            <p
              className="mt-3 text-xl font-bold tracking-[-0.02em] text-[#2B2438]"
              style={{ fontFamily: headingFont }}
            >
              {t.emptyTitle}
            </p>
            <p className="mt-1.5 text-sm text-[#5E5870]">{t.emptySub}</p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-[8px] bg-[#6F4E9C] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E3F89] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tpl, index) => (
              <motion.article
                key={tpl.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.4, delay: Math.min(index * 0.05, 0.2) }
                }
                className={`group flex flex-col rounded-[6px] border border-[#E6DEF2] bg-white p-4 shadow-[0_10px_28px_rgba(111,78,156,0.08)] transition ${
                  prefersReduced
                    ? ""
                    : "duration-300 hover:-translate-y-1 hover:border-[#6F4E9C]/45 hover:shadow-[0_18px_40px_rgba(111,78,156,0.16)]"
                }`}
              >
                {/* Top: 320px Cover Area (Links directly to Interactive Demo if available) */}
                {INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                  <Link
                    to={INTERACTIVE_DEMO_ROUTES[tpl.slug]}
                    aria-label={`${t.interactiveDemo} ${tpl.name}`}
                    className="relative block h-[320px] w-full overflow-hidden rounded-[6px] border border-[#E6DEF2] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
                    style={{ backgroundColor: tpl.colors.primary }}
                  >
                    {tpl.thumbnail ? (
                      <>
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          loading="lazy"
                          className={`h-full w-full object-cover ${
                            prefersReduced
                              ? ""
                              : "transition-transform duration-500 group-hover:scale-105"
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B2438]/75 via-transparent to-black/15" />
                        <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-[6px] border border-white/25 bg-[#2B2438]/65 px-3.5 py-2.5 text-center backdrop-blur-xs">
                          <p
                            className="text-base font-bold text-white"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#E6DEF2]">
                            {tpl.name}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div
                        className="flex h-full flex-col items-center justify-between p-6 text-center text-white"
                        style={{ backgroundColor: tpl.colors.primary }}
                      >
                        <span
                          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: tpl.colors.accent }}
                        >
                          {tpl.category}
                        </span>
                        <div
                          className="w-full border-y py-6"
                          style={{ borderColor: tpl.colors.accent }}
                        >
                          <p
                            className="text-2xl font-bold text-white"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="mt-1.5 text-xs text-white/85">{tpl.name}</p>
                        </div>
                        <p className="text-xs text-white/90">Sunday, 20 December 2026</p>
                      </div>
                    )}

                    {tpl.popular && (
                      <span className="absolute left-3 top-3 rounded-[6px] bg-[#BA9C68] px-3 py-1 text-xs font-bold text-[#2B2438] shadow-xs">
                        {t.mostPopular}
                      </span>
                    )}

                    <span
                      className={`absolute right-3 top-3 rounded-[6px] px-3 py-1 text-xs font-bold shadow-xs ${
                        tpl.isFree
                          ? "bg-[#BA9C68] text-[#2B2438]"
                          : "bg-[#6F4E9C] text-white"
                      }`}
                    >
                      {tpl.priceLabel}
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    aria-label={`${t.interactiveDemo} ${tpl.name}`}
                    className="relative h-[320px] w-full overflow-hidden rounded-[6px] border border-[#E6DEF2] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
                    style={{ backgroundColor: tpl.colors.primary }}
                  >
                    {tpl.thumbnail ? (
                      <>
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          loading="lazy"
                          className={`h-full w-full object-cover ${
                            prefersReduced
                              ? ""
                              : "transition-transform duration-500 group-hover:scale-105"
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B2438]/75 via-transparent to-black/15" />
                        <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-[6px] border border-white/25 bg-[#2B2438]/65 px-3.5 py-2.5 text-center backdrop-blur-xs">
                          <p
                            className="text-base font-bold text-white"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#E6DEF2]">
                            {tpl.name}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div
                        className="flex h-full flex-col items-center justify-between p-6 text-center text-white"
                        style={{ backgroundColor: tpl.colors.primary }}
                      >
                        <span
                          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: tpl.colors.accent }}
                        >
                          {tpl.category}
                        </span>
                        <div
                          className="w-full border-y py-6"
                          style={{ borderColor: tpl.colors.accent }}
                        >
                          <p
                            className="text-2xl font-bold text-white"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="mt-1.5 text-xs text-white/85">{tpl.name}</p>
                        </div>
                        <p className="text-xs text-white/90">Sunday, 20 December 2026</p>
                      </div>
                    )}

                    {tpl.popular && (
                      <span className="absolute left-3 top-3 rounded-[6px] bg-[#BA9C68] px-3 py-1 text-xs font-bold text-[#2B2438] shadow-xs">
                        {t.mostPopular}
                      </span>
                    )}

                    <span
                      className={`absolute right-3 top-3 rounded-[6px] px-3 py-1 text-xs font-bold shadow-xs ${
                        tpl.isFree
                          ? "bg-[#BA9C68] text-[#2B2438]"
                          : "bg-[#6F4E9C] text-white"
                      }`}
                    >
                      {tpl.priceLabel}
                    </span>
                  </button>
                )}

                {/* Body */}
                <div className="flex flex-1 flex-col pt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6F4E9C]">
                    {tpl.category}
                  </p>
                  <h2
                    className="mt-1.5 text-xl font-bold tracking-[-0.02em] text-[#2B2438]"
                    style={{ fontFamily: headingFont }}
                  >
                    {tpl.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5E5870]">
                    {tpl.description}
                  </p>

                  {/* Two Buttons Pinned to Bottom: Demo + Use Template */}
                  <div className="mt-auto flex items-center gap-3 pt-6">
                    {INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                      <Link
                        to={INTERACTIVE_DEMO_ROUTES[tpl.slug]}
                        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[8px] border border-[#6F4E9C] bg-white px-4 py-2.5 text-sm font-semibold text-[#6F4E9C] transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={15} />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(tpl)}
                        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[8px] border border-[#6F4E9C] bg-white px-4 py-2.5 text-sm font-semibold text-[#6F4E9C] transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={15} />
                      </button>
                    )}
                    <Link
                      to={user ? "/dashboard" : "/register"}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-[#6F4E9C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E3F89] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C] focus-visible:ring-offset-2"
                    >
                      <span>{t.useTemplate}</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      {/* Mobile-Frame Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2438]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewTemplate.name} preview`}
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-[420px] rounded-[8px] border border-[#E6DEF2] bg-white p-5 shadow-[0_24px_60px_rgba(43,36,56,0.28)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3
                  className="text-xl font-bold tracking-[-0.02em] text-[#2B2438]"
                  style={{ fontFamily: headingFont }}
                >
                  {previewTemplate.name}
                </h3>
                <p className="text-xs font-semibold text-[#6F4E9C]">
                  {previewTemplate.category} · {previewTemplate.priceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="grid min-h-[44px] min-w-[44px] place-items-center rounded-[8px] border border-[#E6DEF2] bg-[#F3EEFA] text-[#2B2438] transition hover:border-[#6F4E9C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C]"
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mobile Frame */}
            <div className="mx-auto overflow-hidden rounded-[1.75rem] border-4 border-[#2B2438] bg-white shadow-lg">
              <div className="flex justify-center bg-[#2B2438] py-2">
                <span className="h-1.5 w-14 rounded-full bg-white/30" />
              </div>
              <div className="max-h-[60vh] overflow-y-auto">
                {previewTemplate.slug === "emerald-palace" ? (
                  <EmeraldPalaceTemplate
                    embedded
                    data={sampleEmeraldPalaceData}
                    defaultLanguage={language}
                    showCountdown
                    showGallery
                    showRsvp
                  />
                ) : previewTemplate.slug === "royal-angkor" ? (
                  <RoyalAngkorTemplate
                    embedded
                    data={sampleRoyalAngkorData}
                    defaultLanguage={language}
                    showGallery
                    showRsvp
                  />
                ) : previewTemplate.slug === "royal-lavender" ? (
                  <RoyalLavenderTemplate
                    embedded
                    data={sampleRoyalLavenderData}
                    defaultLanguage={language}
                    showCountdown
                    showGallery
                    showRsvp
                  />
                ) : previewTemplate.slug === "scratch-of-love" ? (
                  <ScratchOfLoveTemplate
                    embedded
                    data={sampleScratchOfLoveData}
                    defaultLanguage={language}
                    showCountdown
                    showGallery
                    showRsvp
                  />
                ) : previewTemplate.slug === "wedding-trifold-card" ? (
                  <TrifoldCardTemplate
                    embedded
                    data={sampleTrifoldCardData}
                    defaultLanguage={language}
                    showCountdown
                    showGallery
                    showRsvp
                  />
                ) : (
                  <InvitationRenderer
                    event={{
                      title:
                        language === "km"
                          ? "ពិធីមង្គលការ សុខា និង តារា"
                          : "Sokha & Dara Wedding",
                      titleKm: "ពិធីមង្គលការ សុខា និង តារា",
                      hostNames: "Sokha & Dara",
                      eventDate: "2026-12-20T17:00:00.000Z",
                      startTime: "05:00 PM",
                      endTime: "09:30 PM",
                      venueName: "Koh Pich Grand Ballroom",
                      venueAddress: "Building A, Koh Pich, Phnom Penh, Cambodia",
                      description:
                        "With joyful hearts, our families warmly invite you to celebrate our special day.",
                      descriptionKm:
                        "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសទាំងអស់ចូលរួមក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។",
                    }}
                    template={previewTemplate}
                    theme={{
                      primaryColor: previewTemplate.colors.primary,
                      accentColor: previewTemplate.colors.accent,
                      fontFamily: previewTemplate.fontFamily || "Playfair Display",
                    }}
                    customData={{
                      coupleEn: "Sokha & Dara",
                      coupleKm: "សុខា និង តារា",
                      groomNameEn: "Dara",
                      groomNameKm: "តារា",
                      brideNameEn: "Sokha",
                      brideNameKm: "សុខា",
                      groomParentsEn: "Mr. Chan Rotha & Mrs. Meas Sophea",
                      groomParentsKm: "លោក ចាន់ រដ្ឋា និង លោកស្រី មាស សុភា",
                      brideParentsEn: "Mr. Kim Vuthy & Mrs. Pich Kunthea",
                      brideParentsKm: "លោក គីម វុទ្ធី និង លោកស្រី ពេជ្រ គន្ធា",
                      greetingEn:
                        "Together with our families, we joyfully invite you to share in our wedding ceremony and evening reception.",
                      greetingKm:
                        "ដោយមានការអនុញ្ញាតពីមាតាបិតាទាំងសងខាង យើងខ្ញុំសូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមក្នុងថ្ងៃមង្គលការរបស់យើងខ្ញុំ។",
                      dressCode: "Traditional Khmer Silk / Formal Evening Attire",
                      coverImageUrl: previewTemplate.thumbnail || "",
                      agenda: [
                        { time: "07:00 AM", title: "Morning Procession (ហែជំនូន)" },
                        { time: "09:30 AM", title: "Blessing Ceremony (កាត់សក់បង្កក់សិរី)" },
                        { time: "05:30 PM", title: "Evening Banquet (ពិសាភោជនាហារ)" },
                      ],
                    }}
                    galleryMedia={
                      getTemplateSampleMedia(previewTemplate.slug)?.gallery || []
                    }
                    wishes={[
                      {
                        id: "demo-w1",
                        guestName: "សុវណ្ណ និង មាលា",
                        message: "សូមជូនពរគូស្វាមីភរិយាថ្មី មានសុភមង្គលជារៀងរហូត!",
                      },
                      {
                        id: "demo-w2",
                        guestName: "Piseth & Chanthy",
                        message: "Wishing you a lifetime of love and happiness!",
                      },
                    ]}
                    enabledSections={{
                      countdown: true,
                      agenda: true,
                      dressCode: true,
                      gallery: true,
                      map: true,
                      rsvp: true,
                      khqr: false,
                    }}
                    language={language}
                    previewMode
                  />
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              {(previewTemplate.slug === "royal-lavender" ||
                previewTemplate.slug === "lavender-promise" ||
                previewTemplate.slug === "emerald-palace" ||
                previewTemplate.slug === "royal-angkor" ||
                previewTemplate.slug === "scratch-of-love" ||
                previewTemplate.slug === "wedding-trifold-card") && (
                <Link
                  to={
                    previewTemplate.slug === "emerald-palace"
                      ? "/templates/emerald-palace"
                      : previewTemplate.slug === "royal-angkor"
                        ? "/templates/royal-angkor"
                        : previewTemplate.slug === "scratch-of-love"
                          ? "/templates/scratch-of-love"
                          : previewTemplate.slug === "wedding-trifold-card"
                            ? "/templates/wedding-trifold-card"
                            : "/templates/royal-lavender"
                  }
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-[8px] border border-[#6F4E9C] bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#6F4E9C] transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C]"
                >
                  {t.interactiveDemo}
                </Link>
              )}
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-[8px] bg-[#6F4E9C] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#5E3F89] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F4E9C]"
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
