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

function PublicHomePage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]">
      <PublicNavbar />
      <main>
        <HeroSection />
        <AboutCollageSection />
        <CategoriesSection />
        <HowItWorks />
        <FeaturedTemplates />
        <PricingSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <PublicFooter />
    </div>
  );
}

export default PublicHomePage;
