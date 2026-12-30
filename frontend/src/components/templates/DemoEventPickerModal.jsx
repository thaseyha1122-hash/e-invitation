import { ArrowUpRight, X } from "lucide-react";
import { useEffect } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

const BADGE_COLORS = [
  "bg-[#BE123C]",
  "bg-[#047857]",
  "bg-[#1D4ED8]",
  "bg-[#7E22CE]",
  "bg-[#C2410C]",
  "bg-[#334155]",
];

function DemoEventPickerModal({ template, demoRoute, onClose, onSelectFallback, openInNewTab = false }) {
  const { language } = useLanguage();
  const isKm = language === "km";

  useEffect(() => {
    if (!template) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [template, onClose]);

  if (!template) return null;

  const events = Array.isArray(template.eventTypes) ? template.eventTypes : [];

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#202124]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] bg-[#FAFAFB] px-5 py-4">
          <div className="min-w-0">
            <h3 className={`truncate font-display font-bold text-[#202124] ${isKm ? "text-[17px]" : "text-base"}`}>
              {isKm ? "ជ្រើសរើសប្រភេទកម្មវិធីដើម្បីមើលគំរូ" : "Choose an event to preview"}
            </h3>
            <p className={`mt-0.5 truncate text-[#5F6368] ${isKm ? "text-[13.5px]" : "text-xs"}`}>
              {template.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#5F6368] transition hover:border-[#202124] hover:text-[#202124]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2">
          {events.map((et, idx) => {
            const label = isKm && et.nameKm ? et.nameKm : et.nameEn;
            const colorClass = BADGE_COLORS[idx % BADGE_COLORS.length];
            const href = demoRoute
              ? `${demoRoute}${demoRoute.includes("?") ? "&" : "?"}event=${encodeURIComponent(
                  et.slug || et.nameEn || ""
                )}`
              : null;

            if (href) {
              return (
                <a
                  key={et.id}
                  href={href}
                  target={openInNewTab ? "_blank" : undefined}
                  rel={openInNewTab ? "noreferrer" : undefined}
                  onClick={onClose}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-[#EAECF0] bg-white px-3.5 py-3 text-left transition hover:border-[#C6283D] hover:bg-[#FFF9FA]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`size-2.5 shrink-0 rounded-full ${colorClass}`} />
                    <span className={`truncate font-semibold text-[#202124] ${isKm ? "text-[14px]" : "text-sm"}`}>
                      {label}
                    </span>
                  </div>
                  <ArrowUpRight size={14} className="shrink-0 text-[#98A2B3] transition group-hover:text-[#C6283D]" />
                </a>
              );
            }

            return (
              <button
                key={et.id}
                type="button"
                onClick={() => {
                  onClose?.();
                  onSelectFallback?.(template, et);
                }}
                className="group flex items-center justify-between gap-2 rounded-xl border border-[#EAECF0] bg-white px-3.5 py-3 text-left transition hover:border-[#C6283D] hover:bg-[#FFF9FA]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`size-2.5 shrink-0 rounded-full ${colorClass}`} />
                  <span className={`truncate font-semibold text-[#202124] ${isKm ? "text-[14px]" : "text-sm"}`}>
                    {label}
                  </span>
                </div>
                <ArrowUpRight size={14} className="shrink-0 text-[#98A2B3] transition group-hover:text-[#C6283D]" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default DemoEventPickerModal;
