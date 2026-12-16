export function LavenderSprig({ className = "" }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M24 136C52 108 82 76 122 28"
        stroke="#C9A66B"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M44 114C34 94 34 78 44 68C52 78 52 94 44 114Z"
        fill="#E8DDF5"
        stroke="#C8B6E8"
        strokeWidth="1"
      />
      <path
        d="M62 96C80 96 94 88 100 76C86 72 72 80 62 96Z"
        fill="#E8DDF5"
        stroke="#C8B6E8"
        strokeWidth="1"
      />
      <ellipse cx="86" cy="54" rx="7" ry="12" transform="rotate(-25 86 54)" fill="#C8B6E8" opacity="0.85" />
      <ellipse cx="100" cy="40" rx="6" ry="11" transform="rotate(-15 100 40)" fill="#C8B6E8" opacity="0.75" />
      <ellipse cx="114" cy="30" rx="5.5" ry="10" transform="rotate(10 114 30)" fill="#E8DDF5" stroke="#C8B6E8" strokeWidth="1" />
      <ellipse cx="72" cy="68" rx="6.5" ry="11" transform="rotate(-35 72 68)" fill="#E8DDF5" stroke="#C8B6E8" strokeWidth="1" />
      <circle cx="128" cy="24" r="3" fill="#C9A66B" opacity="0.8" />
      <circle cx="62" cy="56" r="2.2" fill="#C9A66B" opacity="0.6" />
      <circle cx="98" cy="64" r="2.2" fill="#C9A66B" opacity="0.6" />
    </svg>
  );
}

export function GoldDivider() {
  return (
    <div className="my-6 flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-14 bg-[#C9A66B]/45" />
      <svg viewBox="0 0 24 24" className="size-4 text-[#C9A66B]" fill="currentColor">
        <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
      </svg>
      <span className="h-px w-14 bg-[#C9A66B]/45" />
    </div>
  );
}
