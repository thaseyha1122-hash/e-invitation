import { Check, ChevronLeft, ChevronRight, ExternalLink, Eye, LayoutTemplate, Send, Sparkles, X } from "lucide-react";

const DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
};
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";
import { apiRequest } from "../../services/api";
import { TelegramIcon } from "../auth/TelegramSignInButton";
import KhqrCheckoutModal from "../payments/KhqrCheckoutModal";

const copy = {
  en: {
    eyebrow: "SIMPLE & TRANSPARENT PRICING",
    title: "Choose the Perfect Package",
    description:
      "One-time payment with no hidden fees. Every package includes mobile-ready Khmer & English templates, easy link sharing, and flexible add-ons whenever you need them.",
    popular: "MOST POPULAR",
    oneTime: "One-time payment",
    subscription: "Subscription",
    cta: "Create Your Invitation",
    customBadge: "CUSTOM",
    customPrice: "Custom Pricing",
    customHint: "Unlimited / Based on Requirements",
    requestQuote: "Request a Quote",
    telegramCta: "Contact on Telegram",
    templatesIncluded: (count, mode) =>
      mode === "ALL" ? `Includes all ${count} templates` : `Includes ${count} templates`,
    empty: "Pricing packages will be available shortly.",
    error: "Unable to load pricing packages right now.",
  },
  km: {
    eyebrow: "តម្លៃសាមញ្ញ និងតម្លាភាព",
    title: "ជ្រើសរើសកញ្ចប់ដែលសមស្របបំផុត",
    description:
      "បង់ប្រាក់តែម្តង គ្មានថ្លៃលាក់កំបាំង។ គ្រប់កញ្ចប់ទាំងអស់រួមបញ្ចូលគំរូភាសាខ្មែរ និងអង់គ្លេសដែលស្អាតលើទូរស័ព្ទ ងាយស្រួលចែករំលែកតំណភ្ជាប់ និងអាចបន្ថែមមុខងារបានគ្រប់ពេល។",
    popular: "ពេញនិយមបំផុត",
    oneTime: "បង់ប្រាក់ម្តង",
    subscription: "ជាប្រចាំ",
    cta: "បង្កើតសំបុត្រអញ្ជើញ",
    customBadge: "ពិសេស",
    customPrice: "ទាក់ទងសួរតម្លៃ",
    customHint: "គ្មានដែនកំណត់ / តាមតម្រូវការ",
    requestQuote: "ស្នើសុំសម្រង់តម្លៃ",
    telegramCta: "ទាក់ទងតាម Telegram",
    templatesIncluded: (count, mode) =>
      mode === "ALL" ? `រួមបញ្ចូលគំរូទាំងអស់ ${count}` : `រួមបញ្ចូលគំរូ ${count}`,
    empty: "កញ្ចប់តម្លៃនឹងបង្ហាញក្នុងពេលឆាប់ៗនេះ។",
    error: "មិនអាចទាញយកតម្លៃកញ្ចប់បានទេ។",
  },
};

