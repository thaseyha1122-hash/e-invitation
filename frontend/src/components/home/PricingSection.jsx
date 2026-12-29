import { motion } from "framer-motion";
import { Check, LayoutTemplate } from "lucide-react";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest("/pricing/packages")
      .then((res) => {
        if (!active) return;
        setPackages(Array.isArray(res.data) ? res.data : []);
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
          <div className="mt-8 grid items-stretch gap-6 lg:mt-10 lg:grid-cols-3">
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
          </div>
        )}
      </div>
    </section>
  );
}

export default PricingSection;
