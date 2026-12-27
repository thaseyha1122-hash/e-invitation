import {
  Camera,
  Check,
  Copy,
  Download,
  ImagePlus,
  Loader2,
  QrCode,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { API_BASE_URL, apiRequest, getStoredToken } from "../../services/api";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const KM_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
const KM_DAYS = [
  "ថ្ងៃអាទិត្យ",
  "ថ្ងៃចន្ទ",
  "ថ្ងៃអង្គារ",
  "ថ្ងៃពុធ",
  "ថ្ងៃព្រហស្បតិ៍",
  "ថ្ងៃសុក្រ",
  "ថ្ងៃសៅរ៍",
];
const KM_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

function toKhmerDigits(value) {
  return String(value).replace(/\d/g, (d) => KM_DIGITS[Number(d)]);
}

function formatKhmerDate(dateObj) {
  const dayName = KM_DAYS[dateObj.getDay()];
  const day = toKhmerDigits(dateObj.getDate());
  const month = KM_MONTHS[dateObj.getMonth()];
  const year = toKhmerDigits(dateObj.getFullYear());
  return `${dayName} ទី${day} ខែ${month} ឆ្នាំ${year}`;
}

const ticketCopy = {
  km: {
    modalTitle: "សំបុត្រឌីជីថល",
    changePhoto: "ប្ដូររូបភាព",
    customBadge: "រូបផ្ទាល់ខ្លួន",
    editorTitle: "រូបភាពលើសំបុត្រ",
    close: "បិទ",
    uploadPhoto: "បង្ហោះរូបភាព",
    uploading: "កំពុងបង្ហោះ...",
    resetTemplate: "ប្រើរូបគំរូដើម",
    urlPlaceholder: "ឬបិទភ្ជាប់តំណភ្ជាប់រូបភាព (https://...)",
    save: "រក្សាទុក",
    timePrefix: "វេលាម៉ោង",
    inviteGreeting: "សូមគោរពអញ្ជើញ",
    scanHint: "ស្កេន ដើម្បីបើកធៀប និងកាត់ចំណងដៃ",
    downloadTicket: "ទាញយកសំបុត្រ",
    downloading: "កំពុងទាញយក...",
    share: "ចែករំលែក",
    copyUrl: "ចម្លងតំណ",
    copiedUrl: "បានចម្លង!",
    downloadQr: "ទាញយកតែ QR",
    dateTba: "កាលបរិច្ឆេទនឹងជម្រាបជូន",
    errInvalidFile: "សូមជ្រើសរើសឯកសាររូបភាព (JPG, PNG, WebP)។",
    errFileSize: "ទំហំរូបភាពត្រូវតែតូចជាង 10 MB។",
    errUpload: "មិនអាចបង្ហោះរូបភាពបានទេ។",
    errEmptyUrl: "សូមបញ្ចូលតំណភ្ជាប់រូបភាព។",
    errInvalidUrl: "តំណភ្ជាប់ត្រូវតែចាប់ផ្តើមដោយ http:// ឬ https://",
    errSaveUrl: "មិនអាចរក្សាទុករូបភាពបានទេ។",
    errReset: "មិនអាចត្រឡប់ទៅរូបគំរូដើមបានទេ។",
    toastUpdated: "បានកែប្រែរូបភាពលើសំបុត្រ។",
    toastReset: "បានត្រឡប់ទៅរូបភាពគំរូដើម។",
    toastCopied: "បានចម្លងតំណអញ្ជើញសម្រាប់",
    toastDownloaded: "បានទាញយកសំបុត្រសម្រាប់",
  },
  en: {
    modalTitle: "Digital Ticket",
    changePhoto: "Change Photo",
    customBadge: "Custom",
    editorTitle: "Ticket Cover Photo",
    close: "Close",
    uploadPhoto: "Upload Photo",
    uploading: "Uploading...",
    resetTemplate: "Template Cover",
    urlPlaceholder: "Or paste image URL (https://...)",
    save: "Save",
    timePrefix: "Time",
    inviteGreeting: "Cordially Inviting",
    scanHint: "Scan to open invitation & RSVP",
    downloadTicket: "Download Ticket",
    downloading: "Downloading...",
    share: "Share",
    copyUrl: "Copy URL",
    copiedUrl: "Copied!",
    downloadQr: "Download QR Only",
    dateTba: "Date to be announced",
    errInvalidFile: "Please select a valid image file (JPG, PNG, WebP).",
    errFileSize: "Image must be smaller than 10 MB.",
    errUpload: "Failed to upload image.",
    errEmptyUrl: "Please paste an image URL.",
    errInvalidUrl: "Image URL must start with http:// or https://",
    errSaveUrl: "Could not save image URL.",
    errReset: "Could not reset cover photo.",
    toastUpdated: "Updated ticket cover photo.",
    toastReset: "Reset to template cover photo.",
    toastCopied: "Copied invite link for",
    toastDownloaded: "Downloaded digital ticket for",
  },
};

function parseHexRgb(hex) {
  const cleaned = String(hex || "").trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(cleaned)) return null;
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function getRelativeLuminance(rgb) {
  if (!rgb) return 1;
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

function isDarkHex(hex) {
  const rgb = parseHexRgb(hex);
  return rgb ? getRelativeLuminance(rgb) < 0.42 : false;
}

function mixRgb(rgb, target, amount) {
  return {
    r: Math.round(rgb.r + (target.r - rgb.r) * amount),
    g: Math.round(rgb.g + (target.g - rgb.g) * amount),
    b: Math.round(rgb.b + (target.b - rgb.b) * amount),
  };
}

function toHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
    .join("")}`;
}

function resolveTicketTheme(template, custom) {
  const slug = String(template?.slug || "").toLowerCase();
  const primary = custom?.primaryColor || template?.previewColor || "#E52D43";
  const accent = custom?.accentColor || template?.accentColor || "#C91F35";
  const primaryRgb = parseHexRgb(primary) || { r: 229, g: 45, b: 67 };
  const accentRgb = parseHexRgb(accent) || { r: 201, g: 31, b: 53 };

  const darkSlug =
    slug.includes("emerald") ||
    slug.includes("royal-angkor") ||
    slug.includes("angkor");
  const isDarkCard = darkSlug;

  const khmerHeadingFont = '"Moul", "Noto Serif Khmer", serif';
  const khmerBodyFont = '"Noto Serif Khmer", "Battambang", "Kantumruy Pro", sans-serif';

  if (isDarkCard) {
    const bgHex = slug.includes("emerald")
      ? custom?.primaryColor || template?.previewColor || "#063F32"
      : custom?.primaryColor || template?.previewColor || "#4A1215";
    const bgRgb = parseHexRgb(bgHex) || { r: 6, g: 63, b: 50 };
    const goldHex = slug.includes("emerald")
      ? custom?.accentColor || template?.accentColor || "#C5A45B"
      : custom?.accentColor || template?.accentColor || "#D4AF37";
    const warmIvory = "#FDF8EC";
    const buttonText = isDarkHex(bgHex) ? "#FFFFFF" : "#191919";

    return {
      isDark: true,
      cardBg: bgHex,
      cardBorder: `${goldHex}85`,
      innerBorder: `${goldHex}48`,
      notchBg: "#F4F5F7",
      headerText: "#191919",
      accentText: bgHex,
      titleColor: goldHex,
      textPrimary: warmIvory,
      textMuted: "rgba(253, 248, 236, 0.8)",
      dividerColor: `${goldHex}66`,
      qrBoxBg: "#FFFFFF",
      qrFg: "#191919",
      qrBracket: goldHex,
      buttonBg: bgHex,
      buttonText,
      accentIcon: goldHex,
      khmerHeadingFont,
      khmerBodyFont,
      fadeRgb: `${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b}`,
    };
  }

  // Clean white luxury card for all light & default templates (never solid neon fill!)
  const readableAccent = isDarkHex(primary)
    ? primary
    : isDarkHex(accent)
      ? accent
      : toHex(mixRgb(primaryRgb, { r: 45, g: 35, b: 55 }, 0.45));
  const softBorder = `${primary}38`;
  const innerLine = `${accent}35`;

  return {
    isDark: false,
    cardBg: "#FFFFFF",
    cardBorder: softBorder,
    innerBorder: innerLine,
    notchBg: "#F7F8FA",
    headerText: "#191919",
    accentText: readableAccent,
    titleColor: readableAccent,
    textPrimary: "#191919",
    textMuted: "#667085",
    dividerColor: "#E5E7EB",
    qrBoxBg: "#FFFFFF",
    qrFg: "#191919",
    qrBracket: readableAccent,
    buttonBg: primary,
    buttonText: isDarkHex(primary) ? "#FFFFFF" : "#191919",
    accentIcon: readableAccent,
    khmerHeadingFont,
    khmerBodyFont,
    fadeRgb: "255, 255, 255",
  };
}

function GuestTicketModal({
  guest,
  event,
  shareUrl,
  onClose,
  onDownloadQrOnly,
  onToast,
}) {
  const { language } = useLanguage();
  const isKm = language !== "en";
  const t = ticketCopy[isKm ? "km" : "en"];

  const qrWrapRef = useRef(null);
  const fileInputRef = useRef(null);
  const [downloadingTicket, setDownloadingTicket] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [savingImage, setSavingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  const invitation = event?.invitation || null;
  const template = invitation?.template || {};
  const custom = invitation?.customDataJson || {};
  const mediaList = Array.isArray(event?.media) ? event.media : [];

  const primaryColor = custom.primaryColor || template.previewColor || "#E52D43";
  const accentColor = custom.accentColor || template.accentColor || "#C91F35";
  const theme = useMemo(
    () => resolveTicketTheme(template, custom),
    [template, custom]
  );

  const defaultCoverImage = useMemo(() => {
    const uploadedCover = mediaList.find((m) => m.purpose === "COVER")?.url;
    const sample = getTemplateSampleMedia(template.slug);
    return (
      custom.coverImageUrl ||
      uploadedCover ||
      template.coverImageUrl ||
      sample?.cover ||
      ""
    );
  }, [custom.coverImageUrl, mediaList, template.coverImageUrl, template.slug]);

  const [savedTicketCover, setSavedTicketCover] = useState(
    custom.ticketCoverImageUrl || ""
  );
  const [coverPosY, setCoverPosY] = useState(
    typeof custom.ticketCoverPosY === "number" ? custom.ticketCoverPosY : 22
  );
  const [coverZoom, setCoverZoom] = useState(
    typeof custom.ticketCoverZoom === "number" ? custom.ticketCoverZoom : 1
  );
  const [coverMode, setCoverMode] = useState(
    custom.ticketCoverMode === "full" ? "full" : "header"
  );

  useEffect(() => {
    setSavedTicketCover(custom.ticketCoverImageUrl || "");
    setCoverPosY(typeof custom.ticketCoverPosY === "number" ? custom.ticketCoverPosY : 22);
    setCoverZoom(typeof custom.ticketCoverZoom === "number" ? custom.ticketCoverZoom : 1);
    setCoverMode(custom.ticketCoverMode === "full" ? "full" : "header");
  }, [
    custom.ticketCoverImageUrl,
    custom.ticketCoverPosY,
    custom.ticketCoverZoom,
    custom.ticketCoverMode,
    event?.id,
  ]);

  const coverImage = savedTicketCover || defaultCoverImage;
  const isCustomCover = Boolean(savedTicketCover);
  const isFullBg = coverMode === "full" && Boolean(coverImage);

  const persistTicketCover = async (nextUrl, extra = {}) => {
    const nextPosY = extra.posY !== undefined ? extra.posY : coverPosY;
    const nextZoom = extra.zoom !== undefined ? extra.zoom : coverZoom;
    const nextMode = extra.mode !== undefined ? extra.mode : coverMode;
    if (!invitation?.id) {
      setSavedTicketCover(nextUrl || "");
      return true;
    }

    const updatedCustomData = {
      ...custom,
      ticketCoverImageUrl: nextUrl !== undefined ? nextUrl || null : savedTicketCover || null,
      ticketCoverPosY: nextPosY,
      ticketCoverZoom: nextZoom,
      ticketCoverMode: nextMode,
    };

    const res = await apiRequest(`/invitations/${invitation.id}`, {
      method: "PATCH",
      body: JSON.stringify({ customDataJson: updatedCustomData }),
    });

    if (res?.data && invitation.customDataJson) {
      invitation.customDataJson.ticketCoverImageUrl = updatedCustomData.ticketCoverImageUrl;
      invitation.customDataJson.ticketCoverPosY = nextPosY;
      invitation.customDataJson.ticketCoverZoom = nextZoom;
      invitation.customDataJson.ticketCoverMode = nextMode;
    }
    if (nextUrl !== undefined) setSavedTicketCover(nextUrl || "");
    return true;
  };

  const handleSaveFraming = async () => {
    setImageError("");
    setSavingImage(true);
    try {
      await persistTicketCover(savedTicketCover, {
        posY: coverPosY,
        zoom: coverZoom,
        mode: coverMode,
      });
      onToast?.(isKm ? "បានរក្សាទុកទីតាំងរូបភាព។" : "Saved photo framing.");
    } catch (err) {
      setImageError(err.message || t.errSaveUrl);
    } finally {
      setSavingImage(false);
    }
  };

  const handleUploadTicketPhoto = async (file) => {
    if (!file) return;
    setImageError("");

    if (!file.type?.startsWith("image/")) {
      setImageError(t.errInvalidFile);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageError(t.errFileSize);
      return;
    }

    setSavingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (event?.id) {
        formData.append("eventId", event.id);
      }
      formData.append("purpose", "COVER");

      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/media/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await response.json();
      if (!response.ok || !json?.data?.url) {
        throw new Error(json?.message || t.errUpload);
      }

      await persistTicketCover(json.data.url);
      setCustomUrlInput("");
      setShowImageEditor(false);
      onToast?.(t.toastUpdated);
    } catch (err) {
      setImageError(err.message || t.errUpload);
    } finally {
      setSavingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleApplyUrl = async () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) {
      setImageError(t.errEmptyUrl);
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError(t.errInvalidUrl);
      return;
    }

    setImageError("");
    setSavingImage(true);
    try {
      await persistTicketCover(trimmed);
      setCustomUrlInput("");
      setShowImageEditor(false);
      onToast?.(t.toastUpdated);
    } catch (err) {
      setImageError(err.message || t.errSaveUrl);
    } finally {
      setSavingImage(false);
    }
  };

  const handleResetToTemplateCover = async () => {
    setImageError("");
    setSavingImage(true);
    try {
      await persistTicketCover("");
      setCustomUrlInput("");
      setShowImageEditor(false);
      onToast?.(t.toastReset);
    } catch (err) {
      setImageError(err.message || t.errReset);
    } finally {
      setSavingImage(false);
    }
  };

  const eventLabel = isKm
    ? custom.coupleKm ||
      event?.titleKm ||
      event?.eventType?.nameKm ||
      custom.coupleEn ||
      event?.title ||
      "ពិធីមង្គល"
    : custom.coupleEn ||
      event?.eventType?.nameEn ||
      event?.title ||
      "Celebration";

  const dateObj = event?.eventDate ? new Date(event.eventDate) : null;
  const isValidDate = dateObj && !Number.isNaN(dateObj.getTime());

  const dateKm = isValidDate ? formatKhmerDate(dateObj) : t.dateTba;
  const dateEn = isValidDate
    ? dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const timeLine = event?.startTime
    ? `${dateEn}${dateEn ? " • " : ""}${event.startTime}`
    : dateEn;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      onToast?.(`${t.toastCopied} ${guest.fullName}`);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Fallback for older browsers / restricted clipboard contexts
      const input = document.createElement("textarea");
      input.value = shareUrl;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopiedLink(true);
        onToast?.(`${t.toastCopied} ${guest.fullName}`);
        setTimeout(() => setCopiedLink(false), 1800);
      } catch {
        // ignore
      }
      document.body.removeChild(input);
    }
  };

  const handleShare = async () => {
    const shareText = `សូមគោរពអញ្ជើញ ${guest.fullName} ចូលរួមកម្មវិធី ${event?.title || ""}៖ ${shareUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title || "LIKHiT DIGITAL",
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast?.(`${t.toastCopied} ${guest.fullName}`);
    } catch {
      // ignore
    }
  };

  const handleDownloadTicket = async () => {
    const qrCanvas = qrWrapRef.current?.querySelector("canvas");
    if (!qrCanvas) return;
    setDownloadingTicket(true);

    try {
      const width = 720;
      const height = 1080;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      // Background matching active template theme
      ctx.fillStyle = theme.cardBg;
      ctx.fillRect(0, 0, width, height);

      // Cover Image area (falls back to same-origin proxy if R2 lacks CORS headers)
      const coverH = 320;
      if (coverImage) {
        const loadCanvasImage = (src) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
          });

        let loadedImg = null;
        try {
          loadedImg = await loadCanvasImage(coverImage);
        } catch {
          if (/^https?:\/\//i.test(coverImage)) {
            try {
              const proxyUrl = `${API_BASE_URL}/media/proxy?url=${encodeURIComponent(coverImage)}`;
              loadedImg = await loadCanvasImage(proxyUrl);
            } catch {
              loadedImg = null;
            }
          }
        }

        if (loadedImg) {
          const drawHBox = isFullBg ? height : coverH;
          const baseScale = Math.max(width / loadedImg.width, drawHBox / loadedImg.height);
          const scale = baseScale * coverZoom;
          const drawW = loadedImg.width * scale;
          const drawH = loadedImg.height * scale;
          const posFractionY = Math.max(0, Math.min(1, coverPosY / 100));
          const drawX = (width - drawW) / 2;
          const drawY = (drawHBox - drawH) * posFractionY;

          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, width, drawHBox);
          ctx.clip();
          ctx.drawImage(loadedImg, drawX, drawY, drawW, drawH);
          ctx.restore();

          if (isFullBg) {
            const veil = ctx.createLinearGradient(0, 0, 0, height);
            veil.addColorStop(0, "rgba(0,0,0,0.42)");
            veil.addColorStop(0.45, "rgba(0,0,0,0.58)");
            veil.addColorStop(1, "rgba(0,0,0,0.74)");
            ctx.fillStyle = veil;
            ctx.fillRect(0, 0, width, height);
          } else {
            const grad = ctx.createLinearGradient(0, coverH - 100, 0, coverH);
            grad.addColorStop(0, `rgba(${theme.fadeRgb},0)`);
            grad.addColorStop(1, `rgba(${theme.fadeRgb},1)`);
            ctx.fillStyle = grad;
            ctx.fillRect(0, coverH - 100, width, 100);
          }
        } else {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(0, 0, width, coverH);
        }
      } else {
        ctx.fillStyle = primaryColor;
        ctx.fillRect(0, 0, width, coverH);
      }

      // Subtle inner gold/theme border frame
      const cTitle = isFullBg ? "#F5DC9B" : theme.titleColor;
      const cPrimary = isFullBg ? "#FFFFFF" : theme.textPrimary;
      const cMuted = isFullBg ? "rgba(255,255,255,0.85)" : theme.textMuted;
      const cDivider = isFullBg ? "rgba(245,220,155,0.55)" : theme.dividerColor;
      const cBracket = isFullBg ? "#F5DC9B" : theme.qrBracket;

      ctx.strokeStyle = isFullBg ? "rgba(245,220,155,0.45)" : theme.innerBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, width - 36, height - 36);

      // Event Title & Dates
      ctx.textAlign = "center";
      ctx.fillStyle = cTitle;
      ctx.font = `bold 32px ${isKm ? theme.khmerHeadingFont : '"Cormorant Garamond", Georgia, serif'}`;
      ctx.fillText(eventLabel, width / 2, isFullBg ? 245 : 375);

      ctx.fillStyle = cPrimary;
      ctx.font = `bold 25px ${theme.khmerBodyFont}`;
      ctx.fillText(dateKm, width / 2, isFullBg ? 310 : 428);

      if (timeLine) {
        ctx.fillStyle = cMuted;
        ctx.font = '20px "Inter", sans-serif';
        ctx.fillText(timeLine, width / 2, isFullBg ? 355 : 470);
      }

      // Perforated Tear Line
      ctx.save();
      ctx.strokeStyle = cDivider;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(40, isFullBg ? 425 : 520);
      ctx.lineTo(width - 40, isFullBg ? 425 : 520);
      ctx.stroke();
      ctx.restore();

      // Invite Greeting & Guest Name
      ctx.fillStyle = cMuted;
      ctx.font = `22px ${theme.khmerBodyFont}`;
      ctx.fillText(t.inviteGreeting, width / 2, isFullBg ? 495 : 578);

      ctx.fillStyle = cTitle;
      ctx.font = `bold 40px "Plus Jakarta Sans", ${theme.khmerBodyFont}`;
      ctx.fillText(guest.fullName, width / 2, isFullBg ? 555 : 634);

      // QR Code + White Pad + Corner Brackets
      const qrSize = 270;
      const qrX = (width - qrSize) / 2;
      const qrY = isFullBg ? 610 : 678;
      ctx.fillStyle = theme.qrBoxBg;
      ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      ctx.strokeStyle = cBracket;
      ctx.lineWidth = 4;
      const pad = 20;
      const arm = 28;
      const x1 = qrX - pad;
      const y1 = qrY - pad;
      const x2 = qrX + qrSize + pad;
      const y2 = qrY + qrSize + pad;

      ctx.beginPath();
      ctx.moveTo(x1, y1 + arm);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1 + arm, y1);
      ctx.moveTo(x2 - arm, y1);
      ctx.lineTo(x2, y1);
      ctx.lineTo(x2, y1 + arm);
      ctx.moveTo(x1, y2 - arm);
      ctx.lineTo(x1, y2);
      ctx.lineTo(x1 + arm, y2);
      ctx.moveTo(x2 - arm, y2);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2, y2 - arm);
      ctx.stroke();

      // Footer note
      ctx.fillStyle = cTitle;
      ctx.font = `18px ${theme.khmerBodyFont}`;
      ctx.fillText(t.scanHint, width / 2, isFullBg ? 950 : 1005);
      ctx.fillStyle = cMuted;
      ctx.font = '600 14px "Inter", sans-serif';
      ctx.fillText("LIKHiT DIGITAL", width / 2, isFullBg ? 995 : 1040);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${guest.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-ticket.png`;
      link.click();
      onToast?.(`${t.toastDownloaded} ${guest.fullName}`);

      // Also save rendered ticket PNG to R2 so Telegram/Messenger/WhatsApp link previews show this exact card!
      if (invitation?.id && guest?.inviteCode) {
        canvas.toBlob(async (blob) => {
          if (!blob) return;
          try {
            const fd = new FormData();
            fd.append("file", blob, `ticket-${guest.inviteCode}.png`);
            if (event?.id) fd.append("eventId", event.id);
            fd.append("purpose", "COVER");
            const token = getStoredToken();
            const uploadRes = await fetch(`${API_BASE_URL}/media/upload`, {
              method: "POST",
              headers: { Authorization: `Bearer ${token}` },
              body: fd,
            });
            const uploadJson = await uploadRes.json();
            const previewUrl = uploadJson?.data?.url;
            if (!uploadRes.ok || !previewUrl) return;

            const prevUrls =
              custom.ticketPreviewUrls && typeof custom.ticketPreviewUrls === "object"
                ? custom.ticketPreviewUrls
                : {};
            const nextCustom = {
              ...custom,
              ticketPreviewImageUrl: previewUrl,
              ticketPreviewUrls: {
                ...prevUrls,
                [guest.inviteCode]: previewUrl,
              },
            };
            await apiRequest(`/invitations/${invitation.id}`, {
              method: "PATCH",
              body: JSON.stringify({ customDataJson: nextCustom }),
            });
            if (invitation.customDataJson) {
              invitation.customDataJson.ticketPreviewImageUrl = previewUrl;
              invitation.customDataJson.ticketPreviewUrls = nextCustom.ticketPreviewUrls;
            }
          } catch {
            // Non-blocking: download already succeeded
          }
        }, "image/png");
      }
    } finally {
      setDownloadingTicket(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.modalTitle} - ${guest.fullName}`}
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[390px] overflow-y-auto rounded-[28px] border border-[#EAECF0] bg-gradient-to-b from-[#F8F9FB] to-white p-5 shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ fontFamily: theme.khmerBodyFont }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div className="pt-1 text-center">
          <div className="flex items-center justify-center gap-2.5" style={{ color: theme.accentIcon }}>
            <span className="h-px w-8 bg-[#D0D5DD]" />
            <QrCode size={15} />
            <span className="h-px w-8 bg-[#D0D5DD]" />
          </div>
          <h3
            className="mt-1.5 text-lg font-bold tracking-tight"
            style={{
              color: theme.headerText,
              fontFamily: isKm ? theme.khmerHeadingFont : undefined,
            }}
          >
            {t.modalTitle}
          </h3>
          <p className="mt-0.5 text-sm font-semibold" style={{ color: theme.accentText }}>
            {guest.fullName}
          </p>
        </div>

        {/* Perforated Digital Ticket Card (styled to match active template) */}
        <div
          className="relative mt-4 overflow-hidden rounded-2xl border shadow-[0_14px_34px_rgba(25,25,25,0.12)]"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.cardBorder,
          }}
        >
          {/* Decorative inner frame line */}
          <div
            className="pointer-events-none absolute inset-[6px] z-10 rounded-[11px] border"
            style={{ borderColor: theme.innerBorder }}
          />

          {/* Full Background Photo Layer (when Full Background mode is active) */}
          {isFullBg && (
            <>
              <img
                src={coverImage}
                alt=""
                aria-hidden="true"
                style={{
                  objectPosition: `50% ${coverPosY}%`,
                  transform: `scale(${coverZoom})`,
                  transformOrigin: `50% ${coverPosY}%`,
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-[object-position,transform] duration-150"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.58) 50%, rgba(0,0,0,0.74) 100%)",
                }}
              />
            </>
          )}

          {/* Top Cover Image (or compact control bar when Full Background mode is active) */}
          <div
            className={`group relative w-full overflow-hidden ${isFullBg ? "h-16" : "h-44"}`}
            style={{ backgroundColor: isFullBg ? "transparent" : primaryColor }}
          >
            {!isFullBg && coverImage && (
              <img
                src={coverImage}
                alt={eventLabel}
                style={{
                  objectPosition: `50% ${coverPosY}%`,
                  transform: `scale(${coverZoom})`,
                  transformOrigin: `50% ${coverPosY}%`,
                }}
                className="h-full w-full object-cover transition-[object-position,transform] duration-150"
              />
            )}
            {!isFullBg && (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                style={{
                  background: `linear-gradient(to top, rgba(${theme.fadeRgb},1), rgba(${theme.fadeRgb},0))`,
                }}
              />
            )}

            {/* Clean Change Photo Pill */}
            <button
              type="button"
              onClick={() => {
                setImageError("");
                setShowImageEditor((v) => !v);
              }}
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#191919]/70 px-3 py-1.5 text-[11px] font-medium text-white shadow-xs backdrop-blur-xs transition hover:bg-[#191919]/90"
            >
              <Camera size={12} />
              <span>{t.changePhoto}</span>
            </button>

            {isCustomCover && (
              <span className="absolute left-3 top-3 z-20 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-[#191919] shadow-xs">
                {t.customBadge}
              </span>
            )}
          </div>

          {/* Inline Ticket Photo Customizer */}
          {showImageEditor && (
            <div className="relative z-20 border-b border-[#EAECF0] bg-[#F9FAFB] px-4 py-3.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#191919]">
                  {t.editorTitle}
                </p>
                <button
                  type="button"
                  onClick={() => setShowImageEditor(false)}
                  className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[#667085] transition hover:bg-[#EAECF0]/60 hover:text-[#191919]"
                >
                  {t.close}
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadTicketPhoto(e.target.files?.[0])}
              />

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={savingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {savingImage ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <ImagePlus size={13} />
                  )}
                  <span>{savingImage ? t.uploading : t.uploadPhoto}</span>
                </button>

                {isCustomCover && (
                  <button
                    type="button"
                    disabled={savingImage}
                    onClick={handleResetToTemplateCover}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3 text-xs font-semibold text-[#344054] transition hover:border-[#191919] disabled:opacity-60"
                  >
                    <RotateCcw size={12} />
                    <span>{t.resetTemplate}</span>
                  </button>
                )}
              </div>

              <div className="mt-2 flex items-center gap-1.5">
                <input
                  type="url"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  placeholder={t.urlPlaceholder}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#D0D5DD] bg-white px-3 text-[11px] text-[#191919] placeholder:text-[#98A2B3] outline-none transition focus:border-[#E52D43]"
                />
                <button
                  type="button"
                  disabled={savingImage}
                  onClick={handleApplyUrl}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#D0D5DD] bg-white px-3 text-[11px] font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43] disabled:opacity-60"
                >
                  <Check size={12} />
                  <span>{t.save}</span>
                </button>
              </div>

              {/* Photo Layout Mode + Framing Controls */}
              <div className="mt-3 space-y-2.5 border-t border-[#EAECF0] pt-3">
                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#EAECF0]/60 p-1">
                  <button
                    type="button"
                    onClick={() => setCoverMode("header")}
                    className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                      coverMode === "header"
                        ? "bg-white text-[#191919] shadow-xs"
                        : "text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    {isKm ? "រូបនៅខាងលើ" : "Header Photo"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverMode("full")}
                    className={`rounded-md py-1.5 text-[11px] font-semibold transition ${
                      coverMode === "full"
                        ? "bg-white text-[#191919] shadow-xs"
                        : "text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    {isKm ? "ផ្ទៃខាងក្រោយពេញ" : "Full Background"}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#344054]">
                    {isKm ? "សារេទីតាំងរូបភាព" : "Adjust Photo Fit"}
                  </span>
                  <div className="flex items-center gap-1">
                    {[
                      { label: isKm ? "លើ" : "Top", value: 10 },
                      { label: isKm ? "កណ្តាល" : "Center", value: 50 },
                      { label: isKm ? "ក្រោម" : "Bottom", value: 90 },
                    ].map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setCoverPosY(preset.value)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                          Math.abs(coverPosY - preset.value) <= 5
                            ? "bg-[#E52D43] text-white"
                            : "border border-[#D0D5DD] bg-white text-[#475467] hover:border-[#191919]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-medium text-[#667085]">
                    <span>{isKm ? "ទីតាំង លើ ↔ ក្រោម" : "Position (Up / Down)"}</span>
                    <span className="tabular-nums">{coverPosY}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={coverPosY}
                    onChange={(e) => setCoverPosY(Number(e.target.value))}
                    className="mt-1 h-1.5 w-full cursor-pointer accent-[#E52D43]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-medium text-[#667085]">
                    <span>{isKm ? "ពង្រីក / បង្រួម" : "Zoom"}</span>
                    <span className="tabular-nums">{coverZoom.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2}
                    step={0.05}
                    value={coverZoom}
                    onChange={(e) => setCoverZoom(Number(e.target.value))}
                    className="mt-1 h-1.5 w-full cursor-pointer accent-[#E52D43]"
                  />
                </div>

                <button
                  type="button"
                  disabled={savingImage}
                  onClick={handleSaveFraming}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#E52D43]/40 bg-[#FFF0F1] text-[11px] font-semibold text-[#C91F35] transition hover:bg-[#E52D43] hover:text-white disabled:opacity-60"
                >
                  <Check size={12} />
                  <span>{isKm ? "រក្សាទុកទីតាំង" : "Save Framing"}</span>
                </button>
              </div>

              {imageError && (
                <p className="mt-2 rounded-lg bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] font-medium text-[#DC2626]">
                  {imageError}
                </p>
              )}
            </div>
          )}

          {/* Event Info */}
          <div className="relative z-10 px-5 pt-2 text-center">
            <p
              className="text-xl font-bold leading-snug"
              style={{
                fontFamily: isKm
                  ? theme.khmerHeadingFont
                  : '"Cormorant Garamond", Georgia, serif',
                color: isFullBg ? "#F5DC9B" : theme.titleColor,
              }}
            >
              {eventLabel}
            </p>
            <p
              className="mt-2 text-sm font-bold"
              style={{
                color: isFullBg ? "#FFFFFF" : theme.textPrimary,
                fontFamily: theme.khmerBodyFont,
              }}
            >
              {dateKm}
            </p>
            {event?.startTime && (
              <p
                className="mt-0.5 text-xs font-semibold"
                style={{ color: isFullBg ? "#F5DC9B" : theme.titleColor }}
              >
                {t.timePrefix} {event.startTime}
              </p>
            )}
            {dateEn && (
              <p
                className="mt-0.5 text-[11px]"
                style={{ color: isFullBg ? "rgba(255,255,255,0.82)" : theme.textMuted }}
              >
                {dateEn}
              </p>
            )}
          </div>

          {/* Perforated Tear Divider */}
          <div className="relative z-20 my-4 flex items-center">
            <span
              className="-ml-2.5 h-5 w-5 rounded-full border"
              style={{ backgroundColor: theme.notchBg, borderColor: theme.cardBorder }}
            />
            <div
              className="flex-1 border-t border-dashed"
              style={{ borderColor: theme.dividerColor }}
            />
            <span
              className="-mr-2.5 h-5 w-5 rounded-full border"
              style={{ backgroundColor: theme.notchBg, borderColor: theme.cardBorder }}
            />
          </div>

          {/* Guest Name & Framed QR */}
          <div className="relative z-10 px-5 pb-6 text-center">
            <p className="text-xs" style={{ color: theme.textMuted }}>
              {t.inviteGreeting}
            </p>
            <p
              className="mt-0.5 text-lg font-bold"
              style={{ color: theme.titleColor, fontFamily: theme.khmerBodyFont }}
            >
              {guest.fullName}
            </p>

            <div className="mt-3 flex justify-center">
              <div
                ref={qrWrapRef}
                className="relative inline-block rounded-lg p-2.5 shadow-xs"
                style={{ backgroundColor: theme.qrBoxBg }}
              >
                <span
                  className="pointer-events-none absolute -left-1 -top-1 h-4 w-4 border-l-2 border-t-2"
                  style={{ borderColor: theme.qrBracket }}
                />
                <span
                  className="pointer-events-none absolute -right-1 -top-1 h-4 w-4 border-r-2 border-t-2"
                  style={{ borderColor: theme.qrBracket }}
                />
                <span
                  className="pointer-events-none absolute -bottom-1 -left-1 h-4 w-4 border-b-2 border-l-2"
                  style={{ borderColor: theme.qrBracket }}
                />
                <span
                  className="pointer-events-none absolute -bottom-1 -right-1 h-4 w-4 border-b-2 border-r-2"
                  style={{ borderColor: theme.qrBracket }}
                />
                <QRCodeCanvas
                  value={shareUrl}
                  size={132}
                  fgColor={theme.qrFg}
                  bgColor={theme.qrBoxBg}
                  level="M"
                />
              </div>
            </div>

            <p
              className="mt-3 text-[11px] leading-relaxed"
              style={{ color: theme.textMuted }}
            >
              {t.scanHint}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTicket}
              disabled={downloadingTicket}
              style={{ backgroundColor: theme.buttonBg, color: theme.buttonText }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-xs transition hover:brightness-110 disabled:opacity-60"
            >
              <Download size={14} />
              <span>{downloadingTicket ? t.downloading : t.downloadTicket}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-4 py-2 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
            >
              <Share2 size={14} style={{ color: theme.buttonBg }} />
              <span>{t.share}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-4 py-2 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
            >
              {copiedLink ? (
                <Check size={14} className="text-emerald-600" />
              ) : (
                <Copy size={14} style={{ color: theme.buttonBg }} />
              )}
              <span>{copiedLink ? t.copiedUrl : t.copyUrl}</span>
            </button>

            <button
              type="button"
              onClick={() => onDownloadQrOnly?.(guest)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-4 py-2 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
            >
              <QrCode size={14} style={{ color: theme.buttonBg }} />
              <span>{t.downloadQr}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GuestTicketModal;
