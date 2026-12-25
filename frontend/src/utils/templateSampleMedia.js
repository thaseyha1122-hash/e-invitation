import heroEditorial from "../assets/hero-editorial.jpg";
import occasionBirthday from "../assets/occasion-birthday.jpg";
import occasionEngagement from "../assets/occasion-engagement.jpg";
import showcaseCelebration from "../assets/showcase-celebration.jpg";
import templateEmeraldPalace from "../assets/template-emerald-palace.png";
import templateGoldenHour from "../assets/template-golden-hour.jpg";
import templateKhmerHeritage from "../assets/template-khmer-heritage.jpg";
import templateLavenderPromise from "../assets/template-lavender-promise.jpg";
import templateRoyalLavender from "../assets/template-royal-lavender.jpg";
import templateScratchOfLove from "../assets/template-scratch-of-love.jpg";
import templateRoyalAngkor from "../assets/template/royal-angkor/image.png";
import templateTrifold from "../assets/template/trifold/image.png";

export const TEMPLATE_COVERS_BY_SLUG = {
  "emerald-palace": templateEmeraldPalace,
  "royal-angkor": templateRoyalAngkor,
  "scratch-of-love": templateScratchOfLove,
  "wedding-trifold-card": templateTrifold,
  "royal-lavender": templateRoyalLavender,
  "lavender-promise": templateLavenderPromise,
  "khmer-heritage": templateKhmerHeritage,
  "golden-hour": templateGoldenHour,
};

export const TEMPLATE_SAMPLE_MEDIA = {
  "emerald-palace": {
    cover: templateEmeraldPalace,
    gallery: [
      { id: "ep-1", url: templateEmeraldPalace, fileName: "Emerald Palace Crest" },
      { id: "ep-2", url: occasionEngagement, fileName: "Ceremony Florals" },
      { id: "ep-3", url: showcaseCelebration, fileName: "Evening Reception" },
    ],
  },
  "royal-angkor": {
    cover: templateRoyalAngkor,
    gallery: [
      { id: "ra-1", url: templateRoyalAngkor, fileName: "Royal Khmer Portraits" },
      { id: "ra-2", url: occasionEngagement, fileName: "Ceremonial Florals" },
      { id: "ra-3", url: showcaseCelebration, fileName: "Evening Reception" },
    ],
  },
  "scratch-of-love": {
    cover: templateScratchOfLove,
    gallery: [
      { id: "sol-1", url: templateScratchOfLove, fileName: "Our Engagement" },
      { id: "sol-2", url: occasionEngagement, fileName: "Blush Floral Portraits" },
      { id: "sol-3", url: showcaseCelebration, fileName: "Evening Toast" },
    ],
  },
  "royal-lavender": {
    cover: templateRoyalLavender,
    gallery: [
      { id: "rl-1", url: templateRoyalLavender, fileName: "Royal Lavender Portrait" },
      { id: "rl-2", url: templateLavenderPromise, fileName: "Ceremony Florals" },
      { id: "rl-3", url: showcaseCelebration, fileName: "Evening Reception" },
    ],
  },
  "khmer-heritage": {
    cover: templateKhmerHeritage,
    gallery: [
      { id: "kh-1", url: templateKhmerHeritage, fileName: "Khmer Heritage Ceremony" },
      { id: "kh-2", url: heroEditorial, fileName: "Traditional Celebration" },
      { id: "kh-3", url: showcaseCelebration, fileName: "Evening Banquet" },
    ],
  },
  "lavender-promise": {
    cover: templateLavenderPromise,
    gallery: [
      { id: "lp-1", url: templateLavenderPromise, fileName: "Romantic Promise" },
      { id: "lp-2", url: templateRoyalLavender, fileName: "Floral Details" },
      { id: "lp-3", url: occasionBirthday, fileName: "Celebration Moments" },
    ],
  },
  "golden-hour": {
    cover: templateGoldenHour,
    gallery: [
      { id: "gh-1", url: templateGoldenHour, fileName: "Golden Hour Gala" },
      { id: "gh-2", url: showcaseCelebration, fileName: "Evening Dinner" },
      { id: "gh-3", url: heroEditorial, fileName: "Candlelight Decor" },
    ],
  },
  "wedding-trifold-card": {
    cover: templateTrifold,
    gallery: [
      { id: "tf-1", url: templateTrifold, fileName: "Traditional Khmer Portrait" },
      { id: "tf-2", url: occasionEngagement, fileName: "Engagement Celebration" },
      { id: "tf-3", url: templateLavenderPromise, fileName: "Floral Arrangement" },
    ],
  },
};

export function getTemplateSampleMedia(slug) {
  return TEMPLATE_SAMPLE_MEDIA[slug] || TEMPLATE_SAMPLE_MEDIA["royal-lavender"];
}
