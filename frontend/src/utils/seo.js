export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://likhitdigital.vercel.app"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export const DEFAULT_KEYWORDS = [
  "Digital Invitations Cambodia",
  "Khmer Wedding Invitations",
  "Online Wedding Invitations",
  "Digital Birthday Invitations",
  "Khmer Invitation Templates",
  "Engagement Invitations",
  "Likhit Digital",
].join(", ");

export const BASE_SEO = {
  title: "Likhit Digital | Digital Invitations for Cambodia",
  description:
    "Create beautiful Khmer and English digital invitations for weddings, engagements, birthdays, and special occasions. Customize, share, and manage RSVPs online.",
  keywords: DEFAULT_KEYWORDS,
  image: DEFAULT_OG_IMAGE,
  robots: "index, follow",
};

const TEMPLATE_SEO_BY_SLUG = {
  "emerald-palace": {
    title: "Emerald Palace Template | Likhit Digital",
    description:
      "A royal Khmer palace digital invitation in deep emerald and antique gold with Kbach ornaments, bilingual typography, and interactive guest wishes.",
    category: "Wedding",
    keywords: "Emerald Palace invitation, Khmer royal wedding template, digital wedding invitation Cambodia",
  },
  "royal-angkor": {
    title: "Royal Angkor Template | Likhit Digital",
    description:
      "Interactive 3D Khmer royal palace door reveal digital invitation in deep burgundy and gold with traditional Kbach carvings.",
    category: "Wedding",
    keywords: "Royal Angkor invitation, 3D Khmer wedding invitation, traditional Cambodian invitation template",
  },
  "scratch-of-love": {
    title: "Scratch of Love Template | Likhit Digital",
    description:
      "Interactive gold-foil scratch-to-reveal digital wedding invitation in soft blush rose and champagne gold with full Khmer and English support.",
    category: "Wedding",
    keywords: "Scratch of Love invitation, interactive wedding invitation, scratch reveal digital card",
  },
  "wedding-trifold-card": {
    title: "Tri-fold Card Template | Likhit Digital",
    description:
      "Traditional wax-sealed tri-fold digital wedding invitation with scalloped portraits, countdown timer, and gold-thread ceremony schedule.",
    category: "Wedding",
    keywords: "Tri-fold wedding invitation, Khmer traditional invitation card, online wedding card Cambodia",
  },
  "royal-lavender": {
    title: "Royal Lavender Template | Likhit Digital",
    description:
      "Romantic botanical digital wedding and engagement invitation suite with lavender florals, live countdown, bilingual schedule, and guest RSVP.",
    category: "Wedding & Engagement",
    keywords: "Royal Lavender invitation, floral digital wedding invitation, engagement invitation Cambodia",
  },
};

const CATEGORY_SEO_BY_KEYWORD = {
  wedding: {
    title: "Wedding Invitation Templates | Likhit Digital",
    description:
      "Explore Khmer and English digital wedding invitation templates designed for Cambodian celebrations. Customize online, share by link, and track RSVPs.",
    keywords: "Khmer wedding invitations, online wedding invitations Cambodia, wedding invitation templates",
  },
  engagement: {
    title: "Engagement Invitation Templates | Likhit Digital",
    description:
      "Discover elegant Khmer and English digital engagement invitation templates. Personalize your ceremony schedule and share instantly with guests.",
    keywords: "engagement invitations Cambodia, Khmer engagement card, digital engagement invitation",
  },
  birthday: {
    title: "Birthday Invitation Templates | Likhit Digital",
    description:
      "Browse modern and festive digital birthday invitation templates for Cambodia. Easy to customize and share on Telegram, Messenger, and Facebook.",
    keywords: "digital birthday invitations, online birthday card Cambodia, birthday invitation templates",
  },
};

const PRIVATE_PREFIXES = [
  "/admin",
  "/dashboard",
  "/checkout",
  "/login",
  "/register",
  "/i/",
  "/invite/",
];

function isPrivatePath(pathname) {
  return PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix)
  );
}

