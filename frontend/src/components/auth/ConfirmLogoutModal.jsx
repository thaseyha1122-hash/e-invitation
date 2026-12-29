import { LogOut, X } from "lucide-react";
import { useEffect } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

function ConfirmLogoutModal({ open, onCancel, onConfirm }) {
  const { language } = useLanguage();
  const isKm = language === "km";

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCancel?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#FFF0F1] text-[#BE123C] ring-4 ring-[#FFF0F1]/70">
            <LogOut size={22} />
          </span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded-full text-[#667085] transition hover:bg-[#F7F8FA] hover:text-[#191919]"
          >
            <X size={16} />
          </button>
        </div>

        <h3
          id="logout-confirm-title"
          className={`mt-4 font-bold text-[#191919] ${
            isKm ? "text-[18px] leading-snug" : "text-lg"
          }`}
        >
          {isKm ? "ចាកចេញពីគណនី?" : "Sign Out?"}
        </h3>
        <p
          className={`mt-1.5 text-[#667085] ${
            isKm ? "text-[14px] leading-relaxed" : "text-sm leading-relaxed"
          }`}
        >
          {isKm
            ? "តើអ្នកប្រាកដថាចង់ចាកចេញពីគណនីរបស់អ្នកនៅលើឧបករណ៍នេះមែនទេ?"
            : "Are you sure you want to sign out of your account on this device?"}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className={`inline-flex h-11 items-center justify-center rounded-xl border border-[#EAECF0] bg-white px-4 font-semibold text-[#344054] transition hover:bg-[#F7F8FA] ${
              isKm ? "text-[14px]" : "text-sm"
            }`}
          >
            {isKm ? "បោះបង់" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#BE123C] px-4 font-semibold text-white shadow-xs transition hover:bg-[#9F1239] ${
              isKm ? "text-[14px]" : "text-sm"
            }`}
          >
            <LogOut size={15} />
            {isKm ? "ចាកចេញ" : "Sign Out"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmLogoutModal;
