export const PUBLIC_SITE_SECTIONS = [
  {
    id: "hero",
    label: "Hero Section",
    description: "Main headline, subtitle, CTA buttons, and showcase images.",
    fields: ["hero"],
    supportsLayout: true,
    layouts: [
      { id: "split", label: "Split (Text + Photos)" },
      { id: "reversed", label: "Reversed (Photos + Text)" },
    ],
  },
  {
    id: "about",
    label: "Features & About",
    description: "Brand story, collage photos, and featured quote card.",
    fields: ["about"],
  },
  {
    id: "categories",
    label: "Event Categories",
    description: "Wedding, engagement, and birthday showcase cards.",
    fields: ["categories"],
  },
  {
    id: "howItWorks",
    label: "How It Works",
    description: "5-step process timeline and showcase image.",
    fields: ["howItWorks"],
  },
  {
    id: "templates",
    label: "Invitation Templates",
    description: "Featured invitation templates fetched from your catalog.",
    fields: ["templates"],
  },
  {
    id: "pricing",
    label: "Pricing",
    description: "Package comparison section heading and pricing cards.",
    fields: ["pricing"],
  },
  {
    id: "faq",
    label: "FAQ",
    description: "Frequently asked questions accordion.",
    fields: ["faq"],
  },
  {
    id: "testimonialsCta",
    label: "Testimonials & CTA",
    description: "Customer quotes and final call-to-action banner.",
    fields: ["cta"],
  },
];

export const DEFAULT_SECTION_ORDER = PUBLIC_SITE_SECTIONS.map((s) => s.id);

export const DEFAULT_PUBLIC_SITE_DESIGN = {
  primaryColor: "#E52D43",
  primaryDarkColor: "#C91F35",
  backgroundColor: "#FFFFFF",
  surfaceMutedColor: "#F7F8FA",
  accentColor: "#FFF0F1",
  textColor: "#191919",
  fontEn: "Inter",
  fontKm: "Kantumruy Pro",
  fontSizeScale: 1,
  buttonRadius: 6,
  sectionPaddingY: 48,
};

export const DEFAULT_TESTIMONIALS = [
  {
    id: "testimonial-1",
    rating: 5,
    author: "Sokha & Dara",
    authorKm: "សុខា និង តារា",
    role: "Phnom Penh Wedding",
    roleKm: "ពិធីមង្គលការ ភ្នំពេញ",
    text: "So easy to share our Khmer and English wedding invitation. Our guests loved the Google Map button and RSVP form.",
    textKm: "Likhit Digital ធ្វើឱ្យការផ្ញើលិខិតអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេសមានភាពងាយស្រួល។ ភ្ញៀវចូលចិត្តផែនទី និង RSVP ខ្លាំងណាស់!",
  },
  {
    id: "testimonial-2",
    rating: 5,
    author: "Vanna & Pisey",
    authorKm: "វណ្ណា និង ពិសី",
    role: "Siem Reap Ceremony",
    roleKm: "ពិធីមង្គលការ សៀមរាប",
    text: "Keeping track of guests and seats in one place saved us so much stress before our ceremony.",
    textKm: "ការគ្រប់គ្រងបញ្ជីភ្ញៀវក្នុងផ្ទាំងគ្រប់គ្រងតែមួយជួយសន្សំពេលវេលារបស់យើងបានច្រើនណាស់។",
  },
  {
    id: "testimonial-3",
    rating: 5,
    author: "Rithy & Sreymom",
    authorKm: "រិទ្ធី និង ស្រីមុំ",
    role: "Koh Pich Reception",
    roleKm: "ពិធីជប់លៀង កោះពេជ្រ",
    text: "Clean, fast, and looks sharp when shared on Telegram and Messenger.",
    textKm: "ស្អាត ទំនើប និងងាយស្រួលផ្ញើតាម Telegram និង Messenger។",
  },
];

