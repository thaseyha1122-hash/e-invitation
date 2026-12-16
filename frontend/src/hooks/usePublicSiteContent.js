import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

let cachedPublicSite = null;

export function usePublicSiteContent() {
  const [content, setContent] = useState(cachedPublicSite || {});

  useEffect(() => {
    let active = true;
    apiRequest("/settings/public")
      .then((res) => {
        if (active && res?.data) {
          cachedPublicSite = res.data;
          setContent(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return content;
}
