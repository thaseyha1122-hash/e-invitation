import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ArrowUpDown, Search, Share2, Sparkles, Wand2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import heroBg from "../assets/hero-editorial.jpg";
import InvitationRenderer from "../components/invitation/InvitationRenderer";
import PublicFooter from "../components/layout/PublicFooter";
import DemoEventPickerModal from "../components/templates/DemoEventPickerModal";
import TemplateEventTypesBadge from "../components/templates/TemplateEventTypesBadge";
import GreetingCardPreview from "../components/newyear/GreetingCardPreview";
import { NEW_YEAR_TEMPLATES } from "../config/newYear2027";
import PublicNavbar from "../components/layout/PublicNavbar";
import FilterSelect from "../components/ui/FilterSelect";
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

const TEMPLATE_DESCRIPTIONS_KM = {
  "emerald-palace":
    "ដំណើរសំបុត្រអញ្ជើញបែបរាជវាំងខ្មែរពណ៌បៃតងត្បូងមរកត និងមាសចាស់ ជាមួយក្បាច់ខ្មែរ អក្សរខ្មែរ-អង់គ្លេស និងសារជូនពរភ្ញៀវ។",
  "royal-angkor":
    "សំបុត្រអញ្ជើញបើកទ្វាររាជវាំងអង្គរ 3D ពណ៌ឈាមជ្រូក និងមាសរាជវង្ស ជាមួយក្បាច់ចម្លាក់ប្រពៃណីខ្មែរ។",
  "scratch-of-love":
    "សំបុត្រអញ្ជើញកោសសន្លឹកមាសដើម្បីបង្ហាញកាលបរិច្ឆេទ ពណ៌ផ្កាឈូកស្រទន់ និងមាស ជាមួយភាសាខ្មែរ និងអង់គ្លេសពេញលេញ។",
  "wedding-trifold-card":
    "កាតអញ្ជើញបត់បីសន្លឹកបែបប្រពៃណី ក្រដាសពណ៌បៃតងស្រាល និងអក្សរមាស ជាមួយរាប់ថយក្រោយ និងកម្មវិធីពិធី។",
  "royal-lavender":
    "សំបុត្រអញ្ជើញរ៉ូមែនទិកផ្កាឡាវេនឌ័រ ជាមួយការរាប់ថយក្រោយផ្ទាល់ កម្មវិធីពីរភាសា និងការឆ្លើយតប RSVP។",
  "lavender-promise":
    "ប្លង់ទំនើបសាមញ្ញស្អាត សម្រាប់ពិធីមង្គលការ ភ្ជាប់ពាក្យ និងកម្មវិធីជួបជុំតូចៗបែបកម្ពុជា។",
  "khmer-heritage":
    "សំបុត្រអញ្ជើញមង្គលការបែបប្រពៃណីខ្មែរ លើកតម្កើងកាលវិភាគពិធី ពរជ័យគ្រួសារ និងអក្សរសិល្ប៍ខ្មែរ។",
  "golden-hour":
    "ប្លង់មាសស្រទន់បែបទស្សនាវដ្តី សម្រាប់ពិធីជប់លៀងប្រណិត ពិធីរាត្រីសមោសរ និងខួបអាពាហ៍ពិពាហ៍។",
};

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
  const [rawTemplates, setRawTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [lightboxTemplate, setLightboxTemplate] = useState(null);
  const [demoPickerTemplate, setDemoPickerTemplate] = useState(null);

  useEffect(() => {
    if (!lightboxTemplate) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxTemplate(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxTemplate]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [tplRes, catRes, evtRes] = await Promise.all([
        apiRequest("/templates"),
        apiRequest("/templates/categories").catch(() => ({ data: [] })),
        apiRequest("/events/types").catch(() => ({ data: [] })),
      ]);
      const apiList = Array.isArray(tplRes?.data) ? tplRes.data : [];
      setRawTemplates(apiList);
      setCategories(Array.isArray(catRes?.data) ? catRes.data : []);
      setEventTypes(Array.isArray(evtRes?.data) ? evtRes.data : []);
    } catch (err) {
      setLoadError(err.message || "Unable to load templates right now.");
      setRawTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const useEventFilters = eventTypes.length > 0;
  const filterItems = useMemo(() => {
    const base = useEventFilters
      ? eventTypes.map((et) => ({
          id: et.id,
          slug: et.slug,
          name: language === "km" && et.nameKm ? et.nameKm : et.nameEn,
          rawNameEn: et.nameEn,
        }))
      : categories;
    const hasWish = base.some(
      (item) => String(item.slug || "").toLowerCase() === "new-year-wish"
    );
    if (hasWish) return base;
    return [
      ...base,
      {
        id: "new-year-wish",
        slug: "new-year-wish",
        name: language === "km" ? "ឆ្នាំថ្មី / សារជូនពរ" : "New Year / Wishes",
        rawNameEn: "New Year / Wishes",
      },
    ];
  }, [useEventFilters, eventTypes, categories, language]);

  // Unified normalized templates array (+ free New Year 2027 greeting wish templates)
  const templates = useMemo(() => {
    const mappedInvitations = rawTemplates.map((tpl) => {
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
          language === "km"
            ? tpl.descriptionKm ||
              TEMPLATE_DESCRIPTIONS_KM[tpl.slug] ||
              "សំបុត្រអញ្ជើញឌីជីថលរចនាឡើងយ៉ាងប្រណិត គាំទ្រភាសាខ្មែរ និងអង់គ្លេស មានការរាប់ថយក្រោយ និង RSVP។"
            : tpl.description ||
              "Thoughtfully crafted digital invitation with Khmer and English support, live countdown, and RSVP.",
        colors: {
          primary: tpl.previewColor || "#6F4E9C",
          accent: tpl.accentColor || "#BA9C68",
        },
        thumbnail: tpl.coverImageUrl || fallbackCoverBySlug[tpl.slug] || "",
        popular: Boolean(tpl.popular || tpl.slug === "emerald-palace"),
      };
    });

    const wishEventType = {
      id: "new-year-wish",
      slug: "new-year-wish",
      nameEn: "New Year / Wishes",
      nameKm: "ឆ្នាំថ្មី / សារជូនពរ",
    };

    const existingSlugs = new Set(mappedInvitations.map((t) => t.slug));
    const greetingTemplates = NEW_YEAR_TEMPLATES.filter(
      (tpl) => !existingSlugs.has(`ny2027-${tpl.id}`)
    ).map((tpl) => ({
      id: `ny2027-${tpl.id}`,
      slug: `ny2027-${tpl.id}`,
      greetingId: tpl.id,
      isGreetingTemplate: true,
      name: language === "km" ? tpl.nameKm : tpl.name,
      category: language === "km" ? wishEventType.nameKm : wishEventType.nameEn,
      styleCategory: "Greeting Wish",
      eventTypes: [wishEventType],
      categoryId: "new-year-wish",
      categorySlug: "new-year-wish",
      price: 0,
      isFree: true,
      priceLabel: t.free,
      description: language === "km" ? tpl.descriptionKm : tpl.description,
      colors: {
        primary: tpl.theme.accent,
        accent: tpl.theme.accent,
      },
      thumbnail: "",
      popular: tpl.id === "royal-gold",
    }));

    return [...mappedInvitations, ...greetingTemplates];
  }, [rawTemplates, t.free, language]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const cat of filterItems) {
      const target = String(cat.slug || "").toLowerCase();
      const count = templates.filter((tpl) => {
        if (useEventFilters) {
          return tpl.eventTypes.some(
            (et) =>
              et.id === cat.id ||
              String(et.slug || "").toLowerCase() === target ||
              String(et.nameEn || "").toLowerCase() === String(cat.rawNameEn || "").toLowerCase()
          );
        }
        return (
          tpl.categoryId === cat.id ||
          tpl.categorySlug === target ||
          tpl.styleCategory.toLowerCase() === String(cat.name || "").toLowerCase()
        );
      }).length;
      counts.set(cat.id, count);
    }
    return counts;
  }, [filterItems, templates, useEventFilters]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = templates.filter((tpl) => {
      if (tierFilter === "free" && !tpl.isFree) return false;
      if (tierFilter === "premium" && tpl.isFree) return false;

      if (selectedCategory !== "all") {
        const target = selectedCategory.toLowerCase();
        const matchesCat = useEventFilters
          ? tpl.eventTypes.some(
              (et) =>
                et.id === selectedCategory ||
                String(et.slug || "").toLowerCase() === target ||
                String(et.nameEn || "").toLowerCase() === target
            )
          : tpl.categoryId === selectedCategory ||
            tpl.categorySlug === target ||
            tpl.styleCategory.toLowerCase() === target ||
            tpl.category.toLowerCase() === target;
        if (!matchesCat) return false;
      }

      if (q) {
        const hitName = (tpl.name || "").toLowerCase().includes(q);
        const hitDesc = (tpl.description || "").toLowerCase().includes(q);
        const hitCat = (tpl.category || "").toLowerCase().includes(q);
        if (!hitName && !hitDesc && !hitCat) return false;
      }
      return true;
    });

    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return [...list].sort((a, b) => Number(b.popular) - Number(a.popular));
  }, [templates, selectedCategory, useEventFilters, tierFilter, searchQuery, sortBy]);

  const isKm = language === "km";
  const headingFont = 'var(--font-display)';
  const bodyFont = 'var(--font-sans)';

  const getUseTemplateUrl = (tpl) => {
    if (tpl?.isGreetingTemplate && tpl.greetingId) {
      return `/new-year-2027/create/${encodeURIComponent(tpl.greetingId)}`;
    }
    return user
      ? `/dashboard/events?template=${encodeURIComponent(tpl.id)}`
      : `/register?template=${encodeURIComponent(tpl.id)}`;
  };

  return (
    <div className="min-h-screen bg-white text-[var(--color-text)]" style={{ fontFamily: bodyFont }}>
      <PublicNavbar />

      {/* Modern Marketplace Hero */}
      <section className="relative overflow-hidden border-b border-[#EAECF0] bg-[#191919] text-white">
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#191919]/75 via-[#191919]/65 to-[#191919]/85"
        />
        <div className="relative mx-auto max-w-[1280px] px-3.5 py-10 text-center sm:px-5 sm:py-14 lg:px-6 lg:py-18">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#BE123C]/90 px-4 py-1.5 font-semibold text-white shadow-md ${
              isKm ? "text-[13.5px] leading-relaxed" : "text-xs"
            }`}
          >
            <Sparkles size={13} className="text-amber-300" />
            {isKm ? "បណ្តុំគំរូសំបុត្រអញ្ជើញឌីជីថល" : "Digital Invitation Marketplace"}
          </span>

          <h1
            className={`mx-auto mt-4 max-w-3xl font-bold tracking-tight text-white drop-shadow-sm ${
              isKm
                ? "text-3xl leading-[1.45] sm:text-4xl lg:text-5xl"
                : "text-3xl leading-[1.12] sm:text-5xl"
            }`}
            style={{ fontFamily: headingFont }}
          >
            {isKm
              ? "ស្វែងរកសំបុត្រអញ្ជើញដ៏ល្អឥតខ្ចោះសម្រាប់ថ្ងៃពិសេសរបស់អ្នក"
              : "Find the Perfect Invitation for Your Special Day"}
          </h1>

          <p
            className={`mx-auto mt-3 max-w-2xl text-white/85 ${
              isKm ? "text-base leading-relaxed" : "text-sm sm:text-base leading-relaxed"
            }`}
          >
            {isKm
              ? "ស្វែងរកគំរូសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាតសម្រាប់ពិធីមង្គលការ ភ្ជាប់ពាក្យ ខួបកំណើត និងកម្មវិធីពិសេសផ្សេងៗ។"
              : "Explore beautiful digital invitations for weddings, engagements, birthdays, and other special occasions."}
          </p>

          <div className="mx-auto mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isKm ? "ស្វែងរកឈ្មោះគំរូ..." : "Search templates..."}
                className="h-12 w-full rounded-xl border border-white/20 bg-white pl-11 pr-9 text-sm text-[#191919] shadow-lg outline-none transition focus:border-[#E52D43] focus:ring-2 focus:ring-[#E52D43]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#191919]"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                document.getElementById("catalog-filters")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-6 text-sm font-semibold text-white shadow-[0_4px_18px_rgba(229,45,67,0.45)] transition hover:bg-[#C91F35]"
            >
              <span>{isKm ? "រុករកគំរូ" : "Explore Templates"}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1280px] px-3 py-5 sm:px-5 sm:py-8 lg:px-6 lg:py-10">
        {/* Event Category Tabs + Tier & Sort Controls */}
        <div
          id="catalog-filters"
          className="scroll-mt-24 space-y-2.5 border-b border-[var(--color-border)] pb-4"
        >
          <div
            className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Filter templates by event category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-semibold transition ${
                isKm ? "text-[14px] leading-relaxed" : "text-xs sm:text-sm"
              } ${
                selectedCategory === "all"
                  ? "bg-[#E52D43] text-white shadow-xs"
                  : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
              }`}
            >
              {isKm ? "គំរូទាំងអស់" : "All Templates"}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                  selectedCategory === "all" ? "bg-white/25 text-white" : "bg-[#F2F4F7] text-[#667085]"
                }`}
              >
                {templates.length}
              </span>
            </button>
            {filterItems.map((cat) => {
              const isActive =
                selectedCategory === cat.id ||
                selectedCategory === cat.slug ||
                selectedCategory === cat.name ||
                (cat.rawNameEn && selectedCategory === cat.rawNameEn);
              const count = categoryCounts.get(cat.id) ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-semibold transition ${
                    isKm ? "text-[14px] leading-relaxed" : "text-xs sm:text-sm"
                  } ${
                    isActive
                      ? "bg-[#E52D43] text-white shadow-xs"
                      : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
                  }`}
                >
                  {cat.name}
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                      isActive ? "bg-white/25 text-white" : "bg-[#F2F4F7] text-[#667085]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              className={`grid w-full grid-cols-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-1 font-semibold sm:inline-flex sm:w-auto ${
                isKm ? "text-[13.5px]" : "text-xs"
              }`}
            >
              {[
                { id: "all", label: isKm ? "ទាំងអស់" : "All" },
                { id: "free", label: isKm ? "ឥតគិតថ្លៃ" : "Free" },
                { id: "premium", label: isKm ? "ពិសេស" : "Premium" },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setTierFilter(tier.id)}
                  className={`rounded-lg px-3 py-2 text-center transition sm:py-1.5 ${
                    tierFilter === tier.id
                      ? "bg-[#E52D43] text-white shadow-xs"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>

            <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
              <FilterSelect
                value={sortBy}
                onChange={setSortBy}
                icon={ArrowUpDown}
                align="left"
                ariaLabel="Sort templates"
                options={[
                  { value: "popular", label: isKm ? "តម្រៀប៖ ពេញនិយម" : "Sort: Popular" },
                  { value: "newest", label: isKm ? "តម្រៀប៖ ថ្មីបំផុត" : "Sort: Newest" },
                ]}
              />
              <span
                className={`inline-flex shrink-0 items-center rounded-full bg-[#F7F8FA] px-3 py-1.5 font-semibold text-[#344054] ${
                  isKm ? "text-[13.5px]" : "text-xs"
                }`}
              >
                {isKm ? `${filtered.length} គំរូ` : t.countLabel(filtered.length)}
              </span>
            </div>
          </div>
        </div>

        {/* Error State */}
        {loadError && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadCatalog}
              className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              {isKm ? "សាកល្បងម្តងទៀត" : "Retry"}
            </button>
          </div>
        )}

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
            className="mt-4 scroll-mt-24 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-4"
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
                {/* Top: Responsive Cover Area — click image to view full photo */}
                {tpl.isGreetingTemplate ? (
                  <Link
                    to={getUseTemplateUrl(tpl)}
                    aria-label={`${tpl.name} — ${t.free}`}
                    className="relative block w-full text-left"
                  >
                    <GreetingCardPreview
                      templateId={tpl.greetingId}
                      language={language}
                      mode="compact"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-[#047857] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:right-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs">
                      {tpl.priceLabel}
                    </span>
                  </Link>
                ) : INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxTemplate(tpl)}
                    aria-label={`${isKm ? "មើលរូបភាពពេញ" : "View full photo"} ${tpl.name}`}
                    className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden border border-[var(--color-border)] text-left"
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
                      className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm sm:right-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs ${
                        tpl.isFree
                          ? "bg-[#047857] text-white"
                          : "bg-[#BE123C] text-white"
                      }`}
                    >
                      {tpl.priceLabel}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxTemplate(tpl)}
                    aria-label={`${isKm ? "មើលរូបភាពពេញ" : "View full photo"} ${tpl.name}`}
                    className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden border border-[var(--color-border)] text-left"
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
                      className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm sm:right-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs ${
                        tpl.isFree
                          ? "bg-[#047857] text-white"
                          : "bg-[#BE123C] text-white"
                      }`}
                    >
                      {tpl.priceLabel}
                    </span>
                  </button>
                )}

                {/* Body */}
                <div className="flex flex-1 flex-col pt-3.5">
                  {Array.isArray(tpl.eventTypes) && tpl.eventTypes.length > 0 ? (
                    <TemplateEventTypesBadge
                      eventTypes={tpl.eventTypes}
                      selectedCategory={selectedCategory}
                      isKm={isKm}
                      pillClassName={
                        isKm ? "text-[12px]" : "text-[10px] uppercase tracking-[0.06em]"
                      }
                      onSelectEventType={(et) => setSelectedCategory(et.id)}
                    />
                  ) : (
                    <p
                      className={`truncate font-semibold text-[var(--color-primary)] ${
                        isKm
                          ? "text-[13.5px] leading-relaxed"
                          : "text-[10px] uppercase tracking-[0.12em] sm:text-[11px]"
                      }`}
                    >
                      {tpl.category}
                    </p>
                  )}
                  <h2
                    className={`mt-0.5 truncate font-bold text-[var(--color-text)] sm:mt-1 ${
                      isKm ? "text-[15px] leading-snug sm:text-[17px]" : "text-[13px] sm:text-[17px]"
                    }`}
                    style={{ fontFamily: headingFont }}
                  >
                    {tpl.name}
                  </h2>
                  <p
                    className={`mt-1 line-clamp-2 hidden leading-relaxed text-[var(--color-text-muted)] sm:mt-1.5 sm:block ${
                      isKm ? "text-[13.5px]" : "text-xs"
                    }`}
                  >
                    {tpl.description}
                  </p>

                  {/* Two Buttons Pinned to Bottom: Demo + Use Template */}
                  <div className="mt-auto flex items-center gap-1.5 pt-2.5 sm:gap-2 sm:pt-4">
                    {Array.isArray(tpl.eventTypes) && tpl.eventTypes.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => setDemoPickerTemplate(tpl)}
                        className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 py-1.5 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:min-h-[40px] sm:px-2.5 ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={12} className="sm:size-[13px]" />
                      </button>
                    ) : INTERACTIVE_DEMO_ROUTES[tpl.slug] ? (
                      <Link
                        to={INTERACTIVE_DEMO_ROUTES[tpl.slug]}
                        className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 py-1.5 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:min-h-[40px] sm:px-2.5 ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={12} className="sm:size-[13px]" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(tpl)}
                        className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white px-2 py-1.5 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:min-h-[40px] sm:px-2.5 ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <span>{t.interactiveDemo}</span>
                        <ArrowUpRight size={12} className="sm:size-[13px]" />
                      </button>
                    )}
                    <Link
                      to={getUseTemplateUrl(tpl)}
                      className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-md bg-[var(--color-primary)] px-2 py-1.5 font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:min-h-[40px] sm:px-2.5 ${
                        isKm ? "text-[13px]" : "text-[11px]"
                      }`}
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

        {/* How It Works */}
        <section className="mt-10 border-t border-[#EAECF0] pt-8 sm:mt-14 sm:pt-10">
          <div className="text-center">
            <span
              className={`font-bold text-[#E52D43] ${
                isKm ? "text-[14px]" : "text-xs uppercase tracking-[0.16em]"
              }`}
            >
              {isKm ? "របៀបប្រើប្រាស់" : "How It Works"}
            </span>
            <h2
              className="mt-2 text-2xl font-bold text-[#191919] sm:text-3xl"
              style={{ fontFamily: headingFont }}
            >
              {isKm ? "បង្កើតសំបុត្រអញ្ជើញក្នុង ៣ ជំហាន" : "Create Your Invitation in 3 Easy Steps"}
            </h2>
          </div>

          <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
            {[
              {
                step: "01",
                icon: Sparkles,
                color: "#BE123C",
                title: isKm ? "ជ្រើសរើសគំរូ" : "Choose Your Template",
                desc: isKm
                  ? "ស្វែងរក និងជ្រើសរើសគំរូដែលត្រូវនឹងកម្មវិធីរបស់អ្នក។"
                  : "Browse and preview designs tailored to your celebration.",
              },
              {
                step: "02",
                icon: Wand2,
                color: "#1D4ED8",
                title: isKm ? "ប្ដូរតាមបំណង" : "Customize Your Invitation",
                desc: isKm
                  ? "បញ្ចូលឈ្មោះ កាលបរិច្ឆេទ ទីតាំង រូបថត និងកម្មវិធីជាភាសាខ្មែរ/អង់គ្លេស។"
                  : "Add names, schedule, venue map, and photos in Khmer or English.",
              },
              {
                step: "03",
                icon: Share2,
                color: "#047857",
                title: isKm ? "ចែករំលែកទៅភ្ញៀវ" : "Share With Your Guests",
                desc: isKm
                  ? "ផ្ញើតំណភ្ជាប់ផ្ទាល់ខ្លួន និងកូដ QR តាម Telegram ឬ Facebook។"
                  : "Send personal links and QR codes via Telegram, Facebook, or SMS.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] transition hover:border-[#E52D43]/40 sm:flex-col sm:gap-0 sm:p-5"
                >
                  <div className="flex shrink-0 items-center justify-between sm:w-full">
                    <span
                      style={{ backgroundColor: item.color }}
                      className="grid size-11 place-items-center rounded-xl text-white shadow-sm"
                    >
                      <Icon size={19} />
                    </span>
                    <span
                      style={{ color: item.color, backgroundColor: `${item.color}14` }}
                      className="hidden rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold sm:inline-flex"
                    >
                      {item.step}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 sm:mt-4">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ color: item.color, backgroundColor: `${item.color}14` }}
                        className="inline-flex rounded-full px-2 py-px font-display text-[11px] font-extrabold sm:hidden"
                      >
                        {item.step}
                      </span>
                      <h3
                        className={`font-bold text-[#191919] ${
                          isKm ? "text-[15.5px] leading-snug" : "text-base"
                        }`}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p
                      className={`mt-1 leading-relaxed text-[#667085] ${
                        isKm ? "text-[13.5px]" : "text-sm"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Call to Action */}
        <section className="mt-8 rounded-2xl bg-[#191919] px-5 py-8 text-center text-white sm:mt-10 sm:px-10 sm:py-12">
          <h2
            className="text-2xl font-bold sm:text-3xl"
            style={{ fontFamily: headingFont }}
          >
            {isKm ? "ត្រៀមខ្លួនបង្កើតសំបុត្រអញ្ជើញហើយឬនៅ?" : "Ready to Create Your Invitation?"}
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-white/75 sm:text-base">
            {isKm
              ? "ធ្វើឱ្យកម្មវិធីពិសេសរបស់អ្នកគួរឱ្យចងចាំជាមួយសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាត។"
              : "Make your special occasion memorable with a beautiful digital invitation."}
          </p>
          <Link
            to={user ? "/dashboard/events" : "/register"}
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-7 text-sm font-semibold text-white shadow-lg transition hover:bg-[#C91F35]"
          >
            <span>{isKm ? "បង្កើតសំបុត្រអញ្ជើញ" : "Create Your Invitation"}</span>
            <ArrowRight size={16} />
          </Link>
        </section>
      </main>

      {/* Full Photo Lightbox Modal */}
      {lightboxTemplate && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxTemplate.name} full photo`}
          onClick={() => setLightboxTemplate(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxTemplate(null)}
            aria-label="Close full photo"
            className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={20} />
          </button>

          <div
            className="flex max-h-[92vh] max-w-3xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxTemplate.thumbnail ? (
              <img
                src={lightboxTemplate.thumbnail}
                alt={lightboxTemplate.name}
                className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            ) : (
              <div
                className="flex h-80 w-64 items-center justify-center rounded-xl p-6 text-center text-white"
                style={{ backgroundColor: lightboxTemplate.colors.primary }}
              >
                <p className="text-xl font-bold">{lightboxTemplate.name}</p>
              </div>
            )}

            <div className="flex flex-col items-center gap-2 text-center text-white">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <p className="text-sm font-bold sm:text-base">{lightboxTemplate.name}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    lightboxTemplate.isFree ? "bg-[#047857] text-white" : "bg-[#BE123C] text-white"
                  }`}
                >
                  {lightboxTemplate.priceLabel}
                </span>
              </div>
              {Array.isArray(lightboxTemplate.eventTypes) && lightboxTemplate.eventTypes.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className={`text-white/70 ${isKm ? "text-[12.5px]" : "text-xs"}`}>
                    {isKm ? "ប្រើបានសម្រាប់៖" : "Available for:"}
                  </span>
                  {lightboxTemplate.eventTypes.map((et, idx) => {
                    const colors = [
                      "bg-[#BE123C] hover:bg-[#9F1239]",
                      "bg-[#047857] hover:bg-[#065F46]",
                      "bg-[#1D4ED8] hover:bg-[#1E40AF]",
                      "bg-[#7E22CE] hover:bg-[#6B21A8]",
                      "bg-[#C2410C] hover:bg-[#9A3412]",
                      "bg-[#334155] hover:bg-[#1E293B]",
                    ];
                    const route = INTERACTIVE_DEMO_ROUTES[lightboxTemplate.slug];
                    const cls = `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold text-white shadow-sm transition ${
                      colors[idx % colors.length]
                    } ${isKm ? "text-[12.5px]" : "text-xs"}`;
                    const label = isKm && et.nameKm ? et.nameKm : et.nameEn;

                    return route ? (
                      <a
                        key={et.id}
                        href={`${route}?event=${encodeURIComponent(et.slug || et.nameEn || "")}`}
                        className={cls}
                        title={`${isKm ? "មើលគំរូ" : "Demo"} — ${label}`}
                      >
                        <span>{label}</span>
                        <ArrowUpRight size={11} className="opacity-85" />
                      </a>
                    ) : (
                      <button
                        key={et.id}
                        type="button"
                        onClick={() => {
                          const target = lightboxTemplate;
                          setLightboxTemplate(null);
                          setPreviewTemplate(target);
                        }}
                        className={cls}
                      >
                        <span>{label}</span>
                        <ArrowUpRight size={11} className="opacity-85" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
                <p
                  className={`font-semibold text-[var(--color-primary)] ${
                    isKm
                      ? "text-[13.5px] leading-relaxed"
                      : "text-[11px] uppercase tracking-[0.12em]"
                  }`}
                >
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
                ) : previewTemplate.isGreetingTemplate ? (
                  <div className="p-3 sm:p-5">
                    <GreetingCardPreview
                      templateId={previewTemplate.greetingId}
                      language={language}
                      relationship="everyone"
                      mode="studio"
                    />
                  </div>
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
                to={getUseTemplateUrl(previewTemplate)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center bg-[var(--color-primary)] px-4 py-2 text-center text-xs font-semibold tracking-wide text-white transition hover:bg-[var(--color-primary-dark)]"
              >
                {t.useTemplate}
              </Link>
            </div>
          </div>
        </div>
      )}

      <DemoEventPickerModal
        template={demoPickerTemplate}
        demoRoute={demoPickerTemplate ? INTERACTIVE_DEMO_ROUTES[demoPickerTemplate.slug] : ""}
        onClose={() => setDemoPickerTemplate(null)}
        onSelectFallback={(tpl) => setPreviewTemplate(tpl)}
      />

      <PublicFooter />
    </div>
  );
}

export default TemplatesPage;
