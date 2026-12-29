import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone, Send, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import brandLogo from "../../assets/logo/second-logo.png";
import simpleWayLogo from "../../assets/logo/simple_way.png";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

function normalizeTelegramUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://t.me/${trimmed.replace(/^@/, "")}`;
}

function normalizeExternalUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function FacebookIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
    </svg>
  );
}

function InstagramIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.27 0 .53.04.77.12V9.7a5.66 5.66 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.33 7.33 0 0 0 4.28 1.37V7.3a4.28 4.28 0 0 1-3.22-1.48z" />
    </svg>
  );
}

const copy = {
  en: {
    brandDesc:
      "Digital invitations and modern event management built by Simple Way Digital Solution in Phnom Penh, Cambodia.",
    ctaLabel: "Explore Our Templates",
    navHeading: "Explore",
    home: "Home",
    events: "Events",
    howItWorks: "How It Works",
    templates: "Templates",
    pricing: "Pricing",
    faq: "FAQ",
    accountHeading: "Platform",
    browseAll: "All Templates",
    signIn: "Sign In",
    createAccount: "Create Account",
    contactHeading: "Contact",
    location: "Phnom Penh, Cambodia",
    copyright: "© 2026 Likhit Digital. All rights reserved.",
    builtPrefix: "Developed by",
    builtBrand: "Simple Way Digital Solution",
    builtSuffix: "· Cambodia",
  },
  km: {
    brandDesc:
      "វេទិកាសំបុត្រអញ្ជើញឌីជីថល និងការគ្រប់គ្រងកម្មវិធីទំនើប បង្កើតឡើងដោយ Simple Way Digital Solution នៅរាជធានីភ្នំពេញ។",
    ctaLabel: "ស្វែងរកគំរូទាំងអស់",
    navHeading: "ស្វែងយល់",
    home: "ទំព័រដើម",
    events: "កម្មវិធី",
    howItWorks: "របៀបប្រើប្រាស់",
    templates: "គំរូលិខិតអញ្ជើញ",
    pricing: "តម្លៃ",
    faq: "សំណួរញឹកញាប់",
    accountHeading: "វេទិកា",
    browseAll: "មើលគំរូទាំងអស់",
    signIn: "ចូលគណនី",
    createAccount: "បង្កើតគណនី",
    contactHeading: "ទំនាក់ទំនង",
    location: "រាជធានីភ្នំពេញ ប្រទេសកម្ពុជា",
    copyright: "© 2026 Likhit Digital រក្សាសិទ្ធិគ្រប់យ៉ាង។",
    builtPrefix: "អភិវឌ្ឍដោយ",
    builtBrand: "Simple Way Digital Solution",
    builtSuffix: "· កម្ពុជា",
  },
};

