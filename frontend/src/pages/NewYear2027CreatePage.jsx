import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Loader2,
  Monitor,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TelegramIcon } from "../components/auth/TelegramSignInButton";
import FireworksCanvas from "../components/newyear/FireworksCanvas";
import FloatingCheersButton from "../components/newyear/FloatingCheersButton";
import FloatingFireworksButton from "../components/newyear/FloatingFireworksButton";
import Memories2026Editor from "../components/newyear/Memories2026Editor";
import NewYearCelebrationWebsite from "../components/newyear/NewYearCelebrationWebsite";
import {
  NEW_YEAR_CATEGORIES,
  NEW_YEAR_TEMPLATES,
  SUGGESTED_WISHES,
  getDemoMemories,
  getNewYearTemplateById,
} from "../config/newYear2027";
import { API_BASE_URL, apiRequest, getStoredToken } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

function compressPhoto(file, maxWidth = 900) {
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
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function NewYear2027CreatePage() {
  const { user } = useAuth();
  const { language: siteLanguage } = useLanguage();
  const { templateId: routeTemplateId } = useParams();
  const navigate = useNavigate();
  const backPath = user
    ? user.role === "ADMIN"
      ? "/admin/dashboard"
      : "/dashboard/templates"
    : "/new-year-2027";

  const initialTemplate = getNewYearTemplateById(routeTemplateId);
  const initialCategory = initialTemplate.categories[0] || "everyone";
  const initialLang = siteLanguage === "km" ? "km" : "en";
  const [templateId, setTemplateId] = useState(initialTemplate.id);
  const [language, setLanguage] = useState(initialLang);
  const [relationship, setRelationship] = useState(initialCategory);
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [greetingTitle, setGreetingTitle] = useState("");
  const [wishesHeadline, setWishesHeadline] = useState("");
  const [textAlign, setTextAlign] = useState("center");
  const [memoryLayoutOverride, setMemoryLayoutOverride] = useState("");
  const [countdownEnabled] = useState(true);
  const [previewFireworksCount, setPreviewFireworksCount] = useState(0);
  const [previewResetKey, setPreviewResetKey] = useState(0);
  const [message, setMessage] = useState(
    SUGGESTED_WISHES[initialCategory]?.[initialLang]?.[0] || ""
  );
  const [photoUrl, setPhotoUrl] = useState("");
  const [useDemoPhoto, setUseDemoPhoto] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [customBgUrl, setCustomBgUrl] = useState("");
  const [uploadingBg, setUploadingBg] = useState(false);
  const [memoriesEnabled, setMemoriesEnabled] = useState(true);
  const [memories, setMemories] = useState(() =>
    getDemoMemories(initialTemplate.id, initialLang)
  );
  const [cheersEnabled, setCheersEnabled] = useState(false);
  const [fireworksEnabled, setFireworksEnabled] = useState(true);
  const [secretWishEnabled, setSecretWishEnabled] = useState(true);
  const [secretWishMessage, setSecretWishMessage] = useState("");
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicTracks, setMusicTracks] = useState([]);
  const [selectedMusicUrl, setSelectedMusicUrl] = useState("");
  const [demoPlaying, setDemoPlaying] = useState(false);
  const demoAudioRef = useRef(null);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [showFullPreview, setShowFullPreview] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/greetings/music")
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setMusicTracks(res.data);
        }
      })
      .catch(() => {
        // Silently keep default chime if music library fails to load
      });
    return () => {
      active = false;
      if (demoAudioRef.current) {
        demoAudioRef.current.pause();
        demoAudioRef.current = null;
      }
    };
  }, []);

  const stopDemoAudio = () => {
    if (demoAudioRef.current) {
      demoAudioRef.current.pause();
      demoAudioRef.current.currentTime = 0;
    }
    setDemoPlaying(false);
  };

  const toggleDemoAudio = (overrideUrl) => {
    const url = typeof overrideUrl === "string" ? overrideUrl : selectedMusicUrl;
    if (demoPlaying) {
      stopDemoAudio();
      return;
    }
    if (!url) {
      // Demo built-in soft celebratory chime
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.05, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 1.15);
      });
      setDemoPlaying(true);
      setTimeout(() => {
        ctx.close().catch(() => {});
        setDemoPlaying(false);
      }, 1900);
      return;
    }
    if (demoAudioRef.current) {
      demoAudioRef.current.pause();
    }
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.65;
    demoAudioRef.current = audio;
    audio
      .play()
      .then(() => setDemoPlaying(true))
      .catch(() => setDemoPlaying(false));
  };

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdGreeting, setCreatedGreeting] = useState(null);
  const [copied, setCopied] = useState(false);

  const isKm = language === "km";
  const suggestedList = useMemo(() => {
    const group = SUGGESTED_WISHES[relationship] || SUGGESTED_WISHES.everyone;
    return group[language] || group.en;
  }, [relationship, language]);

  const handleTemplateChange = (nextId) => {
    setTemplateId(nextId);
    setMemories((prev) => {
      const onlyDemo = prev.length === 0 || prev.every((m) => String(m.id).startsWith("demo-"));
      return onlyDemo ? getDemoMemories(nextId, language) : prev;
    });
    if (useDemoPhoto) {
      const firstDemo = getDemoMemories(nextId, language)[0]?.url || "";
      setPhotoUrl(firstDemo);
    }
    navigate(`/new-year-2027/create/${nextId}`, { replace: true });
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError("Image must be smaller than 100 MB.");
      return;
    }
    setError("");
    setUploadingPhoto(true);
    try {
      // Compress large/high-res photos client-side before uploading
      const compressed = await compressPhoto(file, 960);
      const blobRes = await fetch(compressed);
      const blob = await blobRes.blob();
      const formData = new FormData();
      formData.append("file", blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");
      const token = getStoredToken();
      const res = await fetch(`${API_BASE_URL}/greetings/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) {
          setUseDemoPhoto(false);
          setPhotoUrl(json.data.url);
          return;
        }
      }
      setUseDemoPhoto(false);
      setPhotoUrl(compressed);
    } catch {
      try {
        const compressed = await compressPhoto(file);
        setPhotoUrl(compressed);
      } catch {
        setError("Unable to process the selected photo.");
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCustomBgChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError("Background image must be smaller than 100 MB.");
      return;
    }
    setError("");
    setUploadingBg(true);
    try {
      // Compress large images client-side first for fast, reliable uploads
      const compressed = await compressPhoto(file, 1440);
      const blobRes = await fetch(compressed);
      const blob = await blobRes.blob();
      const formData = new FormData();
      formData.append("file", blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");
      const token = getStoredToken();
      const res = await fetch(`${API_BASE_URL}/greetings/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) {
          setCustomBgUrl(json.data.url);
          return;
        }
      }
      setCustomBgUrl(compressed);
    } catch {
      try {
        const compressed = await compressPhoto(file, 1080);
        setCustomBgUrl(compressed);
      } catch {
        setError("Unable to process the selected background image.");
      }
    } finally {
      setUploadingBg(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!recipientName.trim()) {
      setError(isKm ? "សូមបញ្ចូលឈ្មោះអ្នកទទួល។" : "Please enter the recipient's name.");
      return;
    }
    if (!senderName.trim()) {
      setError(isKm ? "សូមបញ្ចូលឈ្មោះអ្នកផ្ញើ។" : "Please enter your name.");
      return;
    }
    if (!message.trim()) {
      setError(isKm ? "សូមសរសេរសារជូនពរ។" : "Please enter a greeting message.");
      return;
    }

    const selectedTrack = musicTracks.find((t) => t.url === selectedMusicUrl);
    setSubmitting(true);
    try {
      const res = await apiRequest("/greetings", {
        method: "POST",
        body: JSON.stringify({
          templateId,
          greetingTitle: greetingTitle.trim() || null,
          wishesHeadline: wishesHeadline.trim() || null,
          textAlign,
          memoryLayout: memoryLayoutOverride || null,
          countdownEnabled,
          recipientName: recipientName.trim(),
          senderName: senderName.trim(),
          message: message.trim(),
          language,
          relationship,
          photoUrl: photoUrl || null,
          customBgUrl: customBgUrl || null,
          memoriesEnabled: memoriesEnabled && memories.length > 0,
          memories: memoriesEnabled ? memories : [],
          cheersEnabled,
          fireworksEnabled,
          secretWishEnabled,
          secretWishMessage: secretWishMessage.trim() || null,
          musicEnabled,
          musicUrl: musicEnabled && selectedMusicUrl ? selectedMusicUrl : null,
          musicTitle: musicEnabled && selectedTrack ? selectedTrack.title : null,
        }),
      });
      const shareUrl = `${window.location.origin}${res.data.sharePath}`;
      setCreatedGreeting({ ...res.data, shareUrl });
    } catch (err) {
      setError(err.message || "Unable to create greeting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!createdGreeting?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(createdGreeting.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (!createdGreeting?.shareUrl || !navigator.share) return;
    try {
      await navigator.share({
        title: `Happy New Year 2027 — For ${recipientName}`,
        text: `A special New Year 2027 greeting for ${recipientName} from ${senderName}!`,
        url: createdGreeting.shareUrl,
      });
    } catch {
      // cancelled
    }
  };

  const activeTemplate = getNewYearTemplateById(templateId);

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F3F6] text-[#191919] lg:h-screen lg:overflow-hidden">
      {/* Full-Screen Studio Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#EAECF0] bg-white px-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:px-5">
        {/* Left: Back + Template Badge */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link
            to={backPath}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">
              {user
                ? isKm
                  ? "ផ្ទាំងគ្រប់គ្រង"
                  : "Dashboard"
                : isKm
                  ? "ត្រឡប់ក្រោយ"
                  : "Back"}
            </span>
          </Link>

          <div className="hidden min-w-0 flex-col leading-tight md:flex">
            <span className="truncate text-xs font-bold text-[#191919]">
              {isKm ? activeTemplate.nameKm : activeTemplate.name}
            </span>
            <span className="text-[10px] font-medium text-[#667085]">
              {isKm ? "ស្ទូឌីយោឆ្នាំថ្មី ២០២៧ · ឥតគិតថ្លៃ" : "New Year 2027 Studio · Free"}
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher & Language */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-0.5 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setPreviewMode("desktop")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                previewMode === "desktop" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
              }`}
            >
              <Monitor size={13} />
              <span>{isKm ? "កុំព្យូទ័រ" : "Desktop"}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("mobile")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                previewMode === "mobile" ? "bg-white text-[#191919] shadow-xs" : "text-[#667085]"
              }`}
            >
              <Smartphone size={13} />
              <span>{isKm ? "ទូរស័ព្ទ" : "Mobile"}</span>
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                language === "en" ? "bg-[#E52D43] text-white" : "text-[#667085]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("km")}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                language === "km" ? "bg-[#E52D43] text-white" : "text-[#667085]"
              }`}
            >
              ខ្មែរ
            </button>
          </div>
        </div>

        {/* Right: Preview + Generate CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFullPreview(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E52D43]/35 bg-[#FFF0F1] px-2.5 text-xs font-semibold text-[#E52D43] transition hover:bg-[#E52D43] hover:text-white sm:px-3"
          >
            <Eye size={13} />
            <span className="hidden sm:inline">{isKm ? "មើលពេញ" : "Preview"}</span>
          </button>
          <button
            type="submit"
            form="ny2027-studio-form"
            disabled={submitting || uploadingPhoto}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60 sm:px-3.5"
          >
            {submitting ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            <span>{submitting ? (isKm ? "កំពុងបង្កើត..." : "Saving...") : isKm ? "បង្កើត" : "Generate"}</span>
          </button>
        </div>
      </header>

      {/* Split Full-Screen Workspace */}
      <main className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Left Independently Scrollable Editor Sidebar */}
        <form
          id="ny2027-studio-form"
          onSubmit={handleSubmit}
          className="w-full space-y-5 border-b border-[#EAECF0] bg-white p-5 lg:w-[420px] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r xl:w-[460px]"
        >
          <div>
            <h1 className={`font-display font-bold text-[#191919] ${isKm ? "text-[20px] leading-snug" : "text-lg"}`}>
              {isKm ? "រចនាកាតជូនពរឆ្នាំថ្មី ២០២៧" : "Personalize Your 2027 Greeting"}
            </h1>
            <p className={`mt-1 text-[#667085] ${isKm ? "text-[13.5px] leading-relaxed" : "text-xs"}`}>
              {isKm
                ? "បំពេញព័ត៌មានខាងក្រោមដើម្បីបង្កើតតំណភ្ជាប់ចែករំលែកផ្ទាល់ខ្លួន។"
                : "Customize every detail below and share your card in seconds."}
            </p>
          </div>

          {/* Template Switcher */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
              {isKm ? "ជ្រើសរើសគំរូ" : "Template Style"}
            </label>
            <select
              value={templateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-sm text-[#191919] outline-none focus:border-[#E52D43]"
            >
              {NEW_YEAR_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {isKm ? tpl.nameKm : tpl.name}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Hero Title & Wishes Headline */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
                {isKm ? "ចំណងជើងទំព័រដើម" : "Hero Title (Optional)"}
              </label>
              <input
                type="text"
                maxLength={80}
                value={greetingTitle}
                onChange={(e) => setGreetingTitle(e.target.value)}
                placeholder={isKm ? "សួស្តីឆ្នាំថ្មី" : "Happy New Year"}
                className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 text-sm text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
                {isKm ? "ចំណងជើងពាក្យជូនពរ" : "Wishes Heading (Optional)"}
              </label>
              <input
                type="text"
                maxLength={80}
                value={wishesHeadline}
                onChange={(e) => setWishesHeadline(e.target.value)}
                placeholder={isKm ? "ពាក្យជូនពរឆ្នាំថ្មី" : "New Year Wishes"}
                className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 text-sm text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43] focus:bg-white"
              />
            </div>
          </div>

          {/* Names */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
                {isKm ? "ជូនចំពោះ (To) *" : "Recipient Name (To) *"}
              </label>
              <input
                type="text"
                maxLength={80}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder={isKm ? "ឧ. ម៉ាក់ និង ប៉ា" : "e.g. Mom & Dad"}
                className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 text-sm text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
                {isKm ? "ពី (From) *" : "Sender Name (From) *"}
              </label>
              <input
                type="text"
                maxLength={80}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={isKm ? "ឧ. សុខា" : "e.g. Sokha"}
                className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 text-sm text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43] focus:bg-white"
              />
            </div>
          </div>

          {/* Relationship */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
              {isKm ? "ទំនាក់ទំនង" : "Recipient Category"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {NEW_YEAR_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setRelationship(cat.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    relationship === cat.id
                      ? "bg-[#E52D43] text-white"
                      : "border border-[#EAECF0] bg-white text-[#344054] hover:border-[#191919]"
                  }`}
                >
                  {isKm ? cat.labelKm : cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Suggested Wishes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
              {isKm ? "សារជូនពរគំរូ (ចុចដើម្បីជ្រើសរើស)" : "Suggested Wishes (click to use)"}
            </label>
            <div className="space-y-1.5">
              {suggestedList.map((wish, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(wish)}
                  className={`block w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 py-2 text-left leading-relaxed text-[#344054] transition hover:border-[#E52D43]/50 hover:bg-[#FFF0F1]/40 ${
                    isKm ? "text-[13.5px] leading-[1.75]" : "text-[11.5px]"
                  }`}
                >
                  {wish}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#344054]">
                {isKm ? "សារជូនពរ *" : "Greeting Message *"}
              </label>
              <span className="text-[10px] text-[#98A2B3]">{message.length}/1000</span>
            </div>
            <textarea
              rows={4}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={isKm ? "សរសេរសារជូនពររបស់អ្នក..." : "Write your heartfelt New Year 2027 wishes..."}
              className="w-full rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3 py-2.5 text-sm leading-relaxed text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43] focus:bg-white"
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#667085]">
                {isKm ? "តម្រឹមអក្សរ" : "Text alignment"}
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-0.5">
                {[
                  { id: "left", label: isKm ? "ឆ្វេង" : "Left" },
                  { id: "center", label: isKm ? "កណ្តាល" : "Center" },
                  { id: "right", label: isKm ? "ស្តាំ" : "Right" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTextAlign(opt.id)}
                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      textAlign === opt.id ? "bg-[#E52D43] text-white" : "text-[#667085]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Photo Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-[#344054]">
                {isKm ? "រូបថត (មិនបាច់ក៏បាន)" : "Optional Photo"}
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#667085] hover:text-[#191919]">
                <input
                  type="checkbox"
                  checked={useDemoPhoto}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setUseDemoPhoto(checked);
                    if (checked) {
                      const demoUrl = getDemoMemories(templateId, language)[0]?.url || "";
                      setPhotoUrl(demoUrl);
                    } else {
                      setPhotoUrl("");
                    }
                  }}
                  className="size-3.5 accent-[#E52D43]"
                />
                <span>{isKm ? "ប្រើរូបថតគំរូ" : "Use demo photo"}</span>
              </label>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#E52D43]/40 bg-[#FFF0F1]/50 px-4 text-xs font-semibold text-[#E52D43] transition hover:bg-[#FFF0F1]">
                {uploadingPhoto ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                <span>
                  {uploadingPhoto
                    ? isKm
                      ? "កំពុងផ្ទុកឡើង..."
                      : "Uploading..."
                    : isKm
                      ? "ជ្រើសរើសរូបថត"
                      : "Upload Photo"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
              {photoUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={photoUrl}
                    alt="Uploaded preview"
                    className="size-10 rounded-lg border border-[#EAECF0] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setUseDemoPhoto(false);
                      setPhotoUrl("");
                    }}
                    aria-label="Remove photo"
                    className="grid size-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Optional Custom Background Image */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#344054]">
              {isKm ? "ផ្ទៃខាងក្រោយផ្ទាល់ខ្លួន (មិនបាច់ក៏បាន)" : "Custom Card Background (Optional)"}
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#D6B56D] bg-[#FFFBEB]/60 px-4 text-xs font-semibold text-[#92400E] transition hover:bg-[#FEF3C7]">
                {uploadingBg ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                <span>
                  {uploadingBg
                    ? isKm
                      ? "កំពុងផ្ទុកឡើង..."
                      : "Uploading..."
                    : isKm
                      ? "ជ្រើសរើសផ្ទៃខាងក្រោយ"
                      : "Upload Background"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleCustomBgChange}
                  className="hidden"
                />
              </label>
              {customBgUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={customBgUrl}
                    alt="Custom background preview"
                    className="h-10 w-14 rounded-lg border border-[#EAECF0] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomBgUrl("")}
                    aria-label={isKm ? "លុបផ្ទៃខាងក្រោយ" : "Reset background"}
                    title={isKm ? "ត្រឡប់ទៅផ្ទៃដើម" : "Reset to template background"}
                    className="grid size-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2026 Memories Editor */}
          <Memories2026Editor
            enabled={memoriesEnabled}
            onToggleEnabled={setMemoriesEnabled}
            memories={memories}
            onChangeMemories={setMemories}
            language={language}
            layoutName={memoryLayoutOverride || getNewYearTemplateById(templateId).memoryLayout || "collage"}
            onError={setError}
          />

          {memoriesEnabled && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[#344054]">
                {isKm ? "ប្លង់រូបថត" : "Memory Layout"}
              </span>
              <select
                value={memoryLayoutOverride}
                onChange={(e) => setMemoryLayoutOverride(e.target.value)}
                className="h-8 rounded-md border border-[#EAECF0] bg-white px-2.5 text-xs font-medium text-[#191919] outline-none focus:border-[#E52D43]"
              >
                <option value="">{isKm ? "តាមគំរូដើម" : "Template default"}</option>
                <option value="featured-gallery">{isKm ? "វិចិត្រសាលរូបធំ" : "Featured Gallery"}</option>
                <option value="polaroid">{isKm ? "កាតប៉ូឡារ៉ូអ៊ីត" : "Polaroid Cards"}</option>
                <option value="film-strip">{isKm ? "ខ្សែភាពយន្តផ្ដេក" : "Film Strip"}</option>
                <option value="collage">{isKm ? "កូឡាជរូបថត" : "Photo Collage"}</option>
              </select>
            </div>
          )}

          {/* Secret Gift Wish Editor (with clickable sample text) */}
          <div className="space-y-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3.5">
            <label className="flex cursor-pointer items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#191919]">
                <span aria-hidden="true" className="text-sm leading-none">
                  🎁
                </span>
                {isKm ? "កាដូពិសេសសម្រាប់អ្នក (សារសម្ងាត់)" : "Secret Gift Wish Section"}
              </span>
              <input
                type="checkbox"
                checked={secretWishEnabled}
                onChange={(e) => setSecretWishEnabled(e.target.checked)}
                className="size-4 accent-[#E52D43]"
              />
            </label>

            {secretWishEnabled && (
              <div className="space-y-2 pt-1">
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-medium text-[#667085]">
                    {isKm ? "សារគំរូ (ចុចដើម្បីជ្រើសរើស)" : "Sample messages (click to use)"}
                  </span>
                  {(isKm
                    ? [
                        "សូមឱ្យឆ្នាំ ២០២៧ នាំមកនូវសុខភាពល្អ ភាពកក់ក្តៅក្នុងចិត្ត និងការសម្រេចបំណងប្រាថ្នាទាំងអស់របស់អ្នក!",
                        "អរគុណដែលតែងតែនៅក្បែរខ្ញុំពេញមួយឆ្នាំ ២០២៦។ សូមជូនពរឱ្យយើងមានស្នាមញញឹម និងជោគជ័យបន្ថែមទៀតក្នុងឆ្នាំ ២០២៧!",
                        "សំណាងល្អ លាភសំណាងហូរចូល និងសុភមង្គលពេញក្រុមគ្រួសារជារៀងរហូត!",
                      ]
                    : [
                        "May 2027 bring you good health, peace of mind, and every dream your heart wishes for!",
                        "Thank you for being by my side throughout 2026. Here's to even more smiles and success in 2027!",
                        "Wishing you endless luck, joyful adventures, and blessings for you and your family!",
                      ]
                  ).map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSecretWishMessage(sample)}
                      className={`block w-full rounded-lg border border-[#EAECF0] bg-white px-2.5 py-1.5 text-left text-[#344054] transition hover:border-[#E52D43]/50 hover:bg-[#FFF0F1]/40 ${
                        isKm ? "text-[12.5px] leading-relaxed" : "text-[11px] leading-snug"
                      }`}
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  maxLength={400}
                  value={secretWishMessage}
                  onChange={(e) => setSecretWishMessage(e.target.value)}
                  placeholder={
                    isKm
                      ? "សរសេរសារសម្ងាត់ផ្ទាល់ខ្លួនរបស់អ្នក (ទុកទំនេរដើម្បីប្រើសារគំរូ)..."
                      : "Write your custom secret wish (leave empty for default)..."
                  }
                  className="w-full rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs leading-relaxed text-[#191919] outline-none placeholder:text-[#98A2B3] focus:border-[#E52D43]"
                />
              </div>
            )}
          </div>

          {/* Optional Fireworks Button Toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#344054]">
              <Sparkles size={14} className="text-[#E52D43]" />
              {isKm ? "បើកប៊ូតុងកាំជ្រួចអបអរ" : "Enable Fireworks button (optional)"}
            </span>
            <input
              type="checkbox"
              checked={fireworksEnabled}
              onChange={(e) => setFireworksEnabled(e.target.checked)}
              className="size-4 accent-[#E52D43]"
            />
          </label>

          {/* Optional Cheers & Celebration Toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#344054]">
              <span aria-hidden="true" className="text-sm leading-none">
                🍺
              </span>
              {isKm ? "បើកប៊ូតុងជល់កែវអបអរ (មិនបាច់ក៏បាន)" : "Enable Cheers button (optional)"}
            </span>
            <input
              type="checkbox"
              checked={cheersEnabled}
              onChange={(e) => setCheersEnabled(e.target.checked)}
              className="size-4 accent-[#D97706]"
            />
          </label>

          {/* Background Music Toggle + Track Selector & Demo */}
          <div className="space-y-2.5 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-3">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#344054]">
                <Music size={14} className="text-[#E52D43]" />
                {isKm ? "បើកសំឡេងតន្ត្រីអបអរសាទរ" : "Background celebration music"}
              </span>
              <input
                type="checkbox"
                checked={musicEnabled}
                onChange={(e) => {
                  const next = e.target.checked;
                  setMusicEnabled(next);
                  if (!next) stopDemoAudio();
                }}
                className="size-4 accent-[#E52D43]"
              />
            </label>

            {musicEnabled && (
              <div className="flex items-center gap-2 pt-0.5">
                <select
                  value={selectedMusicUrl}
                  onChange={(e) => {
                    stopDemoAudio();
                    setSelectedMusicUrl(e.target.value);
                  }}
                  aria-label={isKm ? "ជ្រើសរើសបទភ្លេង" : "Select music track"}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
                >
                  <option value="">
                    {isKm ? "សំឡេងជួងស្រទន់ (លំនាំដើម)" : "Default gentle chime"}
                  </option>
                  {musicTracks.map((track) => (
                    <option key={track.id} value={track.url}>
                      {track.title}
                      {track.artist ? ` — ${track.artist}` : ""}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => toggleDemoAudio()}
                  aria-label={demoPlaying ? (isKm ? "ផ្អាកតន្ត្រី" : "Pause preview") : (isKm ? "ស្តាប់សាកល្បង" : "Demo music")}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                    demoPlaying
                      ? "bg-[#E52D43] text-white"
                      : "border border-[#E52D43]/40 bg-white text-[#E52D43] hover:bg-[#FFF0F1]"
                  }`}
                >
                  {demoPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{demoPlaying ? (isKm ? "ផ្អាក" : "Stop") : (isKm ? "ស្តាប់" : "Demo")}</span>
                </button>
              </div>
            )}
          </div>

          {/* Actions: Full Preview + Generate Greeting */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowFullPreview(true)}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
            >
              <Eye size={16} />
              <span>{isKm ? "មើលគំរូ" : "Preview"}</span>
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingPhoto}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>
                {submitting
                  ? isKm
                    ? "កំពុងបង្កើត..."
                    : "Generating..."
                  : isKm
                    ? "បង្កើតកាតជូនពរឥតគិតថ្លៃ"
                    : "Generate Greeting"}
              </span>
            </button>
          </div>
        </form>

        {/* Right Full-Height Live Preview Canvas */}
        <section className="flex flex-1 flex-col items-center bg-[#F1F3F6] px-4 py-6 sm:px-6 lg:overflow-y-auto lg:p-8">
          <div
            className={`mx-auto w-full space-y-5 pb-8 transition-all duration-300 ${
              previewMode === "mobile"
                ? "max-w-[390px] rounded-[2rem] border border-[#D0D5DD] bg-white p-2.5 shadow-[0_20px_50px_rgba(16,24,40,0.12)]"
                : "max-w-2xl"
            }`}
          >
            <NewYearCelebrationWebsite
              key={`preview-full-${previewResetKey}`}
              templateId={templateId}
              greetingTitle={greetingTitle}
              recipientName={recipientName}
              senderName={senderName}
              wishesHeadline={wishesHeadline}
              message={message}
              language={language}
              relationship={relationship}
              textAlign={textAlign}
              photoUrl={photoUrl}
              customBackgroundUrl={customBgUrl}
              memoriesEnabled={memoriesEnabled}
              memories={memories}
              memoryLayout={memoryLayoutOverride}
              countdownEnabled={countdownEnabled}
              secretWishEnabled={secretWishEnabled}
              secretWishMessage={secretWishMessage}
              compact
            />
          </div>
        </section>
      </main>

      {/* Fullscreen Recipient Preview Modal */}
      {showFullPreview && (
        <div
          className={`fixed inset-0 z-50 overflow-y-auto px-4 py-4 sm:px-6 ${
            getNewYearTemplateById(templateId).theme.bg
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={isKm ? "មើលជាមុនពេញអេក្រង់" : "Full Greeting Preview"}
        >
          <FireworksCanvas
            colors={getNewYearTemplateById(templateId).theme.confettiColors}
            intensity="normal"
          />

          <div className="fixed right-4 top-4 z-50 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopDemoAudio();
                setPreviewResetKey((k) => k + 1);
              }}
              aria-label={isKm ? "មើលពីដំបូង" : "Reset preview"}
              title={isKm ? "មើលពីដំបូង" : "Reset to first visit"}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/85"
            >
              <RotateCcw size={15} />
              <span className="hidden sm:inline">{isKm ? "ពីដំបូង" : "Reset"}</span>
            </button>
            {musicEnabled && (
              <button
                type="button"
                onClick={() => toggleDemoAudio()}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/85"
              >
                {demoPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
                <span className="hidden sm:inline">
                  {demoPlaying ? (isKm ? "បិទសំឡេង" : "Sound On") : isKm ? "បើកសំឡេង" : "Sound Off"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopDemoAudio();
                setShowFullPreview(false);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-black/60 px-4 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/85"
            >
              <X size={15} />
              <span>{isKm ? "បិទ" : "Close Preview"}</span>
            </button>
          </div>

          <span className="fixed left-4 top-4 z-50 rounded-full border border-white/20 bg-black/55 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/95 backdrop-blur-md">
            {isKm ? "មើលជាមុនដូចអ្នកទទួល" : "Recipient View Preview"}
          </span>

          <div className="relative z-10 mx-auto flex w-full max-w-[580px] flex-col items-center gap-5 pt-14 pb-10 sm:pt-0">
            <NewYearCelebrationWebsite
              key={`preview-full-${previewResetKey}`}
              templateId={templateId}
              greetingTitle={greetingTitle}
              recipientName={recipientName}
              senderName={senderName}
              wishesHeadline={wishesHeadline}
              message={message}
              language={language}
              relationship={relationship}
              textAlign={textAlign}
              photoUrl={photoUrl}
              customBackgroundUrl={customBgUrl}
              memoriesEnabled={memoriesEnabled}
              memories={memories}
              memoryLayout={memoryLayoutOverride}
              countdownEnabled={countdownEnabled}
              secretWishEnabled={secretWishEnabled}
              secretWishMessage={secretWishMessage}
              onTriggerFireworks={
                fireworksEnabled ? () => setPreviewFireworksCount((n) => n + 1) : undefined
              }
            />
          </div>
          {cheersEnabled && (
            <FloatingCheersButton
              language={language}
              stackedAboveFireworks={fireworksEnabled}
              showMuteToggle
            />
          )}
          {fireworksEnabled && (
            <FloatingFireworksButton
              language={language}
              externalTrigger={previewFireworksCount}
            />
          )}
        </div>
      )}

      {/* Centered Validation / Error Message Popup Card */}
      {error && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          role="alertdialog"
          aria-modal="true"
          onClick={() => setError("")}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-rose-50 text-[#E52D43] ring-1 ring-rose-100">
              <AlertCircle size={24} strokeWidth={2.2} />
            </div>
            <h2
              className={`mt-4 font-display font-bold text-[#191919] ${
                isKm ? "text-[18px] leading-snug" : "text-lg"
              }`}
            >
              {isKm ? "សូមពិនិត្យព័ត៌មាន" : "Please Check"}
            </h2>
            <p
              className={`mt-2 text-[#475467] ${
                isKm ? "text-[15px] leading-relaxed" : "text-sm leading-relaxed"
              }`}
            >
              {error}
            </p>
            <button
              type="button"
              onClick={() => setError("")}
              className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
            >
              {isKm ? "យល់ព្រម" : "OK"}
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {createdGreeting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#047857]">
                  <Check size={12} /> {isKm ? "រួចរាល់" : "Ready to Share"}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-[#191919]">
                  {isKm ? "កាតជូនពររបស់អ្នកត្រូវបានបង្កើត!" : "Your Greeting Is Ready!"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreatedGreeting(null)}
                className="grid size-8 place-items-center rounded-full bg-[#F7F8FA] text-[#191919] hover:bg-[#EAECF0]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-2">
              <input
                type="text"
                readOnly
                value={createdGreeting.shareUrl}
                className="min-w-0 flex-1 bg-transparent px-2 text-xs text-[#344054] outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-bold text-white"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? (isKm ? "បានចម្លង" : "Copied") : isKm ? "ចម្លង" : "Copy"}</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  createdGreeting.shareUrl
                )}&text=${encodeURIComponent(
                  `Happy New Year 2027, ${recipientName}! Open your special greeting card:`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#229ED9] text-xs font-bold text-white hover:bg-[#1D8CC2]"
              >
                <TelegramIcon className="h-4 w-4" />
                <span>Telegram</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  createdGreeting.shareUrl
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1877F2] text-xs font-bold text-white hover:bg-[#166FE5]"
              >
                <Share2 size={14} />
                <span>Messenger / FB</span>
              </a>
            </div>

            {typeof navigator !== "undefined" && navigator.share && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#EAECF0] bg-white text-xs font-semibold text-[#191919] hover:border-[#191919]"
              >
                <Share2 size={14} />
                <span>{isKm ? "ចែករំលែកតាមទូរស័ព្ទ" : "Share via Device"}</span>
              </button>
            )}

            <Link
              to={`/greeting/${createdGreeting.slug}`}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E52D43]/30 bg-[#FFF0F1] text-xs font-bold text-[#E52D43] hover:bg-[#E52D43] hover:text-white"
            >
              <ExternalLink size={14} />
              <span>{isKm ? "បើកមើលកាតជូនពរ" : "Open Greeting Page"}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default NewYear2027CreatePage;
