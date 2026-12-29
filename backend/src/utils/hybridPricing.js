import crypto from "crypto";
import prisma from "../config/prisma.js";

export const FEATURES_SETTING_KEY = "pricing_features";
export const PRODUCTS_SETTING_KEY = "individual_products";
export const ORDERS_SETTING_KEY = "pricing_orders";
export const ENTITLEMENTS_SETTING_KEY = "event_entitlements";
export const CUSTOM_PACKAGE_SETTING_KEY = "custom_package_config";
export const QUOTES_SETTING_KEY = "custom_quotations";

function makeDefaultCustomPackageConfig() {
  return {
    enabled: true,
    name: "Custom / Enterprise",
    nameKm: "កញ្ចប់ពិសេស / ស្ថាប័ន",
    description: "Tailored for large events, companies, and event organizers.",
    descriptionKm: "សម្រាប់កម្មវិធីធំៗ ក្រុមហ៊ុន និងអ្នករៀបចំកម្មវិធីអាជីព។",
    telegramUrl: "",
    features: [
      { id: "cf-1", text: "Unlimited / Based on Requirements", textKm: "គ្មានដែនកំណត់ / តាមតម្រូវការ" },
      { id: "cf-2", text: "All templates & custom design", textKm: "គ្រប់គំរូ និងការរចនាផ្ទាល់ខ្លួន" },
      { id: "cf-3", text: "Multiple events under one order", textKm: "កម្មវិធីច្រើនក្នុងការបញ្ជាទិញតែមួយ" },
      { id: "cf-4", text: "Dedicated priority support", textKm: "ជំនួយការប្រឹក្សាផ្ទាល់ខ្លួន" },
    ],
  };
}

export async function getCustomPackageConfig() {
  const row = await prisma.platformSetting.findUnique({ where: { key: CUSTOM_PACKAGE_SETTING_KEY } });
  if (row?.valueJson && typeof row.valueJson === "object" && !Array.isArray(row.valueJson)) {
    return { ...makeDefaultCustomPackageConfig(), ...row.valueJson };
  }
  const defaults = makeDefaultCustomPackageConfig();
  await prisma.platformSetting.upsert({
    where: { key: CUSTOM_PACKAGE_SETTING_KEY },
    update: { valueJson: defaults },
    create: { key: CUSTOM_PACKAGE_SETTING_KEY, valueJson: defaults },
  });
  return defaults;
}

export async function saveCustomPackageConfig(cfg) {
  await prisma.platformSetting.upsert({
    where: { key: CUSTOM_PACKAGE_SETTING_KEY },
    update: { valueJson: cfg },
    create: { key: CUSTOM_PACKAGE_SETTING_KEY, valueJson: cfg },
  });
  return cfg;
}

export const getAllQuotations = () => getSettingArray(QUOTES_SETTING_KEY);
export const saveAllQuotations = (items) => saveSettingArray(QUOTES_SETTING_KEY, items);

function makeDefaultFeatures() {
  return [
    { id: "feat-rsvp", key: "rsvp_management", name: "Guest & RSVP Management", nameKm: "គ្រប់គ្រងភ្ញៀវ និង RSVP", category: "Core", description: "Track guest list, seats, and attendance replies.", enabled: true },
    { id: "feat-gallery", key: "photo_gallery", name: "Photo Gallery", nameKm: "កម្រងរូបភាព", category: "Media", description: "Display event pre-wedding or celebration photo gallery.", enabled: true },
    { id: "feat-countdown", key: "countdown_timer", name: "Countdown Timer", nameKm: "នាឡិការាប់ថយក្រោយ", category: "Design", description: "Live countdown to your celebration date.", enabled: true },
    { id: "feat-map", key: "location_map", name: "Event Location Map", nameKm: "ផែនទីទីតាំងកម្មវិធី", category: "Core", description: "Embedded venue map and Google Maps directions.", enabled: true },
    { id: "feat-music", key: "background_music", name: "Background Music", nameKm: "តន្ត្រីផ្ទៃខាងក្រោយ", category: "Media", description: "Auto-playing ceremony soundtrack with mute toggle.", enabled: true },
    { id: "feat-gift", key: "gift_tracking", name: "Gift & Expense Tracking", nameKm: "កត់ត្រាចំណងដៃ និងចំណាយ", category: "Planning", description: "Record envelopes, KHQR gifts, and event budget.", enabled: true },
    { id: "feat-csv", key: "csv_export", name: "CSV Guest Exports", nameKm: "ទាញយកបញ្ជីភ្ញៀវ CSV", category: "Planning", description: "Export guest list and RSVP records to spreadsheet.", enabled: true },
    { id: "feat-anim", key: "opening_animations", name: "Opening Animations", nameKm: "ចលនាបើកសំបុត្រ", category: "Design", description: "3D door reveal, scratch card, or envelope animations.", enabled: true },
  ];
}

