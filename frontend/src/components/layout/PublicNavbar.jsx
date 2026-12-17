import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";

const navCopy = {
  en: {
    home: "Home",
    templates: "Templates",
    events: "Events",
    howItWorks: "How It Works",
    pricing: "Pricing",
    signIn: "Sign In",
    getStarted: "Get Started",
    dashboard: "Dashboard",
  },
  km: {
    home: "ទំព័រដើម",
    templates: "គំរូលិខិតអញ្ជើញ",
    events: "កម្មវិធី",
    howItWorks: "របៀបប្រើប្រាស់",
    pricing: "តម្លៃ",
    signIn: "ចូលគណនី",
    getStarted: "ចាប់ផ្តើម",
    dashboard: "ផ្ទាំងគ្រប់គ្រង",
  },
};

function PublicNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const t = navCopy[language] || navCopy.en;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const links = [
    { label: t.home, href: "#home" },
    { label: t.events, href: "#categories" },
    { label: t.howItWorks, href: "#how-it-works" },
    { label: t.templates, href: "#templates" },
    { label: t.pricing, href: "#pricing" },
  ];

  const dashboardTarget = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/dashboard"
    : "/login";

  useEffect(() => {
    if (location.pathname === "/templates") {
      setActiveHref("#templates");
      return undefined;
    }

    const sectionIds = ["home", "categories", "how-it-works", "templates", "pricing"];
    const updateActiveOnScroll = () => {
      setScrolled(window.scrollY > 20);
      const scrollOffset = 140;
      let current = "#home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= scrollOffset) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);
    };

    updateActiveOnScroll();
    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveOnScroll);
  }, [location.pathname]);

  const handleLinkClick = (event, href) => {
    setActiveHref(href);
    setIsOpen(false);
    if (location.pathname !== "/") {
      event.preventDefault();
      navigate(`/${href}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--color-border)] bg-white/95 shadow-[0_8px_30px_rgba(48,36,58,0.06)] backdrop-blur-md"
          : "border-b border-[var(--color-border)]/50 bg-white/85 backdrop-blur-sm"
      }`}
    >
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-secondary)] to-[var(--color-gold)]"
      />
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-8"
        aria-label="Main navigation"
      >
        <a
          href="#home"
          className="group flex shrink-0 items-center gap-2.5"
          onClick={(e) => handleLinkClick(e, "#home")}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] font-serif text-lg font-semibold text-white shadow-xs transition-transform group-hover:scale-105">
            E
          </span>
          <span className="block text-sm font-bold tracking-[0.16em] text-[var(--color-text)]">
            LIKHiT DIGITAL
          </span>
        </a>

        <div className="hidden items-center gap-1 rounded-full border border-[#E4D9EE] bg-[#F3EDF8] p-1 lg:flex">
          {links.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`type-nav relative whitespace-nowrap rounded-full px-4 py-1.5 transition-colors ${
                  isActive
                    ? "font-semibold text-[var(--color-primary)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_rgba(118,83,154,0.12)]"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <div className="inline-flex rounded-full border border-[#E4D9EE] bg-[#F3EDF8] p-0.5 type-label">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-full px-2.5 py-1 transition ${
                language === "en"
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("km")}
              className={`rounded-full px-2.5 py-1 transition ${
                language === "km"
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              }`}
            >
              ខ្មែរ
            </button>
          </div>

          {user ? (
            <Link
              to={dashboardTarget}
              className="type-nav inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2 font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
            >
              <span>{t.dashboard}</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="type-nav whitespace-nowrap rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-4 py-2 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:bg-[#F3EDF8]"
              >
                {t.signIn}
              </Link>
              <Link
                to="/register"
                className="type-nav inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-5 py-2 font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
              >
                <span>{t.getStarted}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "km" : "en")}
            className="type-label rounded-full border border-[var(--color-border)] bg-white px-3 py-2 text-[var(--color-text)]"
          >
            {language === "en" ? "ខ្មែរ" : "EN"}
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-text)]"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[var(--color-border)] bg-white px-5 py-5 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {links.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`type-nav rounded-xl px-4 py-3 ${
                      isActive
                        ? "bg-[var(--color-soft-lavender)] font-semibold text-[var(--color-primary)]"
                        : "text-[var(--color-text)] hover:bg-[var(--color-soft-lavender)]/60"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}

              {user ? (
                <Link
                  to={dashboardTarget}
                  className="type-nav mt-3 rounded-full bg-[var(--color-primary)] px-4 py-3 text-center font-semibold text-white"
                  onClick={() => setIsOpen(false)}
                >
                  {t.dashboard}
                </Link>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    className="type-nav rounded-full border border-[var(--color-border)] px-4 py-3 text-center font-semibold text-[var(--color-text)]"
                    onClick={() => setIsOpen(false)}
                  >
                    {t.signIn}
                  </Link>
                  <Link
                    to="/register"
                    className="type-nav rounded-full bg-[var(--color-primary)] px-4 py-3 text-center font-semibold text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    {t.getStarted}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default PublicNavbar;
