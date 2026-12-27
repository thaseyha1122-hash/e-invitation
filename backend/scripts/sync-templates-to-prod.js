import { PrismaClient } from "@prisma/client";
import "../src/config/env.js";

const localUrl = process.env.DATABASE_URL;
const prodUrl = process.env.PROD_DATABASE_URL;

if (!localUrl) {
  console.error("Error: DATABASE_URL (local) is missing in backend/.env");
  process.exit(1);
}

if (!prodUrl) {
  console.error(
    'Error: Set PROD_DATABASE_URL before running this script.\nExample (PowerShell):\n  $env:PROD_DATABASE_URL="postgresql://..."; node scripts/sync-templates-to-prod.js'
  );
  process.exit(1);
}

if (localUrl === prodUrl) {
  console.error("Error: PROD_DATABASE_URL must be different from local DATABASE_URL.");
  process.exit(1);
}

const local = new PrismaClient({ datasources: { db: { url: localUrl } } });
const prod = new PrismaClient({ datasources: { db: { url: prodUrl } } });

async function main() {
  console.log("Reading templates, categories, and event types from local DB...");

  const [categories, eventTypes, templates] = await Promise.all([
    local.templateCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    local.eventType.findMany({ orderBy: { sortOrder: "asc" } }),
    local.template.findMany({
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        eventTypes: { select: { slug: true } },
        templateCategory: { select: { slug: true } },
      },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  console.log(
    `Found ${categories.length} categories, ${eventTypes.length} event types, ${templates.length} templates.`
  );

  // 1. Upsert template categories by slug
  const prodCatIdBySlug = new Map();
  for (const cat of categories) {
    const saved = await prod.templateCategory.upsert({
      where: { slug: cat.slug },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
    });
    prodCatIdBySlug.set(saved.slug, saved.id);
  }

  // 2. Upsert event types by slug
  const prodEventTypeIdBySlug = new Map();
  for (const et of eventTypes) {
    const saved = await prod.eventType.upsert({
      where: { slug: et.slug },
      create: {
        slug: et.slug,
        nameEn: et.nameEn,
        nameKm: et.nameKm,
        description: et.description,
        icon: et.icon,
        coverImageUrl: et.coverImageUrl,
        presetJson: et.presetJson,
        sortOrder: et.sortOrder,
        isActive: et.isActive,
      },
      update: {
        nameEn: et.nameEn,
        nameKm: et.nameKm,
        description: et.description,
        icon: et.icon,
        coverImageUrl: et.coverImageUrl,
        presetJson: et.presetJson,
        sortOrder: et.sortOrder,
        isActive: et.isActive,
      },
    });
    prodEventTypeIdBySlug.set(saved.slug, saved.id);
  }

  // 3. Upsert templates, preview images, and event type links by slug
  for (const tpl of templates) {
    const categoryId = tpl.templateCategory?.slug
      ? prodCatIdBySlug.get(tpl.templateCategory.slug) || null
      : null;

    const connectEventTypeIds = tpl.eventTypes
      .map((et) => prodEventTypeIdBySlug.get(et.slug))
      .filter(Boolean)
      .map((id) => ({ id }));

    const savedTpl = await prod.template.upsert({
      where: { slug: tpl.slug },
      create: {
        slug: tpl.slug,
        name: tpl.name,
        category: tpl.category,
        categoryId,
        description: tpl.description,
        coverImageUrl: tpl.coverImageUrl,
        price: tpl.price,
        previewColor: tpl.previewColor,
        accentColor: tpl.accentColor,
        fontFamily: tpl.fontFamily,
        defaultConfigJson: tpl.defaultConfigJson,
        isPremium: tpl.isPremium,
        isFeatured: tpl.isFeatured,
        isPublished: tpl.isPublished,
        isArchived: tpl.isArchived,
        version: tpl.version,
        displayOrder: tpl.displayOrder,
        isActive: tpl.isActive,
        eventTypes: { connect: connectEventTypeIds },
      },
      update: {
        name: tpl.name,
        category: tpl.category,
        categoryId,
        description: tpl.description,
        coverImageUrl: tpl.coverImageUrl,
        price: tpl.price,
        previewColor: tpl.previewColor,
        accentColor: tpl.accentColor,
        fontFamily: tpl.fontFamily,
        defaultConfigJson: tpl.defaultConfigJson,
        isPremium: tpl.isPremium,
        isFeatured: tpl.isFeatured,
        isPublished: tpl.isPublished,
        isArchived: tpl.isArchived,
        version: tpl.version,
        displayOrder: tpl.displayOrder,
        isActive: tpl.isActive,
        eventTypes: { set: connectEventTypeIds },
      },
    });

    // Replace preview images cleanly
    await prod.templateImage.deleteMany({ where: { templateId: savedTpl.id } });
    if (tpl.images.length > 0) {
      await prod.templateImage.createMany({
        data: tpl.images.map((img, idx) => ({
          templateId: savedTpl.id,
          url: img.url,
          caption: img.caption,
          sortOrder: idx,
        })),
      });
    }

    console.log(`Synced template: ${tpl.slug} (${tpl.isPublished ? "PUBLISHED" : "DRAFT"})`);
  }

  console.log("Done! All local templates synced to production safely (no users/events touched).");
}

main()
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await local.$disconnect();
    await prod.$disconnect();
  });
