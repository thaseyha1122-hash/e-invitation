import { Clock, X } from "lucide-react";
import { useEffect } from "react";
import { MANUAL_PAYMENT_TELEGRAM_URL } from "../../config/payments";
import { useLanguage } from "../../contexts/LanguageContext";
import { TelegramIcon } from "../auth/TelegramSignInButton";

function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "$0";
  return Number.isInteger(num) ? `$${num}` : `$${num.toFixed(2)}`;
}

function PaymentComingSoonModal({
  open,
  onClose,
  item,
  telegramHref = MANUAL_PAYMENT_TELEGRAM_URL,
}) {
  const { language } = useLanguage();
  const isKm = language === "km";

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !item) return null;

  const packageName = (isKm && item.nameKm) || item.name || (isKm ? "កញ្ចប់" : "Selected Package");
  const hasOriginalPrice =
    item.originalPrice !== undefined &&
    item.originalPrice !== null &&
    Number(item.originalPrice) > Number(item.price || 0);
  const priceLabel = formatPrice(item.price);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#191919]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-coming-soon-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_24px_64px_rgba(16,24,40,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] bg-[#FAFAFB] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] text-[#C6283D]">
              <Clock size={20} strokeWidth={2} />
            </span>
            <div>
              <h2
                id="payment-coming-soon-title"
                className="font-display text-lg font-bold tracking-tight text-[#191919]"
              >
                {isKm ? "ការទូទាត់នឹងមកដល់ឆាប់ៗនេះ" : "Payment Coming Soon"}
              </h2>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C6283D]">
                {isKm ? "ការទូទាត់ដោយដៃតាម Telegram" : "Manual Payment via Telegram"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isKm ? "បិទ" : "Close"}
            className="grid size-8 shrink-0 place-items-center rounded-full text-[#667085] transition hover:bg-[#EAECF0] hover:text-[#191919]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5 sm:p-6">
          {/* Selected Package Summary */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                {isKm ? "កញ្ចប់ដែលបានជ្រើសរើស" : "Selected Package"}
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[#191919] sm:text-base">
                {packageName}
              </p>
            </div>
            <div className="shrink-0 text-right">
              {hasOriginalPrice && (
                <p className="text-xs text-[#98A2B3] line-through">
                  {formatPrice(item.originalPrice)}
                </p>
              )}
              <p className="font-display text-xl font-extrabold text-[#C6283D]">{priceLabel}</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#475467]">
            {isKm
              ? "ការទូទាត់អនឡាញតាម Bakong មិនទាន់អាចប្រើប្រាស់បាននៅឡើយទេ។ សូមទាក់ទងក្រុមការងាររបស់យើងតាម Telegram ដើម្បីរៀបចំការទូទាត់ដោយផ្ទាល់។"
              : "Bakong online payment is not available yet. Please contact our team on Telegram to arrange your payment manually."}
          </p>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 pt-1">
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(34,158,217,0.28)] transition hover:bg-[#1D8CC2] active:scale-[0.99]"
            >
              <TelegramIcon className="h-[18px] w-[18px]" />
              <span>{isKm ? "ទាក់ទងមកយើងតាម Telegram" : "Contact Us on Telegram"}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
            >
              {isKm ? "បិទ" : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentComingSoonModal;
