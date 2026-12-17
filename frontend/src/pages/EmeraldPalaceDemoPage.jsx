import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../components/templates/emerald-palace/emeraldPalaceCopy";

function EmeraldPalaceDemoPage() {
  return (
    <div>
      <div className="fixed left-4 top-4 z-40">
        <Link
          to="/templates"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A45B]/60 bg-[#063F32]/90 px-3.5 py-1.5 text-xs font-semibold text-[#E8DCC1] shadow-xs backdrop-blur-xs hover:bg-[#0B5945]"
        >
          <ArrowLeft size={14} /> Back
        </Link>
      </div>
      <EmeraldPalaceTemplate
        data={sampleEmeraldPalaceData}
        defaultLanguage="km"
        showCountdown
        showGallery
        showRsvp
      />
    </div>
  );
}

export default EmeraldPalaceDemoPage;
