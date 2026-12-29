import crypto from "crypto";
import prisma from "../config/prisma.js";

export const PRICING_SETTING_KEY = "pricing_packages";

function makeDefaultPackages() {
  const now = new Date().toISOString();
  return [
    {
      id: "pkg-essential",
      name: "Essential",
      slug: "essential",
      price: 12,
      currency: "USD",
      billingType: "ONE_TIME",
      badge: "",
      description: "For a refined, single digital invitation.",
      descriptionKm: "សម្រាប់លិខិតអញ្ជើញឌីជីថល ១ កម្មវិធី។",
      status: "PUBLISHED",
      displayOrder: 1,
      featured: false,
      accessMode: "SPECIFIC", // SPECIFIC | INHERITED | ALL
      inheritFromSlug: null,
      includeFutureTemplates: false,
      templateIds: [],
      features: [
        {
          id: "f-ess-1",
          text: "One digital invitation",
          textKm: "លិខិតអញ្ជើញ ១ កម្មវិធី",
          included: true,
          inherited: false,
        },
        {
          id: "f-ess-2",
          text: "Mobile-ready template",
          textKm: "គំរូស្អាតលើទូរស័ព្ទដៃ",
          included: true,
          inherited: false,
        },
        {
          id: "f-ess-3",
          text: "Khmer and English support",
          textKm: "គាំទ្រភាសាខ្មែរ និងអង់គ្លេស",
          included: true,
          inherited: false,
        },
        {
          id: "f-ess-4",
          text: "Shareable custom link",
          textKm: "តំណភ្ជាប់ផ្ទាល់ខ្លួន",
          included: true,
          inherited: false,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "pkg-celebration",
      name: "Celebration",
      slug: "celebration",
      price: 25,
      currency: "USD",
      billingType: "ONE_TIME",
      badge: "Most Popular",
      description: "Our most popular complete wedding and event suite.",
      descriptionKm: "កញ្ចប់ពេញនិយមបំផុតសម្រាប់ពិធីមង្គលការ និងកម្មវិធី។",
      status: "PUBLISHED",
      displayOrder: 2,
      featured: true,
      accessMode: "INHERITED",
      inheritFromSlug: "essential",
      includeFutureTemplates: false,
      templateIds: [],
      features: [
        {
          id: "f-cel-1",
          text: "Everything in Essential",
          textKm: "រួមបញ្ចូលអត្ថប្រយោជន៍ Essential",
          included: true,
          inherited: true,
        },
        {
          id: "f-cel-2",
          text: "Guest and RSVP management",
          textKm: "គ្រប់គ្រងភ្ញៀវ និង RSVP",
          included: true,
          inherited: false,
        },
        {
          id: "f-cel-3",
          text: "Photo gallery",
          textKm: "កម្រងរូបភាព",
          included: true,
          inherited: false,
        },
        {
          id: "f-cel-4",
          text: "Countdown timer",
          textKm: "រាប់ថយក្រោយ",
          included: true,
          inherited: false,
        },
        {
          id: "f-cel-5",
          text: "Event location map",
          textKm: "ផែនទីទីតាំងកម្មវិធី",
          included: true,
          inherited: false,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "pkg-premium",
      name: "Premium",
      slug: "premium",
      price: 45,
      currency: "USD",
      billingType: "ONE_TIME",
      badge: "",
      description: "For full event planning and guest management.",
      descriptionKm: "សម្រាប់ការរៀបចំកម្មវិធី និងថវិកាពេញលេញ។",
      status: "PUBLISHED",
      displayOrder: 3,
      featured: false,
      accessMode: "ALL",
      inheritFromSlug: "celebration",
      includeFutureTemplates: true,
      templateIds: [],
      features: [
        {
          id: "f-pre-1",
          text: "Everything in Celebration",
          textKm: "រួមបញ្ចូលអត្ថប្រយោជន៍ Celebration",
          included: true,
          inherited: true,
        },
        {
          id: "f-pre-2",
          text: "Gift and expense tracking",
          textKm: "កត់ត្រាចំណងដៃ និងចំណាយ",
          included: true,
          inherited: false,
        },
        {
          id: "f-pre-3",
          text: "CSV guest exports",
          textKm: "ទាញយកបញ្ជីភ្ញៀវ CSV",
          included: true,
          inherited: false,
        },
        {
          id: "f-pre-4",
          text: "Priority support",
          textKm: "ជំនួយការប្រឹក្សាអាទិភាព",
          included: true,
          inherited: false,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export async function getAllPricingPackages() {
  const row = await prisma.platformSetting.findUnique({
    where: { key: PRICING_SETTING_KEY },
  });
  if (Array.isArray(row?.valueJson)) {
    return row.valueJson;
  }

  // First-time initialization: seed the 3 default packages into PostgreSQL
  const defaults = makeDefaultPackages();
  await prisma.platformSetting.upsert({
    where: { key: PRICING_SETTING_KEY },
    update: { valueJson: defaults },
    create: { key: PRICING_SETTING_KEY, valueJson: defaults },
  });
  return defaults;
}

export async function savePricingPackages(packages) {
  const sorted = [...packages].sort(
    (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0)
  );
  await prisma.platformSetting.upsert({
    where: { key: PRICING_SETTING_KEY },
    update: { valueJson: sorted },
    create: { key: PRICING_SETTING_KEY, valueJson: sorted },
  });
  return sorted;
}

export function generatePackageId() {
  return `pkg-${crypto.randomUUID().slice(0, 8)}`;
}

export function slugifyPackage(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolvePackageTemplateIds(
  pkg,
  allPackages = [],
  eligibleTemplates = [],
  visited = new Set()
) {
  if (!pkg || visited.has(pkg.slug)) return new Set();
  visited.add(pkg.slug);

  const eligibleIds = new Set(eligibleTemplates.map((t) => t.id));
  const publishedIds = eligibleTemplates
    .filter((t) => t.isPublished && !t.isArchived && t.isActive !== false)
    .map((t) => t.id);

  if (pkg.accessMode === "ALL") {
    const result = new Set(publishedIds);
    for (const id of pkg.templateIds || []) {
      if (eligibleIds.has(id)) result.add(id);
    }
    return result;
  }

  const result = new Set();
  for (const id of pkg.templateIds || []) {
    if (eligibleIds.has(id)) result.add(id);
  }

  if (pkg.accessMode === "INHERITED" && pkg.inheritFromSlug) {
    const parent = allPackages.find((p) => p.slug === pkg.inheritFromSlug);
    if (parent) {
      for (const id of resolvePackageTemplateIds(parent, allPackages, eligibleTemplates, visited)) {
        result.add(id);
      }
    }
  }

  return result;
}
