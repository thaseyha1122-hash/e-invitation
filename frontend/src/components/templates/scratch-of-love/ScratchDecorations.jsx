export function ScratchLotusDivider({ color = "#C9A46A", className = "" }) {
  return (
    <svg
      viewBox="0 0 240 28"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-6 w-48 ${className}`}
    >
      <path d="M12 14H92M148 14H228" stroke={color} strokeWidth="0.9" strokeOpacity="0.6" />
      <path
        d="M120 3C124 9 124 16 120 22C116 16 116 9 120 3Z"
        stroke={color}
        strokeWidth="1.2"
        fill={color}
        fillOpacity="0.18"
      />
      <path
        d="M118 21C111 19 107 14 108 9C113 10 116 14 118 21Z"
        stroke={color}
        strokeWidth="1.05"
      />
      <path
        d="M122 21C129 19 133 14 132 9C127 10 124 14 122 21Z"
        stroke={color}
        strokeWidth="1.05"
      />
      <circle cx="98" cy="14" r="1.6" fill={color} />
      <circle cx="142" cy="14" r="1.6" fill={color} />
    </svg>
  );
}

export function ScratchCorner({ position = "top-left", color = "#C9A46A", className = "" }) {
  const flip = {
    "top-left": "",
    "top-right": "scale-x-[-1]",
    "bottom-left": "scale-y-[-1]",
    "bottom-right": "scale-[-1]",
  }[position] || "";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`h-8 w-8 ${flip} ${className}`}
    >
      <path d="M4 42V14C4 8.477 8.477 4 14 4H42" stroke={color} strokeWidth="1.25" strokeOpacity="0.75" />
      <path
        d="M12 12C15.5 8.5 21 9.5 22 13.5C18 14.5 14.5 18 13.5 22C9.5 21 8.5 15.5 12 12Z"
        stroke={color}
        strokeWidth="1.1"
        fill={color}
        fillOpacity="0.16"
      />
      <circle cx="28" cy="10" r="1.3" fill={color} />
      <circle cx="10" cy="28" r="1.3" fill={color} />
    </svg>
  );
}
