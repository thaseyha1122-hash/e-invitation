import { Image as ImageIcon, Maximize2, RotateCcw, Save, Upload } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

function compressImageFile(file, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ImageField({ label, value, onChange, onError }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError?.("Please select a valid image file.");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch {
      onError?.("Unable to process selected image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#191919]">{label}</label>
        <div className="flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Reset to default image"
              className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-white px-2.5 py-1 text-xs font-semibold text-[#667085] hover:text-[#191919]"
            >
              <RotateCcw size={11} /> Default
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#C91F35] shadow-2xs ring-1 ring-[#EAECF0] hover:bg-[#FFF0F1]">
            <Upload size={11} /> {uploading ? "Processing..." : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-3">
        <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={18} className="text-[#EAECF0]" />
          )}
        </div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or click Upload"
          className="w-full rounded-xl border border-[#EAECF0] bg-white px-3 py-2 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
        />
      </div>
    </div>
  );
}

const SECTION_TABS = [
  { id: "hero", label: "Hero Banner" },
  { id: "about", label: "About Collage" },
  { id: "categories", label: "Event Categories" },
  { id: "cta", label: "How It Works & CTA" },
  { id: "footer", label: "Footer & Contact" },
];

function PublicSiteEditor({ publicSite, setPublicSite, onSave, onError }) {
  const [section, setSection] = useState("hero");
  const [lang, setLang] = useState("en");

  const setField = (key, value) => {
    setPublicSite((prev) => ({ ...prev, [key]: value }));
  };

  const langKey = (baseKey) => (lang === "km" ? `${baseKey}Km` : baseKey);
  const langLabel = lang === "km" ? "ខ្មែរ" : "EN";

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#191919]">Public Site Content &amp; Images</h2>
          <p className="text-[13px] text-[#667085]">
            Edit English and Khmer headlines, descriptions, and shared photos across the public homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/public-site/editor"
            className="inline-flex items-center gap-2 rounded-full border border-[#E52D43]/25 bg-[#FFF0F1] px-4 py-2.5 text-xs font-semibold text-[#E52D43] transition hover:bg-[#E52D43] hover:text-white"
          >
            <Maximize2 size={13} /> Open Visual Editor
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#E52D43] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105"
          >
            <Save size={14} /> Save All Changes
          </button>
        </div>
      </div>

      {/* Section Tabs + Language Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#EAECF0] bg-[#F7F8FA] p-1">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                section === tab.id
                  ? "bg-[#E52D43] text-white shadow-xs"
                  : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] p-1">
          {[
            { id: "en", label: "English (EN)" },
            { id: "km", label: "ភាសាខ្មែរ (KM)" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLang(opt.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                lang === opt.id
                  ? "bg-white text-[#191919] shadow-xs"
                  : "text-[#667085] hover:text-[#191919]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {section === "hero" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#344054]">Hero Badge ({langLabel})</label>
              <input
                type="text"
                value={publicSite[langKey("heroBadge")] || ""}
                onChange={(e) => setField(langKey("heroBadge"), e.target.value)}
                placeholder={lang === "km" ? "សំបុត្រអញ្ជើញឌីជីថលសម្រាប់កម្ពុជា" : "Digital Invitations for Cambodia"}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Highlight Word ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("heroTitleHighlight")] || ""}
                  onChange={(e) => setField(langKey("heroTitleHighlight"), e.target.value)}
                  placeholder={lang === "km" ? "សំបុត្រអញ្ជើញ" : "Modern"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Headline Rest ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("heroTitleRest")] || ""}
                  onChange={(e) => setField(langKey("heroTitleRest"), e.target.value)}
                  placeholder={lang === "km" ? "ឌីជីថលទំនើប និងងាយស្រួលប្រើ" : "Digital Invitations Built for Real Events"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Hero Subtitle ({langLabel})</label>
              <textarea
                rows={3}
                value={publicSite[langKey("heroSubtitle")] || ""}
                onChange={(e) => setField(langKey("heroSubtitle"), e.target.value)}
                placeholder={lang === "km" ? "បង្កើតសំបុត្រអញ្ជើញជាភាសាខ្មែរ..." : "Create your bilingual Khmer or English invitation in minutes..."}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Primary Button Label ({langLabel})</label>
              <input
                type="text"
                value={publicSite[langKey("heroCta")] || ""}
                onChange={(e) => setField(langKey("heroCta"), e.target.value)}
                placeholder={lang === "km" ? "បង្កើតសំបុត្រអញ្ជើញ" : "Create Invitation"}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <ImageField
              label="Hero Main Photo (Large Oval)"
              value={publicSite.heroMainImage || ""}
              onChange={(val) => setField("heroMainImage", val)}
              onError={onError}
            />
            <ImageField
              label="Hero Secondary Photo (Small Oval)"
              value={publicSite.heroSecondaryImage || ""}
              onChange={(val) => setField("heroSecondaryImage", val)}
              onError={onError}
            />
          </div>
        </div>
      )}

      {section === "about" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Heading Top ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("aboutHeadingTop")] || ""}
                  onChange={(e) => setField(langKey("aboutHeadingTop"), e.target.value)}
                  placeholder={lang === "km" ? "រចនាឡើងសម្រាប់" : "Made for real"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Heading Accent ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("aboutHeadingAccent")] || ""}
                  onChange={(e) => setField(langKey("aboutHeadingAccent"), e.target.value)}
                  placeholder={lang === "km" ? "ថ្ងៃពិសេសទំនើប" : "celebrations"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">About Description ({langLabel})</label>
              <textarea
                rows={3}
                value={publicSite[langKey("aboutBody")] || ""}
                onChange={(e) => setField(langKey("aboutBody"), e.target.value)}
                placeholder={lang === "km" ? "យើងជួយឱ្យគូស្វាមីភរិយា..." : "Planning a wedding or family party is busy enough..."}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Couple Quote ({langLabel})</label>
              <textarea
                rows={2}
                value={publicSite[langKey("aboutQuote")] || ""}
                onChange={(e) => setField(langKey("aboutQuote"), e.target.value)}
                placeholder={lang === "km" ? "នេះជាសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាតបំផុត..." : "Our guests loved how easy it was..."}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <ImageField
              label="Collage Photo 1 (Left)"
              value={publicSite.aboutImage1 || ""}
              onChange={(val) => setField("aboutImage1", val)}
              onError={onError}
            />
            <ImageField
              label="Collage Photo 2 (Right)"
              value={publicSite.aboutImage2 || ""}
              onChange={(val) => setField("aboutImage2", val)}
              onError={onError}
            />
          </div>
        </div>
      )}

      {section === "categories" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Heading Top ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("categoriesHeadingTop")] || ""}
                  onChange={(e) => setField(langKey("categoriesHeadingTop"), e.target.value)}
                  placeholder={lang === "km" ? "សម្រាប់គ្រប់កម្មវិធី" : "Invitations for"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#344054]">Heading Accent ({langLabel})</label>
                <input
                  type="text"
                  value={publicSite[langKey("categoriesHeadingAccent")] || ""}
                  onChange={(e) => setField(langKey("categoriesHeadingAccent"), e.target.value)}
                  placeholder={lang === "km" ? "ទូទាំងប្រទេសកម្ពុជា" : "every event"}
                  className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Categories Description ({langLabel})</label>
              <textarea
                rows={3}
                value={publicSite[langKey("categoriesBody")] || ""}
                onChange={(e) => setField(langKey("categoriesBody"), e.target.value)}
                placeholder={lang === "km" ? "ចាប់ពីពិធីមង្គលការប្រពៃណីខ្មែរ..." : "From traditional Khmer weddings to engagement parties..."}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <ImageField
              label="Wedding Category Image"
              value={publicSite.occasionWeddingImage || ""}
              onChange={(val) => setField("occasionWeddingImage", val)}
              onError={onError}
            />
            <ImageField
              label="Engagement Category Image"
              value={publicSite.occasionEngagementImage || ""}
              onChange={(val) => setField("occasionEngagementImage", val)}
              onError={onError}
            />
            <ImageField
              label="Birthday Category Image"
              value={publicSite.occasionBirthdayImage || ""}
              onChange={(val) => setField("occasionBirthdayImage", val)}
              onError={onError}
            />
          </div>
        </div>
      )}

      {section === "cta" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-[#344054]">Closing CTA Heading ({langLabel})</label>
              <input
                type="text"
                value={publicSite[langKey("ctaHeading")] || ""}
                onChange={(e) => setField(langKey("ctaHeading"), e.target.value)}
                placeholder={lang === "km" ? "តោះចាប់ផ្តើមបង្កើតថ្ងៃពិសេសជាមួយគ្នា" : "Ready to create your invitation?"}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Closing CTA Subtitle ({langLabel})</label>
              <textarea
                rows={2}
                value={publicSite[langKey("ctaSub")] || ""}
                onChange={(e) => setField(langKey("ctaSub"), e.target.value)}
                placeholder={lang === "km" ? "ចាប់ផ្តើមរចនាលិខិតអញ្ជើញឌីជីថលរបស់អ្នក..." : "Build your digital invitation in just a few minutes."}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054]">Closing CTA Button ({langLabel})</label>
              <input
                type="text"
                value={publicSite[langKey("ctaBtn")] || ""}
                onChange={(e) => setField(langKey("ctaBtn"), e.target.value)}
                placeholder={lang === "km" ? "បង្កើតសំបុត្រអញ្ជើញ" : "Get Started"}
                className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <ImageField
              label="How It Works Showcase Image"
              value={publicSite.howItWorksImage || ""}
              onChange={(val) => setField("howItWorksImage", val)}
              onError={onError}
            />
            <ImageField
              label="Closing CTA Banner Image"
              value={publicSite.ctaImage || ""}
              onChange={(val) => setField("ctaImage", val)}
              onError={onError}
            />
          </div>
        </div>
      )}

      {section === "footer" && (
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#344054]">Footer Contact Email</label>
            <input
              type="email"
              value={publicSite.contactEmail || ""}
              onChange={(e) => setField("contactEmail", e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Footer Location ({langLabel})</label>
            <input
              type="text"
              value={publicSite[langKey("contactLocation")] || ""}
              onChange={(e) => setField(langKey("contactLocation"), e.target.value)}
              placeholder={lang === "km" ? "រាជធានីភ្នំពេញ ប្រទេសកម្ពុជា" : "Phnom Penh, Cambodia"}
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Footer Contact Phone</label>
            <input
              type="tel"
              value={publicSite.contactPhone || ""}
              onChange={(e) => setField("contactPhone", e.target.value)}
              placeholder="+855 12 345 678"
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Footer Telegram (@username or URL)</label>
            <input
              type="text"
              value={publicSite.contactTelegram || ""}
              onChange={(e) => setField("contactTelegram", e.target.value)}
              placeholder="@evorainvite"
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#344054]">Website URL (for View Website button)</label>
            <input
              type="url"
              value={publicSite.websiteUrl || ""}
              onChange={(e) => setField("websiteUrl", e.target.value)}
              placeholder="https://evorainvite.com"
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">Facebook URL</label>
            <input
              type="url"
              value={publicSite.facebookUrl || ""}
              onChange={(e) => setField("facebookUrl", e.target.value)}
              placeholder="https://facebook.com/..."
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#344054]">TikTok URL</label>
            <input
              type="url"
              value={publicSite.tiktokUrl || ""}
              onChange={(e) => setField("tiktokUrl", e.target.value)}
              placeholder="https://tiktok.com/@..."
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#344054]">Instagram URL</label>
            <input
              type="url"
              value={publicSite.instagramUrl || ""}
              onChange={(e) => setField("instagramUrl", e.target.value)}
              placeholder="https://instagram.com/..."
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#344054]">Footer Description ({langLabel})</label>
            <input
              type="text"
              value={publicSite[langKey("footerDesc")] || ""}
              onChange={(e) => setField(langKey("footerDesc"), e.target.value)}
              placeholder={lang === "km" ? "វេទិកាសំបុត្រអញ្ជើញឌីជីថល..." : "Digital invitations and modern event management..."}
              className="mt-1 w-full rounded-xl border border-[#EAECF0] px-3.5 py-2.5 text-sm outline-none focus:border-[#E52D43]"
            />
          </div>
        </div>
      )}
    </form>
  );
}

export default PublicSiteEditor;
