import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import { getRouteSeo } from "../../utils/seo";

const JSON_LD_ID = "likhit-route-jsonld";

function setMetaTag(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonicalLink(href) {
  if (!href) return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function setRouteJsonLd(data) {
  const existing = document.getElementById(JSON_LD_ID);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement("script");
  script.id = JSON_LD_ID;
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
}

function RouteSeoManager() {
  const { pathname, search } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const seo = getRouteSeo(pathname, search);

    document.title = seo.title;
    document.documentElement.setAttribute("lang", language === "en" ? "en" : "km");

    setMetaTag("name", "description", seo.description);
    setMetaTag("name", "keywords", seo.keywords);
    setMetaTag("name", "robots", seo.robots);
    setCanonicalLink(seo.canonical);

    setMetaTag("property", "og:title", seo.title);
    setMetaTag("property", "og:description", seo.description);
    setMetaTag("property", "og:url", seo.canonical);
    setMetaTag("property", "og:image", seo.image);
    setMetaTag("property", "og:locale", language === "en" ? "en_US" : "km_KH");

    setMetaTag("name", "twitter:title", seo.title);
    setMetaTag("name", "twitter:description", seo.description);
    setMetaTag("name", "twitter:image", seo.image);

    setRouteJsonLd(seo.jsonLd);
  }, [pathname, search, language]);

  return null;
}

export default RouteSeoManager;
