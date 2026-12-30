import royalGoldBg from "../assets/ny2027-royal-gold-bg.jpg";
import sweetRomanceBg from "../assets/ny2027-sweet-romance-bg.jpg";
import happyMomentsBg from "../assets/ny2027-happy-moments-bg.jpg";
import freshBeginningBg from "../assets/ny2027-fresh-beginning-bg.jpg";
import midnightCelebrationBg from "../assets/ny2027-midnight-celebration-bg.jpg";
import familyBlessingsBg from "../assets/ny2027-family-blessings-bg.jpg";
import demoMemFriends from "../assets/ny2027-demo-mem-friends.jpg";
import demoMemCouple from "../assets/ny2027-demo-mem-couple.jpg";
import demoMemFamily from "../assets/ny2027-demo-mem-family.jpg";
import demoMemMorning from "../assets/ny2027-demo-mem-morning.jpg";

export const NEW_YEAR_CATEGORIES = [
  { id: "love", label: "Love", labelKm: "សេចក្តីស្រឡាញ់" },
  { id: "family", label: "Family", labelKm: "គ្រួសារ" },
  { id: "parents", label: "Parents", labelKm: "ឪពុកម្តាយ" },
  { id: "friends", label: "Friends", labelKm: "មិត្តភក្តិ" },
  { id: "special-someone", label: "Special Someone", labelKm: "មនុស្សពិសេស" },
  { id: "colleagues", label: "Colleagues", labelKm: "មិត្តរួមការងារ" },
  { id: "everyone", label: "Everyone", labelKm: "អ្នកទាំងអស់គ្នា" },
];

