import { Check, Copy, Download, ImagePlus, Loader2, Printer, QrCode, RotateCcw, Share2, X } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { getNewYearTemplateById } from "../../config/newYear2027";
import { API_BASE_URL, apiRequest, getStoredToken } from "../../services/api";

const QR_CARD_PALETTES = {
  "royal-gold": { bg1: "#171410", bg2: "#101014", overlay: "rgba(16,14,12,0.62)", accent: "#E3C275", text: "#FFF9EF", muted: "#D4C9B0", border: "#D6B56D" },
  "sweet-romance": { bg1: "#3D1422", bg2: "#2A0E17", overlay: "rgba(42,10,20,0.62)", accent: "#F7B0C8", text: "#FFF5F7", muted: "#F0CBD6", border: "#F497B6" },
  "happy-moments": { bg1: "#6B3A26", bg2: "#2F1810", overlay: "rgba(48,20,12,0.64)", accent: "#FFD485", text: "#FFF9F2", muted: "#F0D8C2", border: "#FFD485" },
  "fresh-beginning": { bg1: "#FFF9EF", bg2: "#ECF5F0", overlay: "rgba(255,250,242,0.72)", accent: "#0D5C46", text: "#122620", muted: "#425E55", border: "#0D5C46" },
  "midnight-celebration": { bg1: "#0D1B3E", bg2: "#0B132B", overlay: "rgba(8,14,34,0.64)", accent: "#F3D37A", text: "#F8FAFC", muted: "#CBD5E8", border: "#F3D37A" },
  "family-blessings": { bg1: "#4D1420", bg2: "#2B0A11", overlay: "rgba(48,10,18,0.64)", accent: "#EBC87C", text: "#FFF8EC", muted: "#EBD5B8", border: "#EBC87C" },
};

const PHOTO_POSITIONS = [
  { id: "top", en: "Top", km: "ខាងលើ" },
  { id: "center", en: "Center", km: "កណ្តាល" },
  { id: "background", en: "Background", km: "ផ្ទៃខាងក្រោយ" },
];