function PublicFooter() {
  const { language } = useLanguage();
  const [showLogoPreview, setShowLogoPreview] = useState(false);
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();

  const t = {
    ...base,
    brandDesc:
      language === "km"
        ? siteContent.footerDescKm || base.brandDesc
        : siteContent.footerDesc || base.brandDesc,
    location:
      language === "km"
        ? siteContent.contactLocationKm || base.location
        : siteContent.contactLocation || base.location,
    contactEmail: siteContent.contactEmail || "hello@evorainvite.com",
    contactPhone: String(siteContent.contactPhone || "").trim(),
    contactTelegram: String(siteContent.contactTelegram || "").trim(),
    telegramUrl: normalizeTelegramUrl(siteContent.contactTelegram),
    facebookUrl: normalizeExternalUrl(siteContent.facebookUrl),
    instagramUrl: normalizeExternalUrl(siteContent.instagramUrl),
    tiktokUrl: normalizeExternalUrl(siteContent.tiktokUrl),
  };

  const socialLinks = [
    t.telegramUrl && { label: "Telegram", href: t.telegramUrl, icon: <Send size={15} /> },
    t.facebookUrl && { label: "Facebook", href: t.facebookUrl, icon: <FacebookIcon size={15} /> },
    t.instagramUrl && { label: "Instagram", href: t.instagramUrl, icon: <InstagramIcon size={15} /> },
    t.tiktokUrl && { label: "TikTok", href: t.tiktokUrl, icon: <TikTokIcon size={15} /> },
  ].filter(Boolean);

  const exploreLinks = [
    { label: t.home, to: "/#home" },
    { label: t.events, to: "/#categories" },
    { label: t.howItWorks, to: "/#how-it-works" },
    { label: t.templates, to: "/#templates" },
    { label: t.pricing, to: "/#pricing" },
    { label: t.faq, to: "/#faq" },
  ];

  return (
    <footer id="about" className="border-t border-[#E5E7EB] bg-white text-[#191919]">
      {/* Main Multi-Column Footer */}
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 — Brand Identity */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src={brandLogo}
                alt="Likhit Digital"
                className="size-10 shrink-0 rounded-md object-contain"
              />
              <span className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#191919]">
                LIKHiT <span className="text-[#E52D43]">Digital</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#666B75]">
              {t.brandDesc}
            </p>

            <Link
              to="/templates"
              className="group mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E52D43] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
            >
              <span>{t.ctaLabel}</span>
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* Mobile 2-Column Nav Wrapper (Explore + Platform) */}
          <div className="grid grid-cols-2 gap-8 sm:col-span-1 sm:grid-cols-2 lg:contents">
            {/* Column 2 — Explore */}
            <div className="lg:col-span-3">
              <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] text-[#191919]">
                <span className="h-[2px] w-4 bg-[#E52D43]" aria-hidden="true" />
                <span>{t.navHeading}</span>
              </p>
              <ul className="mt-4 space-y-3 text-[15px] text-[#666B75]">
                {exploreLinks.map((item) => (
                  <li key={item.to}>
                    <a
                      href={item.to}
                      className="inline-flex items-center transition-colors hover:text-[#E52D43]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 — Platform */}
            <div className="lg:col-span-2">
              <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] text-[#191919]">
                <span className="h-[2px] w-4 bg-[#E52D43]" aria-hidden="true" />
                <span>{t.accountHeading}</span>
              </p>
              <ul className="mt-4 space-y-3 text-[15px] text-[#666B75]">
                <li>
                  <Link
                    to="/templates"
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-[#E52D43]"
                  >
                    <span>{t.browseAll}</span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-[#666B75] transition-colors group-hover:text-[#E52D43]"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="inline-flex items-center transition-colors hover:text-[#E52D43]"
                  >
                    {t.signIn}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="inline-flex items-center transition-colors hover:text-[#E52D43]"
                  >
                    {t.createAccount}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 4 — Contact */}
          <div className="sm:col-span-1 lg:col-span-3">
            <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] text-[#191919]">
              <span className="h-[2px] w-4 bg-[#E52D43]" aria-hidden="true" />
              <span>{t.contactHeading}</span>
            </p>
            <div className="mt-4 space-y-3.5 text-[15px] text-[#666B75]">
              <a
                href={`mailto:${t.contactEmail}`}
                className="group flex w-fit items-center gap-3 transition-colors hover:text-[#E52D43]"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[#E5E7EB] bg-[#FFF0F1] text-[#E52D43]">
                  <Mail size={15} />
                </span>
                <span className="break-all font-medium text-[#191919] transition-colors group-hover:text-[#E52D43]">
                  {t.contactEmail}
                </span>
              </a>

              {t.contactPhone && (
                <a
                  href={`tel:${t.contactPhone.replace(/\s+/g, "")}`}
                  className="group flex w-fit items-center gap-3 transition-colors hover:text-[#E52D43]"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[#E5E7EB] bg-[#FFF0F1] text-[#E52D43]">
                    <Phone size={15} />
                  </span>
                  <span className="font-medium text-[#191919] transition-colors group-hover:text-[#E52D43]">
                    {t.contactPhone}
                  </span>
                </a>
              )}

              {t.telegramUrl && (
                <a
                  href={t.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-fit items-center gap-3 transition-colors hover:text-[#E52D43]"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[#E5E7EB] bg-[#FFF0F1] text-[#E52D43]">
                    <Send size={15} />
                  </span>
                  <span className="font-medium text-[#191919] transition-colors group-hover:text-[#E52D43]">
                    {/^https?:\/\//i.test(t.contactTelegram) ? "Telegram" : t.contactTelegram}
                  </span>
                </a>
              )}

              <div className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[#E5E7EB] bg-[#FFF0F1] text-[#E52D43]">
                  <MapPin size={15} />
                </span>
                <span>{t.location}</span>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="grid size-9 place-items-center rounded-md border border-[#E5E7EB] bg-white text-[#191919] transition hover:border-[#E52D43] hover:bg-[#FFF0F1] hover:text-[#E52D43]"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dark Charcoal Bottom Bar */}
      <div className="bg-[#191919] text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 py-4 text-center text-[13px] text-white/70 sm:flex-row sm:px-6 sm:text-left lg:px-10">
          <p>{t.copyright}</p>
          <p className="inline-flex flex-wrap items-center justify-center gap-2 sm:justify-end">
            <span>{t.builtPrefix}</span>
            <button
              type="button"
              onClick={() => setShowLogoPreview(true)}
              title="View Simple Way Digital Solution logo"
              className="inline-flex cursor-zoom-in items-center gap-1.5 rounded-md bg-white px-2 py-0.5 shadow-xs transition hover:scale-105"
            >
              <img
                src={simpleWayLogo}
                alt="Simple Way Digital Solution"
                className="h-4 w-auto object-contain"
              />
            </button>
            <span className="font-semibold text-[#E52D43]">{t.builtBrand}</span>
            <span>{t.builtSuffix}</span>
          </p>
        </div>
      </div>

      {showLogoPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowLogoPreview(false)}
        >
          <button
            type="button"
            onClick={() => setShowLogoPreview(false)}
            aria-label="Close logo preview"
            className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={20} />
          </button>
          <div
            className="flex max-h-[92vh] max-w-3xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={simpleWayLogo}
              alt="Simple Way Digital Solution"
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <p className="text-sm font-bold text-white/95">Simple Way Digital Solution</p>
          </div>
        </div>
      )}
    </footer>
  );
}

export default PublicFooter;
