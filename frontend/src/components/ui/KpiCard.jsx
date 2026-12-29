function resolveCardHex(iconClass = "") {
  if (iconClass.includes("emerald")) return "#047857";
  if (iconClass.includes("amber")) return "#C2410C";
  if (iconClass.includes("sky")) return "#1D4ED8";
  if (iconClass.includes("purple") || iconClass.includes("violet")) return "#7E22CE";
  if (iconClass.includes("rose") || iconClass.includes("#E52D43") || iconClass.includes("red")) {
    return "#BE123C";
  }
  return "#334155";
}

function KpiCard({
  label,
  value,
  icon: Icon,
  iconClass = "bg-[#F7F8FA] text-[#E52D43]",
  bgColor,
}) {
  const hex = bgColor || resolveCardHex(iconClass);

  return (
    <div
      style={{ backgroundColor: hex }}
      className="relative flex items-center justify-between gap-3 overflow-hidden rounded-xl px-3.5 py-2.5 text-white shadow-[0_2px_8px_rgba(15,23,42,0.1)] transition hover:brightness-105"
    >
      {Icon && (
        <Icon
          size={44}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 text-white/[0.12]"
        />
      )}
      <div className="relative min-w-0">
        <p className="truncate text-[11px] font-medium text-white/90">{label}</p>
        <p className="mt-0.5 truncate text-xl font-bold leading-tight tracking-tight tabular-nums text-white">
          {value}
        </p>
      </div>
      {Icon && (
        <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-white/20 text-white">
          <Icon size={16} />
        </span>
      )}
    </div>
  );
}

export default KpiCard;