const CROP_ALIGNS = [
  { id: "top", en: "Top", km: "លើ", objPos: "center top", ratioY: 0 },
  { id: "center", en: "Center", km: "កណ្តាល", objPos: "center center", ratioY: 0.5 },
  { id: "bottom", en: "Bottom", km: "ក្រោម", objPos: "center bottom", ratioY: 1 },
];

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h, alignY = 0.5) {
  const imgRatio = img.width / Math.max(1, img.height);
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let drawX = x;
  let drawY = y;
  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    drawX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    drawY = y - (drawH - h) * alignY;
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function GreetingQrLetterModal({
  greeting,
  url,
  language = "km",
  onClose,
  canSaveSharePreview = false,
  onSharePreviewSaved,
}) {
  const qrCanvasWrapRef = useRef(null);
  const fileInputRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [savingOg, setSavingOg] = useState(false);
  const [ogStatus, setOgStatus] = useState("");
  const [customPhoto, setCustomPhoto] = useState("");
  const [selectedMemoryUrl, setSelectedMemoryUrl] = useState("");
  const [photoPosition, setPhotoPosition] = useState("top"); // "top" | "center" | "background"
  const [cropAlign, setCropAlign] = useState("center"); // "top" | "center" | "bottom"
  const [includeQr, setIncludeQr] = useState(greeting?.ogIncludeQr !== false);
  const [includeExcerpt, setIncludeExcerpt] = useState(Boolean(greeting?.ogIncludeExcerpt));

  if (!greeting) return null;

  const tpl = getNewYearTemplateById(greeting.templateId);
  const palette = QR_CARD_PALETTES[tpl.id] || QR_CARD_PALETTES["royal-gold"];
  const isLight = tpl.id === "fresh-beginning";
  const isKm = (language || greeting.language) === "km";
  const headline = greeting.greetingTitle || (isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027");
  const shareUrl = url || `${window.location.origin}/greeting/${greeting.slug}`;

  const memoryChoices = Array.isArray(greeting.memories)
    ? greeting.memories.filter((m) => m?.url).slice(0, 6)
    : [];

  const templateBg = greeting.customBgUrl || tpl.backgroundImage || "";
  const defaultPhoto =
    greeting.coverMemoryUrl ||
    memoryChoices[0]?.url ||
    greeting.photoUrl ||
    greeting.customBgUrl ||
    tpl.backgroundImage ||
    "";
  const displayPhoto = customPhoto || selectedMemoryUrl || defaultPhoto;
  const activeCrop = CROP_ALIGNS.find((c) => c.id === cropAlign) || CROP_ALIGNS[1];

  const rawExcerpt = String(greeting.messageExcerpt || greeting.message || "")
    .replace(/\s+/g, " ")
    .trim();
  const shortExcerpt = rawExcerpt ? `${rawExcerpt.slice(0, 96)}${rawExcerpt.length > 96 ? "…" : ""}` : "";

  const displayFont = isKm
    ? tpl.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? tpl.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomPhoto(reader.result);
        setSelectedMemoryUrl("");
        setOgStatus("");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadQrOnly = () => {
    const qrCanvas = qrCanvasWrapRef.current?.querySelector("canvas");
    if (!qrCanvas) return;
    const link = document.createElement("a");
    link.href = qrCanvas.toDataURL("image/png");
    link.download = `${greeting.slug || "new-year-2027"}-qr.png`;
    link.click();
  };

  // Portrait 960x1360 printable / shareable QR letter PNG
  const buildLetterDataUrl = async () => {
    const qrCanvas = qrCanvasWrapRef.current?.querySelector("canvas");
    if (includeQr && !qrCanvas) return "";

    const w = 960;
    const h = 1360;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette.bg1);
    grad.addColorStop(1, palette.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const bgSrc = photoPosition === "background" && displayPhoto ? displayPhoto : templateBg;
    const bgImg = await loadImage(bgSrc);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = photoPosition === "background" ? 0.88 : isLight ? 0.48 : 0.34;
      drawCoverImage(ctx, bgImg, 0, 0, w, h, activeCrop.ratioY);
      ctx.restore();
      ctx.fillStyle = palette.overlay;
      ctx.fillRect(0, 0, w, h);
    }

    const glow = ctx.createRadialGradient(w / 2, 740, 40, w / 2, 740, 460);
    glow.addColorStop(0, `${palette.accent}2B`);
    glow.addColorStop(1, `${palette.accent}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3;
    drawRoundRect(ctx, 48, 48, w - 96, h - 96, 36);
    ctx.stroke();

    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 68, 68, w - 136, h - 136, 26);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const drawPhotoBanner = async (yPos, boxH = 290) => {
      const photoImg = await loadImage(displayPhoto);
      if (!photoImg) return 0;
      const boxW = 720;
      const boxX = (w - boxW) / 2;
      ctx.save();
      drawRoundRect(ctx, boxX, yPos, boxW, boxH, 24);
      ctx.clip();
      drawCoverImage(ctx, photoImg, boxX, yPos, boxW, boxH, activeCrop.ratioY);
      ctx.restore();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 3;
      drawRoundRect(ctx, boxX, yPos, boxW, boxH, 24);
      ctx.stroke();
      return boxH + 44;
    };

    const drawTitleBlock = (yPos) => {
      ctx.textAlign = "center";
      ctx.fillStyle = palette.accent;
      ctx.font = isKm
        ? "700 42px 'Moul', 'Noto Serif Khmer', serif"
        : "700 48px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(headline, w / 2, yPos, w - 180);

      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 140, yPos + 34);
      ctx.lineTo(w / 2 - 18, yPos + 34);
      ctx.moveTo(w / 2 + 18, yPos + 34);
      ctx.lineTo(w / 2 + 140, yPos + 34);
      ctx.stroke();

      ctx.fillStyle = palette.accent;
      ctx.save();
      ctx.translate(w / 2, yPos + 34);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();

      ctx.fillStyle = palette.muted;
      ctx.font = isKm
        ? "400 24px 'Battambang', 'Kantumruy Pro', sans-serif"
        : "500 22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(isKm ? "ជូនចំពោះ" : "Especially for", w / 2, yPos + 92);

      ctx.fillStyle = palette.text;
      ctx.font = "700 46px 'Plus Jakarta Sans', 'Kantumruy Pro', sans-serif";
      ctx.fillText(String(greeting.recipientName || ""), w / 2, yPos + 148, w - 180);

      ctx.fillStyle = palette.muted;
      ctx.font = isKm
        ? "400 24px 'Battambang', 'Kantumruy Pro', sans-serif"
        : "500 22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        isKm ? `សារពិសេសពី ${greeting.senderName}` : `From ${greeting.senderName}`,
        w / 2,
        yPos + 194,
        w - 180
      );

      if (includeExcerpt && shortExcerpt) {
        ctx.fillStyle = palette.text;
        ctx.globalAlpha = 0.85;
        ctx.font = isKm
          ? "400 21px 'Battambang', 'Kantumruy Pro', sans-serif"
          : "italic 21px 'Cormorant Garamond', Georgia, serif";
        ctx.fillText(`“${shortExcerpt}”`, w / 2, yPos + 236, w - 180);
        ctx.globalAlpha = 1;
        return 268;
      }
      return 234;
    };

    ctx.textAlign = "center";
    ctx.fillStyle = palette.accent;
    ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("LIKHIT DIGITAL", w / 2, 130);

    let yCursor = 170;
    if (photoPosition === "top" && displayPhoto) {
      yCursor += await drawPhotoBanner(yCursor, 290);
      yCursor += 20;
      yCursor += drawTitleBlock(yCursor);
    } else if (photoPosition === "center" && displayPhoto) {
      yCursor += 24;
      yCursor += drawTitleBlock(yCursor);
      yCursor += await drawPhotoBanner(yCursor, 260);
    } else {
      yCursor += 90;
      yCursor += drawTitleBlock(yCursor);
      yCursor += 30;
    }

    if (includeQr && qrCanvas) {
      const plateSize = photoPosition === "background" ? 390 : 340;
      const plateX = (w - plateSize) / 2;
      const plateY = yCursor + 6;
      ctx.fillStyle = "#FFFFFF";
      drawRoundRect(ctx, plateX, plateY, plateSize, plateSize, 28);
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 4;
      ctx.stroke();

      const qrDrawSize = plateSize - 56;
      ctx.drawImage(
        qrCanvas,
        (w - qrDrawSize) / 2,
        plateY + (plateSize - qrDrawSize) / 2,
        qrDrawSize,
        qrDrawSize
      );

      ctx.fillStyle = palette.accent;
      ctx.font = isKm
        ? "700 25px 'Battambang', 'Kantumruy Pro', sans-serif"
        : "700 24px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        isKm ? "ស្កេនដើម្បីបើកកាតជូនពរ" : "Scan to open your greeting",
        w / 2,
        plateY + plateSize + 58
      );
      ctx.fillStyle = palette.muted;
      ctx.font = "400 17px 'Plus Jakarta Sans', monospace";
      ctx.fillText(shareUrl.replace(/^https?:\/\//i, ""), w / 2, plateY + plateSize + 96, w - 180);
    }

    ctx.fillStyle = isLight ? "rgba(13,92,70,0.12)" : "rgba(255,255,255,0.1)";
    drawRoundRect(ctx, w / 2 - 155, h - 140, 310, 48, 24);
    ctx.fill();
    ctx.fillStyle = palette.muted;
    ctx.font = "600 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("NEW YEAR 2027 · DIGITAL LETTER", w / 2, h - 110);

    return canvas.toDataURL("image/png");
  };

  // Landscape 1200x630 PNG tailored specifically for Telegram / Facebook / Messenger OG preview
  const buildOgLandscapeBlob = async () => {
    const qrCanvas = qrCanvasWrapRef.current?.querySelector("canvas");
    const w = 1200;
    const h = 630;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette.bg1);
    grad.addColorStop(1, palette.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const bgSrc = photoPosition === "background" && displayPhoto ? displayPhoto : templateBg;
    const bgImg = await loadImage(bgSrc);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = photoPosition === "background" ? 0.85 : isLight ? 0.45 : 0.3;
      drawCoverImage(ctx, bgImg, 0, 0, w, h, activeCrop.ratioY);
      ctx.restore();
      ctx.fillStyle = palette.overlay;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2.5;
    drawRoundRect(ctx, 28, 28, w - 56, h - 56, 26);
    ctx.stroke();
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 42, 42, w - 84, h - 84, 20);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Left column: branding, headline, recipient, sender, optional excerpt
    const leftX = 76;
    const textMaxW = includeQr || (displayPhoto && photoPosition !== "background") ? 600 : 1040;
    ctx.textAlign = "left";
    ctx.fillStyle = palette.accent;
    ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("LIKHIT DIGITAL  ·  NEW YEAR 2027", leftX, 118);

    ctx.font = isKm
      ? "700 44px 'Moul', 'Noto Serif Khmer', serif"
      : "700 48px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(headline, leftX, 205, textMaxW);

    ctx.fillStyle = palette.muted;
    ctx.font = isKm
      ? "400 24px 'Battambang', 'Kantumruy Pro', sans-serif"
      : "500 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(isKm ? "ជូនចំពោះ" : "Especially for", leftX, 278);

    ctx.fillStyle = palette.text;
    ctx.font = "700 54px 'Plus Jakarta Sans', 'Kantumruy Pro', sans-serif";
    ctx.fillText(String(greeting.recipientName || ""), leftX, 344, textMaxW);

    ctx.fillStyle = palette.muted;
    ctx.font = isKm
      ? "400 25px 'Battambang', 'Kantumruy Pro', sans-serif"
      : "500 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      isKm ? `សារពិសេសពី ${greeting.senderName}` : `From ${greeting.senderName}`,
      leftX,
      398,
      textMaxW
    );

    if (includeExcerpt && shortExcerpt) {
      ctx.fillStyle = palette.text;
      ctx.globalAlpha = 0.88;
      ctx.font = isKm
        ? "400 20px 'Battambang', 'Kantumruy Pro', sans-serif"
        : "italic 22px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(`“${shortExcerpt}”`, leftX, 466, textMaxW);
      ctx.globalAlpha = 1;
    }

    // Bottom pill
    ctx.fillStyle = palette.accent;
    drawRoundRect(ctx, leftX, 514, 240, 44, 22);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = isLight ? "#FFFFFF" : "#1D1316";
    ctx.font = "700 18px 'Plus Jakarta Sans', 'Kantumruy Pro', sans-serif";
    ctx.fillText(isKm ? "បើកកាតជូនពរ" : "Open Greeting", leftX + 120, 543);

    // Right column: featured photo and/or QR code
    const showSidePhoto = Boolean(displayPhoto) && photoPosition !== "background";
    if (showSidePhoto) {
      const photoImg = await loadImage(displayPhoto);
      if (photoImg) {
        const px = includeQr ? 752 : 716;
        const py = 96;
        const pw = includeQr ? 372 : 408;
        const ph = includeQr ? 228 : 420;
        ctx.save();
        drawRoundRect(ctx, px, py, pw, ph, 22);
        ctx.clip();
        drawCoverImage(ctx, photoImg, px, py, pw, ph, activeCrop.ratioY);
        ctx.restore();
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 3;
        drawRoundRect(ctx, px, py, pw, ph, 22);
        ctx.stroke();
      }
    }

    if (includeQr && qrCanvas) {
      const plateSize = showSidePhoto ? 196 : 290;
      const px = showSidePhoto ? 840 : 810;
      const py = showSidePhoto ? 344 : 158;
      ctx.fillStyle = "#FFFFFF";
      drawRoundRect(ctx, px, py, plateSize, plateSize, 22);
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 3;
      ctx.stroke();
      const pad = 18;
      ctx.drawImage(qrCanvas, px + pad, py + pad, plateSize - pad * 2, plateSize - pad * 2);

      ctx.textAlign = "center";
      ctx.fillStyle = palette.accent;
      ctx.font = isKm
        ? "700 17px 'Battambang', 'Kantumruy Pro', sans-serif"
        : "700 16px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(
        isKm ? "ស្កេនដើម្បីបើកកាត" : "Scan to open",
        px + plateSize / 2,
        py + plateSize + 28
      );
    }

    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
  };

  const handleSaveSharePreview = async () => {
    setSavingOg(true);
    setOgStatus("");
    try {
      const blob = await buildOgLandscapeBlob();
      if (!blob) throw new Error("Unable to render share preview image.");

      const token = getStoredToken();
      const fd = new FormData();
      fd.append("file", blob, `${greeting.slug || "greeting"}-og-1200x630.png`);
      const uploadRes = await fetch(`${API_BASE_URL}/greetings/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });
      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        throw new Error(errJson.message || "Failed to upload share preview to storage.");
      }
      const uploadJson = await uploadRes.json();
      const ogImageUrl = uploadJson?.data?.url;
      if (!ogImageUrl) throw new Error("Upload did not return a public HTTPS image URL.");

      const saveRes = await apiRequest(
        `/greetings/${encodeURIComponent(greeting.slug)}/share-preview`,
        {
          method: "PATCH",
          body: JSON.stringify({
            ogImageUrl,
            ogIncludeQr: includeQr,
            ogIncludeExcerpt: includeExcerpt,
          }),
        }
      );

      setOgStatus(
        isKm
          ? "បានរក្សាទុកជារូបតំណាងចែករំលែក 1200×630 រួចរាល់!"
          : "Saved as 1200×630 social share preview!"
      );
      onSharePreviewSaved?.(saveRes.data);
    } catch (err) {
      setOgStatus(err.message || (isKm ? "មិនអាចរក្សាទុកបានទេ។" : "Failed to save share preview."));
    } finally {
      setSavingOg(false);
    }
  };

  const handleDownloadLetter = async () => {
    setDownloading(true);
    try {
      const dataUrl = await buildLetterDataUrl();
      if (!dataUrl) return;
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${greeting.slug || "new-year-2027"}-letter-qr.png`;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = async () => {
    const dataUrl = await buildLetterDataUrl();
    if (!dataUrl) return;
    const win = window.open("", "_blank", "width=520,height=740");
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>QR Letter — ${greeting.recipientName}</title></head>
        <body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f7f8fa;">
          <img src="${dataUrl}" style="max-width:440px;width:95%;height:auto;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.18);" />
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.onload = () => win.print();
  };

  const renderPhotoBanner = () =>
    displayPhoto ? (
      <div
        className="relative mx-auto my-3 aspect-[16/9] w-full overflow-hidden rounded-xl shadow-md"
        style={{ border: `1.5px solid ${tpl.theme.border}` }}
      >
        <img
          src={displayPhoto}
          alt={greeting.recipientName}
          className="h-full w-full object-cover"
          style={{ objectPosition: activeCrop.objPos }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-xs transition hover:bg-black/80"
        >
          <ImagePlus size={12} />
          <span>{isKm ? "ប្តូររូប" : "Change"}</span>
        </button>
      </div>
    ) : null;

  const renderTitleBlock = () => (
    <>
      <h3
        className={`mt-2.5 ${isKm ? "text-lg leading-[1.6]" : "text-xl font-bold"}`}
        style={{ fontFamily: displayFont, color: tpl.theme.accent }}
      >
        {headline}
      </h3>

      <div className="my-2 flex items-center justify-center gap-2">
        <span className="h-px w-8" style={{ background: tpl.theme.divider }} />
        <span className="size-1.5 rotate-45" style={{ backgroundColor: tpl.theme.accent }} />
        <span className="h-px w-8" style={{ background: tpl.theme.divider }} />
      </div>

      <p className="text-[11px]" style={{ fontFamily: bodyFont, color: tpl.theme.muted }}>
        {isKm ? "ជូនចំពោះ" : "Especially for"}
      </p>
      <p
        className="font-display text-lg font-bold tracking-tight"
        style={{ color: tpl.theme.text }}
      >
        {greeting.recipientName}
      </p>
      <p className="mt-0.5 text-xs" style={{ fontFamily: bodyFont, color: tpl.theme.muted }}>
        {isKm ? `សារពិសេសពី ${greeting.senderName}` : `From ${greeting.senderName}`}
      </p>

      {includeExcerpt && shortExcerpt && (
        <p
          className="mx-auto mt-2 max-w-[280px] text-[11px] leading-relaxed opacity-85"
          style={{ fontFamily: bodyFont, color: tpl.theme.text }}
        >
          “{shortExcerpt}”
        </p>
      )}
    </>
  );

  const previewBgSrc = photoPosition === "background" && displayPhoto ? displayPhoto : templateBg;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#191919]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isKm ? "លិខិតជូនពរ QR" : "QR Greeting Letter"}
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#EAECF0] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-[#FFF0F1] text-[#E52D43]">
              <QrCode size={15} />
            </span>
            <h2 className="font-display text-sm font-bold text-[#191919]">
              {isKm ? "លិខិតជូនពរ QR សម្រាប់ស្កេន" : "Scan QR Greeting Letter"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 place-items-center rounded-full text-[#667085] transition hover:bg-[#F7F8FA] hover:text-[#191919]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Hidden high-res QR canvas & file input */}
        <div ref={qrCanvasWrapRef} className="hidden" aria-hidden="true">
          <QRCodeCanvas
            value={shareUrl}
            size={512}
            fgColor="#191919"
            bgColor="#FFFFFF"
            includeMargin={false}
            level="M"
          />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
        />

        {/* Live Template-Matched QR Letter Preview */}
        <div className="p-4 sm:p-5">
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br px-5 py-6 text-center shadow-lg ${tpl.theme.gradient}`}
            style={{ border: `1px solid ${tpl.theme.border}`, color: tpl.theme.text }}
          >
            {previewBgSrc && (
              <>
                <img
                  src={previewBgSrc}
                  alt=""
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                    photoPosition === "background"
                      ? "opacity-90"
                      : isLight
                        ? "opacity-45"
                        : "opacity-32"
                  }`}
                  style={{ objectPosition: activeCrop.objPos }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundColor: palette.overlay }}
                />
              </>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-xl"
              style={{ border: `1px solid ${tpl.theme.border}`, opacity: 0.48 }}
            />

            <div className="relative z-10">
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: tpl.theme.accent }}
              >
                Likhit Digital
              </p>

              {photoPosition === "top" && (
                <>
                  {renderPhotoBanner()}
                  {renderTitleBlock()}
                </>
              )}

              {photoPosition === "center" && (
                <>
                  {renderTitleBlock()}
                  {renderPhotoBanner()}
                </>
              )}

              {photoPosition === "background" && (
                <div className="py-2">{renderTitleBlock()}</div>
              )}

              {/* Optional QR Code Plate */}
              {includeQr && (
                <>
                  <div
                    className="mx-auto mt-3.5 inline-flex rounded-2xl bg-white p-3 shadow-md"
                    style={{ border: `2px solid ${tpl.theme.border}` }}
                  >
                    <QRCodeSVG
                      value={shareUrl}
                      size={photoPosition === "background" ? 156 : 138}
                      fgColor="#191919"
                      bgColor="#FFFFFF"
                      level="M"
                    />
                  </div>
                  <p
                    className="mt-2.5 text-xs font-semibold"
                    style={{ fontFamily: bodyFont, color: tpl.theme.accent }}
                  >
                    {isKm ? "ស្កេនដើម្បីបើកកាតជូនពរ" : "Scan to open your greeting"}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Photo & Privacy Customization Controls */}
          <div className="mt-3 space-y-2.5 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3">
            {/* Memory Photo Picker */}
            {memoryChoices.length > 1 && (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#344054]">
                  {isKm ? "ជ្រើសរើសរូបអនុស្សាវរីយ៍" : "Choose Memory Photo"}
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {memoryChoices.map((mem, idx) => {
                    const active = !customPhoto && displayPhoto === mem.url;
                    return (
                      <button
                        key={mem.id || idx}
                        type="button"
                        onClick={() => {
                          setCustomPhoto("");
                          setSelectedMemoryUrl(mem.url);
                          setOgStatus("");
                        }}
                        className={`size-10 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                          active ? "border-[#E52D43]" : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={mem.thumbnailUrl || mem.url}
                          alt={`Memory ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Position selector */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#344054]">
                {isKm ? "ទីតាំងរូបថត" : "Photo Layout"}
              </span>
              <div className="flex items-center gap-1">
                {PHOTO_POSITIONS.map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setPhotoPosition(pos.id)}
                    className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition ${
                      photoPosition === pos.id
                        ? "bg-[#E52D43] text-white"
                        : "border border-[#EAECF0] bg-white text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    {isKm ? pos.km : pos.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Focus / Crop alignment */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#344054]">
                {isKm ? "កម្រិតផ្ដោត" : "Focus"}
              </span>
              <div className="flex items-center gap-1">
                {CROP_ALIGNS.map((al) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => setCropAlign(al.id)}
                    className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition ${
                      cropAlign === al.id
                        ? "bg-[#191919] text-white"
                        : "border border-[#EAECF0] bg-white text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    {isKm ? al.km : al.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy & QR Toggles */}
            <div className="grid grid-cols-2 gap-2 border-t border-[#EAECF0] pt-2">
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#344054]">
                <input
                  type="checkbox"
                  checked={includeQr}
                  onChange={(e) => setIncludeQr(e.target.checked)}
                  className="size-3.5 accent-[#E52D43]"
                />
                <span>{isKm ? "បង្ហាញ QR" : "Include QR"}</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#344054]">
                <input
                  type="checkbox"
                  checked={includeExcerpt}
                  onChange={(e) => setIncludeExcerpt(e.target.checked)}
                  className="size-3.5 accent-[#E52D43]"
                />
                <span>{isKm ? "បង្ហាញសារខ្លី" : "Short excerpt"}</span>
              </label>
            </div>

            {/* Upload / Reset photo */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white text-[11.5px] font-semibold text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
              >
                <ImagePlus size={13} />
                <span>
                  {customPhoto
                    ? isKm
                      ? "ប្តូររូបថតផ្សេង"
                      : "Choose Another Photo"
                    : isKm
                      ? "បន្ថែមរូបថតផ្ទាល់ខ្លួន"
                      : "Customize Photo"}
                </span>
              </button>
              {(customPhoto || selectedMemoryUrl || photoPosition !== "top" || cropAlign !== "center") && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomPhoto("");
                    setSelectedMemoryUrl("");
                    setPhotoPosition("top");
                    setCropAlign("center");
                  }}
                  title={isKm ? "ត្រឡប់ទៅរូបដើម" : "Reset to default"}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-[11.5px] font-semibold text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
                >
                  <RotateCcw size={12} />
                  <span>{isKm ? "ដើម" : "Reset"}</span>
                </button>
              )}
            </div>
          </div>

          {ogStatus && (
            <p className="mt-2.5 rounded-lg border border-[#E5D2B0] bg-[#FFFBEB] px-3 py-2 text-center text-[11.5px] font-semibold text-[#8A692C]">
              {ogStatus}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-3 space-y-2">
            {canSaveSharePreview && (
              <button
                type="button"
                onClick={handleSaveSharePreview}
                disabled={savingOg}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#C6A66B] bg-[#191919] text-xs font-semibold text-[#FDE68A] transition hover:bg-black disabled:opacity-60"
              >
                {savingOg ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />}
                <span>
                  {savingOg
                    ? isKm
                      ? "កំពុងរក្សាទុក..."
                      : "Saving 1200×630..."
                    : isKm
                      ? "កំណត់ជារូបតំណាងចែករំលែក (1200×630)"
                      : "Set as Share Preview (1200×630)"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadLetter}
              disabled={downloading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#E52D43] text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
            >
              <Download size={14} />
              <span>
                {downloading
                  ? isKm
                    ? "កំពុងទាញយក..."
                    : "Downloading..."
                  : isKm
                    ? "ទាញយកលិខិត QR (PNG)"
                    : "Download QR Letter (PNG)"}
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDownloadQrOnly}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white text-[11.5px] font-semibold text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
              >
                <QrCode size={13} />
                <span>{isKm ? "តែ QR" : "QR Only"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white text-[11.5px] font-semibold text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
              >
                <Printer size={13} />
                <span>{isKm ? "បោះពុម្ព" : "Print"}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white text-[11.5px] font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
              >
                {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                <span>{copied ? (isKm ? "រួចរាល់" : "Copied") : isKm ? "ចម្លង" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GreetingQrLetterModal;
