import "../src/config/env.js";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { EVENT_CATEGORY_DEFINITIONS } from "../src/constants/eventCategoryPresets.js";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin@123456", 12);
  const customerPasswordHash = await bcrypt.hash("Customer@123456", 12);

  await prisma.user.upsert({
    where: { email: "admin@evorainvite.com" },
    update: {},
    create: {
      email: "admin@evorainvite.com",
      passwordHash: adminPasswordHash,
      fullName: "Evora Administrator",
      phone: "+85512000001",
      role: "ADMIN",
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "sokha@evorainvite.com" },
    update: {},
    create: {
      email: "sokha@evorainvite.com",
      passwordHash: customerPasswordHash,
      fullName: "Sokha & Dara",
      phone: "+85512000002",
      role: "CUSTOMER",
    },
  });

  for (const type of EVENT_CATEGORY_DEFINITIONS) {
    const { recommendedTemplateSlugs, ...typeData } = type;
    await prisma.eventType.upsert({
      where: { slug: typeData.slug },
      update: typeData,
      create: typeData,
    });
  }

  const templateCategories = [
    { slug: "luxury-floral", name: "Luxury Floral", description: "Botanical & romantic editorial designs", sortOrder: 1 },
    { slug: "modern", name: "Modern", description: "Clean minimalist layouts", sortOrder: 2 },
    { slug: "traditional-khmer", name: "Traditional Khmer", description: "Heritage-inspired Cambodian themes", sortOrder: 3 },
    { slug: "luxury", name: "Luxury", description: "Champagne gold & evening reception themes", sortOrder: 4 },
  ];

  const categoryMap = {};
  for (const cat of templateCategories) {
    const saved = await prisma.templateCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.name] = saved.id;
  }

  const templates = [
    {
      slug: "royal-lavender",
      name: "Royal Lavender",
      category: "Luxury Floral",
      categoryId: categoryMap["Luxury Floral"],
      description: "Luxury romantic wedding invitation with soft lavender floral accents, live countdown, schedule, map, gallery, and bilingual RSVP.",
      price: 15,
      previewColor: "#8F78A8",
      accentColor: "#C5A66B",
      fontFamily: "Playfair Display",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 1,
      defaultConfigJson: {
        subtitleEn: "Together with our families",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn: "With hearts full of gratitude and joy, we invite you to celebrate our wedding.",
        greetingKm: "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។",
      },
    },
    {
      slug: "lavender-promise",
      name: "Lavender Promise",
      category: "Modern",
      categoryId: categoryMap["Modern"],
      description: "Soft lavender minimalism crafted for modern Cambodian weddings and engagements.",
      price: 0,
      previewColor: "#8F78A8",
      accentColor: "#C6A66B",
      fontFamily: "Playfair Display",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 4,
      defaultConfigJson: {
        subtitleEn: "The celebration of",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn: "Together with their families, joyfully invite you to celebrate their special day.",
        greetingKm: "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមក្នុងពិធីសិរីមង្គល។",
      },
    },
    {
      slug: "khmer-heritage",
      name: "Khmer Heritage",
      category: "Traditional Khmer",
      categoryId: categoryMap["Traditional Khmer"],
      description: "Warm terracotta and champagne gold inspired by classic Khmer wedding traditions.",
      price: 15,
      previewColor: "#9A5B48",
      accentColor: "#C6A66B",
      fontFamily: "Playfair Display",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 2,
      defaultConfigJson: {
        subtitleEn: "With joyful blessings",
        subtitleKm: "ពិធីមង្គលការប្រពៃណីខ្មែរ",
        greetingEn: "We warmly welcome you to share in our traditional ceremony and banquet.",
        greetingKm: "សូមគោរពអញ្ជើញចូលរួមពិធីមង្គលការប្រពៃណីខ្មែរ។",
      },
    },
    {
      slug: "golden-hour",
      name: "Golden Hour",
      category: "Luxury",
      categoryId: categoryMap["Luxury"],
      description: "Champagne gold editorial layout for luxury receptions, galas, and anniversaries.",
      price: 18,
      previewColor: "#B69354",
      accentColor: "#292431",
      fontFamily: "Playfair Display",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 3,
      defaultConfigJson: {
        subtitleEn: "Save the date",
        subtitleKm: "សូមគោរពអញ្ជើញ",
        greetingEn: "Join us for an unforgettable evening of dinner, music, and celebration.",
        greetingKm: "សូមអញ្ជើញចូលរួមពិធីជប់លៀងអបអរសាទរ។",
      },
    },
    {
      slug: "emerald-palace",
      name: "Emerald Palace",
      category: "Traditional Khmer",
      categoryId: categoryMap["Traditional Khmer"],
      description:
        "Royal Cambodian emerald and antique gold wedding invitation with Kbach ornamentation, couple portraits, ceremony schedule, and gallery lightbox.",
      price: 18,
      previewColor: "#063F32",
      accentColor: "#C5A45B",
      fontFamily: "Playfair Display",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 2,
      defaultConfigJson: {
        subtitleEn: "Royal Wedding Invitation",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn:
          "With hearts full of gratitude and joy, our families warmly invite you to grace our traditional Khmer wedding ceremony.",
        greetingKm:
          "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញចូលរួមក្នុងពិធីមង្គលការរបស់បុត្រាយើងខ្ញុំ។",
      },
    },
    {
      slug: "royal-angkor",
      name: "Royal Angkor",
      category: "Traditional Khmer",
      categoryId: categoryMap["Traditional Khmer"],
      description:
        "Interactive 3D Khmer royal palace door reveal in deep burgundy and royal gold with traditional Kbach carvings and golden particles.",
      price: 18,
      previewColor: "#641C32",
      accentColor: "#D4AF37",
      fontFamily: "Cormorant Garamond",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 3,
      defaultConfigJson: {
        subtitleEn: "Royal Khmer Wedding",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn:
          "With joyful hearts and the blessings of our parents, we warmly invite you to witness our traditional Khmer wedding ceremony.",
        greetingKm:
          "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញចូលរួមក្នុងពិធីមង្គលអាពាហ៍ពិពាហ៍របស់បុត្រាយើងខ្ញុំ។",
      },
    },
    {
      slug: "scratch-of-love",
      name: "Scratch of Love",
      category: "Luxury Floral",
      categoryId: categoryMap["Luxury Floral"],
      description:
        "Interactive gold-foil scratch-to-reveal wedding invitation in soft blush rose and champagne gold with full Khmer & English experience.",
      price: 18,
      previewColor: "#B86B77",
      accentColor: "#C9A46A",
      fontFamily: "Cormorant Garamond",
      isPremium: true,
      isFeatured: true,
      isPublished: true,
      displayOrder: 4,
      defaultConfigJson: {
        subtitleEn: "Wedding Invitation",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn:
          "With joyful hearts and our parents' blessings, we invite you to share in our love story and celebrate our wedding day.",
        greetingKm:
          "ដោយសេចក្តីរីករាយ និងការគោរពដ៏ជ្រាលជ្រៅ យើងខ្ញុំសូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសទាំងអស់ចូលរួមក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។",
      },
    },
    {
      slug: "wedding-trifold-card",
      name: "Tri-fold Card",
      category: "Traditional Khmer",
      categoryId: categoryMap["Traditional Khmer"],
      description:
        "Traditional Khmer Kbach & lotus paper wedding card with a 3D wax-sealed envelope, balanced family panels, scalloped portraits, flip countdown, scratch-to-reveal KHQR, and interactive couple mini-quiz.",
      price: 0,
      previewColor: "#F5EFE4",
      accentColor: "#C6A66B",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: true,
      isPublished: true,
      displayOrder: 5,
      defaultConfigJson: {
        subtitleEn: "The Wedding Celebration",
        subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
        greetingEn:
          "Together with our families, we joyfully invite you to celebrate our traditional Khmer wedding ceremony and evening banquet.",
        greetingKm:
          "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស អញ្ជើញចូលរួមក្នុងពិធីមង្គលការ និងពិសាភោជនាហារពេលល្ងាច។",
      },
    },
    {
      slug: "ny2027-royal-gold",
      name: "Royal Gold (2027)",
      category: "Luxury",
      categoryId: categoryMap["Luxury"],
      description: "Midnight black and champagne gold luxury New Year 2027 greeting card.",
      price: 0,
      previewColor: "#101014",
      accentColor: "#D6B56D",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: true,
      isPublished: true,
      displayOrder: 20,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "royal-gold" },
    },
    {
      slug: "ny2027-sweet-romance",
      name: "Sweet Romance (2027)",
      category: "Luxury Floral",
      categoryId: categoryMap["Luxury Floral"],
      description: "Warm blush rose and crimson velvet New Year 2027 greeting card.",
      price: 0,
      previewColor: "#2C1018",
      accentColor: "#F497B6",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 21,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "sweet-romance" },
    },
    {
      slug: "ny2027-happy-moments",
      name: "Happy Moments (2027)",
      category: "Modern",
      categoryId: categoryMap["Modern"],
      description: "Vibrant and joyful New Year 2027 greeting card full of color and energy.",
      price: 0,
      previewColor: "#1A1635",
      accentColor: "#FFB703",
      fontFamily: "Plus Jakarta Sans",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 22,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "happy-moments" },
    },
    {
      slug: "ny2027-fresh-beginning",
      name: "Fresh Beginning (2027)",
      category: "Modern",
      categoryId: categoryMap["Modern"],
      description: "Minimal warm ivory and deep emerald New Year 2027 greeting card.",
      price: 0,
      previewColor: "#FFF9EF",
      accentColor: "#0D5C46",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 23,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "fresh-beginning" },
    },
    {
      slug: "ny2027-midnight-celebration",
      name: "Midnight Celebration (2027)",
      category: "Luxury",
      categoryId: categoryMap["Luxury"],
      description: "Deep navy night sky lit with golden sparks and fireworks.",
      price: 0,
      previewColor: "#0B132B",
      accentColor: "#F3D37A",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 24,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "midnight-celebration" },
    },
    {
      slug: "ny2027-family-blessings",
      name: "Family Blessings (2027)",
      category: "Traditional Khmer",
      categoryId: categoryMap["Traditional Khmer"],
      description: "Warm cream and antique gold New Year 2027 card for heartfelt family blessings.",
      price: 0,
      previewColor: "#FAF2E4",
      accentColor: "#9C6B2F",
      fontFamily: "Cormorant Garamond",
      isPremium: false,
      isFeatured: false,
      isPublished: true,
      displayOrder: 25,
      defaultConfigJson: { isGreetingTemplate: true, greetingId: "family-blessings" },
    },
  ];

  for (const tpl of templates) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: tpl,
      create: tpl,
    });
  }

  for (const type of EVENT_CATEGORY_DEFINITIONS) {
    const matchedTemplates = await prisma.template.findMany({
      where: { slug: { in: type.recommendedTemplateSlugs } },
      select: { id: true },
    });
    await prisma.eventType.update({
      where: { slug: type.slug },
      data: {
        recommendedTemplates: {
          set: matchedTemplates.map((t) => ({ id: t.id })),
        },
      },
    });
  }

  const weddingType = await prisma.eventType.findUnique({ where: { slug: "wedding" } });
  const lavenderTemplate = await prisma.template.findUnique({ where: { slug: "lavender-promise" } });

  if (weddingType && lavenderTemplate) {
    const existingEvent = await prisma.event.findFirst({
      where: { userId: demoCustomer.id, title: "Sokha & Dara Wedding" },
    });

    if (!existingEvent) {
      const event = await prisma.event.create({
        data: {
          userId: demoCustomer.id,
          eventTypeId: weddingType.id,
          title: "Sokha & Dara Wedding",
          titleKm: "ពិធីមង្គលការ សុខា និង តារា",
          hostNames: "Sokha & Dara",
          eventDate: new Date("2026-12-20T17:00:00.000Z"),
          startTime: "17:00",
          endTime: "21:30",
          venueName: "Koh Pich Grand Ballroom",
          venueAddress: "Koh Pich, Phnom Penh, Cambodia",
          description: "Together with our families, we joyfully invite you to celebrate our wedding dinner.",
          descriptionKm: "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមពិធីពិសាភោជនាហារ។",
          status: "PUBLISHED",
        },
      });

      await prisma.invitation.create({
        data: {
          eventId: event.id,
          templateId: lavenderTemplate.id,
          slug: "sokha-and-dara-2026",
          language: "BILINGUAL",
          customDataJson: {
            coupleEn: "Sokha & Dara",
            coupleKm: "សុខា និង តារា",
            subtitleEn: "Together with their families",
            subtitleKm: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
          },
          isPublished: true,
          publishedAt: new Date(),
        },
      });

      await prisma.guest.createMany({
        data: [
          { eventId: event.id, fullName: "Chanthy Meas", phone: "012345678", groupName: "Family", side: "BRIDE", maxSeats: 2 },
          { eventId: event.id, fullName: "Bora Kim", phone: "017888999", groupName: "College", side: "GROOM", maxSeats: 1 },
        ],
      });
    }
  }

  await prisma.platformSetting.upsert({
    where: { key: "general" },
    update: {},
    create: {
      key: "general",
      valueJson: {
        siteName: "EVORA INVITE",
        supportEmail: "hello@evorainvite.com",
        defaultCurrency: "USD",
        allowPublicRegistration: true,
      },
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
