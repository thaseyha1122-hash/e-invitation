import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Crown,
  LayoutTemplate,
  Lock,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FilterSelect from "../../components/ui/FilterSelect";
import KpiCard from "../../components/ui/KpiCard";
import KhqrCheckoutModal from "../../components/payments/KhqrCheckoutModal";
import DemoEventPickerModal from "../../components/templates/DemoEventPickerModal";
import TemplateEventTypesBadge from "../../components/templates/TemplateEventTypesBadge";
import GreetingCardPreview from "../../components/newyear/GreetingCardPreview";
import { NEW_YEAR_TEMPLATES } from "../../config/newYear2027";
import { useDashboard } from "../../contexts/DashboardContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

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

function getTplCover(tpl) {
  return tpl?.coverImageUrl || getTemplateSampleMedia(tpl?.slug)?.cover || "";
}

function TemplatesCatalogPage() {
  const {
    templates = [],
    eventTypes = [],
    setShowCreateEvent,
    openCreateEventWithTemplate,
  } = useDashboard();
  const { language } = useLanguage();
  const isKm = language === "km";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [lightboxTpl, setLightboxTpl] = useState(null);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [demoPickerTpl, setDemoPickerTpl] = useState(null);

  useEffect(() => {
    if (!lightboxTpl) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxTpl(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxTpl]);

  const effectiveEventTypes = useMemo(() => {
    const hasWish = eventTypes.some(
      (et) => String(et.slug || "").toLowerCase() === "new-year-wish"
    );
    if (hasWish) return eventTypes;
    return [
      ...eventTypes,
      {
        id: "new-year-wish",
        slug: "new-year-wish",
        nameEn: "New Year / Wishes",
        nameKm: "ឆ្នាំថ្មី / សារជូនពរ",
      },
    ];
  }, [eventTypes]);

  const normalizedTemplates = useMemo(() => {
    const baseTemplates = templates.map((tpl) => {
      const assignedEvents = Array.isArray(tpl.eventTypes) ? tpl.eventTypes : [];
      const primaryEventLabel = assignedEvents[0]
        ? isKm && assignedEvents[0].nameKm
          ? assignedEvents[0].nameKm
          : assignedEvents[0].nameEn
        : "";
      const styleName = tpl.templateCategory?.name || tpl.category || "Design";
      const priceVal = tpl.isPremium ? Number(tpl.price || 0) : 0;
      return {
        ...tpl,
        cover: getTplCover(tpl),
        eventTypes: assignedEvents,
        categoryLabel: primaryEventLabel || styleName,
        priceVal,
        isFree: priceVal === 0,
        priceLabel: priceVal > 0 ? `$${priceVal}` : isKm ? "ឥតគិតថ្លៃ" : "Free",
        displayDescription: isKm
          ? tpl.descriptionKm ||
            TEMPLATE_DESCRIPTIONS_KM[tpl.slug] ||
            "សំបុត្រអញ្ជើញឌីជីថលរចនាឡើងយ៉ាងប្រណិត គាំទ្រភាសាខ្មែរ និងអង់គ្លេស។"
          : tpl.description ||
            "Thoughtfully crafted digital invitation with Khmer and English support.",
      };
    });

    const wishEventType = {
      id: "new-year-wish",
      slug: "new-year-wish",
      nameEn: "New Year / Wishes",
      nameKm: "ឆ្នាំថ្មី / សារជូនពរ",
    };

    const existingSlugs = new Set(baseTemplates.map((t) => t.slug));
    const greetingTemplates = NEW_YEAR_TEMPLATES.filter(
      (tpl) => !existingSlugs.has(`ny2027-${tpl.id}`)
    ).map((tpl) => ({
      id: `ny2027-${tpl.id}`,
      slug: `ny2027-${tpl.id}`,
      greetingId: tpl.id,
      isGreetingTemplate: true,
      isLocked: false,
      name: isKm ? tpl.nameKm : tpl.name,
      cover: "",
      eventTypes: [wishEventType],
      categoryLabel: isKm ? wishEventType.nameKm : wishEventType.nameEn,
      priceVal: 0,
      isFree: true,
      priceLabel: isKm ? "ឥតគិតថ្លៃ" : "Free",
      displayDescription: isKm ? tpl.descriptionKm : tpl.description,
    }));

    return [...baseTemplates, ...greetingTemplates];
  }, [templates, isKm]);

  const stats = useMemo(() => {
    const free = normalizedTemplates.filter((t) => t.isFree).length;
    const premium = normalizedTemplates.length - free;
    const owned = normalizedTemplates.filter((t) => !t.isLocked).length;
    return { total: normalizedTemplates.length, free, premium, owned };
  }, [normalizedTemplates]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const et of effectiveEventTypes) {
      const targetSlug = String(et.slug || "").toLowerCase();
      const targetName = String(et.nameEn || "").toLowerCase();
      const count = normalizedTemplates.filter((tpl) =>
        tpl.eventTypes.some(
          (item) =>
            item.id === et.id ||
            String(item.slug || "").toLowerCase() === targetSlug ||
            String(item.nameEn || "").toLowerCase() === targetName
        )
      ).length;
      counts.set(et.id, count);
    }
    return counts;
  }, [effectiveEventTypes, normalizedTemplates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = normalizedTemplates.filter((tpl) => {
      if (tierFilter === "free" && !tpl.isFree) return false;
      if (tierFilter === "premium" && tpl.isFree) return false;
      if (tierFilter === "owned" && tpl.isLocked) return false;
      if (selectedCategory !== "all") {
        const hit = tpl.eventTypes.some((item) => item.id === selectedCategory);
        if (!hit) return false;
      }
      if (q) {
        const hitName = (tpl.name || "").toLowerCase().includes(q);
        const hitCat = (tpl.categoryLabel || "").toLowerCase().includes(q);
        if (!hitName && !hitCat) return false;
      }
      return true;
    });

    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return list;
  }, [normalizedTemplates, search, selectedCategory, tierFilter, sortBy]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#191919] sm:text-2xl">
            {isKm ? "គំរូសំបុត្រអញ្ជើញ" : "Invitation Templates"}
          </h1>
          <p className={`mt-0.5 text-[#667085] ${isKm ? "text-[13.5px]" : "text-sm"}`}>
            {isKm
              ? "រុករក និងជ្រើសរើសគំរូដែលអ្នកអាចប្រើបានសម្រាប់កម្មវិធីរបស់អ្នក។"
              : "Browse and preview every template available to your account."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateEvent(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35]"
        >
          <Sparkles size={15} />
          <span>{isKm ? "បង្កើតកម្មវិធីថ្មី" : "Create Event"}</span>
        </button>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <KpiCard
          label={isKm ? "គំរូសរុប" : "Available"}
          value={stats.total}
          icon={LayoutTemplate}
          bgColor="#BE123C"
        />
        <KpiCard
          label={isKm ? "ឥតគិតថ្លៃ" : "Free"}
          value={stats.free}
          icon={Sparkles}
          bgColor="#047857"
        />
        <div className="col-span-2 sm:col-span-1">
          <KpiCard
            label={isKm ? "ពិសេស" : "Premium"}
            value={stats.premium}
            icon={Crown}
            bgColor="#7E22CE"
          />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3 rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isKm ? "ស្វែងរកឈ្មោះគំរូ..." : "Search templates..."}
            className="h-10 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA] pl-10 pr-9 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#191919]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Event Categories Horizontal Tabs */}
        {effectiveEventTypes.length > 0 && (
          <div className="-mx-3.5 flex items-center gap-2 overflow-x-auto px-3.5 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 font-semibold transition ${
                isKm ? "text-[13.5px]" : "text-xs"
              } ${
                selectedCategory === "all"
                  ? "bg-[#E52D43] text-white shadow-xs"
                  : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
              }`}
            >
              {isKm ? "ទាំងអស់" : "All"}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                  selectedCategory === "all" ? "bg-white/25 text-white" : "bg-[#F2F4F7] text-[#667085]"
                }`}
              >
                {stats.total}
              </span>
            </button>
            {effectiveEventTypes.map((et) => {
              const active = selectedCategory === et.id;
              const count = categoryCounts.get(et.id) ?? 0;
              return (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setSelectedCategory(et.id)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 font-semibold transition ${
                    isKm ? "text-[13.5px]" : "text-xs"
                  } ${
                    active
                      ? "bg-[#E52D43] text-white shadow-xs"
                      : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
                  }`}
                >
                  {isKm && et.nameKm ? et.nameKm : et.nameEn}
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                      active ? "bg-white/25 text-white" : "bg-[#F2F4F7] text-[#667085]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Tier & Sort Row */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            className={`grid w-full grid-cols-2 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-1 font-semibold sm:inline-flex sm:w-auto ${
              isKm ? "text-[13.5px]" : "text-xs"
            }`}
          >
            {[
              { id: "all", label: isKm ? "ទាំងអស់" : "All", count: stats.total },
              { id: "owned", label: isKm ? "គំរូរបស់ខ្ញុំ" : "My Templates", count: stats.owned },
              { id: "free", label: isKm ? "ឥតគិតថ្លៃ" : "Free", count: stats.free },
              { id: "premium", label: isKm ? "ពិសេស" : "Premium", count: stats.premium },
            ].map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setTierFilter(tier.id)}
                className={`inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-center transition ${
                  tierFilter === tier.id
                    ? "bg-[#E52D43] text-white shadow-xs"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                <span>{tier.label}</span>
                <span
                  className={`rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                    tierFilter === tier.id
                      ? "bg-white/25 text-white"
                      : "bg-[#EAECF0] text-[#475467]"
                  }`}
                >
                  {tier.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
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
              {isKm ? `${filtered.length} គំរូ` : `${filtered.length} templates`}
            </span>
          </div>
        </div>
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EAECF0] bg-white px-6 py-14 text-center">
          <LayoutTemplate size={26} className="text-[#98A2B3]" />
          <p className="mt-3 text-base font-bold text-[#191919]">
            {isKm ? "រកមិនឃើញគំរូទេ" : "No matching templates"}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            {isKm
              ? "សាកល្បងសម្អាតតម្រង ឬជ្រើសរើសប្រភេទផ្សេង។"
              : "Try clearing your search or choosing another category."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCategory("all");
              setTierFilter("all");
            }}
            className="mt-4 h-9 rounded-xl bg-[#E52D43] px-4 text-xs font-semibold text-white hover:bg-[#C91F35]"
          >
            {isKm ? "បង្ហាញគំរូទាំងអស់" : "Show All Templates"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => {
            const demoRoute = DEMO_ROUTES[tpl.slug];
            return (
              <article
                key={tpl.id}
                className="group flex flex-col rounded-xl border border-[#EAECF0] bg-white p-2 transition hover:border-[#E52D43]/40 hover:shadow-[0_10px_24px_rgba(25,25,25,0.06)] sm:p-2.5"
              >
                {/* Click image to view full photo */}
                {tpl.isGreetingTemplate ? (
                  <Link
                    to={`/new-year-2027/create/${encodeURIComponent(tpl.greetingId)}`}
                    className="relative block w-full"
                  >
                    <GreetingCardPreview
                      templateId={tpl.greetingId}
                      language={isKm ? "km" : "en"}
                      mode="compact"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-[#047857] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:text-xs">
                      {tpl.priceLabel}
                    </span>
                  </Link>
                ) : (
                <button
                  type="button"
                  onClick={() => setLightboxTpl(tpl)}
                  aria-label={`View full photo of ${tpl.name}`}
                  className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-lg bg-[#191919]"
                >
                  {tpl.cover && (
                    <img
                      src={tpl.cover}
                      alt={tpl.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <span
                    className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm sm:text-xs ${
                      tpl.isFree ? "bg-[#047857]" : "bg-[#BE123C]"
                    }`}
                  >
                    {tpl.priceLabel}
                  </span>
                  {tpl.isLocked && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#191919]/85 px-2 py-0.5 text-[10px] font-bold text-amber-300 shadow-sm">
                      <Lock size={10} />
                      {isKm ? "ជាប់សោ" : "Locked"}
                    </span>
                  )}
                </button>
                )}

                <div className="flex flex-1 flex-col pt-2.5">
                  {tpl.eventTypes.length > 0 ? (
                    <TemplateEventTypesBadge
                      eventTypes={tpl.eventTypes}
                      selectedCategory={selectedCategory}
                      isKm={isKm}
                      pillClassName={isKm ? "text-[12px]" : "text-[10px]"}
                      onSelectEventType={(et) => setSelectedCategory(et.id)}
                    />
                  ) : (
                    <p
                      className={`truncate font-semibold text-[#E52D43] ${
                        isKm ? "text-[13px] leading-relaxed" : "text-[10px] uppercase tracking-[0.1em]"
                      }`}
                    >
                      {tpl.categoryLabel}
                    </p>
                  )}
                  <h2
                    className={`mt-0.5 truncate font-bold text-[#191919] ${
                      isKm ? "text-[15px] leading-snug" : "text-sm sm:text-[15px]"
                    }`}
                  >
                    {tpl.name}
                  </h2>
                  <p
                    className={`mt-1 hidden line-clamp-2 leading-relaxed text-[#667085] sm:block ${
                      isKm ? "text-[13px]" : "text-xs"
                    }`}
                  >
                    {tpl.displayDescription}
                  </p>

                  <div className="mt-auto flex items-center gap-1.5 pt-2.5">
                    {demoRoute &&
                      (tpl.eventTypes.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => setDemoPickerTpl(tpl)}
                          className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2 font-semibold text-[#344054] transition hover:border-[#191919] ${
                            isKm ? "text-[13px]" : "text-[11px]"
                          }`}
                        >
                          <span>{isKm ? "មើលគំរូ" : "Demo"}</span>
                          <ArrowUpRight size={12} />
                        </button>
                      ) : (
                        <Link
                          to={demoRoute}
                          target="_blank"
                          className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2 font-semibold text-[#344054] transition hover:border-[#191919] ${
                            isKm ? "text-[13px]" : "text-[11px]"
                          }`}
                        >
                          <span>{isKm ? "មើលគំរូ" : "Demo"}</span>
                          <ArrowUpRight size={12} />
                        </Link>
                      ))}
                    {tpl.isGreetingTemplate ? (
                      <Link
                        to={`/new-year-2027/create/${encodeURIComponent(tpl.greetingId)}`}
                        className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#E52D43] px-2 font-semibold text-white transition hover:bg-[#C91F35] ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <span>{isKm ? "ប្រើគំរូ" : "Use"}</span>
                        <ArrowRight size={12} />
                      </Link>
                    ) : tpl.isLocked ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCheckoutItem({
                            type: "TEMPLATE",
                            templateId: tpl.id,
                            slug: tpl.slug,
                            name: tpl.name,
                            price: tpl.priceVal,
                          })
                        }
                        className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#C6283D] px-2 font-semibold text-white shadow-xs transition hover:bg-[#A81E31] ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <Lock size={12} />
                        <span>{isKm ? `ទិញ $${tpl.priceVal}` : `Buy $${tpl.priceVal}`}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCreateEventWithTemplate(tpl.id)}
                        className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#E52D43] px-2 font-semibold text-white transition hover:bg-[#C91F35] ${
                          isKm ? "text-[13px]" : "text-[11px]"
                        }`}
                      >
                        <span>{isKm ? "ប្រើគំរូ" : "Use"}</span>
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Photo Lightbox Modal */}
      {lightboxTpl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxTpl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxTpl(null)}
            aria-label="Close full photo"
            className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X size={20} />
          </button>

          <div
            className="flex max-h-[92vh] max-w-3xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxTpl.cover && (
              <img
                src={lightboxTpl.cover}
                alt={lightboxTpl.name}
                className="max-h-[80vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}
            <div className="flex flex-col items-center gap-2 text-center text-white">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <p className="text-sm font-bold sm:text-base">{lightboxTpl.name}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    lightboxTpl.isFree ? "bg-[#047857]" : "bg-[#BE123C]"
                  }`}
                >
                  {lightboxTpl.priceLabel}
                </span>
              </div>
              {lightboxTpl.eventTypes?.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className={`text-white/70 ${isKm ? "text-[12.5px]" : "text-xs"}`}>
                    {isKm ? "ប្រើបានសម្រាប់៖" : "Available for:"}
                  </span>
                  {lightboxTpl.eventTypes.map((et, idx) => {
                    const colors = [
                      "bg-[#BE123C] hover:bg-[#9F1239]",
                      "bg-[#047857] hover:bg-[#065F46]",
                      "bg-[#1D4ED8] hover:bg-[#1E40AF]",
                      "bg-[#7E22CE] hover:bg-[#6B21A8]",
                      "bg-[#C2410C] hover:bg-[#9A3412]",
                      "bg-[#334155] hover:bg-[#1E293B]",
                    ];
                    const route = DEMO_ROUTES[lightboxTpl.slug];
                    const cls = `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold text-white shadow-sm transition ${
                      colors[idx % colors.length]
                    } ${isKm ? "text-[12.5px]" : "text-xs"}`;
                    const label = isKm && et.nameKm ? et.nameKm : et.nameEn;

                    return route ? (
                      <a
                        key={et.id}
                        href={`${route}?event=${encodeURIComponent(et.slug || et.nameEn || "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className={cls}
                        title={`${isKm ? "មើលគំរូ" : "Demo"} — ${label}`}
                      >
                        <span>{label}</span>
                        <ArrowUpRight size={11} className="opacity-85" />
                      </a>
                    ) : (
                      <span key={et.id} className={cls}>
                        {label}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <KhqrCheckoutModal
        open={Boolean(checkoutItem)}
        onClose={() => setCheckoutItem(null)}
        item={checkoutItem}
      />
      <DemoEventPickerModal
        template={demoPickerTpl}
        demoRoute={demoPickerTpl ? DEMO_ROUTES[demoPickerTpl.slug] : ""}
        onClose={() => setDemoPickerTpl(null)}
        openInNewTab
      />
    </div>
  );
}

export default TemplatesCatalogPage;