export const NEW_YEAR_TEMPLATES = [
  {
    id: "royal-gold",
    name: "Royal Gold",
    nameKm: "មាសរាជវង្ស",
    categories: ["parents", "family", "colleagues", "everyone"],
    description: "Midnight black and champagne gold luxury celebration card.",
    descriptionKm: "កាតជូនពរប្រណិតពណ៌ខ្មៅរាត្រី និងមាសស្រាល។",
    backgroundImage: royalGoldBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 48%, rgba(16,14,12,0.28) 0%, rgba(10,10,14,0.58) 100%)",
    memoryLayout: "featured-gallery",
    fonts: {
      khmerDisplay: "'Moul', 'Noto Serif Khmer', serif",
      khmerBody: "'Battambang', 'Kantumruy Pro', sans-serif",
    },
    animation: {
      fireworks: false,
      sparkles: true,
      confetti: true,
      hearts: false,
      giftBoxes: false,
      ambientGlow: true,
      sparkleCount: 4,
      confettiCount: 6,
      giftColors: { primary: "#991B1B", primaryLid: "#B91C1C", secondary: "#D6B56D", secondaryLid: "#E5C982", ribbon: "#D6B56D" },
    },
    theme: {
      bg: "bg-[#101014]",
      surface: "bg-[#18181F]",
      gradient: "from-[#171410] via-[#101014] to-[#1D1912]",
      accent: "#E3C275",
      accentSoft: "rgba(214,181,109,0.2)",
      text: "#FFF9EF",
      muted: "#D4C9B0",
      border: "rgba(214,181,109,0.42)",
      badgeBg: "rgba(214,181,109,0.2)",
      badgeText: "#F0D590",
      divider: "linear-gradient(90deg, transparent, #D6B56D, transparent)",
      confettiColors: ["#D6B56D", "#F4E2B0", "#FFFFFF", "#C69C47"],
    },
  },
  {
    id: "sweet-romance",
    name: "Sweet Romance",
    nameKm: "សេចក្តីស្រឡាញ់ផ្អែមល្ហែម",
    categories: ["love", "special-someone"],
    description: "Warm blush rose and crimson velvet design for someone special.",
    descriptionKm: "រចនាពណ៌ផ្កាឈូក និងក្រហមស្រទន់សម្រាប់មនុស្សជាទីស្រឡាញ់។",
    backgroundImage: sweetRomanceBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 50%, rgba(42,10,20,0.22) 0%, rgba(30,6,14,0.52) 100%)",
    memoryLayout: "polaroid",
    fonts: {
      khmerDisplay: "'Freehand', 'Noto Serif Khmer', serif",
      khmerBody: "'Kantumruy Pro', 'Noto Sans Khmer', sans-serif",
    },
    animation: {
      fireworks: false,
      sparkles: true,
      confetti: false,
      hearts: true,
      giftBoxes: false,
      ambientGlow: true,
      sparkleCount: 4,
      confettiCount: 0,
      giftColors: { primary: "#9D174D", primaryLid: "#BE185D", secondary: "#F497B6", secondaryLid: "#FBCFE8", ribbon: "#F497B6" },
    },
    theme: {
      bg: "bg-[#2C1018]",
      surface: "bg-[#3A1620]",
      gradient: "from-[#3D1422] via-[#2A0E17] to-[#4B1A2B]",
      accent: "#F7B0C8",
      accentSoft: "rgba(244,151,182,0.22)",
      text: "#FFF5F7",
      muted: "#F0CBD6",
      border: "rgba(244,151,182,0.42)",
      badgeBg: "rgba(244,151,182,0.22)",
      badgeText: "#FFD1E1",
      divider: "linear-gradient(90deg, transparent, #F497B6, transparent)",
      confettiColors: ["#F497B6", "#FF5C8A", "#FFD6E0", "#F7D08A"],
    },
  },
  {
    id: "happy-moments",
    name: "Happy Moments",
    nameKm: "ពេលវេលារីករាយ",
    categories: ["friends", "everyone"],
    description: "Warm golden confetti ribbons and champagne bokeh celebration.",
    descriptionKm: "កាតជូនពរពណ៌មាសកក់ក្តៅ និងខ្សែបូអបអរសាទរដ៏រីករាយ។",
    backgroundImage: happyMomentsBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 48%, rgba(56,24,14,0.38) 0%, rgba(38,16,10,0.58) 100%)",
    memoryLayout: "film-strip",
    fonts: {
      khmerDisplay: "'Fasthand', 'Moulpali', serif",
      khmerBody: "'Kantumruy Pro', 'Noto Sans Khmer', sans-serif",
    },
    animation: {
      fireworks: true,
      sparkles: true,
      confetti: true,
      hearts: false,
      giftBoxes: true,
      ambientGlow: true,
      sparkleCount: 4,
      confettiCount: 8,
      giftColors: { primary: "#991B1B", primaryLid: "#B91C1C", secondary: "#E3B866", secondaryLid: "#F3D18A", ribbon: "#F7D08A" },
    },
    theme: {
      bg: "bg-[#3A1E15]",
      surface: "bg-[#4A271C]",
      gradient: "from-[#6B3A26] via-[#4A271C] to-[#2F1810]",
      accent: "#FFD485",
      accentSoft: "rgba(255,212,133,0.2)",
      text: "#FFF9F2",
      muted: "#F0D8C2",
      border: "rgba(255,212,133,0.44)",
      badgeBg: "rgba(255,212,133,0.22)",
      badgeText: "#FFE2A8",
      divider: "linear-gradient(90deg, transparent, #FFD485, #F5A962, transparent)",
      confettiColors: ["#FFD485", "#FFF3D6", "#F59E0B", "#FB7185", "#FFFFFF"],
    },
  },
  {
    id: "fresh-beginning",
    name: "Fresh Beginning",
    nameKm: "ការចាប់ផ្តើមថ្មី",
    categories: ["colleagues", "friends", "everyone"],
    description: "Minimal warm ivory and watercolor emerald botanical card.",
    descriptionKm: "រចនាពណ៌សភ្លុក និងស្លឹកបៃតងត្បូងមរកតបែបសាមញ្ញ និងទំនើប។",
    backgroundImage: freshBeginningBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 54%, rgba(255,252,245,0.22) 0%, rgba(246,241,230,0.34) 100%)",
    memoryLayout: "collage",
    fonts: {
      khmerDisplay: "'Moulpali', 'Noto Serif Khmer', serif",
      khmerBody: "'Noto Serif Khmer', 'Kantumruy Pro', serif",
    },
    animation: {
      fireworks: false,
      sparkles: true,
      confetti: false,
      hearts: false,
      giftBoxes: false,
      ambientGlow: false,
      sparkleCount: 3,
      confettiCount: 0,
      giftColors: { primary: "#0D5C46", primaryLid: "#147A5E", secondary: "#D6B56D", secondaryLid: "#E5C982", ribbon: "#D6B56D" },
    },
    theme: {
      bg: "bg-[#FFF9EF]",
      surface: "bg-white",
      gradient: "from-[#FFF9EF] via-[#F7FBF8] to-[#ECF5F0]",
      accent: "#0D5C46",
      accentSoft: "rgba(13,92,70,0.1)",
      text: "#122620",
      muted: "#425E55",
      border: "rgba(13,92,70,0.26)",
      badgeBg: "rgba(13,92,70,0.12)",
      badgeText: "#0B4D3B",
      divider: "linear-gradient(90deg, transparent, #0D5C46, transparent)",
      confettiColors: ["#0D5C46", "#D6B56D", "#2E9C7B", "#B8934A"],
    },
  },
  {
    id: "midnight-celebration",
    name: "Midnight Celebration",
    nameKm: "រាត្រីអបអរសាទរ",
    categories: ["friends", "special-someone", "everyone"],
    description: "Deep navy night sky lit with golden sparks and fireworks.",
    descriptionKm: "ផ្ទៃមេឃរាត្រីពណ៌ខៀវចាស់ បំភ្លឺដោយពន្លឺកាំជ្រួចមាស។",
    backgroundImage: midnightCelebrationBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 48%, rgba(10,16,38,0.24) 0%, rgba(7,11,26,0.5) 100%)",
    memoryLayout: "film-strip",
    fonts: {
      khmerDisplay: "'Bokor', 'Moul', serif",
      khmerBody: "'Kantumruy Pro', 'Noto Sans Khmer', sans-serif",
    },
    animation: {
      fireworks: false,
      sparkles: true,
      confetti: true,
      hearts: false,
      giftBoxes: false,
      ambientGlow: true,
      sparkleCount: 5,
      confettiCount: 5,
      giftColors: { primary: "#1E3A8A", primaryLid: "#2563EB", secondary: "#F3D37A", secondaryLid: "#FDE68A", ribbon: "#F3D37A" },
    },
    theme: {
      bg: "bg-[#0B132B]",
      surface: "bg-[#131F40]",
      gradient: "from-[#0D1B3E] via-[#0B132B] to-[#1B2A4A]",
      accent: "#F3D37A",
      accentSoft: "rgba(243,211,122,0.18)",
      text: "#F8FAFC",
      muted: "#CBD5E8",
      border: "rgba(243,211,122,0.38)",
      badgeBg: "rgba(243,211,122,0.2)",
      badgeText: "#FCE59D",
      divider: "linear-gradient(90deg, transparent, #F3D37A, transparent)",
      confettiColors: ["#F3D37A", "#60A5FA", "#FFFFFF", "#D6B56D"],
    },
  },
  {
    id: "family-blessings",
    name: "Family Blessings",
    nameKm: "ពរជ័យគ្រួសារ",
    categories: ["family", "parents"],
    description: "Deep velvet crimson and golden lanterns with lotus corners.",
    descriptionKm: "រចនាពណ៌ក្រហមស្រាទំពាំងបាយជូរ ចង្កៀងមាស និងក្បាច់ផ្កាឈូក។",
    backgroundImage: familyBlessingsBg,
    backgroundOverlay:
      "radial-gradient(circle at 50% 50%, rgba(52,12,20,0.22) 0%, rgba(36,8,14,0.48) 100%)",
    memoryLayout: "collage",
    fonts: {
      khmerDisplay: "'Moul', 'Noto Serif Khmer', serif",
      khmerBody: "'Battambang', 'Kantumruy Pro', sans-serif",
    },
    animation: {
      fireworks: false,
      sparkles: true,
      confetti: true,
      hearts: false,
      giftBoxes: false,
      ambientGlow: true,
      sparkleCount: 4,
      confettiCount: 4,
      giftColors: { primary: "#7F1D1D", primaryLid: "#991B1B", secondary: "#E3BA72", secondaryLid: "#F3D18A", ribbon: "#E3BA72" },
    },
    theme: {
      bg: "bg-[#3D0F18]",
      surface: "bg-[#4F1521]",
      gradient: "from-[#4D1420] via-[#3A0E17] to-[#2B0A11]",
      accent: "#EBC87C",
      accentSoft: "rgba(235,200,124,0.2)",
      text: "#FFF8EC",
      muted: "#EBD5B8",
      border: "rgba(235,200,124,0.42)",
      badgeBg: "rgba(235,200,124,0.2)",
      badgeText: "#F5DAA0",
      divider: "linear-gradient(90deg, transparent, #EBC87C, transparent)",
      confettiColors: ["#EBC87C", "#F6E1AF", "#C69648", "#FFFFFF"],
    },
  },
];

