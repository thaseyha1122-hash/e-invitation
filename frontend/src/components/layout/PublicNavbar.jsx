import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, Menu, Sparkles, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import brandLogo from "../../assets/logo/second-logo.png";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";

const navCopy = {
  en: {
    home: "Home",
    events: "Events",
    howItWorks: "How It Works",
    templates: "Templates",
    pricing: "Pricing",
    newYear: "New Year 2027",
    signIn: "Sign In",
    getStarted: "Get Started",
    dashboard: "Dashboard",
  },
  km: {
    home: "ទំព័រដើម",
    events: "កម្មវិធី",
    howItWorks: "របៀបប្រើប្រាស់",
    templates: "គំរូលិខិតអញ្ជើញ",
    pricing: "តម្លៃ",
    newYear: "ឆ្នាំថ្មី 2027",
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
      ? "/admin/dashboard"
      : "/dashboard"
    : "/login";

  useEffect(() => {
    if (location.pathname === "/templates") {
      setActiveHref("#templates");
      return undefined;
    }
    if (location.pathname.startsWith("/new-year-2027")) {
      setActiveHref("/new-year-2027");
      return undefined;
    }

    const sectionIds = ["home", "categories", "how-it-works", "templates", "pricing"];
    const updateActiveOnScroll = () => {
      setScrolled(window.scrollY > 12);
      const scrollOffset = 150;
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
      navigate(user ? `/?view=public${href}` : `/${href}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white transition-shadow duration-200 ${
        scrolled
          ? "border-[var(--color-border)] shadow-[0_4px_20px_rgba(25,25,25,0.06)]"
          : "border-[var(--color-border)]"
      }`}
    >
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[var(--color-primary)]"
      />

      <nav
        className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 sm:h-[68px] sm:px-6 lg:h-[84px] lg:px-10"
        aria-label="Main navigation"
      >
        {/* Left: Brand Logo */}
        <a
          href="#home"
          className="group flex shrink-0 items-center gap-2.5"
          onClick={(e) => handleLinkClick(e, "#home")}
        >
          <img
            src={brandLogo}
            alt="LIKHiT DIGITAL"
            className="size-9 shrink-0 rounded-md object-contain sm:size-10"
          />
          <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--color-text)] sm:text-xl">
            LIKHiT{" "}
            <span className="text-[var(--color-primary)]">Digital</span>
          </span>
        </a>

        {/* Right: Navigation Links + Language + Actions */}
        <div className="hidden items-center gap-8 lg:flex">
          <div className="flex items-center gap-6">
            {links.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`type-nav relative whitespace-nowrap py-2 transition-colors ${
                    isActive
                      ? "font-semibold text-[var(--color-primary)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navActiveIndicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-primary)]"
                    />
                  )}
                </a>
              );
            })}
            <Link
              to="/new-year-2027"
              className={`type-nav group relative inline-flex items-center gap-1.5 whitespace-nowrap py-2 transition-colors ${
                activeHref === "/new-year-2027"
                  ? "font-semibold text-[var(--color-primary)]"
                  : "text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
              }`}
            >
              <motion.span
                aria-hidden="true"
                animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.18, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex text-[var(--color-primary)]"
              >
                <Sparkles size={14} />
              </motion.span>
              <span>{t.newYear}</span>
              <motion.span
                animate={{ opacity: [1, 0.55, 1], scale: [1, 1.06, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-full bg-[var(--color-primary)] px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-white"
              >
                {language === "km" ? "ឥតគិតថ្លៃ" : "Free"}
              </motion.span>
              {activeHref === "/new-year-2027" && (
                <motion.span
                  layoutId="navActiveIndicator"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-primary)]"
                />
              )}
            </Link>
          </div>

          <div className="flex items-center gap-3 border-l border-[var(--color-border)] pl-6">
            <div className="inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-[4px] px-2.5 py-1 transition ${
                  language === "en"
                    ? "bg-white text-[var(--color-text)] shadow-xs"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage("km")}
                className={`rounded-[4px] px-2.5 py-1 transition ${
                  language === "km"
                    ? "bg-white text-[var(--color-text)] shadow-xs"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                }`}
              >
                ខ្មែរ
              </button>
            </div>

            {user ? (
              <Link
                to={dashboardTarget}
                className="type-nav group inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md bg-[var(--color-primary)] px-5 py-2 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-dark)]"
              >
                <span>{t.dashboard}</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="type-nav group inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md bg-[var(--color-primary)] px-5 py-2 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-dark)]"
              >
                <span>{t.getStarted}</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "km" : "en")}
            className="inline-flex h-10 items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)]"
          >
            {language === "en" ? "ខ្មែរ" : "EN"}
          </button>
          <Link
            to={user ? "/dashboard" : "/login"}
            aria-label={user ? user.fullName || t.dashboard : t.signIn}
            title={user ? user.fullName || t.dashboard : t.signIn}
            className={`grid size-10 shrink-0 place-items-center rounded-full border transition ${
              user
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]"
                : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            }`}
          >
            <User size={18} />
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[var(--color-border)] bg-white px-5 pb-6 pt-2 shadow-lg lg:hidden"
          >
            <div className="mx-auto flex max-w-[1280px] flex-col divide-y divide-[var(--color-border)]">
              {links.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`type-nav flex min-h-[48px] items-center justify-between py-2.5 transition ${
                      isActive
                        ? "font-semibold text-[var(--color-primary)]"
                        : "text-[var(--color-text)] hover:text-[var(--color-primary)]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="size-1.5 rounded-full bg-[var(--color-primary)]" />}
                  </a>
                );
              })}
              <Link
                to="/new-year-2027"
                onClick={() => setIsOpen(false)}
                className={`type-nav flex min-h-[48px] items-center justify-between py-2.5 transition ${
                  activeHref === "/new-year-2027"
                    ? "font-semibold text-[var(--color-primary)]"
                    : "font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.18, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="inline-flex"
                  >
                    <Sparkles size={15} />
                  </motion.span>
                  <span>{t.newYear}</span>
                </span>
                <motion.span
                  animate={{ opacity: [1, 0.55, 1], scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                >
                  {language === "km" ? "ឥតគិតថ្លៃ" : "Free"}
                </motion.span>
              </Link>
            </div>

            <div className="mt-5">
              {user ? (
                <Link
                  to={dashboardTarget}
                  className="type-nav flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[var(--color-primary)] px-4 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-dark)]"
                  onClick={() => setIsOpen(false)}
                >
                  <span>{t.dashboard}</span>
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="type-nav flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[var(--color-primary)] px-4 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-dark)]"
                  onClick={() => setIsOpen(false)}
                >
                  <span>{t.getStarted}</span>
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default PublicNavbar;
