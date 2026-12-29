import AboutCollageSection from "../components/home/AboutCollageSection";
import CategoriesSection from "../components/home/CategoriesSection";
import FaqSection from "../components/home/FaqSection";
import FeaturedTemplates from "../components/home/FeaturedTemplates";
import FinalCtaSection from "../components/home/FinalCtaSection";
import HeroSection from "../components/home/HeroSection";
import HowItWorks from "../components/home/HowItWorks";
import PricingSection from "../components/home/PricingSection";
import PublicFooter from "../components/layout/PublicFooter";
import PublicNavbar from "../components/layout/PublicNavbar";
import {
  DEFAULT_SECTION_ORDER,
  getPublicSiteCssVars,
} from "../config/publicSiteConfig";
import { usePublicSiteContent } from "../hooks/usePublicSiteContent";

const SECTION_COMPONENTS = {
  hero: HeroSection,
  about: AboutCollageSection,
  categories: CategoriesSection,
  howItWorks: HowItWorks,
  templates: FeaturedTemplates,
  pricing: PricingSection,
  faq: FaqSection,
  testimonialsCta: FinalCtaSection,
};

function PublicHomePage() {
  const siteContent = usePublicSiteContent();
  const sectionOrder = Array.isArray(siteContent.sectionOrder)
    ? siteContent.sectionOrder
    : DEFAULT_SECTION_ORDER;
  const hiddenSections = siteContent.hiddenSections || {};
  const cssVars = getPublicSiteCssVars(siteContent.design);

  return (
    <div
      className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]"
      style={cssVars}
    >
      {!hiddenSections.header && <PublicNavbar />}
      <main>
        {sectionOrder.map((sectionId) => {
          if (hiddenSections[sectionId]) return null;
          const SectionComponent = SECTION_COMPONENTS[sectionId];
          if (!SectionComponent) return null;
          return <SectionComponent key={sectionId} />;
        })}
      </main>
      {!hiddenSections.footer && <PublicFooter />}
    </div>
  );
}

export default PublicHomePage;