function makeDefaultProducts() {
  const now = new Date().toISOString();
  return [
    {
      id: "prod-prem-tpl",
      name: "Premium Template",
      nameKm: "គំរូពិសេស",
      slug: "premium-template",
      type: "TEMPLATE",
      price: 3,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Unlock one premium digital invitation template for your event.",
      descriptionKm: "ដោះសោគំរូសំបុត្រអញ្ជើញពិសេស ១ សម្រាប់កម្មវិធីរបស់អ្នក។",
      imageUrl: "",
      bonusType: null,
      bonusValue: 0,
      isAvailable: true,
      isFeatured: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod-excl-tpl",
      name: "Exclusive Template",
      nameKm: "គំរូផ្ដាច់មុខ",
      slug: "exclusive-template",
      type: "TEMPLATE",
      price: 5,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Unlock one exclusive luxury animated invitation design.",
      descriptionKm: "ដោះសោគំរូសំបុត្រអញ្ជើញប្រណិតផ្ដាច់មុខ ១។",
      imageUrl: "",
      bonusType: null,
      bonusValue: 0,
      isAvailable: true,
      isFeatured: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod-extra-guests",
      name: "Extra 100 Guests",
      nameKm: "បន្ថែមភ្ញៀវ ១០០ នាក់",
      slug: "extra-100-guests",
      type: "ADDON",
      price: 3,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Expand your event guest list capacity by 100 additional guests.",
      descriptionKm: "បង្កើនចំនួនភ្ញៀវអញ្ជើញបន្ថែម ១០០ នាក់ទៀត។",
      imageUrl: "",
      bonusType: "GUESTS",
      bonusValue: 100,
      isAvailable: true,
      isFeatured: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod-extra-days",
      name: "Additional 30 Publishing Days",
      nameKm: "បន្ថែមរយៈពេលផ្សាយ ៣០ ថ្ងៃ",
      slug: "extra-30-days",
      type: "ADDON",
      price: 3,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Keep your public invitation live for 30 extra days.",
      descriptionKm: "រក្សាសំបុត្រអញ្ជើញរបស់អ្នកឱ្យដំណើរការបន្ថែម ៣០ ថ្ងៃ។",
      imageUrl: "",
      bonusType: "DAYS",
      bonusValue: 30,
      isAvailable: true,
      isFeatured: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod-extra-photos",
      name: "Extra 20 Photos",
      nameKm: "បន្ថែមរូបថត ២០ សន្លឹក",
      slug: "extra-20-photos",
      type: "ADDON",
      price: 2,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Add 20 more photo gallery slots to your event invitation.",
      descriptionKm: "បន្ថែមទំហំដាក់រូបថត ២០ សន្លឹកទៀតក្នុងកម្រងរូបភាព។",
      imageUrl: "",
      bonusType: "IMAGES",
      bonusValue: 20,
      isAvailable: true,
      isFeatured: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod-custom-design",
      name: "Custom Design Service",
      nameKm: "សេវាកម្មរចនាផ្ទាល់ខ្លួន",
      slug: "custom-design-service",
      type: "CUSTOM_SERVICE",
      price: 15,
      discountedPrice: null,
      currency: "USD",
      eventCategoryId: null,
      templateId: null,
      description: "Our design team customizes colors, fonts, photos, and copy for you.",
      descriptionKm: "ក្រុមការងាររចនារបស់យើងជួយរៀបចំពណ៌ ពុម្ពអក្សរ រូបថត និងអត្ថបទជូនអ្នក។",
      imageUrl: "",
      bonusType: null,
      bonusValue: 0,
      isAvailable: true,
      isFeatured: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

async function getSettingArray(key, defaultFactory = null) {
  const row = await prisma.platformSetting.findUnique({ where: { key } });
  if (Array.isArray(row?.valueJson)) return row.valueJson;
  if (typeof defaultFactory === "function") {
    const defaults = defaultFactory();
    await prisma.platformSetting.upsert({
      where: { key },
      update: { valueJson: defaults },
      create: { key, valueJson: defaults },
    });
    return defaults;
  }
  return [];
}

async function saveSettingArray(key, items) {
  await prisma.platformSetting.upsert({
    where: { key },
    update: { valueJson: items },
    create: { key, valueJson: items },
  });
  return items;
}

export const getAllFeatures = () => getSettingArray(FEATURES_SETTING_KEY, makeDefaultFeatures);
export const saveAllFeatures = (items) => saveSettingArray(FEATURES_SETTING_KEY, items);

export const getAllProducts = () => getSettingArray(PRODUCTS_SETTING_KEY, makeDefaultProducts);
export const saveAllProducts = (items) => saveSettingArray(PRODUCTS_SETTING_KEY, items);

export const getAllOrders = () => getSettingArray(ORDERS_SETTING_KEY);
export const saveAllOrders = (items) => saveSettingArray(ORDERS_SETTING_KEY, items);

export async function getEntitlementsMap() {
  const row = await prisma.platformSetting.findUnique({ where: { key: ENTITLEMENTS_SETTING_KEY } });
  const val = row?.valueJson;
  if (!val || typeof val !== "object" || Array.isArray(val)) return {};
  return val;
}

export async function saveEntitlementsMap(map) {
  await prisma.platformSetting.upsert({
    where: { key: ENTITLEMENTS_SETTING_KEY },
    update: { valueJson: map },
    create: { key: ENTITLEMENTS_SETTING_KEY, valueJson: map },
  });
  return map;
}

export function makeEntityId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
