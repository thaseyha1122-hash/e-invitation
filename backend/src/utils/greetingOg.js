const TEMPLATE_OG_THEMES = {
  "royal-gold": {
    bgStart: "#171410",
    bgEnd: "#101014",
    accent: "#E3C275",
    text: "#FFF9EF",
    muted: "#D4C9B0",
    border: "#D6B56D",
    label: "Royal Gold",
  },
  "sweet-romance": {
    bgStart: "#3D1422",
    bgEnd: "#2A0E17",
    accent: "#F7B0C8",
    text: "#FFF5F7",
    muted: "#F0CBD6",
    border: "#F497B6",
    label: "Sweet Romance",
  },
  "happy-moments": {
    bgStart: "#6B3A26",
    bgEnd: "#2F1810",
    accent: "#FFD485",
    text: "#FFF9F2",
    muted: "#F0D8C2",
    border: "#FFD485",
    label: "Happy Moments",
  },
  "fresh-beginning": {
    bgStart: "#FFF9EF",
    bgEnd: "#ECF5F0",
    accent: "#0D5C46",
    text: "#122620",
    muted: "#425E55",
    border: "#0D5C46",
    label: "Fresh Beginning",
  },
  "midnight-celebration": {
    bgStart: "#0D1B3E",
    bgEnd: "#0B132B",
    accent: "#F3D37A",
    text: "#F8FAFC",
    muted: "#CBD5E8",
    border: "#F3D37A",
    label: "Midnight Celebration",
  },
  "family-blessings": {
    bgStart: "#4D1420",
    bgEnd: "#2B0A11",
    accent: "#EBC87C",
    text: "#FFF8EC",
    muted: "#EBD5B8",
    border: "#EBC87C",
    label: "Family Blessings",
  },
};

