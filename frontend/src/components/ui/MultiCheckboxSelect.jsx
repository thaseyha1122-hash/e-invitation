import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function MultiCheckboxSelect({
  options = [],
  selectedIds = [],
  onChange,
  placeholder = "Select categories...",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const toggleId = (id) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    onChange?.(next);
  };

  const selectedOptions = options.filter((opt) => selectedIds.includes(opt.id));
  const allSelected = options.length > 0 && selectedIds.length === options.length;

  const triggerLabel =
    selectedOptions.length === 0
      ? placeholder
      : selectedOptions.length <= 2
        ? selectedOptions.map((o) => o.label).join(", ")
        : `${selectedOptions.length} selected`;

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-sm transition ${
          open
            ? "border-[#E52D43] ring-2 ring-[#E52D43]/15"
            : "border-[#EAECF0] hover:border-[#D0D5DD]"
        }`}
      >
        <span
          className={`truncate ${
            selectedOptions.length === 0 ? "text-[#98A2B3]" : "font-medium text-[#191919]"
          }`}
        >
          {triggerLabel}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#667085] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {selectedOptions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedOptions.map((opt) => (
            <span
              key={opt.id}
              className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-xs font-semibold text-[#BE123C]"
            >
              <span>{opt.label}</span>
              <button
                type="button"
                onClick={() => toggleId(opt.id)}
                aria-label={`Remove ${opt.label}`}
                className="rounded-full p-0.5 hover:bg-[#BE123C]/15"
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#EAECF0] bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[#EAECF0] bg-[#FAFAFB] px-3 py-2 text-[11px] font-semibold">
            <span className="text-[#667085]">
              {selectedIds.length} / {options.length} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onChange?.(allSelected ? [] : options.map((opt) => opt.id))
                }
                className="text-[#1D4ED8] hover:underline"
              >
                {allSelected ? "Clear all" : "Select all"}
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5">
            {options.map((opt) => {
              const checked = selectedIds.includes(opt.id);
              return (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition ${
                    checked
                      ? "bg-[#FFF0F1]/70 text-[#191919]"
                      : "text-[#344054] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(opt.id)}
                    className="sr-only"
                  />
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded border transition ${
                      checked
                        ? "border-[#E52D43] bg-[#E52D43] text-white"
                        : "border-[#D0D5DD] bg-white"
                    }`}
                  >
                    {checked && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {opt.label}
                    {opt.sublabel && (
                      <span className="ml-1.5 font-normal text-[#667085]">
                        · {opt.sublabel}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MultiCheckboxSelect;