export const DEFAULT_PUBLIC_SITE_CONFIG = {
  // Ordering & visibility
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: {},
  sectionLayouts: {
    hero: "split",
  },

  // Global design tokens (scoped ONLY to the public homepage)
  design: { ...DEFAULT_PUBLIC_SITE_DESIGN },

  // Header & Footer
  navbarBrandName: "LIKHiT",
  navbarBrandAccent: "Digital",
  contactEmail: "hello@evorainvite.com",
  contactLocation: "Phnom Penh, Cambodia",
  contactLocationKm: "រាជធានីភ្នំពេញ ប្រទេសកម្ពុជា",
  contactPhone: "",
  contactTelegram: "",
  websiteUrl: "",
  facebookUrl: "",
  tiktokUrl: "",
  instagramUrl: "",
  footerDesc: "Digital invitations and modern event management crafted in Cambodia.",
  footerDescKm: "វេទិកាសំបុត្រអញ្ជើញឌីជីថល និងការគ្រប់គ្រងកម្មវិធីទំនើប។",

  // Hero
  heroBadge: "Digital Invitations for Cambodia",
  heroBadgeKm: "សំបុត្រអញ្ជើញឌីជីថលសម្រាប់កម្ពុជា",
  heroTitleHighlight: "Modern",
  heroTitleHighlightKm: "សំបុត្រអញ្ជើញ",
  heroTitleRest: "Digital Invitations Built for Real Events",
  heroTitleRestKm: "ឌីជីថលទំនើប និងងាយស្រួលប្រើ",
  heroSubtitle:
    "Create your bilingual Khmer or English invitation in minutes. Share one fast link with guests and track every RSVP in real time.",
  heroSubtitleKm:
    "បង្កើតសំបុត្រអញ្ជើញជាភាសាខ្មែរ ឬអង់គ្លេសក្នុងប៉ុន្មាននាទី។ ផ្ញើតំណភ្ជាប់តែមួយទៅកាន់ភ្ញៀវ និងតាមដានការចូលរួមបានភ្លាមៗ។",
  heroCta: "Create Invitation",
  heroCtaKm: "បង្កើតសំបុត្រអញ្ជើញ",
  heroMainImage: "",
  heroSecondaryImage: "",

  // About / Features
  aboutHeadingTop: "Built for real",
  aboutHeadingTopKm: "រចនាឡើងសម្រាប់",
  aboutHeadingAccent: "celebrations",
  aboutHeadingAccentKm: "ថ្ងៃពិសេសទំនើប",
  aboutBody:
    "Planning a wedding or family event is busy enough. Likhit Digital brings your bilingual invitation, ceremony schedule, Google Maps directions, and RSVP forms together in one fast link.",
  aboutBodyKm:
    "យើងជួយឱ្យគូស្វាមីភរិយា និងគ្រួសាររៀបចំលិខិតអញ្ជើញឌីជីថលប្រកបដោយភាពទំនើប និងងាយស្រួល។ រួមបញ្ចូលទាំងភាសាខ្មែរ អង់គ្លេស ផែនទី និង RSVP ក្នុងតំណភ្ជាប់តែមួយ។",
  aboutQuote:
    "\"Our guests loved how fast it was to open the invitation on Telegram, check the map, and confirm their seats.\"",
  aboutQuoteKm:
    "\"នេះជាសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាតបំផុត។ ជួយឱ្យការអញ្ជើញភ្ញៀវរបស់យើងមានភាពងាយស្រួលបំផុត។\"",
  aboutImage1: "",
  aboutImage2: "",

  // Categories
  categoriesHeadingTop: "Invitations for",
  categoriesHeadingTopKm: "សម្រាប់គ្រប់កម្មវិធី",
  categoriesHeadingAccent: "every event",
  categoriesHeadingAccentKm: "ទូទាំងប្រទេសកម្ពុជា",
  categoriesBody:
    "From traditional Khmer weddings to engagements, birthdays, and family milestones.",
  categoriesBodyKm:
    "ចាប់ពីពិធីមង្គលការប្រពៃណីខ្មែរ រហូតដល់ពិធីភ្ជាប់ពាក្យ ខួបកំណើត និងឱកាសពិសេសនានា។",
  occasionWeddingImage: "",
  occasionEngagementImage: "",
  occasionBirthdayImage: "",

  // How It Works & CTA
  howItWorksImage: "",
  ctaHeading: "Ready to create your invitation?",
  ctaHeadingKm: "តោះចាប់ផ្តើមបង្កើតថ្ងៃពិសេសជាមួយគ្នា",
  ctaSub: "Set up your event and customize your invitation in just a few minutes.",
  ctaSubKm: "ចាប់ផ្តើមរចនាលិខិតអញ្ជើញឌីជីថលរបស់អ្នកក្នុងប៉ុន្មាននាទី។",
  ctaBtn: "Create Invitation",
  ctaBtnKm: "បង្កើតសំបុត្រអញ្ជើញ",
  ctaImage: "",

  // Section headings overrides (optional)
  templatesHeadingTop: "",
  templatesHeadingTopKm: "",
  templatesSubtitle: "",
  templatesSubtitleKm: "",
  pricingTitle: "",
  pricingTitleKm: "",
  pricingDescription: "",
  pricingDescriptionKm: "",
  faqTitle: "",
  faqTitleKm: "",
  faqDescription: "",
  faqDescriptionKm: "",
  testimonialsHeading: "",
  testimonialsHeadingKm: "",
  testimonialsAccent: "",
  testimonialsAccentKm: "",
  testimonials: DEFAULT_TESTIMONIALS,
};

export const FONT_OPTIONS_EN = [
  "Inter",
  "Plus Jakarta Sans",
  "Playfair Display",
  "DM Sans",
  "Poppins",
];

