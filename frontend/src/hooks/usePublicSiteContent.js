import { useEffect, useState } from "react";
import { mergePublicSiteConfig } from "../config/publicSiteConfig";
import { usePublicSitePreview } from "../contexts/PublicSitePreviewContext";
import { apiRequest } from "../services/api";

let cachedPublicSite = null;

export function invalidatePublicSiteCache() {
  cachedPublicSite = null;
}

export function usePublicSiteContent() {
  const previewConfig = usePublicSitePreview();
  const [content, setContent] = useState(() => mergePublicSiteConfig(cachedPublicSite || {}));

  useEffect(() => {
    if (previewConfig) return undefined;
    let active = true;
    apiRequest("/settings/public")
      .then((res) => {
        if (active && res?.data) {
          cachedPublicSite = res.data;
          setContent(mergePublicSiteConfig(res.data));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [previewConfig]);

  if (previewConfig) {
    return mergePublicSiteConfig(previewConfig);
  }

  return content;
}
