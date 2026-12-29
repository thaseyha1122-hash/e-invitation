import { AlertTriangle, Check, Info, X } from "lucide-react";

const TOAST_STYLES = {
  success: {
    bg: "bg-[#047857]",
    title: "Success!",
    iconColor: "text-[#047857]",
    Icon: Check,
  },
  info: {
    bg: "bg-[#0E7490]",
    title: "Information",
    iconColor: "text-[#0E7490]",
    Icon: Info,
  },
  warning: {
    bg: "bg-[#C2410C]",
    title: "WARNING!",
    iconColor: "text-[#C2410C]",
    Icon: AlertTriangle,
  },
  error: {
    bg: "bg-[#BE123C]",
    title: "ERROR!",
    iconColor: "text-[#BE123C]",
    Icon: X,
  },
};

function ToastNotification({ toast, onClose }) {
  if (!toast) return null;

  const message = typeof toast === "string" ? toast : toast.message;
  const type = typeof toast === "string" ? "success" : toast.type || "success";
  const meta = TOAST_STYLES[type] || TOAST_STYLES.success;
  const Icon = meta.Icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={`fixed left-4 right-4 top-4 z-50 flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-white shadow-[0_12px_28px_rgba(15,23,42,0.22)] sm:left-auto sm:right-5 sm:top-5 sm:w-full sm:max-w-sm ${meta.bg}`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full bg-white shadow-xs ${meta.iconColor}`}
      >
        <Icon size={18} strokeWidth={2.75} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-tight text-white">{meta.title}</p>
        <p className="mt-0.5 text-xs leading-snug text-white/90">{message}</p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="grid size-7 shrink-0 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

export default ToastNotification;