export const SUGGESTED_WISHES = {
  love: {
    en: [
      "Every moment with you made 2026 unforgettable. Wishing us even more laughter, love, and adventures in 2027.",
      "Happy New Year 2027, my love. Thank you for filling my days with warmth and happiness.",
    ],
    km: [
      "គ្រប់ពេលវេលាជាមួយអ្នកធ្វើឱ្យឆ្នាំ ២០២៦ ក្លាយជាអនុស្សាវរីយ៍មិនអាចបំភ្លេចបាន។ សូមជូនពរឱ្យយើងមានស្នាមញញឹម និងសេចក្តីស្រឡាញ់កាន់តែច្រើនក្នុងឆ្នាំ ២០២៧។",
      "សួស្តីឆ្នាំថ្មី ២០២៧ សំណព្វចិត្ត។ អរគុណដែលតែងតែផ្តល់ភាពកក់ក្តៅ និងសុភមង្គលដល់ខ្ញុំ។",
    ],
  },
  family: {
    en: [
      "Wishing our wonderful family good health, peace, and endless joy throughout 2027.",
      "May 2027 bring blessings, warmth, and cherished moments together for everyone at home.",
    ],
    km: [
      "សូមជូនពរដល់ក្រុមគ្រួសារយើងឱ្យមានសុខភាពល្អ សន្តិភាព និងសុភមង្គលពេញមួយឆ្នាំ ២០២៧។",
      "សូមឱ្យឆ្នាំថ្មី ២០២៧ នាំមកនូវពរជ័យ ភាពកក់ក្តៅ និងការជួបជុំដ៏រីករាយសម្រាប់គ្រួសារយើង។",
    ],
  },
  parents: {
    en: [
      "Thank you for your endless love and guidance. Wishing Mom and Dad strong health, happiness, and peace in 2027.",
      "Happy New Year 2027 to my dearest parents. May every day of the new year bring you smiles and blessings.",
    ],
    km: [
      "សូមអរគុណលោកប៉ា និងអ្នកម៉ាក់សម្រាប់សេចក្តីស្រឡាញ់ និងការបីបាច់ថែរក្សា។ សូមជូនពរឱ្យលោកទាំងពីរមានសុខភាពល្អ និងអាយុយឺនយូរក្នុងឆ្នាំ ២០២៧។",
      "សួស្តីឆ្នាំថ្មី ២០២៧ ជូនចំពោះលោកប៉ា និងអ្នកម៉ាក់ជាទីគោរពស្រឡាញ់។ សូមឱ្យឆ្នាំថ្មីនាំមកនូវសុភមង្គល និងពរជ័យគ្រប់ប្រការ។",
    ],
  },
  friends: {
    en: [
      "Cheers to another year of great memories, late-night laughs, and exciting new goals. Happy New Year 2027!",
      "Wishing you a bold, bright, and joyful 2027 filled with success and unforgettable trips!",
    ],
    km: [
      "សួស្តីឆ្នាំថ្មី ២០២៧! សូមជូនពរឱ្យមិត្តភក្តិជួបតែសំណាងល្អ ជោគជ័យ និងអនុស្សាវរីយ៍សប្បាយៗបន្ថែមទៀត។",
      "សូមឱ្យឆ្នាំ ២០២៧ ពោរពេញដោយភាពរីករាយ សុខភាពល្អ និងភាពជោគជ័យគ្រប់ភារកិច្ច!",
    ],
  },
  "special-someone": {
    en: [
      "Meeting you was one of the brightest parts of my year. Wishing you a magical and happy 2027!",
      "May 2027 bring you every happiness your heart wishes for — and maybe a few more memories with me.",
    ],
    km: [
      "ការបានស្គាល់អ្នកគឺជារឿងដ៏ល្អបំផុតក្នុងឆ្នាំនេះ។ សូមជូនពរឱ្យអ្នកមានឆ្នាំ ២០២៧ ដ៏ស្រស់ស្អាត និងរីករាយ!",
      "សូមឱ្យឆ្នាំ ២០២៧ នាំមកនូវអ្វីៗល្អៗ និងសុភមង្គលគ្រប់យ៉ាងដែលអ្នកប្រាថ្នា។",
    ],
  },
  colleagues: {
    en: [
      "Thank you for being an inspiring teammate this year. Wishing you continued growth, success, and balance in 2027.",
      "Happy New Year 2027! Looking forward to achieving great milestones together in the year ahead.",
    ],
    km: [
      "សូមអរគុណសម្រាប់កិច្ចសហការដ៏ល្អពេញមួយឆ្នាំកន្លងមក។ សូមជូនពរឱ្យអ្នកទទួលបានជោគជ័យ និងការរីកចម្រើនកាន់តែខ្លាំងក្នុងឆ្នាំ ២០២៧។",
      "សួស្តីឆ្នាំថ្មី ២០២៧! សូមជូនពរឱ្យការងារ និងជីវិតរបស់អ្នកទទួលបានសមិទ្ធផលថ្មីៗ និងសុខភាពល្អ។",
    ],
  },
  everyone: {
    en: [
      "Wishing you and your loved ones peace, good health, and bright new beginnings in 2027!",
      "Happy New Year 2027! May this new chapter bring happiness, kindness, and wonderful surprises.",
    ],
    km: [
      "សួស្តីឆ្នាំថ្មី ២០២៧! សូមជូនពរអ្នក និងក្រុមគ្រួសារឱ្យមានសុខភាពល្អ សន្តិភាព និងសំណាងល្អគ្រប់ពេលវេលា។",
      "សូមឱ្យឆ្នាំថ្មី ២០២៧ នាំមកនូវស្នាមញញឹម សុភមង្គល និងការចាប់ផ្តើមថ្មីដ៏ស្រស់បំព្រង។",
    ],
  },
};

