import {
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BAKONG_PAYMENT_ENABLED, MANUAL_PAYMENT_TELEGRAM_URL } from "../../config/payments";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";
import { TelegramIcon } from "../auth/TelegramSignInButton";
import PaymentComingSoonModal from "./PaymentComingSoonModal";

function formatCountdown(secondsLeft) {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function KhqrCheckoutModal({
  open,
  onClose,
  item, // { type: "PACKAGE" | "UPGRADE", slug, name, price, originalPrice }
  telegramHref = MANUAL_PAYMENT_TELEGRAM_URL,
}) {
  const { refreshUser } = useAuth();
  const { language } = useLanguage();
  const isKm = language === "km";

  const [providerConfig, setProviderConfig] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const qrWrapperRef = useRef(null);

  const createQrPayment = useCallback(async () => {
    if (!BAKONG_PAYMENT_ENABLED || !item?.slug) return;
    setLoading(true);
    setError("");
    setPayment(null);
    const startedAt = Date.now();
    try {
      const [cfgRes, payRes] = await Promise.all([
        apiRequest("/payments/config").catch(() => ({ data: null })),
        apiRequest("/payments/khqr/create", {
          method: "POST",
          body: JSON.stringify({
            ...(item.type === "TEMPLATE"
              ? { templateId: item.templateId }
              : item.type === "UPGRADE"
                ? { upgradeSlug: item.slug }
                : { packageSlug: item.slug }),
            currency: "USD",
          }),
        }),
      ]);
      const elapsed = Date.now() - startedAt;
      if (elapsed < 900) {
        await new Promise((resolve) => setTimeout(resolve, 900 - elapsed));
      }
      setProviderConfig(cfgRes?.data || null);
      setPayment(payRes.data);
    } catch (err) {
      setError(err.message || "Unable to generate KHQR payment.");
    } finally {
      setLoading(false);
    }
  }, [item?.slug, item?.type, item?.templateId]);

  // Auto-generate KHQR immediately when modal opens
  useEffect(() => {
    if (!BAKONG_PAYMENT_ENABLED || !open || !item?.slug) return undefined;
    createQrPayment();
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, item?.slug, createQrPayment, onClose]);

  // Countdown timer
  useEffect(() => {
    if (!payment?.expiresAt || payment.displayStatus !== "PENDING") {
      setSecondsLeft(0);
      return undefined;
    }
    const update = () => {
      const diff = Math.floor((new Date(payment.expiresAt).getTime() - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, diff));
      if (diff <= 0) {
        setPayment((prev) => (prev ? { ...prev, displayStatus: "EXPIRED" } : prev));
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [payment?.expiresAt, payment?.displayStatus]);

  const handleVerify = useCallback(
    async (silent = false) => {
      if (!payment?.id || payment.displayStatus !== "PENDING") return;
      if (!silent) setVerifying(true);
      try {
        const res = await apiRequest(`/payments/${payment.id}/verify`, { method: "POST" });
        if (res.data) {
          setPayment(res.data);
          if (res.data.displayStatus === "PAID" && refreshUser) {
            refreshUser();
          }
        }
      } catch (err) {
        if (!silent) setError(err.message || "Unable to verify payment.");
      } finally {
        if (!silent) setVerifying(false);
      }
    },
    [payment?.id, payment?.displayStatus, refreshUser]
  );

  // Auto-poll every 5 seconds while pending when live Bakong credentials are configured
  useEffect(() => {
    if (!open || !payment?.id || payment.displayStatus !== "PENDING" || !providerConfig?.configured) {
      return undefined;
    }
    const interval = setInterval(() => handleVerify(true), 5000);
    return () => clearInterval(interval);
  }, [open, payment?.id, payment?.displayStatus, providerConfig?.configured, handleVerify]);

  const handleDownloadQr = () => {
    const svgEl = qrWrapperRef.current?.querySelector("svg");
    if (!svgEl || !payment) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const img = new Image();
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const size = 640;
      const pad = 48;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size + 120;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#E1232E";
      ctx.fillRect(0, 0, canvas.width, 72);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("KHQR", canvas.width / 2, 47);
      ctx.drawImage(img, pad, 96, size - pad * 2, size - pad * 2);
      ctx.fillStyle = "#202124";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`${Number(payment.amount).toFixed(2)} USD`, canvas.width / 2, size + 84);
      URL.revokeObjectURL(url);
      const link = document.createElement("a");
      link.download = `${payment.referenceCode || "khqr-payment"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = url;
  };

  if (!open || !item) return null;

  if (!BAKONG_PAYMENT_ENABLED) {
    return (
      <PaymentComingSoonModal
        open={open}
        onClose={onClose}
        item={item}
        telegramHref={MANUAL_PAYMENT_TELEGRAM_URL}
      />
    );
  }

  const numericPrice = Number(payment?.amount ?? item.price ?? 0);
  const originalPrice = item.originalPrice !== null && item.originalPrice !== undefined
    ? Number(item.originalPrice)
    : null;
  const telegramContactHref = `${telegramHref}${telegramHref.includes("?") ? "&" : "?"}text=${encodeURIComponent(
    `Hi! I need help with payment for ${item.name} ($${numericPrice.toFixed(2)}).`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202124]/55 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[94vh] w-full max-w-[440px] overflow-y-auto rounded-[24px] border border-[#EAECF0] bg-white px-5 pb-6 pt-5 text-center shadow-[0_24px_70px_rgba(16,24,40,0.22)] sm:px-7 sm:pb-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment popup"
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-[#667085] transition hover:bg-[#F2F4F7] hover:text-[#202124]"
        >
          <X size={18} />
        </button>

        {/* Centered Title */}
        <h2
          className={`px-6 font-display font-bold text-[#C6283D] ${
            isKm ? "text-[17px] leading-snug sm:text-lg" : "text-lg"
          }`}
        >
          {item.name}
        </h2>

        {/* Instruction */}
        {(!payment || payment.displayStatus === "PENDING") && (
          <p
            className={`mx-auto mt-2 max-w-[320px] text-[#5F6368] ${
              isKm ? "text-[13px] leading-relaxed" : "text-xs leading-relaxed"
            }`}
          >
            {isKm
              ? "ការទូទាត់មានសុវត្ថិភាពតាម Bakong KHQR។ សូមស្កេនកូដ QR ដោយកម្មវិធីធនាគារដែលគាំទ្រ។ ប្រព័ន្ធនឹងផ្ទៀងផ្ទាត់ការទូទាត់របស់អ្នកដោយស្វ័យប្រវត្តិ។"
              : "Secure payment powered by Bakong KHQR. Scan the QR code using a supported banking app. Your payment will be automatically verified."}
          </p>
        )}

        {/* Main Body */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 size={34} className="animate-spin text-[#C6283D]" />
            <p className={`font-medium text-[#5F6368] ${isKm ? "text-[13.5px]" : "text-xs"}`}>
              {isKm ? "កំពុងរៀបចំ KHQR..." : "Preparing KHQR..."}
            </p>
          </div>
        ) : error ? (
          <div className="my-6 space-y-4">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
            <button
              type="button"
              onClick={createQrPayment}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-5 text-xs font-semibold text-white hover:bg-[#A81E31]"
            >
              <RefreshCw size={14} />
              <span>{isKm ? "ព្យាយាមម្តងទៀត" : "Try Again"}</span>
            </button>
          </div>
        ) : payment?.displayStatus === "PAID" ? (
          <div className="py-8">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-[#047857]">
              <CheckCircle2 size={36} />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-[#047857]">
              {isKm ? "ការទូទាត់ជោគជ័យ!" : "Payment Successful!"}
            </h3>
            <p className="mt-1.5 text-sm text-[#5F6368]">
              {isKm ? `${item.name} ត្រូវបានដំណើរការហើយ។` : `${item.name} is now active.`}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[#C6283D] px-7 text-sm font-semibold text-white hover:bg-[#A81E31]"
            >
              {isKm ? "រួចរាល់" : "Done"}
            </button>
          </div>
        ) : payment?.displayStatus === "EXPIRED" ? (
          <div className="py-8">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-rose-100 text-[#C6283D]">
              <XCircle size={34} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#202124]">
              {isKm ? "កូដ KHQR បានផុតកំណត់" : "QR Code Expired"}
            </h3>
            <button
              type="button"
              onClick={createQrPayment}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-6 text-xs font-semibold text-white hover:bg-[#A81E31]"
            >
              <RefreshCw size={14} />
              <span>{isKm ? "បង្កើត KHQR ថ្មី" : "Generate New KHQR"}</span>
            </button>
          </div>
        ) : payment?.qrString ? (
          <div className="mt-4 flex flex-col items-center">
            {/* Authentic Bakong KHQR Card */}
            <div className="w-full max-w-[268px] overflow-hidden rounded-[18px] border border-[#EAECF0] bg-white shadow-[0_12px_32px_rgba(16,24,40,0.10)]">
              <div className="relative bg-[#E1232E] px-4 py-2.5 text-center">
                <span className="font-display text-base font-black tracking-[0.2em] text-white">
                  KHQR
                </span>
                <div
                  aria-hidden="true"
                  className="absolute -bottom-px right-0 h-4 w-8 bg-white"
                  style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                />
              </div>

              <div className="px-4 pb-2 pt-3 text-left">
                <p className="truncate text-[11px] font-medium text-[#5F6368]">
                  {providerConfig?.merchantName || "Likhit Digital"}
                </p>
                <p className="mt-0.5 flex items-baseline gap-1 font-display text-xl font-extrabold text-[#202124]">
                  <span>{Number(payment.amount).toFixed(2)}</span>
                  <span className="text-[11px] font-semibold text-[#5F6368]">USD</span>
                </p>
              </div>

              <div className="border-t border-dashed border-[#E4E7EC]" />

              <div className="flex justify-center p-3.5">
                <div ref={qrWrapperRef} className="relative inline-flex items-center justify-center">
                  <QRCodeSVG
                    value={payment.qrString}
                    size={196}
                    level="H"
                    includeMargin={false}
                  />
                  <div className="pointer-events-none absolute grid size-9 place-items-center rounded-full border-[3px] border-white bg-[#202124] text-xs font-black text-white shadow-sm">
                    $
                  </div>
                </div>
              </div>
            </div>

            {/* Countdown Timer Pill */}
            <div className="mt-5 inline-flex items-center rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-5 py-2 font-mono text-base font-bold tracking-wider text-[#202124]">
              {formatCountdown(secondsLeft)}
            </div>

            {/* Contact on Telegram Button */}
            <a
              href={telegramContactHref}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#229ED9] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B8AC0]"
            >
              <TelegramIcon className="size-[18px]" />
              <span>{isKm ? "ទាក់ទងតាម Telegram" : "Contact on Telegram"}</span>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default KhqrCheckoutModal;
