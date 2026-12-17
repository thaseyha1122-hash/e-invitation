import { Download, QrCode, Share2, X } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useMemo, useRef, useState } from "react";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

function GuestTicketModal({
  guest,
  event,
  shareUrl,
  onClose,
  onDownloadQrOnly,
  onToast,
}) {
  const qrWrapRef = useRef(null);
  const [downloadingTicket, setDownloadingTicket] = useState(false);

  const template = event?.invitation?.template || {};
  const custom = event?.invitation?.customDataJson || {};
  const mediaList = Array.isArray(event?.media) ? event.media : [];

  const primaryColor = custom.primaryColor || template.previewColor || "#8F78A8";
  const accentColor = custom.accentColor || template.accentColor || "#76539A";
  const goldAccent = "#C6A66B";

  const coverImage = useMemo(() => {
    const uploadedCover = mediaList.find((m) => m.purpose === "COVER")?.url;
    const sample = getTemplateSampleMedia(template.slug);
    return custom.coverImageUrl || uploadedCover || sample?.cover || "";
  }, [custom.coverImageUrl, mediaList, template.slug]);

  const eventLabel =
    custom.coupleEn ||
    event?.eventType?.nameEn ||
    event?.title ||
    "Celebration";

  const dateObj = event?.eventDate ? new Date(event.eventDate) : null;
  const isValidDate = dateObj && !Number.isNaN(dateObj.getTime());

  const dateKm = isValidDate
    ? dateObj.toLocaleDateString("km-KH", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "កាលបរិច្ឆេទនឹងជម្រាបជូន";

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
      onToast?.(`Copied invite link for ${guest.fullName}`);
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

      // Background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Cover Image area
      const coverH = 300;
      if (coverImage) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = coverImage;
          });
          const scale = Math.max(width / img.width, coverH / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          ctx.drawImage(img, (width - drawW) / 2, (coverH - drawH) / 2, drawW, drawH);

          const grad = ctx.createLinearGradient(0, coverH - 90, 0, coverH);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(1, "rgba(255,255,255,1)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, coverH - 90, width, 90);
        } catch {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(0, 0, width, coverH);
        }
      } else {
        ctx.fillStyle = primaryColor;
        ctx.fillRect(0, 0, width, coverH);
      }

      // Event Title & Dates
      ctx.textAlign = "center";
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(eventLabel, width / 2, 355);

      ctx.fillStyle = "#2B2438";
      ctx.font = 'bold 26px "Battambang", sans-serif';
      ctx.fillText(dateKm, width / 2, 410);

      if (timeLine) {
        ctx.fillStyle = "#5E5870";
        ctx.font = '20px "Inter", sans-serif';
        ctx.fillText(timeLine, width / 2, 455);
      }

      // Perforated Tear Line
      ctx.save();
      ctx.strokeStyle = "#E6DEF2";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(40, 515);
      ctx.lineTo(width - 40, 515);
      ctx.stroke();
      ctx.restore();

      // Invite Greeting & Guest Name
      ctx.fillStyle = "#5E5870";
      ctx.font = '22px "Battambang", sans-serif';
      ctx.fillText("សូមគោរពអញ្ជើញ", width / 2, 575);

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 40px "Plus Jakarta Sans", "Battambang", sans-serif';
      ctx.fillText(guest.fullName, width / 2, 630);

      // QR Code + Corner Brackets
      const qrSize = 270;
      const qrX = (width - qrSize) / 2;
      const qrY = 675;
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      const pad = 18;
      const arm = 28;
      const x1 = qrX - pad;
      const y1 = qrY - pad;
      const x2 = qrX + qrSize + pad;
      const y2 = qrY + qrSize + pad;

      // Top-left, Top-right, Bottom-left, Bottom-right brackets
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
      ctx.fillStyle = "#8C7FA0";
      ctx.font = '18px "Battambang", sans-serif';
      ctx.fillText("ស្កេន ដើម្បីបើកធៀប និងកាត់ចំណងដៃ", width / 2, 1005);
      ctx.font = '15px "Inter", sans-serif';
      ctx.fillText("LIKHiT DIGITAL", width / 2, 1040);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${guest.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-ticket.png`;
      link.click();
      onToast?.(`Downloaded digital ticket for ${guest.fullName}`);
    } finally {
      setDownloadingTicket(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Digital Ticket for ${guest.fullName}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[380px] rounded-[28px] border border-[#EAE4F1] bg-gradient-to-b from-[#FAF7FD] to-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close digital ticket"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#EAE4F1] bg-white text-[#5A4B66] transition hover:border-[#8F78A8] hover:text-[#302544]"
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div className="pt-1 text-center">
          <div className="flex items-center justify-center gap-2.5 text-[#8F78A8]">
            <span className="h-px w-8 bg-[#C8B5D8]" />
            <QrCode size={15} />
            <span className="h-px w-8 bg-[#C8B5D8]" />
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-[#302544]">សំបុត្រឌីជីថល</h3>
          <p className="text-sm font-semibold text-[#76539A]">
            {guest.fullName}
          </p>
        </div>

        {/* Perforated Digital Ticket Card */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#EAE4F1] bg-white shadow-[0_12px_32px_rgba(43,36,56,0.08)]">
          {/* Top Template Cover */}
          <div className="relative h-32 w-full overflow-hidden" style={{ backgroundColor: primaryColor }}>
            {coverImage && (
              <img
                src={coverImage}
                alt={eventLabel}
                className="h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />
          </div>

          {/* Event Info */}
          <div className="px-5 pt-1 text-center">
            <p
              className="text-xl font-bold"
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                color: accentColor,
              }}
            >
              {eventLabel}
            </p>
            <p className="mt-1 text-sm font-bold text-[#2B2438]">{dateKm}</p>
            {event?.startTime && (
              <p className="mt-0.5 text-xs font-semibold" style={{ color: accentColor }}>
                វេលាម៉ោង {event.startTime}
              </p>
            )}
            {timeLine && (
              <p className="mt-0.5 text-[11px] text-[#8C7FA0]">{timeLine}</p>
            )}
          </div>

          {/* Perforated Tear Divider */}
          <div className="relative my-4 flex items-center">
            <span className="-ml-2.5 h-5 w-5 rounded-full border border-[#EAE4F1] bg-[#FAF7FD]" />
            <div className="flex-1 border-t border-dashed border-[#C8B5D8]" />
            <span className="-mr-2.5 h-5 w-5 rounded-full border border-[#EAE4F1] bg-[#FAF7FD]" />
          </div>

          {/* Guest Name & Framed QR */}
          <div className="px-5 pb-5 text-center">
            <p className="text-xs text-[#5E5870]">សូមគោរពអញ្ជើញ</p>
            <p className="mt-0.5 text-lg font-bold" style={{ color: accentColor }}>
              {guest.fullName}
            </p>

            <div className="mt-3 flex justify-center">
              <div ref={qrWrapRef} className="relative inline-block p-2.5">
                {/* Corner Brackets */}
                <span
                  className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2"
                  style={{ borderColor: accentColor }}
                />
                <span
                  className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2"
                  style={{ borderColor: accentColor }}
                />
                <span
                  className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2"
                  style={{ borderColor: accentColor }}
                />
                <span
                  className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2"
                  style={{ borderColor: accentColor }}
                />
                <QRCodeCanvas
                  value={shareUrl}
                  size={128}
                  fgColor="#1F1926"
                  bgColor="#FFFFFF"
                  level="M"
                />
              </div>
            </div>

            <p className="mt-2 text-[11px] text-[#8C7FA0]">
              ស្កេន ដើម្បីបើកធៀប និងកាត់ចំណងដៃ
            </p>
          </div>
        </div>

        {/* 3 Action Buttons (EVORA Lavender Dream style) */}
        <div className="mt-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTicket}
              disabled={downloadingTicket}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
            >
              <Download size={14} />
              <span>{downloadingTicket ? "កំពុងទាញយក..." : "ទាញយកសំបុត្រ"}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#EAE4F1] bg-white px-4 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#FAF7FD]"
            >
              <Share2 size={14} className="text-[#76539A]" />
              <span>ចែករំលែក</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDownloadQrOnly?.(guest)}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#EAE4F1] bg-white px-4 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#FAF7FD]"
          >
            <QrCode size={14} className="text-[#76539A]" />
            <span>ទាញយកតែ QR</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default GuestTicketModal;