export function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeText(value, maxLen = 160) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function toHttpsUrl(rawUrl, fallbackSiteUrl) {
  const candidate = String(rawUrl || "").trim();
  if (!candidate) return "";
  if (/^https:\/\//i.test(candidate)) return candidate;
  if (/^http:\/\//i.test(candidate)) {
    return candidate.replace(/^http:\/\//i, "https://");
  }
  if (candidate.startsWith("/") && fallbackSiteUrl) {
    return `${fallbackSiteUrl.replace(/\/+$/, "")}${candidate}`;
  }
  return "";
}

export function getOgTheme(templateId) {
  return TEMPLATE_OG_THEMES[templateId] || TEMPLATE_OG_THEMES["royal-gold"];
}

export function buildGreetingMetadata(greeting, { siteUrl, slug }) {
  const cleanSiteUrl = String(siteUrl || "https://likhitdigital.vercel.app").replace(/\/+$/, "");
  const safeSlug = encodeURIComponent(String(slug || "").trim());
  const canonicalUrl = `${cleanSiteUrl}/greeting/${safeSlug}`;
  const defaultImage = `${cleanSiteUrl}/og-image.jpg`;

  if (!greeting) {
    return {
      found: false,
      title: "Greeting Not Found | Likhit Digital",
      description:
        "This New Year 2027 greeting link may have been removed or is no longer available. Create your own free greeting on Likhit Digital.",
      imageUrl: defaultImage,
      imageAlt: "Likhit Digital — New Year 2027 Digital Greetings",
      canonicalUrl,
      locale: "en_US",
      robots: "noindex, nofollow",
    };
  }

  const isKm = greeting.language === "km";
  const recipient = normalizeText(greeting.recipientName, 60) || (isKm ? "អ្នកពិសេស" : "Someone Special");
  const sender = normalizeText(greeting.senderName, 60) || "Likhit Digital";
  const greetingTitle = normalizeText(
    greeting.greetingTitle || (isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027"),
    70
  );

  // Use only public greeting fields — never expose userId or secretWishMessage
  const title = isKm
    ? `${greetingTitle} — ជូនចំពោះ ${recipient} ពី ${sender} | Likhit Digital`
    : `${greetingTitle} for ${recipient} from ${sender} | Likhit Digital`;

  const excerpt =
    greeting.ogIncludeExcerpt && greeting.message
      ? normalizeText(greeting.message, 110)
      : "";
  const description = excerpt
    ? `${excerpt}${excerpt.length >= 110 ? "…" : ""}`
    : isKm
      ? `មានកាតជូនពរឆ្នាំថ្មី ២០២៧ ពិសេសពី ${sender} សម្រាប់ ${recipient}។ ចុចបើកដើម្បីទទួលសារជូនពរ និងអបអរសាទរជាមួយគ្នា!`
      : `A special New Year 2027 greeting card from ${sender} for ${recipient}. Tap to open your surprise message and celebrate together!`;

  const firstMemoryUrl =
    Array.isArray(greeting.memories) && greeting.memories[0]?.url
      ? greeting.memories[0].url
      : "";
  const candidateImage =
    toHttpsUrl(greeting.ogImageUrl, cleanSiteUrl) ||
    toHttpsUrl(greeting.photoUrl, cleanSiteUrl) ||
    toHttpsUrl(firstMemoryUrl, cleanSiteUrl) ||
    toHttpsUrl(greeting.customBgUrl, cleanSiteUrl);
  let imageUrl = candidateImage || defaultImage;
  if (greeting.ogVersion && candidateImage && greeting.ogImageUrl) {
    const sep = imageUrl.includes("?") ? "&" : "?";
    imageUrl = `${imageUrl}${sep}v=${encodeURIComponent(greeting.ogVersion)}`;
  }

  return {
    found: true,
    title,
    description,
    imageUrl,
    imageAlt: isKm
      ? `កាតជូនពរឆ្នាំថ្មី ២០២៧ សម្រាប់ ${recipient}`
      : `New Year 2027 greeting card for ${recipient}`,
    canonicalUrl,
    locale: isKm ? "km_KH" : "en_US",
    robots: "index, follow",
  };
}

export function renderGreetingOgHtml(meta) {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description);
  const safeImg = escapeHtml(meta.imageUrl);
  const safeImgAlt = escapeHtml(meta.imageAlt);
  const safeUrl = escapeHtml(meta.canonicalUrl);
  const safeLocale = escapeHtml(meta.locale || "km_KH");
  const safeRobots = escapeHtml(meta.robots || "index, follow");

  return `<!doctype html>
<html lang="${meta.locale === "en_US" ? "en" : "km"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta name="robots" content="${safeRobots}" />
  <link rel="canonical" href="${safeUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Likhit Digital" />
  <meta property="og:locale" content="${safeLocale}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${safeUrl}" />
  <meta property="og:image" content="${safeImg}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${safeImgAlt}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImg}" />
  <meta http-equiv="refresh" content="0;url=${safeUrl}" />
</head>
<body>
  <p><a href="${safeUrl}">${safeTitle}</a></p>
</body>
</html>`;
}

export function renderGreetingOgImageSvg(greeting) {
  const theme = getOgTheme(greeting?.templateId);
  const isKm = greeting?.language === "km";
  const headline = escapeHtml(
    normalizeText(
      greeting?.greetingTitle || (isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027"),
      42
    )
  );
  const recipient = escapeHtml(
    normalizeText(greeting?.recipientName || (isKm ? "អ្នកពិសេស" : "Someone Special"), 36)
  );
  const sender = escapeHtml(normalizeText(greeting?.senderName || "Likhit Digital", 36));
  const subtitle = escapeHtml(
    isKm ? `សារពិសេសពី ${sender}` : `A special message from ${sender}`
  );
  const ctaLabel = escapeHtml(isKm ? "បើកកាតជូនពរ" : "Open Greeting");
  const isLight = greeting?.templateId === "fresh-beginning";
  const btnTextColor = isLight ? "#FFFFFF" : "#1D1316";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bgStart}" />
      <stop offset="100%" stop-color="${theme.bgEnd}" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.22" />
      <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <rect x="44" y="44" width="1112" height="542" rx="28" fill="none" stroke="${theme.border}" stroke-opacity="0.55" stroke-width="2" />
  <rect x="60" y="60" width="1080" height="510" rx="22" fill="none" stroke="${theme.border}" stroke-opacity="0.28" stroke-width="1.5" />
  <circle cx="150" cy="140" r="4" fill="${theme.accent}" opacity="0.7" />
  <circle cx="1050" cy="150" r="5" fill="${theme.accent}" opacity="0.65" />
  <circle cx="220" cy="490" r="3.5" fill="${theme.accent}" opacity="0.55" />
  <circle cx="980" cy="480" r="4" fill="${theme.accent}" opacity="0.6" />
  <text x="600" y="138" text-anchor="middle" fill="${theme.accent}" font-family="'Kantumruy Pro', 'Noto Sans Khmer', Georgia, serif" font-size="22" font-weight="600" letter-spacing="4">LIKHIT DIGITAL</text>
  <text x="600" y="246" text-anchor="middle" fill="${theme.accent}" font-family="'Moul', 'Noto Serif Khmer', Georgia, serif" font-size="52" font-weight="700">${headline}</text>
  <line x1="470" y1="286" x2="575" y2="286" stroke="${theme.border}" stroke-width="2" opacity="0.75" />
  <polygon points="600,278 608,286 600,294 592,286" fill="${theme.accent}" />
  <line x1="625" y1="286" x2="730" y2="286" stroke="${theme.border}" stroke-width="2" opacity="0.75" />
  <text x="600" y="362" text-anchor="middle" fill="${theme.text}" font-family="'Plus Jakarta Sans', 'Kantumruy Pro', 'Noto Sans Khmer', sans-serif" font-size="48" font-weight="700">${recipient}</text>
  <text x="600" y="418" text-anchor="middle" fill="${theme.muted}" font-family="'Battambang', 'Kantumruy Pro', 'Noto Sans Khmer', sans-serif" font-size="26">${subtitle}</text>
  <rect x="460" y="468" width="280" height="60" rx="30" fill="${theme.accent}" />
  <text x="600" y="506" text-anchor="middle" fill="${btnTextColor}" font-family="'Kantumruy Pro', 'Noto Sans Khmer', sans-serif" font-size="22" font-weight="700">${ctaLabel}</text>
</svg>`;
}
