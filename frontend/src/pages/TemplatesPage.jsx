import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import InvitationRenderer from "../components/invitation/InvitationRenderer";
import PublicFooter from "../components/layout/PublicFooter";
import PublicNavbar from "../components/layout/PublicNavbar";
import TemplatesHeroBanner from "../components/templates/TemplatesHeroBanner";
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
import {
  getTemplateSampleMedia,
  TEMPLATE_COVERS_BY_SLUG as fallbackCoverBySlug,
} from "../utils/templateSampleMedia";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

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
    coverImageUrl: fallbackCoverBySlug["emerald-palace"],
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
    coverImageUrl: fallbackCoverBySlug["royal-angkor"],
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
    coverImageUrl: fallbackCoverBySlug["scratch-of-love"],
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
    coverImageUrl: fallbackCoverBySlug["royal-angkor"],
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
    coverImageUrl: fallbackCoverBySlug["royal-lavender"],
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
    coverImageUrl: fallbackCoverBySlug["royal-lavender"],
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
    coverImageUrl: fallbackCoverBySlug["royal-angkor"],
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
    coverImageUrl: fallbackCoverBySlug["scratch-of-love"],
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
    useTemplate: "Use",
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
    useTemplate: "Use",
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
  const initialCategory = searchParams.get("event") || searchParams.get("category") || "all";
  const [rawTemplates, setRawTemplates] = useState(FALLBACK_TEMPLATES);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [tplRes, catRes, evtRes] = await Promise.all([
          apiRequest("/templates"),
          apiRequest("/templates/categories"),
          apiRequest("/event-types").catch(() => ({ data: [] })),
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
        setEventTypes(Array.isArray(evtRes?.data) ? evtRes.data : []);
      } catch {
        if (active) {
          setRawTemplates(FALLBACK_TEMPLATES);
          setCategories(DEFAULT_CATEGORIES);
          setEventTypes([]);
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

  const useEventFilters = eventTypes.length > 0;
  const filterItems = useMemo(() => {
    if (useEventFilters) {
      return eventTypes.map((et) => ({
        id: et.id,
        slug: et.slug,
        name: language === "km" && et.nameKm ? et.nameKm : et.nameEn,
        rawNameEn: et.nameEn,
      }));
    }
    return categories;
  }, [useEventFilters, eventTypes, categories, language]);

  // Unified normalized templates array
  const templates = useMemo(() => {
    return rawTemplates.map((tpl) => {
      const styleName = tpl.templateCategory?.name || tpl.category || "Luxury";
      const assignedEvents = Array.isArray(tpl.eventTypes) ? tpl.eventTypes : [];
      const primaryEventLabel = assignedEvents[0]
        ? language === "km" && assignedEvents[0].nameKm
          ? assignedEvents[0].nameKm
          : assignedEvents[0].nameEn
        : "";
      const priceValue = tpl.isPremium ? Number(tpl.price || 18) : 0;
      return {
        ...tpl,
        name: tpl.name,
        category: primaryEventLabel || styleName,
        styleCategory: styleName,
        eventTypes: assignedEvents,
        categoryId: tpl.categoryId || tpl.templateCategory?.id || "",
        categorySlug:
          tpl.templateCategory?.slug || styleName.toLowerCase().replace(/\s+/g, "-"),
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
  }, [rawTemplates, t.free, language]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return templates;
    const target = selectedCategory.toLowerCase();
    return templates.filter((tpl) => {
      if (useEventFilters) {
        return tpl.eventTypes.some(
          (et) =>
            et.id === selectedCategory ||
            String(et.slug || "").toLowerCase() === target ||
            String(et.nameEn || "").toLowerCase() === target
        );
      }
      return (
        tpl.categoryId === selectedCategory ||
        tpl.categorySlug === target ||
        tpl.styleCategory.toLowerCase() === target ||
        tpl.category.toLowerCase() === target
      );
    });
  }, [templates, selectedCategory, useEventFilters]);

  const headingFont = 'var(--font-display)';
  const bodyFont = 'var(--font-sans)';

  return (
    <div className="min-h-screen bg-white text-[var(--color-text)]" style={{ fontFamily: bodyFont }}>
      <PublicNavbar />

      <TemplatesHeroBanner
        language={language}
        onExplore={() => {
          document.getElementById("catalog-grid")?.scrollIntoView({ behavior: "smooth" });
        }}
        onDiscover={() => {
          document.getElementById("catalog-filters")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Filter Chips + Live Count */}
        <div
          id="catalog-filters"
          className="scroll-mt-24 flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div
            className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Filter templates by category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                selectedCategory === "all"
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-text)]"
              }`}
            >
              {t.allCategories}
            </button>
            {filterItems.map((cat) => {
              const isActive =
                selectedCategory === cat.id ||
                selectedCategory === cat.slug ||
                selectedCategory === cat.name ||
                (cat.rawNameEn && selectedCategory === cat.rawNameEn);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "bg-[var(--color-primary)] text-white"
                      : "border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-text)]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <p className="shrink-0 text-xs font-semibold text-[var(--color-text-muted)] sm:text-sm">
            {t.countLabel(filtered.length)}
          </p>
        </div>

        {/* Responsive Grid (1 / 2 / 3 columns) */}
        {loading ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-lg border border-[var(--color-border)] bg-white p-2 sm:p-3"
              >
                <div className="aspect-[4/5] w-full rounded-md bg-[var(--color-soft-lavender)]" />
                <div className="mt-3 h-2.5 w-20 bg-[var(--color-soft-lavender)]" />
                <div className="mt-2 h-5 w-2/3 bg-[var(--color-soft-lavender)]" />
                <div className="mt-2 h-3.5 w-full bg-[var(--color-soft-lavender)]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-7 border border-[var(--color-border)] bg-white p-10 text-center sm:mt-10 sm:p-14">
            <Sparkles size={24} className="mx-auto text-[var(--color-accent)]" />
            <p
              className="mt-3 text-xl font-medium text-[var(--color-text)]"
              style={{ fontFamily: headingFont }}
            >
              {t.emptyTitle}
            </p>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">{t.emptySub}</p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--color-primary-dark)]"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div
            id="catalog-grid"
            className="mt-6 scroll-mt-24 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4"
          >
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
                className={`group flex flex-col rounded-lg border border-[var(--color-border)] bg-white p-2 transition sm:p-3 ${
                  prefersReduced
                    ? ""
                    : "duration-300 hover:border-[var(--color-primary)]/40 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)]"
                }`}
              >
                {/* Top: Responsive Cover Area (Links directly to Interactive Demo if available) */}
                {INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                  <Link
                    to={INTERACTIVE_DEMO_ROUTES[tpl.slug]}
                    aria-label={`${t.interactiveDemo} ${tpl.name}`}
                    className="relative block aspect-[4/5] w-full overflow-hidden border border-[var(--color-border)] text-left"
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
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191919]/80 via-transparent to-black/10" />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 text-center sm:p-4">
                          <p
                            className="truncate text-xs font-bold text-white drop-shadow sm:text-base"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 sm:text-[10px] sm:tracking-[0.18em]">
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
                      <span className="absolute left-2 top-2 rounded-sm bg-[var(--color-primary)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.12em]">
                        {t.mostPopular}
                      </span>
                    )}

                    <span
                      className={`absolute right-2 top-2 rounded-sm px-2 py-0.5 text-[10px] font-bold sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs ${
                        tpl.isFree
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[#191919] text-white"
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
                    className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--color-border)] text-left"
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
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191919]/80 via-transparent to-black/10" />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 text-center sm:p-4">
                          <p
                            className="truncate text-xs font-bold text-white drop-shadow sm:text-base"
                            style={{ fontFamily: headingFont }}
                          >
                            Sokha &amp; Dara
                          </p>
                          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 sm:text-[10px] sm:tracking-[0.18em]">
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
                      <span className="absolute left-2 top-2 rounded-sm bg-[var(--color-primary)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.12em]">
                        {t.mostPopular}
                      </span>
                    )}

                    <span
                      className={`absolute right-2 top-2 rounded-sm px-2 py-0.5 text-[10px] font-bold sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs ${
                        tpl.isFree
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[#191919] text-white"
                      }`}
                    >
                      {tpl.priceLabel}
                    </span>
                  </button>
                )}

                {/* Body */}
                <div className="flex flex-1 flex-col pt-3.5">
                  <p className="truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)] sm:text-[10px]">
                    {tpl.category}
                  </p>
                  <h2
                    className="mt-0.5 truncate text-[13px] font-bold text-[var(--color-text)] sm:mt-1 sm:text-[17px]"
                    style={{ fontFamily: headingFont }}
                  >
                    {tpl.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 hidden text-xs leading-relaxed text-[var(--color-text-muted)] sm:mt-1.5 sm:block">
                    {tpl.description}
                  </p>

                  {/* Two Buttons Pinned to Bottom: Demo + Use Template */}
                  <div className="mt-auto flex items-center gap-1.5 pt-2.5 sm:gap-2 sm:pt-4">
                    {INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                      <Link
                        to={INTERACTIVE_DEMO_ROUTES[tpl.slug]}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 py-1.5 text-[11px] font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:min-h-[38px] sm:px-2.5"
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={12} className="sm:size-[13px]" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(tpl)}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 py-1.5 text-[11px] font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:min-h-[38px] sm:px-2.5"
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={12} className="sm:size-[13px]" />
                      </button>
                    )}
                    <Link
                      to={user ? "/dashboard" : "/register"}
                      className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-md bg-[var(--color-primary)] px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:min-h-[38px] sm:px-2.5"
                    >
                      <span>{t.useTemplate}</span>
                      <ArrowRight size={12} className="sm:size-[13px]" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewTemplate.name} preview`}
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-[420px] rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
              <div>
                <h3
                  className="text-xl font-bold text-[var(--color-text)]"
                  style={{ fontFamily: headingFont }}
                >
                  {previewTemplate.name}
                </h3>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                  {previewTemplate.category} · {previewTemplate.priceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="grid size-10 place-items-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>

            {/* Mobile Frame */}
            <div className="mx-auto mt-4 overflow-hidden rounded-[1.75rem] border-4 border-[#191919] bg-white shadow-lg">
              <div className="flex justify-center bg-[#191919] py-2">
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
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-[var(--color-primary)] bg-white px-4 py-2 text-center text-xs font-semibold tracking-wide text-[var(--color-primary)] transition hover:bg-[var(--color-background)]"
                >
                  {t.interactiveDemo}
                </Link>
              )}
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center bg-[var(--color-primary)] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white transition hover:bg-[var(--color-primary-dark)]"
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
