import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function FilterSelect({
  value,
  onChange,
  options = [],
  icon: Icon,
  iconClass = "text-[#667085]",
  ariaLabel,
  align = "left",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-xl border px-3 text-xs font-semibold transition sm:w-auto sm:min-w-[140px] ${
          open
            ? "border-[#E52D43] bg-white text-[#191919] ring-2 ring-[#E52D43]/15"
            : "border-[#EAECF0] bg-[#FAFAFB] text-[#191919] hover:border-[#D0D5DD] hover:bg-white"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {Icon && <Icon size={13} className={`shrink-0 ${iconClass}`} />}
          <span className="truncate">{selected?.label || ""}</span>
        </span>
        <ChevronDown
          size={13}
          className={`shrink-0 text-[#667085] transition-transform duration-150 ${
            open ? "rotate-180 text-[#E52D43]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute z-40 mt-1.5 max-h-64 w-52 overflow-y-auto rounded-xl border border-[#EAECF0] bg-white p-1 shadow-[0_12px_32px_rgba(16,24,40,0.14)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                    active
                      ? "bg-[#FFF0F1] font-semibold text-[#E52D43]"
                      : "text-[#344054] hover:bg-[#F7F8FA] hover:text-[#191919]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check size={13} className="shrink-0 text-[#E52D43]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default FilterSelect;
