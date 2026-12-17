import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import RoyalAngkorTemplate from "../components/templates/royal-angkor/RoyalAngkorTemplate";
import { sampleRoyalAngkorData } from "../components/templates/royal-angkor/royalAngkorCopy";

const COLOR_PRESETS = [
  { id: "burgundy", label: "Burgundy", primary: "#4A0A16", accent: "#D4AF37" },
  { id: "sapphire", label: "Sapphire", primary: "#162B4D", accent: "#D4AF37" },
  { id: "emerald", label: "Emerald", primary: "#123C32", accent: "#C6A15B" },
  { id: "bronze", label: "Bronze", primary: "#4B3228", accent: "#D4AF37" },
];

function RoyalAngkorDemoPage() {
  const [preset, setPreset] = useState(COLOR_PRESETS[0]);

  return (
    <div>
      <div className="fixed left-4 top-14 z-40 flex flex-wrap items-center gap-2">
        <Link
          to="/templates"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs backdrop-blur-md hover:bg-black/70"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setPreset(c)}
              title={c.label}
              aria-label={`Switch theme to ${c.label}`}
              className={`h-5 w-5 rounded-full border-2 transition ${
                preset.id === c.id ? "scale-110 border-white" : "border-white/40 opacity-80 hover:opacity-100"
              }`}
              style={{ backgroundColor: c.primary }}
            />
          ))}
        </div>
      </div>

      <RoyalAngkorTemplate
        data={{
          ...sampleRoyalAngkorData,
          primaryColor: preset.primary,
          accentColor: preset.accent,
        }}
        defaultLanguage="km"
        showGallery
        showRsvp
      />
    </div>
  );
}

export default RoyalAngkorDemoPage;
