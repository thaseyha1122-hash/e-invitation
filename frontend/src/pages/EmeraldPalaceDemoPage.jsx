import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../components/templates/emerald-palace/emeraldPalaceCopy";

function EmeraldPalaceDemoPage() {
  return (
    <EmeraldPalaceTemplate
      data={sampleEmeraldPalaceData}
      defaultLanguage="km"
      backHref="/templates"
      showCountdown
      showGallery
      showRsvp
    />
  );
}

export default EmeraldPalaceDemoPage;
