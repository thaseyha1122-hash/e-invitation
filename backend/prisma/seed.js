import "../src/config/env.js";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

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

  const eventTypes = [
    { slug: "wedding", nameEn: "Wedding", nameKm: "មង្គលការ", description: "Timeless ceremonies", icon: "Heart", sortOrder: 1 },
    { slug: "engagement", nameEn: "Engagement", nameKm: "ភ្ជាប់ពាក្យ", description: "Intimate promises", icon: "Gem", sortOrder: 2 },
    { slug: "birthday", nameEn: "Birthday", nameKm: "ខួបកំណើត", description: "Milestone parties", icon: "CakeSlice", sortOrder: 3 },
    { slug: "anniversary", nameEn: "Anniversary", nameKm: "ខួបអាពាហ៍ពិពាហ៍", description: "Years together", icon: "Sparkles", sortOrder: 4 },
    { slug: "graduation", nameEn: "Graduation", nameKm: "ទទួលសញ្ញាបត្រ", description: "Academic achievements", icon: "GraduationCap", sortOrder: 5 },
    { slug: "other", nameEn: "Other Events", nameKm: "កម្មវិធីផ្សេងៗ", description: "Gatherings & galas", icon: "PartyPopper", sortOrder: 6 },
  ];

  for (const type of eventTypes) {
    await prisma.eventType.upsert({
      where: { slug: type.slug },
      update: type,
      create: type,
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
  ];

  for (const tpl of templates) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: tpl,
      create: tpl,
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
