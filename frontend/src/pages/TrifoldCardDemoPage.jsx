import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import TrifoldCardTemplate from "../components/templates/wedding-trifold-card/TrifoldCardTemplate";
import { sampleTrifoldCardData } from "../components/templates/wedding-trifold-card/trifoldCardCopy";

function TrifoldCardDemoPage() {
  return (
    <div>
      <div className="fixed left-4 top-4 z-40">
        <Link
          to="/templates"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A66B] bg-[#FAF6EE]/95 px-3.5 py-1.5 text-xs font-semibold text-[#2F352E] shadow-xs backdrop-blur-xs hover:bg-[#F3ECDF]"
        >
          <ArrowLeft size={14} /> Back
        </Link>
      </div>
      <TrifoldCardTemplate
        data={sampleTrifoldCardData}
        defaultLanguage="km"
        showCountdown
        showGallery
        showRsvp
      />
    </div>
  );
}

export default TrifoldCardDemoPage;