export const DEMO_MEMORIES_BY_TEMPLATE = {
  "royal-gold": [
    {
      id: "demo-rg-1",
      url: demoMemFamily,
      thumbnailUrl: demoMemFamily,
      caption: { en: "Golden dinner toast with family", km: "អាហារពេលល្ងាចដ៏កក់ក្តៅជាមួយគ្រួសារ" },
      date: "Dec 2026",
    },
    {
      id: "demo-rg-2",
      url: demoMemFriends,
      thumbnailUrl: demoMemFriends,
      caption: { en: "Sparklers under the night sky", km: "កាំជ្រួចតូចក្រោមផ្ទៃមេឃរាត្រី" },
      date: "Nov 2026",
    },
    {
      id: "demo-rg-3",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Riverside sunset to remember", km: "ថ្ងៃលិចមាត់ទន្លេមិនអាចបំភ្លេចបាន" },
      date: "Aug 2026",
    },
    {
      id: "demo-rg-4",
      url: demoMemMorning,
      thumbnailUrl: demoMemMorning,
      caption: { en: "Quiet morning coffee & plans", km: "កាហ្វេពេលព្រឹក និងផែនការថ្មី" },
      date: "Mar 2026",
    },
  ],
  "sweet-romance": [
    {
      id: "demo-sr-1",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Chasing sunsets hand in hand", km: "មើលថ្ងៃលិចដៃកាន់ដៃជាមួយគ្នា" },
      date: "Feb 2026",
    },
    {
      id: "demo-sr-2",
      url: demoMemMorning,
      thumbnailUrl: demoMemMorning,
      caption: { en: "Our favorite slow Sunday cafe", km: "ហាងកាហ្វេដែលយើងចូលចិត្តបំផុត" },
      date: "Jun 2026",
    },
    {
      id: "demo-sr-3",
      url: demoMemFriends,
      thumbnailUrl: demoMemFriends,
      caption: { en: "Sparkling lights & endless laughter", km: "ពន្លឺភ្លើង និងស្នាមញញឹមមិនចេះចប់" },
      date: "Dec 2026",
    },
  ],
  "happy-moments": [
    {
      id: "demo-hm-1",
      url: demoMemFriends,
      thumbnailUrl: demoMemFriends,
      caption: { en: "Best rooftop night with the crew", km: "រាត្រីសប្បាយបំផុតជាមួយមិត្តភក្តិ" },
      date: "Dec 2026",
    },
    {
      id: "demo-hm-2",
      url: demoMemMorning,
      thumbnailUrl: demoMemMorning,
      caption: { en: "Weekend cafe catch-up", km: "ជួបជុំកាហ្វេចុងសប្តាហ៍" },
      date: "Jul 2026",
    },
    {
      id: "demo-hm-3",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Golden hour by the water", km: "ពេលថ្ងៃលិចមាត់ទន្លេ" },
      date: "Sep 2026",
    },
    {
      id: "demo-hm-4",
      url: demoMemFamily,
      thumbnailUrl: demoMemFamily,
      caption: { en: "Cheers to unforgettable nights", km: "អបអរសាទររាត្រីមិនអាចបំភ្លេចបាន" },
      date: "Nov 2026",
    },
  ],
  "fresh-beginning": [
    {
      id: "demo-fb-1",
      url: demoMemMorning,
      thumbnailUrl: demoMemMorning,
      caption: { en: "New journal, fresh mornings", km: "ព្រឹកថ្មី និងការចាប់ផ្តើមថ្មី" },
      date: "Jan 2026",
    },
    {
      id: "demo-fb-2",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Peaceful walk at sunset", km: "ដើរលេងយ៉ាងស្ងប់សុខពេលថ្ងៃលិច" },
      date: "May 2026",
    },
    {
      id: "demo-fb-3",
      url: demoMemFriends,
      thumbnailUrl: demoMemFriends,
      caption: { en: "Celebrating milestones together", km: "អបអរសមិទ្ធផលថ្មីៗជាមួយគ្នា" },
      date: "Oct 2026",
    },
  ],
  "midnight-celebration": [
    {
      id: "demo-mc-1",
      url: demoMemFriends,
      thumbnailUrl: demoMemFriends,
      caption: { en: "Midnight sparklers & wishes", km: "កាំជ្រួចកណ្តាលរាត្រី និងពាក្យបួងសួង" },
      date: "Dec 2026",
    },
    {
      id: "demo-mc-2",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Lantern glow across the river", km: "ពន្លឺគោមលើផ្ទៃទឹក" },
      date: "Nov 2026",
    },
    {
      id: "demo-mc-3",
      url: demoMemFamily,
      thumbnailUrl: demoMemFamily,
      caption: { en: "Warm candlelight celebration", km: "អបអរសាទរក្រោមពន្លឺទៀន" },
      date: "Dec 2026",
    },
  ],
  "family-blessings": [
    {
      id: "demo-fbl-1",
      url: demoMemFamily,
      thumbnailUrl: demoMemFamily,
      caption: { en: "Our favorite family dinner", km: "អាហារជួបជុំគ្រួសារដ៏កក់ក្តៅ" },
      date: "Dec 2026",
    },
    {
      id: "demo-fbl-2",
      url: demoMemCouple,
      thumbnailUrl: demoMemCouple,
      caption: { en: "Evening blessings by the river", km: "ពេលល្ងាចដ៏សុខសាន្តមាត់ទន្លេ" },
      date: "Apr 2026",
    },
    {
      id: "demo-fbl-3",
      url: demoMemMorning,
      thumbnailUrl: demoMemMorning,
      caption: { en: "Morning tea & sweet talks", km: "តែពេលព្រឹក និងការជជែកលេង" },
      date: "Aug 2026",
    },
  ],
};

export function getDemoMemories(templateId, language = "en") {
  const list = DEMO_MEMORIES_BY_TEMPLATE[templateId] || DEMO_MEMORIES_BY_TEMPLATE["royal-gold"];
  return list.map((item) => ({
    id: item.id,
    url: item.url,
    thumbnailUrl: item.thumbnailUrl,
    caption: language === "km" ? item.caption.km : item.caption.en,
    date: item.date,
  }));
}

export function getNewYearTemplateById(templateId) {
  return (
    NEW_YEAR_TEMPLATES.find((tpl) => tpl.id === templateId) || NEW_YEAR_TEMPLATES[0]
  );
}

export function getCategoryLabel(categoryId, language = "en") {
  const cat = NEW_YEAR_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return language === "km" ? "អ្នកទាំងអស់គ្នា" : "Everyone";
  return language === "km" ? cat.labelKm : cat.label;
}
