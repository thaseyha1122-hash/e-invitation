import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import RoyalLavenderTemplate from "../components/templates/royal-lavender/RoyalLavenderTemplate";
import { sampleRoyalLavenderData } from "../components/templates/royal-lavender/royalLavenderCopy";

function RoyalLavenderDemoPage() {
  return (
    <div>
      <div className="fixed left-4 top-4 z-40">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C8B6E8] bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#40364A] shadow-xs backdrop-blur-xs hover:bg-[#E8DDF5]/40"
        >
          <ArrowLeft size={14} /> Back
        </Link>
      </div>
      <RoyalLavenderTemplate
        data={sampleRoyalLavenderData}
        defaultLanguage="km"
        showCountdown
        showGallery
        showRsvp
      />
    </div>
  );
}

export default RoyalLavenderDemoPage;