export function getRouteSeo(pathname, search = "") {
  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";

  if (isPrivatePath(cleanPath)) {
    const privateTitles = {
      "/login": "Sign In | Likhit Digital",
      "/register": "Create Account | Likhit Digital",
      "/checkout": "Checkout | Likhit Digital",
    };
    const title =
      privateTitles[cleanPath] ||
      (cleanPath.startsWith("/admin")
        ? "Admin | Likhit Digital"
        : cleanPath.startsWith("/dashboard")
          ? "Dashboard | Likhit Digital"
          : "Digital Invitation | Likhit Digital");
    return {
      ...BASE_SEO,
      title,
      robots: "noindex, nofollow",
      canonical: `${SITE_URL}${cleanPath}`,
      jsonLd: null,
    };
  }

  if (cleanPath === "/") {
    return {
      ...BASE_SEO,
      canonical: `${SITE_URL}/`,
      jsonLd: null,
    };
  }

  if (cleanPath === "/new-year-2027") {
    const title = "Happy New Year 2027 – Create Free Digital Greetings | Likhit Digital";
    const description =
      "Create and share 100% free Khmer and English Happy New Year 2027 digital greeting cards for family, parents, friends, love, and colleagues.";
    return {
      ...BASE_SEO,
      title,
      description,
      keywords:
        "Happy New Year 2027, Free New Year Greeting Card, Khmer New Year Wishes 2027, Digital Greeting Cambodia, Likhit Digital",
      canonical: `${SITE_URL}/new-year-2027`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: `${SITE_URL}/new-year-2027`,
      },
    };
  }

  if (cleanPath.startsWith("/new-year-2027/create/")) {
    return {
      ...BASE_SEO,
      title: "Create New Year 2027 Greeting | Likhit Digital",
      description:
        "Personalize your free Happy New Year 2027 greeting card in Khmer or English and share it instantly via Telegram or Messenger.",
      canonical: `${SITE_URL}${cleanPath}`,
      jsonLd: null,
    };
  }

  if (cleanPath.startsWith("/greeting/")) {
    return {
      ...BASE_SEO,
      title: "Happy New Year 2027 Greeting | Likhit Digital",
      description:
        "You received a special Happy New Year 2027 digital greeting card created with Likhit Digital.",
      robots: "noindex, nofollow",
      canonical: `${SITE_URL}${cleanPath}`,
      jsonLd: null,
    };
  }

  if (cleanPath === "/templates") {
    const params = new URLSearchParams(search);
    const categoryParam = (params.get("category") || "").trim().toLowerCase();
    const matchedKey = Object.keys(CATEGORY_SEO_BY_KEYWORD).find((key) =>
      categoryParam.includes(key)
    );
    if (matchedKey) {
      const catSeo = CATEGORY_SEO_BY_KEYWORD[matchedKey];
      return {
        ...BASE_SEO,
        title: catSeo.title,
        description: catSeo.description,
        keywords: catSeo.keywords,
        canonical: `${SITE_URL}/templates`,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: catSeo.title,
          description: catSeo.description,
          url: `${SITE_URL}/templates?category=${encodeURIComponent(categoryParam)}`,
        },
      };
    }

    return {
      ...BASE_SEO,
      title: "Templates Marketplace | Likhit Digital",
      description:
        "Browse Khmer and English digital invitation templates for weddings, engagements, birthdays, and special occasions in Cambodia.",
      canonical: `${SITE_URL}/templates`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Likhit Digital Templates Marketplace",
        description:
          "Browse Khmer and English digital invitation templates for weddings, engagements, birthdays, and special occasions in Cambodia.",
        url: `${SITE_URL}/templates`,
      },
    };
  }

  if (cleanPath.startsWith("/templates/")) {
    const slug = cleanPath.slice("/templates/".length);
    const tplSeo = TEMPLATE_SEO_BY_SLUG[slug];
    if (tplSeo) {
      const canonical = `${SITE_URL}/templates/${slug}`;
      return {
        ...BASE_SEO,
        title: tplSeo.title,
        description: tplSeo.description,
        keywords: tplSeo.keywords,
        canonical,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: tplSeo.title,
          description: tplSeo.description,
          genre: tplSeo.category,
          inLanguage: ["km", "en"],
          url: canonical,
          creator: {
            "@type": "Organization",
            name: "Likhit Digital",
            url: `${SITE_URL}/`,
          },
        },
      };
    }
  }

  // Fallback for unknown / 404 routes
  return {
    ...BASE_SEO,
    title: "Page Not Found | Likhit Digital",
    robots: "noindex, nofollow",
    canonical: `${SITE_URL}${cleanPath}`,
    jsonLd: null,
  };
}
