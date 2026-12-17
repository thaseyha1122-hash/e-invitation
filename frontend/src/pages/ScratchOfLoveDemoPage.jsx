import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import ScratchOfLoveTemplate from "../components/templates/scratch-of-love/ScratchOfLoveTemplate";
import { sampleScratchOfLoveData } from "../components/templates/scratch-of-love/scratchOfLoveCopy";

function ScratchOfLoveDemoPage() {
  return (
    <div>
      <div className="fixed left-4 top-4 z-40">
        <Link
          to="/templates"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A46A] bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#36242A] shadow-xs backdrop-blur-xs hover:bg-[#FDF8F5]"
        >
          <ArrowLeft size={14} /> Back
        </Link>
      </div>
      <ScratchOfLoveTemplate
        data={sampleScratchOfLoveData}
        defaultLanguage="km"
        showCountdown
        showGallery
        showRsvp
      />
    </div>
  );
}

export default ScratchOfLoveDemoPage;
