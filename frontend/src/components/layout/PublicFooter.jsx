import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    subtitle: "BY DIGITX TECHNOLOGY",
    brandDesc: "Digital invitations and event management crafted in Cambodia.",
    navHeading: "Explore",
    home: "Home",
    events: "Events",
    howItWorks: "How It Works",
    templates: "Templates",
    pricing: "Pricing",
    faq: "FAQ",
    accountHeading: "Get Started",
    browseAll: "Browse All Templates",
    signIn: "Sign In",
    createAccount: "Create Account",
    contactHeading: "Contact",
    location: "Phnom Penh, Cambodia",
    copyright: "© 2026 LIKHiT DIGITAL. All rights reserved.",
    crafted: "Crafted with care in Cambodia",
  },
  km: {
    subtitle: "ដោយ DIGITX TECHNOLOGY",
    brandDesc: "វេទិកាសំបុត្រអញ្ជើញឌីជីថល និងការគ្រប់គ្រងកម្មវិធីទំនើបនៅកម្ពុជា។",
    navHeading: "ស្វែងយល់",
    home: "ទំព័រដើម",
    events: "កម្មវិធី",
    howItWorks: "របៀបប្រើប្រាស់",
    templates: "គំរូលិខិតអញ្ជើញ",
    pricing: "តម្លៃ",
    faq: "សំណួរញឹកញាប់",
    accountHeading: "ចាប់ផ្តើម",
    browseAll: "មើលគំរូទាំងអស់",
    signIn: "ចូលគណនី",
    createAccount: "បង្កើតគណនី",
    contactHeading: "ទំនាក់ទំនង",
    location: "រាជធានីភ្នំពេញ ប្រទេសកម្ពុជា",
    copyright: "© 2026 LIKHiT DIGITAL រក្សាសិទ្ធិគ្រប់យ៉ាង។",
    crafted: "បង្កើតឡើងដោយយកចិត្តទុកដាក់នៅកម្ពុជា",
  },
};

function PublicFooter() {
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();

  const t = {
    ...base,
    brandDesc:
      language === "en" && siteContent.footerDesc ? siteContent.footerDesc : base.brandDesc,
    location:
      language === "en" && siteContent.contactLocation
        ? siteContent.contactLocation
        : base.location,
    contactEmail: siteContent.contactEmail || "hello@evorainvite.com",
  };

  const exploreLinks = [
    { label: t.home, to: "/#home" },
    { label: t.events, to: "/#categories" },
    { label: t.howItWorks, to: "/#how-it-works" },
    { label: t.templates, to: "/#templates" },
    { label: t.pricing, to: "/#pricing" },
    { label: t.faq, to: "/#faq" },
  ];

  return (
    <footer id="about" className="border-t border-white/10 bg-[var(--color-text)] text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">
        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-white/10 font-serif text-lg font-semibold text-[var(--color-gold)]">
                E
              </span>
              <p className="text-sm font-bold tracking-[0.16em]">LIKHiT DIGITAL</p>
            </Link>
            <p className="type-body mt-4 max-w-xs text-sm text-white/70">{t.brandDesc}</p>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-3">
            <p className="type-label uppercase tracking-[0.18em] text-[var(--color-gold)]">
              {t.navHeading}
            </p>
            <div className="type-nav mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-white/75">
              {exploreLinks.map((item) => (
                <a
                  key={item.to}
                  href={item.to}
                  className="w-fit transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Account / Quick Actions */}
          <div className="lg:col-span-2">
            <p className="type-label uppercase tracking-[0.18em] text-[var(--color-gold)]">
              {t.accountHeading}
            </p>
            <div className="type-nav mt-4 flex flex-col gap-2.5 text-sm text-white/75">
              <Link
                to="/templates"
                className="inline-flex w-fit items-center gap-1 transition-colors hover:text-white"
              >
                <span>{t.browseAll}</span>
                <ArrowUpRight size={13} />
              </Link>
              <Link to="/login" className="w-fit transition-colors hover:text-white">
                {t.signIn}
              </Link>
              <Link to="/register" className="w-fit transition-colors hover:text-white">
                {t.createAccount}
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <p className="type-label uppercase tracking-[0.18em] text-[var(--color-gold)]">
              {t.contactHeading}
            </p>
            <div className="type-nav mt-4 space-y-3 text-sm text-white/75">
              <a
                href={`mailto:${t.contactEmail}`}
                className="flex w-fit items-center gap-2.5 transition-colors hover:text-white"
              >
                <Mail size={15} className="shrink-0 text-[var(--color-gold)]" />
                <span>{t.contactEmail}</span>
              </a>
              <p className="flex items-center gap-2.5">
                <MapPin size={15} className="shrink-0 text-[var(--color-gold)]" />
                <span>{t.location}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>{t.copyright}</p>
          <p>{t.crafted}</p>
        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;