export const FONT_OPTIONS_KM = [
  "Kantumruy Pro",
  "Noto Sans Khmer",
  "Battambang",
  "Koh Santepheap",
  "Moul",
];

export function mergePublicSiteConfig(raw = {}) {
  const safeRaw = raw && typeof raw === "object" ? raw : {};
  const rawOrder = Array.isArray(safeRaw.sectionOrder) ? safeRaw.sectionOrder : [];
  const validSet = new Set(DEFAULT_SECTION_ORDER);
  const cleanedOrder = rawOrder.filter((id) => validSet.has(id));
  const missing = DEFAULT_SECTION_ORDER.filter((id) => !cleanedOrder.includes(id));

  return {
    ...DEFAULT_PUBLIC_SITE_CONFIG,
    ...safeRaw,
    sectionOrder: [...cleanedOrder, ...missing],
    hiddenSections: {
      ...DEFAULT_PUBLIC_SITE_CONFIG.hiddenSections,
      ...(safeRaw.hiddenSections && typeof safeRaw.hiddenSections === "object"
        ? safeRaw.hiddenSections
        : {}),
    },
    sectionLayouts: {
      ...DEFAULT_PUBLIC_SITE_CONFIG.sectionLayouts,
      ...(safeRaw.sectionLayouts && typeof safeRaw.sectionLayouts === "object"
        ? safeRaw.sectionLayouts
        : {}),
    },
    testimonials:
      Array.isArray(safeRaw.testimonials) && safeRaw.testimonials.length > 0
        ? safeRaw.testimonials
        : DEFAULT_TESTIMONIALS,
    design: {
      ...DEFAULT_PUBLIC_SITE_DESIGN,
      ...(safeRaw.design && typeof safeRaw.design === "object" ? safeRaw.design : {}),
    },
  };
}

export function getSectionDefaultKeys(sectionId) {
  switch (sectionId) {
    case "hero":
      return [
        "heroBadge",
        "heroBadgeKm",
        "heroTitleHighlight",
        "heroTitleHighlightKm",
        "heroTitleRest",
        "heroTitleRestKm",
        "heroSubtitle",
        "heroSubtitleKm",
        "heroCta",
        "heroCtaKm",
        "heroMainImage",
        "heroSecondaryImage",
      ];
    case "about":
      return [
        "aboutHeadingTop",
        "aboutHeadingTopKm",
        "aboutHeadingAccent",
        "aboutHeadingAccentKm",
        "aboutBody",
        "aboutBodyKm",
        "aboutQuote",
        "aboutQuoteKm",
        "aboutImage1",
        "aboutImage2",
      ];
    case "categories":
      return [
        "categoriesHeadingTop",
        "categoriesHeadingTopKm",
        "categoriesHeadingAccent",
        "categoriesHeadingAccentKm",
        "categoriesBody",
        "categoriesBodyKm",
        "occasionWeddingImage",
        "occasionEngagementImage",
        "occasionBirthdayImage",
      ];
    case "howItWorks":
      return ["howItWorksImage"];
    case "templates":
      return [
        "templatesHeadingTop",
        "templatesHeadingTopKm",
        "templatesSubtitle",
        "templatesSubtitleKm",
      ];
    case "pricing":
      return [
        "pricingTitle",
        "pricingTitleKm",
        "pricingDescription",
        "pricingDescriptionKm",
      ];
    case "faq":
      return ["faqTitle", "faqTitleKm", "faqDescription", "faqDescriptionKm"];
    case "testimonialsCta":
      return [
        "testimonialsHeading",
        "testimonialsHeadingKm",
        "testimonialsAccent",
        "testimonialsAccentKm",
        "testimonials",
        "ctaHeading",
        "ctaHeadingKm",
        "ctaSub",
        "ctaSubKm",
        "ctaBtn",
        "ctaBtnKm",
        "ctaImage",
      ];
    default:
      return [];
  }
}

export function getPublicSiteCssVars(designInput = {}) {
  const design = { ...DEFAULT_PUBLIC_SITE_DESIGN, ...designInput };
  const fontScale = Number(design.fontSizeScale) || 1;
  const radius = Number.isFinite(Number(design.buttonRadius)) ? Number(design.buttonRadius) : 6;
  const paddingY = Number.isFinite(Number(design.sectionPaddingY))
    ? Number(design.sectionPaddingY)
    : 48;

  return {
    "--color-primary": design.primaryColor,
    "--color-primary-dark": design.primaryDarkColor,
    "--color-background": design.backgroundColor,
    "--color-surface-muted": design.surfaceMutedColor,
    "--color-accent": design.accentColor,
    "--color-text": design.textColor,
    "--public-btn-radius": `${radius}px`,
    "--public-section-py": `${paddingY}px`,
    fontFamily: `"${design.fontEn}", "${design.fontKm}", sans-serif`,
    fontSize: `${Math.round(fontScale * 100)}%`,
  };
}
