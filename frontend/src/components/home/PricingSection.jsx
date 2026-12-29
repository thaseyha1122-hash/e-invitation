import { motion } from "framer-motion";
import { Check, LayoutTemplate, Send, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";
import { apiRequest } from "../../services/api";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "Pricing",
    title: "Choose the Perfect Package",
    description: "Simple one-time packages with clear features and no hidden fees.",
    popular: "Most Popular",
    oneTime: "one-time",
    subscription: "subscription",
    cta: "Create Your Invitation",
    templatesIncluded: (count, mode) =>
      mode === "ALL" ? `All ${count} published templates included` : `${count} templates included`,
    empty: "Pricing packages will be available shortly.",
    error: "Unable to load pricing packages right now.",
  },
  km: {
    eyebrow: "តម្លៃកញ្ចប់",
    title: "ជ្រើសរើសកញ្ចប់ដែលសមស្របបំផុត",
    description: "កញ្ចប់បង់ប្រាក់ម្តង គ្មានថ្លៃសេវាលាក់កំបាំងឡើយ។",
    popular: "ពេញនិយមបំផុត",
    oneTime: "បង់ម្តង",
    subscription: "ជាប្រចាំ",
    cta: "បង្កើតសំបុត្រអញ្ជើញ",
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
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <section
      id="pricing"
      className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />

        {loading ? (
          <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[430px] animate-pulse rounded-lg border border-[var(--color-border)] bg-white p-8"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-lg border border-rose-200 bg-rose-50 px-6 py-8 text-center text-sm font-medium text-rose-700">
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="mt-8 rounded-lg border border-dashed border-[var(--color-border)] bg-white px-6 py-10 text-center text-sm text-[var(--color-text-muted)]">
            {t.empty}
          </div>
        ) : (
          <div className="mt-8 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4 lg:mt-10">
            {packages.map((plan, idx) => {
              const isFeatured = Boolean(plan.featured);
              const badgeLabel =
                plan.badge || (isFeatured ? t.popular : "");
              const desc = isKm ? plan.descriptionKm || plan.description : plan.description;
              const billingLabel =
                plan.billingType === "SUBSCRIPTION" ? t.subscription : t.oneTime;
              const priceText = `$${Number(plan.price || 0).toFixed(plan.price % 1 === 0 ? 0 : 2)}`;

              return (
                <motion.article
                  key={plan.id || plan.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  className={`flex flex-col justify-between rounded-lg border p-8 sm:p-9 ${
                    isFeatured
                      ? "border-[var(--color-primary)] bg-[#191919] text-white shadow-[0_20px_50px_rgba(25,25,25,0.16)]"
                      : "border-[var(--color-border)] bg-white text-[var(--color-text)]"
                  }`}
                >
                  <div>
                    <div className="flex min-h-7 items-center justify-between gap-2">
                      <h3 className="type-subheading font-bold">{plan.name}</h3>
                      {badgeLabel && (
                        <span className="rounded-sm bg-[var(--color-primary)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                          {badgeLabel}
                        </span>
                      )}
                    </div>

                    <p
                      className={`type-body mt-2 text-sm ${
                        isFeatured ? "text-white/70" : "text-[var(--color-text-muted)]"
                      }`}
                    >
                      {desc}
                    </p>

                    <div className="mt-7 flex items-baseline gap-2">
                      <p className="font-display text-5xl font-extrabold tracking-tight">
                        {priceText}
                      </p>
                      <span
                        className={`text-xs font-medium ${
                          isFeatured ? "text-white/60" : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        / {billingLabel}
                      </span>
                    </div>

                    <div
                      className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isFeatured
                          ? "bg-white/10 text-white/90"
                          : "bg-[#FFF0F1] text-[#BE123C]"
                      }`}
                    >
                      <LayoutTemplate size={13} />
                      <span>{t.templatesIncluded(plan.templateCount ?? 0, plan.accessMode)}</span>
                    </div>

                    <ul className="mt-6 space-y-3.5 border-t border-current/12 pt-6">
                      {(plan.features || [])
                        .filter((f) => f.included !== false)
                        .map((feature, fIdx) => (
                          <li
                            key={feature.id || fIdx}
                            className={`type-body flex items-center gap-3 text-sm ${
                              isFeatured
                                ? "text-white/90"
                                : "text-[var(--color-text-secondary)]"
                            }`}
                          >
                            <Check
                              size={16}
                              className="shrink-0 text-[var(--color-primary)]"
                            />
                            <span>{isKm ? feature.textKm || feature.text : feature.text}</span>
                          </li>
                        ))}
                    </ul>
                  </div>

                  <Link
                    to={user ? `/dashboard/events?plan=${plan.slug}` : `/register?plan=${plan.slug}`}
                    className={`type-nav mt-9 block rounded-md px-5 py-3.5 text-center font-semibold transition ${
                      isFeatured
                        ? "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]"
                        : "border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-text)]"
                    }`}
                  >
                    {t.cta}
                  </Link>
                </motion.article>
              );
            })}

            {customPkg && (
              <motion.article
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: 0.22 }}
                className="flex flex-col justify-between rounded-lg border border-dashed border-[#E52D43]/45 bg-white p-7 text-[var(--color-text)] sm:p-8"
              >
                <div>
                  <div className="flex min-h-7 items-center justify-between gap-2">
                    <h3 className="type-subheading font-bold">
                      {isKm ? customPkg.nameKm || customPkg.name : customPkg.name}
                    </h3>
                    <span className="rounded-sm bg-[#FFF0F1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#BE123C]">
                      {isKm ? "តម្រូវការពិសេស" : "Enterprise"}
                    </span>
                  </div>
                  <p className="type-body mt-2 text-sm text-[var(--color-text-muted)]">
                    {isKm ? customPkg.descriptionKm || customPkg.description : customPkg.description}
                  </p>
                  <div className="mt-7">
                    <p className="font-display text-2xl font-extrabold tracking-tight text-[#191919] sm:text-3xl">
                      {isKm ? "ទាក់ទងសួរតម្លៃ" : "Contact for Pricing"}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#667085]">
                      {isKm ? "គ្មានដែនកំណត់ / តាមតម្រូវការ" : "Unlimited / Based on Requirements"}
                    </p>
                  </div>
                  <ul className="mt-6 space-y-3 border-t border-current/12 pt-6">
                    {(customPkg.features || []).map((f, i) => (
                      <li key={f.id || i} className="flex items-center gap-2.5 text-sm text-[#344054]">
                        <Check size={16} className="shrink-0 text-[#E52D43]" />
                        <span>{isKm ? f.textKm || f.text : f.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteError("");
                      setQuoteSuccess("");
                      setQuoteModalOpen(true);
                    }}
                    className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#E52D43] px-4 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    {isKm ? "ស្នើសុំសម្រង់តម្លៃ" : "Request a Quote"}
                  </button>
                  <a
                    href={customPkg.telegramUrl || siteContent.telegramUrl || "https://t.me/likhitdigital"}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                  >
                    <Send size={13} />
                    <span>{isKm ? "ទាក់ទងតាម Telegram" : "Contact on Telegram"}</span>
                  </a>
                </div>
              </motion.article>
            )}
          </div>
        )}

        {/* Request a Quote Modal */}
        {quoteModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
            onClick={() => setQuoteModalOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3.5">
                <div>
                  <h3 className="text-base font-bold text-[#191919]">
                    {isKm ? "ស្នើសុំសម្រង់តម្លៃ" : "Request a Custom Quote"}
                  </h3>
                  <p className="text-xs text-[#667085]">
                    {isKm ? "ប្រាប់យើងអំពីតម្រូវការកម្មវិធីរបស់អ្នក" : "Tell us about your event requirements"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(false)}
                  className="grid size-8 place-items-center rounded-lg border border-[#EAECF0]"
                >
                  <X size={15} />
                </button>
              </div>
              <form onSubmit={handleSubmitQuote} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={quoteForm.customerName}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, customerName: e.target.value }))}
                    placeholder={isKm ? "ឈ្មោះរបស់អ្នក *" : "Your name *"}
                    className="h-10 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                  <input
                    required
                    value={quoteForm.contact}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, contact: e.target.value }))}
                    placeholder={isKm ? "ទូរស័ព្ទ / Telegram / អ៊ីមែល *" : "Phone / Telegram / Email *"}
                    className="h-10 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    value={quoteForm.eventType}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, eventType: e.target.value }))}
                    placeholder={isKm ? "ប្រភេទកម្មវិធី" : "Event type"}
                    className="h-10 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                  <input
                    value={quoteForm.expectedGuests}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, expectedGuests: e.target.value }))}
                    placeholder={isKm ? "ចំនួនភ្ញៀវ" : "Guests"}
                    className="h-10 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                  <input
                    value={quoteForm.duration}
                    onChange={(e) => setQuoteForm((f) => ({ ...f, duration: e.target.value }))}
                    placeholder={isKm ? "រយៈពេល" : "Duration"}
                    className="h-10 rounded-lg border border-[#EAECF0] px-3 text-xs outline-none focus:border-[#E52D43]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={quoteForm.requirements}
                  onChange={(e) => setQuoteForm((f) => ({ ...f, requirements: e.target.value }))}
                  placeholder={isKm ? "តម្រូវការពិសេស..." : "Special requirements..."}
                  className="w-full rounded-lg border border-[#EAECF0] px-3 py-2 text-xs outline-none focus:border-[#E52D43]"
                />
                {quoteError && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">{quoteError}</p>
                )}
                {quoteSuccess && (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{quoteSuccess}</p>
                )}
                <button
                  type="submit"
                  disabled={submittingQuote}
                  className="h-10 w-full rounded-lg bg-[#E52D43] text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {submittingQuote
                    ? isKm
                      ? "កំពុងផ្ញើ..."
                      : "Sending..."
                    : isKm
                      ? "ផ្ញើសំណើសម្រង់តម្លៃ"
                      : "Submit Quote Request"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Individual Upgrades Section */}
        {upgrades.length > 0 && (
          <div className="mt-12 border-t border-[var(--color-border)] pt-10">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1 text-xs font-semibold text-[#BE123C]">
                <Sparkles size={12} />
                {isKm ? "ជម្រើសបន្ថែមដាច់ដោយឡែក" : "Flexible Add-ons"}
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#191919]">
                {isKm ? "ការបន្ថែមមុខងារដាច់ដោយឡែក" : "Individual Upgrades"}
              </h3>
              <p className="mx-auto mt-1 max-w-xl text-sm text-[var(--color-text-muted)]">
                {isKm
                  ? "ទិញតែគំរូ ឬមុខងារបន្ថែមដែលអ្នកត្រូវការ ដោយមិនចាំបាច់ទិញកញ្ចប់ធំឡើយ។"
                  : "Purchase individual templates, extra capacity, or custom design services without buying a full package."}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upgrades.map((item) => {
                const effectivePrice =
                  item.discountedPrice !== null && item.discountedPrice !== undefined
                    ? item.discountedPrice
                    : item.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[#EAECF0] bg-white p-5 transition hover:border-[#E52D43]/40 hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#E52D43]">
                            {item.type.replace(/_/g, " ")}
                          </span>
                          <h4 className="mt-0.5 text-base font-bold text-[#191919]">
                            {isKm ? item.nameKm || item.name : item.name}
                          </h4>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-xl font-extrabold text-[#191919]">
                            ${Number(effectivePrice).toFixed(effectivePrice % 1 === 0 ? 0 : 2)}
                          </p>
                          {item.discountedPrice !== null && item.discountedPrice !== undefined && (
                            <p className="text-xs text-[#98A2B3] line-through">
                              ${Number(item.price).toFixed(item.price % 1 === 0 ? 0 : 2)}
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#667085]">
                        {isKm ? item.descriptionKm || item.description : item.description}
                      </p>
                    </div>
                    <Link
                      to={user ? `/dashboard/events?upgrade=${item.slug}` : `/register?upgrade=${item.slug}`}
                      className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-[#EAECF0] bg-[#FAFAFB] text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:bg-[#E52D43] hover:text-white"
                    >
                      {isKm ? "ជ្រើសរើសមុខងារនេះ" : "Add Upgrade"}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default PricingSection;
