import { AlertCircle, CheckCircle2, X } from "lucide-react";

function ToastNotification({ toast, onClose }) {
  if (!toast) return null;

  const message = typeof toast === "string" ? toast : toast.message;
  const type = typeof toast === "string" ? "success" : toast.type || "success";
  const isError = type === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 top-5 z-50 flex w-full max-w-sm items-start gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-3.5 shadow-[0_14px_34px_rgba(48,36,58,0.12)]"
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-xl ${
          isError ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"
        }`}
      >
        {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-xs font-semibold text-[#403747]">
          {isError ? "Action failed" : "Success"}
        </p>
        <p className="mt-0.5 text-xs text-[#6F627A]">{message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="rounded-md p-1 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export default ToastNotification;
