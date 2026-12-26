import { useEffect, useState } from "react";
import EmeraldPalaceTemplate from "../components/templates/emerald-palace/EmeraldPalaceTemplate";
import { sampleEmeraldPalaceData } from "../components/templates/emerald-palace/emeraldPalaceCopy";
import { apiRequest } from "../services/api";

function mergeTemplateData(template) {
  if (!template) return sampleEmeraldPalaceData;
  const cfg = template.defaultConfigJson || {};
  const nonEmptyCfg = Object.fromEntries(
    Object.entries(cfg).filter(([, value]) => {
      if (value === null || value === undefined) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    })
  );

  const gallery =
    Array.isArray(cfg.gallery) && cfg.gallery.length > 0
      ? cfg.gallery
      : sampleEmeraldPalaceData.gallery;

  return {
    ...sampleEmeraldPalaceData,
    ...nonEmptyCfg,
    primaryColor: nonEmptyCfg.primaryColor || template.previewColor || sampleEmeraldPalaceData.primaryColor,
    accentColor: nonEmptyCfg.accentColor || template.accentColor || sampleEmeraldPalaceData.accentColor,
    coverImageUrl: nonEmptyCfg.coverImageUrl || template.coverImageUrl || sampleEmeraldPalaceData.coverImageUrl,
    groomImageUrl: nonEmptyCfg.groomImageUrl || sampleEmeraldPalaceData.groomImageUrl,
    brideImageUrl: nonEmptyCfg.brideImageUrl || sampleEmeraldPalaceData.brideImageUrl,
    contactPhone: nonEmptyCfg.contactPhone || sampleEmeraldPalaceData.contactPhone,
    contactTelegram: nonEmptyCfg.contactTelegram || sampleEmeraldPalaceData.contactTelegram,
    gallery,
  };
}

function EmeraldPalaceDemoPage() {
  const [template, setTemplate] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/templates/emerald-palace")
      .then((res) => {
        if (active && res?.data) {
          setTemplate(res.data);
        }
      })
      .catch(() => {
        // Keep bundled sample data when API is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const cfg = template?.defaultConfigJson || {};
  const data = mergeTemplateData(template);

  return (
    <EmeraldPalaceTemplate
      data={data}
      musicUrl={cfg.musicUrl || ""}
      defaultLanguage="km"
      backHref="/templates"
      showCountdown={cfg.showCountdown ?? true}
      showGallery={cfg.showGallery ?? true}
      showRsvp={cfg.showRsvp ?? true}
    />
  );
}

export default EmeraldPalaceDemoPage;