function PricingSection() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isKm = language === "km";
  const baseT = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();

  const [packages, setPackages] = useState([]);
  const [upgrades, setUpgrades] = useState([]);
  const [customPkg, setCustomPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef(null);

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedPackageForTemplates, setSelectedPackageForTemplates] = useState(null);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    customerName: "",
    contact: "",
    eventType: "",
    expectedGuests: "",
    duration: "",
    requirements: "",
  });
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState("");
  const [quoteError, setQuoteError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      apiRequest("/pricing/packages"),
      apiRequest("/pricing/upgrades").catch(() => ({ data: [] })),
      apiRequest("/pricing/custom-package").catch(() => ({ data: null })),
    ])
      .then(([pkgRes, upRes, customRes]) => {
        if (!active) return;
        setPackages(Array.isArray(pkgRes.data) ? pkgRes.data : []);
        setUpgrades(Array.isArray(upRes.data) ? upRes.data : []);
        setCustomPkg(customRes?.data?.enabled ? customRes.data : null);
      })
      .catch(() => {
        if (!active) return;
        setError(baseT.error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [baseT.error]);

  const totalCards = packages.length + (customPkg ? 1 : 0);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || totalCards === 0) return;
    const card = el.firstElementChild;
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.86;
    const nextIdx = Math.round(el.scrollLeft / step);
    setActiveSlide(Math.max(0, Math.min(totalCards - 1, nextIdx)));
  };

  const scrollToSlide = (idx) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(totalCards - 1, idx));
    const card = el.children[clamped];
    if (card) {
      el.scrollTo({
        left: card.offsetLeft - el.offsetLeft,
        behavior: "smooth",
      });
      setActiveSlide(clamped);
    }
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setSubmittingQuote(true);
    setQuoteError("");
    setQuoteSuccess("");
    try {
      const res = await apiRequest("/pricing/quotes", {
        method: "POST",
        body: JSON.stringify(quoteForm),
      });
      setQuoteSuccess(
        res.message ||
          (isKm
            ? "សំណើសម្រង់តម្លៃត្រូវបានផ្ញើ។ ក្រុមការងារយើងនឹងទាក់ទងអ្នកឆាប់ៗ។"
            : "Quotation request submitted. Our team will contact you shortly.")
      );
      setQuoteForm({
        customerName: "",
        contact: "",
        eventType: "",
        expectedGuests: "",
        duration: "",
        requirements: "",
      });
    } catch (err) {
      setQuoteError(err.message || "Failed to submit quotation request.");
    } finally {
      setSubmittingQuote(false);
    }
  };

  const t = {
    ...baseT,
    title: isKm
      ? siteContent.pricingTitleKm || baseT.title
      : siteContent.pricingTitle || baseT.title,
    description: isKm
      ? siteContent.pricingDescriptionKm || baseT.description
      : siteContent.pricingDescription || baseT.description,
  };

  const telegramHref =
    customPkg?.telegramUrl || siteContent.telegramUrl || "https://t.me/likhitdigital";

  return (
    <section
      id="pricing"
      className="overflow-x-clip border-b border-[#EAECF0] bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={`font-bold text-[#C6283D] ${
              isKm ? "text-[13.5px]" : "text-[11px] uppercase tracking-[0.18em]"
            }`}
          >
            {t.eyebrow}
          </p>
          <h2
            className={`mt-2 font-display font-bold tracking-tight text-[#202124] ${
              isKm ? "text-2xl leading-snug sm:text-4xl" : "text-3xl sm:text-4xl"
            }`}
          >
            {t.title}
          </h2>
          <p
            className={`mt-2.5 text-[#5F6368] ${
              isKm ? "text-[15px] leading-relaxed" : "text-sm sm:text-base"
            }`}
          >
            {t.description}
          </p>
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-1 w-14 rounded-full bg-[#C6283D]"
          />
        </div>

        {loading ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[420px] animate-pulse rounded-2xl border border-[#EAECF0] bg-[#FAFAFB] p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 rounded-xl border border-rose-200 bg-rose-50 px-6 py-8 text-center text-sm font-medium text-rose-700">
            {error}
          </div>
        ) : totalCards === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#EAECF0] bg-[#FAFAFB] px-6 py-10 text-center text-sm text-[#5F6368]">
            {t.empty}
          </div>
        ) : (
          <div className="mt-10">
            {/* Horizontal Swipeable Carousel on Mobile / Clean Equal Grid on Tablet & Desktop */}
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4"
            >
              {packages.map((plan) => {
                const isFeatured =
                  Boolean(plan.featured) ||
                  plan.slug === "celebration" ||
                  Boolean(plan.badge && plan.badge.toLowerCase().includes("popular"));
                const badgeLabel = plan.badge || (isFeatured ? t.popular : "");
                const desc = isKm ? plan.descriptionKm || plan.description : plan.description;
                const billingLabel =
                  plan.billingType === "SUBSCRIPTION" ? t.subscription : t.oneTime;
                const priceText = `$${Number(plan.price || 0).toFixed(plan.price % 1 === 0 ? 0 : 2)}`;
                const showTemplateCount = Number(plan.templateCount || 0) > 0;
                const targetUrl = user
                  ? `/checkout?plan=${plan.slug}`
                  : `/register?plan=${plan.slug}`;

                return (
                  <article
                    key={plan.id || plan.slug}
                    className={`flex w-[86vw] max-w-[360px] shrink-0 snap-center flex-col justify-between rounded-2xl border p-6 transition md:w-auto md:max-w-none sm:p-7 ${
                      isFeatured
                        ? "border-2 border-[#C6283D] bg-[#FFF9FA] shadow-[0_14px_34px_rgba(198,40,61,0.12)]"
                        : "border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:border-[#D0D5DD] hover:shadow-[0_10px_28px_rgba(16,24,40,0.06)]"
                    }`}
                  >
                    <div>
                      <div className="flex min-h-7 items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#202124]">
                          {plan.name}
                        </h3>
                        {badgeLabel && (
                          <span className="rounded-full bg-[#C6283D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                            {badgeLabel}
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-2 min-h-[40px] text-[#5F6368] ${
                          isKm ? "text-[14px] leading-relaxed" : "text-sm leading-relaxed"
                        }`}
                      >
                        {desc}
                      </p>

                      <div className="mt-5">
                        <p className="font-display text-4xl font-extrabold tracking-tight text-[#202124]">
                          {priceText}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#5F6368]">{billingLabel}</p>
                      </div>

                      {showTemplateCount ? (
                        <button
                          type="button"
                          onClick={() => setSelectedPackageForTemplates(plan)}
                          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1.5 text-xs font-semibold text-[#C6283D] transition hover:bg-[#C6283D] hover:text-white"
                        >
                          <LayoutTemplate size={13} />
                          <span>{t.templatesIncluded(plan.templateCount, plan.accessMode)}</span>
                          <Eye size={13} className="ml-0.5 opacity-80" />
                        </button>
                      ) : (
                        <Link
                          to="/templates"
                          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1.5 text-xs font-semibold text-[#C6283D] transition hover:bg-[#C6283D] hover:text-white"
                        >
                          <LayoutTemplate size={13} />
                          <span>{isKm ? "មើលគំរូសំបុត្រ" : "Browse Templates"}</span>
                          <Eye size={13} className="ml-0.5 opacity-80" />
                        </Link>
                      )}

                      <ul className="mt-6 space-y-3 border-t border-[#EAECF0] pt-5">
                        {(plan.features || [])
                          .filter((f) => f.included !== false)
                          .map((feature, fIdx) => (
                            <li
                              key={feature.id || fIdx}
                              className={`flex items-start gap-2.5 text-[#202124] ${
                                isKm ? "text-[14px] leading-relaxed" : "text-sm"
                              }`}
                            >
                              <Check size={16} className="mt-0.5 shrink-0 text-[#C6283D]" />
                              <span>{isKm ? feature.textKm || feature.text : feature.text}</span>
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex items-center gap-2">
                      {user ? (
                        <button
                          type="button"
                          onClick={() =>
                            setCheckoutItem({
                              type: "PACKAGE",
                              slug: plan.slug,
                              name: plan.name,
                              price: Number(plan.price || 0),
                            })
                          }
                          className={`inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold transition ${
                            isFeatured
                              ? "bg-[#C6283D] text-white shadow-[0_4px_12px_rgba(198,40,61,0.28)] hover:bg-[#A81E31]"
                              : "border border-[#202124] bg-white text-[#202124] hover:bg-[#202124] hover:text-white"
                          }`}
                        >
                          {t.cta}
                        </button>
                      ) : (
                        <Link
                          to={targetUrl}
                          className={`inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold transition ${
                            isFeatured
                              ? "bg-[#C6283D] text-white shadow-[0_4px_12px_rgba(198,40,61,0.28)] hover:bg-[#A81E31]"
                              : "border border-[#202124] bg-white text-[#202124] hover:bg-[#202124] hover:text-white"
                          }`}
                        >
                          {t.cta}
                        </Link>
                      )}
                      <a
                        href={`${telegramHref}${telegramHref.includes("?") ? "&" : "?"}text=${encodeURIComponent(
                          `Hi! I'm interested in the ${plan.name} package (${priceText}).`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t.telegramCta} — ${plan.name}`}
                        title={`${t.telegramCta} (${plan.name})`}
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#229ED9] text-white shadow-sm transition hover:bg-[#1B8AC0]"
                      >
                        <TelegramIcon className="size-5" />
                      </a>
                    </div>
                  </article>
                );
              })}

              {customPkg && (
                <article className="flex w-[86vw] max-w-[360px] shrink-0 snap-center flex-col justify-between rounded-2xl border border-[#EAECF0] bg-[#FAFAFB] p-6 shadow-[0_2px_10px_rgba(16,24,40,0.03)] transition hover:border-[#C6283D]/50 sm:p-7 md:w-auto md:max-w-none">
                  <div>
                    <div className="flex min-h-7 items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#202124]">
                        {isKm ? customPkg.nameKm || customPkg.name : customPkg.name}
                      </h3>
                      <span className="rounded-full bg-[#202124] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                        {t.customBadge}
                      </span>
                    </div>

                    <p
                      className={`mt-2 min-h-[40px] text-[#5F6368] ${
                        isKm ? "text-[14px] leading-relaxed" : "text-sm leading-relaxed"
                      }`}
                    >
                      {isKm ? customPkg.descriptionKm || customPkg.description : customPkg.description}
                    </p>

                    <div className="mt-5">
                      <p className="font-display text-2xl font-extrabold tracking-tight text-[#202124] sm:text-3xl">
                        {t.customPrice}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#5F6368]">{t.customHint}</p>
                    </div>

                    <Link
                      to="/templates"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1.5 text-xs font-semibold text-[#C6283D] transition hover:bg-[#C6283D] hover:text-white"
                    >
                      <LayoutTemplate size={13} />
                      <span>{isKm ? "មើលគំរូទាំងអស់" : "Browse All Templates"}</span>
                      <Eye size={13} className="ml-0.5 opacity-80" />
                    </Link>

                    <ul className="mt-6 space-y-3 border-t border-[#EAECF0] pt-5">
                      {(customPkg.features || []).map((f, i) => (
                        <li
                          key={f.id || i}
                          className={`flex items-start gap-2.5 text-[#202124] ${
                            isKm ? "text-[14px] leading-relaxed" : "text-sm"
                          }`}
                        >
                          <Check size={16} className="mt-0.5 shrink-0 text-[#C6283D]" />
                          <span>{isKm ? f.textKm || f.text : f.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 space-y-2">
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B8AC0]"
                    >
                      <TelegramIcon className="size-[18px]" />
                      <span>{t.telegramCta}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setQuoteError("");
                        setQuoteSuccess("");
                        setQuoteModalOpen(true);
                      }}
                      className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#202124] transition hover:border-[#C6283D] hover:text-[#C6283D]"
                    >
                      {t.requestQuote}
                    </button>
                  </div>
                </article>
              )}
            </div>

            {/* Mobile Carousel Pagination Dots + Arrow Controls */}
            {totalCards > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeSlide - 1)}
                  disabled={activeSlide === 0}
                  aria-label="Previous package"
                  className="grid size-8 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#202124] transition hover:border-[#C6283D] disabled:opacity-35"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalCards }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`View package ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        activeSlide === idx ? "w-6 bg-[#C6283D]" : "w-2 bg-[#D0D5DD]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSlide(activeSlide + 1)}
                  disabled={activeSlide === totalCards - 1}
                  aria-label="Next package"
                  className="grid size-8 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#202124] transition hover:border-[#C6283D] disabled:opacity-35"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Included Templates Preview Modal */}
        {selectedPackageForTemplates && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#202124]/60 p-4 backdrop-blur-xs"
            onClick={() => setSelectedPackageForTemplates(null)}
          >
            <div
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#EAECF0] bg-[#FAFAFB] px-6 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[#202124]">
                      {selectedPackageForTemplates.name} —{" "}
                      {isKm ? "គំរូដែលរួមបញ្ចូល" : "Included Templates"}
                    </h3>
                    <span className="rounded-full bg-[#C6283D] px-2.5 py-0.5 text-xs font-bold text-white">
                      {selectedPackageForTemplates.templateCount}
                    </span>
                  </div>
                  <p className={`mt-0.5 text-[#5F6368] ${isKm ? "text-[14px]" : "text-sm"}`}>
                    {isKm
                      ? `អ្នកអាចប្រើគំរូទាំងនេះបានជាមួយកញ្ចប់ ${selectedPackageForTemplates.name} ($${Number(selectedPackageForTemplates.price || 0).toFixed(selectedPackageForTemplates.price % 1 === 0 ? 0 : 2)})`
                      : `All templates unlocked when you choose the ${selectedPackageForTemplates.name} package ($${Number(selectedPackageForTemplates.price || 0).toFixed(selectedPackageForTemplates.price % 1 === 0 ? 0 : 2)}).`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPackageForTemplates(null)}
                  aria-label="Close modal"
                  className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#5F6368] transition hover:border-[#202124] hover:text-[#202124]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="overflow-y-auto p-5 sm:p-6">
                {Array.isArray(selectedPackageForTemplates.includedTemplates) &&
                selectedPackageForTemplates.includedTemplates.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4">
                    {selectedPackageForTemplates.includedTemplates.map((tpl) => {
                      const demoHref = DEMO_ROUTES[tpl.slug] || "/templates";
                      return (
                        <div
                          key={tpl.id}
                          className="group flex flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white transition hover:border-[#C6283D]/50 hover:shadow-md"
                        >
                          <div className="relative aspect-[4/5] overflow-hidden bg-[#F5F5F7]">
                            {tpl.coverImageUrl ? (
                              <img
                                src={tpl.coverImageUrl}
                                alt={tpl.name}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#98A2B3]">
                                <LayoutTemplate size={28} />
                              </div>
                            )}
                            <span
                              className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white ${
                                tpl.isPremium ? "bg-[#C6283D]" : "bg-[#047857]"
                              }`}
                            >
                              {tpl.isPremium ? (isKm ? "ពិសេស" : "Premium") : isKm ? "ឥតគិតថ្លៃ" : "Free"}
                            </span>
                          </div>
                          <div className="flex flex-1 flex-col justify-between p-3">
                            <div>
                              <h4 className="line-clamp-1 font-display text-sm font-bold text-[#202124]">
                                {tpl.name}
                              </h4>
                              {tpl.category && (
                                <p className="mt-0.5 text-xs text-[#5F6368]">{tpl.category}</p>
                              )}
                            </div>
                            <Link
                              to={demoHref}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] text-xs font-semibold text-[#202124] transition hover:border-[#C6283D] hover:bg-[#C6283D] hover:text-white"
                            >
                              <ExternalLink size={12} />
                              <span>{isKm ? "មើលគំរូ" : "Preview"}</span>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-10 text-center text-sm text-[#5F6368]">
                    {isKm
                      ? "មិនទាន់មានគំរូត្រូវបានកំណត់សម្រាប់កញ្ចប់នេះទេ។"
                      : "No templates are currently assigned to this package."}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-[#EAECF0] bg-[#FAFAFB] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedPackageForTemplates(null)}
                  className="h-10 rounded-xl border border-[#D0D5DD] bg-white px-5 text-sm font-semibold text-[#202124] transition hover:bg-[#F2F4F7]"
                >
                  {isKm ? "បិទ" : "Close"}
                </button>
                <Link
                  to={
                    user
                      ? `/dashboard/events?plan=${selectedPackageForTemplates.slug}`
                      : `/register?plan=${selectedPackageForTemplates.slug}`
                  }
                  onClick={() => setSelectedPackageForTemplates(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#C6283D] px-6 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(198,40,61,0.28)] transition hover:bg-[#A81E31]"
                >
                  {t.cta}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Request a Quote Modal */}
        {quoteModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#202124]/60 p-4 backdrop-blur-xs"
            onClick={() => setQuoteModalOpen(false)}
          >
            <div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#EAECF0] bg-[#FAFAFB] px-6 py-5">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#C6283D] text-white shadow-sm">
                    <Send size={18} />
                  </div>
                  <div>
                    <h3
                      className={`font-display font-bold text-[#202124] ${
                        isKm ? "text-lg leading-snug" : "text-lg"
                      }`}
                    >
                      {isKm ? "ស្នើសុំសម្រង់តម្លៃ" : "Request a Custom Quote"}
                    </h3>
                    <p
                      className={`mt-0.5 text-[#5F6368] ${
                        isKm ? "text-[14px] leading-relaxed" : "text-sm"
                      }`}
                    >
                      {isKm
                        ? "ប្រាប់យើងអំពីតម្រូវការកម្មវិធីរបស់អ្នក"
                        : "Tell us about your event requirements and we'll get back to you."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(false)}
                  aria-label="Close modal"
                  className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#5F6368] transition hover:border-[#202124] hover:text-[#202124]"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmitQuote} className="space-y-4 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      className={`mb-1.5 block font-semibold text-[#202124] ${
                        isKm ? "text-[14px]" : "text-sm"
                      }`}
                    >
                      {isKm ? "ឈ្មោះរបស់អ្នក *" : "Your Name *"}
                    </label>
                    <input
                      required
                      value={quoteForm.customerName}
                      onChange={(e) => setQuoteForm((f) => ({ ...f, customerName: e.target.value }))}
                      placeholder={isKm ? "ឧទាហរណ៍៖ សុខា" : "e.g. Sokha"}
                      className={`h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                        isKm ? "text-[15px]" : "text-sm"
                      }`}
                    />
                  </div>
                  <div>
                    <label
                      className={`mb-1.5 block font-semibold text-[#202124] ${
                        isKm ? "text-[14px]" : "text-sm"
                      }`}
                    >
                      {isKm ? "ទូរស័ព្ទ / Telegram / អ៊ីមែល *" : "Phone / Telegram / Email *"}
                    </label>
                    <input
                      required
                      value={quoteForm.contact}
                      onChange={(e) => setQuoteForm((f) => ({ ...f, contact: e.target.value }))}
                      placeholder={isKm ? "012 345 678 ឬ @username" : "012 345 678 or @username"}
                      className={`h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                        isKm ? "text-[15px]" : "text-sm"
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      className={`mb-1.5 block font-semibold text-[#202124] ${
                        isKm ? "text-[14px]" : "text-sm"
                      }`}
                    >
                      {isKm ? "ប្រភេទកម្មវិធី" : "Event Type"}
                    </label>
                    <input
                      value={quoteForm.eventType}
                      onChange={(e) => setQuoteForm((f) => ({ ...f, eventType: e.target.value }))}
                      placeholder={isKm ? "មង្គលការ / ក្រុមហ៊ុន..." : "Wedding, Corporate..."}
                      className={`h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                        isKm ? "text-[15px]" : "text-sm"
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        className={`mb-1.5 block font-semibold text-[#202124] ${
                          isKm ? "text-[14px]" : "text-sm"
                        }`}
                      >
                        {isKm ? "ចំនួនភ្ញៀវ" : "Guests"}
                      </label>
                      <input
                        value={quoteForm.expectedGuests}
                        onChange={(e) =>
                          setQuoteForm((f) => ({ ...f, expectedGuests: e.target.value }))
                        }
                        placeholder="e.g. 500"
                        className={`h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                          isKm ? "text-[15px]" : "text-sm"
                        }`}
                      />
                    </div>
                    <div>
                      <label
                        className={`mb-1.5 block font-semibold text-[#202124] ${
                          isKm ? "text-[14px]" : "text-sm"
                        }`}
                      >
                        {isKm ? "រយៈពេល" : "Duration"}
                      </label>
                      <input
                        value={quoteForm.duration}
                        onChange={(e) => setQuoteForm((f) => ({ ...f, duration: e.target.value }))}
                        placeholder={isKm ? "១ ថ្ងៃ" : "1 day"}
                        className={`h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                          isKm ? "text-[15px]" : "text-sm"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    className={`mb-1.5 block font-semibold text-[#202124] ${
                      isKm ? "text-[14px]" : "text-sm"
                    }`}
                  >
                    {isKm ? "តម្រូវការពិសេស" : "Special Requirements"}
                  </label>
                  <textarea
                    rows={3}
                    value={quoteForm.requirements}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, requirements: e.target.value }))}
                    placeholder={
                      isKm
                        ? "រៀបរាប់អំពីគំរូ ឬមុខងារដែលអ្នកចង់បាន..."
                        : "Describe the templates, number of events, or custom features you need..."
                    }
                    className={`min-h-[96px] w-full resize-none rounded-xl border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-[#202124] placeholder:text-[#98A2B3] outline-none transition focus:border-[#C6283D] focus:ring-3 focus:ring-[#C6283D]/10 ${
                      isKm ? "text-[15px] leading-relaxed" : "text-sm leading-relaxed"
                    }`}
                  />
                </div>

                {quoteError && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                    {quoteError}
                  </p>
                )}
                {quoteSuccess && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
                    {quoteSuccess}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setQuoteModalOpen(false)}
                    className="h-11 rounded-xl border border-[#D0D5DD] bg-white px-5 text-sm font-semibold text-[#202124] transition hover:bg-[#FAFAFB]"
                  >
                    {isKm ? "បោះបង់" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingQuote}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-6 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(198,40,61,0.28)] transition hover:bg-[#A81E31] disabled:opacity-60"
                  >
                    <Send size={15} />
                    <span>
                      {submittingQuote
                        ? isKm
                          ? "កំពុងផ្ញើ..."
                          : "Sending..."
                        : isKm
                          ? "ផ្ញើសំណើសម្រង់តម្លៃ"
                          : "Submit Quote Request"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Individual Upgrades Section */}
        {upgrades.length > 0 && (
          <div className="mt-14 border-t border-[#EAECF0] pt-12">
            <div className="text-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3.5 py-1 font-semibold text-[#C6283D] ${
                  isKm ? "text-[13.5px]" : "text-xs"
                }`}
              >
                <Sparkles size={13} />
                {isKm ? "ជម្រើសបន្ថែមដាច់ដោយឡែក" : "Flexible Add-ons"}
              </span>
              <h3
                className={`mt-2.5 font-display font-bold text-[#202124] ${
                  isKm ? "text-2xl leading-snug sm:text-3xl" : "text-2xl sm:text-3xl"
                }`}
              >
                {isKm ? "ការបន្ថែមមុខងារដាច់ដោយឡែក" : "Individual Upgrades"}
              </h3>
              <p
                className={`mx-auto mt-2 max-w-xl text-[#5F6368] ${
                  isKm ? "text-[15px] leading-relaxed" : "text-sm sm:text-base"
                }`}
              >
                {isKm
                  ? "ទិញតែគំរូ ឬមុខងារបន្ថែមដែលអ្នកត្រូវការ ដោយមិនចាំបាច់ទិញកញ្ចប់ធំឡើយ។"
                  : "Purchase individual templates, extra capacity, or custom design services without buying a full package."}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upgrades.map((item) => {
                const effectivePrice =
                  item.discountedPrice !== null && item.discountedPrice !== undefined
                    ? item.discountedPrice
                    : item.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-[0_2px_10px_rgba(16,24,40,0.03)] transition hover:border-[#C6283D]/50 hover:shadow-[0_10px_24px_rgba(16,24,40,0.06)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#C6283D]">
                            {String(item.type || "ADDON").replace(/_/g, " ")}
                          </span>
                          <h4
                            className={`mt-2.5 font-display font-bold text-[#202124] ${
                              isKm ? "text-lg leading-snug" : "text-lg"
                            }`}
                          >
                            {isKm ? item.nameKm || item.name : item.name}
                          </h4>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-2xl font-extrabold text-[#C6283D]">
                            ${Number(effectivePrice).toFixed(effectivePrice % 1 === 0 ? 0 : 2)}
                          </p>
                          {item.discountedPrice !== null && item.discountedPrice !== undefined && (
                            <p className="text-xs text-[#98A2B3] line-through">
                              ${Number(item.price).toFixed(item.price % 1 === 0 ? 0 : 2)}
                            </p>
                          )}
                        </div>
                      </div>
                      <p
                        className={`mt-3 text-[#5F6368] ${
                          isKm ? "text-[15px] leading-[1.7]" : "text-sm leading-relaxed"
                        }`}
                      >
                        {isKm ? item.descriptionKm || item.description : item.description}
                      </p>
                    </div>
                    {user ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCheckoutItem({
                            type: "UPGRADE",
                            slug: item.slug,
                            name: isKm ? item.nameKm || item.name : item.name,
                            price: Number(effectivePrice || 0),
                            originalPrice:
                              item.discountedPrice !== null && item.discountedPrice !== undefined
                                ? Number(item.price)
                                : null,
                          })
                        }
                        className={`mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#D0D5DD] bg-[#FAFAFB] font-semibold text-[#202124] transition hover:border-[#C6283D] hover:bg-[#C6283D] hover:text-white ${
                          isKm ? "text-[14.5px]" : "text-sm"
                        }`}
                      >
                        {isKm ? "ជ្រើសរើសមុខងារនេះ" : "Add Upgrade"}
                      </button>
                    ) : (
                      <Link
                        to={`/register?upgrade=${item.slug}`}
                        className={`mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-[#D0D5DD] bg-[#FAFAFB] font-semibold text-[#202124] transition hover:border-[#C6283D] hover:bg-[#C6283D] hover:text-white ${
                          isKm ? "text-[14.5px]" : "text-sm"
                        }`}
                      >
                        {isKm ? "ជ្រើសរើសមុខងារនេះ" : "Add Upgrade"}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <KhqrCheckoutModal
        open={Boolean(checkoutItem)}
        onClose={() => setCheckoutItem(null)}
        item={checkoutItem}
        telegramHref={telegramHref}
      />
    </section>
  );
}

export default PricingSection;
