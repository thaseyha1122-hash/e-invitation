import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DOT_COLORS = [
  "bg-[#BE123C]",
  "bg-[#047857]",
  "bg-[#1D4ED8]",
  "bg-[#7E22CE]",
  "bg-[#C2410C]",
  "bg-[#334155]",
];

function TemplateEventTypesBadge({
  eventTypes = [],
  selectedCategory = "all",
  isKm = false,
  pillClassName = "",
  onSelectEventType,
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const containerRef = useRef(null);

  const ordered =
    selectedCategory === "all"
      ? eventTypes
      : [
          ...eventTypes.filter((et) => et.id === selectedCategory),
          ...eventTypes.filter((et) => et.id !== selectedCategory),
        ];

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (!Array.isArray(ordered) || ordered.length === 0) return null;

  const first = ordered[0];
  const isMatch = selectedCategory !== "all" && first.id === selectedCategory;
  const extraCount = ordered.length - 1;

  const toggleOpen = (e) => {
    e.stopPropagation();
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setAlignRight(rect.left + 210 > window.innerWidth - 12);
    }
    setOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="relative flex min-w-0 items-center gap-1">
      <span
        className={`min-w-0 truncate rounded-full px-2 py-0.5 font-semibold ${
          isMatch
            ? "bg-[#C6283D] text-white"
            : "bg-[#FFF0F1] text-[#C6283D]"
        } ${pillClassName}`}
      >
        {isKm && first.nameKm ? first.nameKm : first.nameEn}
      </span>

      {extraCount > 0 && (
        <button
          type="button"
          onClick={toggleOpen}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={
            isKm
              ? `បង្ហាញប្រភេទកម្មវិធីទាំង ${ordered.length}`
              : `Show all ${ordered.length} event types`
          }
          title={
            isKm
              ? `ចុចដើម្បីមើលប្រភេទកម្មវិធីទាំង ${ordered.length}`
              : `Click to view all ${ordered.length} event types`
          }
          className={`shrink-0 cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white transition ${
            open
              ? "bg-[#C6283D] ring-2 ring-[#C6283D]/25"
              : "bg-[#334155] hover:bg-[#1E293B]"
          }`}
        >
          +{extraCount}
        </button>
      )}

      {open && (
        <div
          role="listbox"
          aria-label={isKm ? "ប្រភេទកម្មវិធី" : "Event types"}
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-full z-40 mt-1.5 w-48 max-w-[calc(100vw-2rem)] rounded-xl border border-[#EAECF0] bg-white p-1.5 shadow-[0_12px_32px_rgba(16,24,40,0.14)] sm:w-52 ${
            alignRight ? "right-0" : "left-0"
          }`}
        >
          <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#667085]">
            {isKm
              ? `ប្រភេទកម្មវិធី (${ordered.length})`
              : `Event types (${ordered.length})`}
          </p>
          <ul className="space-y-0.5">
            {ordered.map((et, idx) => {
              const label = isKm && et.nameKm ? et.nameKm : et.nameEn;
              const secondary = isKm ? et.nameEn : et.nameKm;
              const active = selectedCategory !== "all" && et.id === selectedCategory;
              const dotColor = DOT_COLORS[idx % DOT_COLORS.length];

              if (onSelectEventType) {
                return (
                  <li key={et.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onSelectEventType(et);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition ${
                        active
                          ? "bg-[#FFF0F1] text-[#C6283D]"
                          : "text-[#191919] hover:bg-[#F7F8FA]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={`size-2 shrink-0 rounded-full ${dotColor}`} />
                        <div className="min-w-0">
                          <p className={`truncate font-semibold ${isKm ? "text-[13px]" : "text-xs"}`}>
                            {label}
                          </p>
                          {secondary && secondary !== label && (
                            <p className="truncate text-[10px] text-[#667085]">{secondary}</p>
                          )}
                        </div>
                      </div>
                      {active && <Check size={12} className="shrink-0 text-[#C6283D]" />}
                    </button>
                  </li>
                );
              }

              return (
                <li
                  key={et.id}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#191919]"
                >
                  <span className={`size-2 shrink-0 rounded-full ${dotColor}`} />
                  <div className="min-w-0">
                    <p className={`truncate font-semibold ${isKm ? "text-[13px]" : "text-xs"}`}>
                      {label}
                    </p>
                    {secondary && secondary !== label && (
                      <p className="truncate text-[10px] text-[#667085]">{secondary}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TemplateEventTypesBadge;
