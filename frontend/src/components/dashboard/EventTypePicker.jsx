import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Baby,
  Building2,
  Cake,
  CalendarHeart,
  Check,
  ChevronDown,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  Home,
  PartyPopper,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

export const EVENT_TYPE_META = [
  {
    key: "wedding",
    aliases: ["wedding"],
    en: "Wedding",
    km: "ពិធីមង្គលការ",
    Icon: Heart,
    featuredOrder: 1,
  },
  {
    key: "engagement",
    aliases: ["engagement"],
    en: "Engagement",
    km: "ពិធីភ្ជាប់ពាក្យ",
    Icon: Gem,
    featuredOrder: 2,
  },
  {
    key: "birthday",
    aliases: ["birthday"],
    en: "Birthday",
    km: "ពិធីខួបកំណើត",
    Icon: Cake,
    featuredOrder: 3,
  },
  {
    key: "baby_shower",
    aliases: ["baby_shower", "baby-shower"],
    en: "Baby Shower",
    km: "ពិធីអបអរសាទរការមានកូន",
    Icon: Baby,
    featuredOrder: 4,
  },
  {
    key: "housewarming",
    aliases: ["housewarming"],
    en: "Housewarming",
    km: "ពិធីឡើងគេហដ្ឋានថ្មី",
    Icon: Home,
    featuredOrder: 5,
  },
  {
    key: "religious",
    aliases: ["religious", "religious-ceremony"],
    en: "Religious Ceremony",
    km: "ពិធីបុណ្យសាសនា",
    Icon: Flower2,
    featuredOrder: 6,
  },
  {
    key: "graduation",
    aliases: ["graduation"],
    en: "Graduation",
    km: "ពិធីអបអរសាទរបញ្ចប់ការសិក្សា",
    Icon: GraduationCap,
    featuredOrder: 7,
  },
  {
    key: "anniversary",
    aliases: ["anniversary"],
    en: "Anniversary",
    km: "ពិធីខួបអនុស្សាវរីយ៍",
    Icon: CalendarHeart,
    featuredOrder: 8,
  },
  {
    key: "corporate",
    aliases: ["corporate", "corporate-event"],
    en: "Corporate Event",
    km: "កម្មវិធីក្រុមហ៊ុន",
    Icon: Building2,
    featuredOrder: 9,
  },
  {
    key: "other",
    aliases: ["other"],
    en: "Other Celebrations",
    km: "កម្មវិធីផ្សេងៗ",
    Icon: PartyPopper,
    featuredOrder: 10,
  },
];

function findMeta(et) {
  const slug = (et.slug || et.id || "").toLowerCase();
  const name = (et.nameEn || "").toLowerCase();
  return (
    EVENT_TYPE_META.find(
      (m) =>
        m.key === slug ||
        m.aliases.includes(slug) ||
        m.en.toLowerCase() === name
    ) || EVENT_TYPE_META[EVENT_TYPE_META.length - 1]
  );
}

function EventTypePicker({ eventTypes = [], value = "", onChange }) {
  const prefersReduced = useReducedMotion();
  const buttonRefs = useRef([]);

  const options = useMemo(() => {
    const source =
      Array.isArray(eventTypes) && eventTypes.length > 0
        ? eventTypes
        : EVENT_TYPE_META.map((m) => ({
            id: m.key,
            slug: m.key,
            nameEn: m.en,
            nameKm: m.km,
          }));

    return source
      .map((et) => {
        const meta = findMeta(et);
        return {
          value: et.id,
          en: et.nameEn || meta.en,
          km: et.nameKm || meta.km,
          Icon: meta.Icon,
          featuredOrder: meta.featuredOrder,
        };
      })
      .sort((a, b) => a.featuredOrder - b.featuredOrder);
  }, [eventTypes]);

  const primaryOptions = options.slice(0, 4);
  const extraOptions = options.slice(4);
  const selectedInExtra = extraOptions.some((opt) => opt.value === value);
  const [expanded, setExpanded] = useState(selectedInExtra);

  const visibleOptions = expanded ? options : primaryOptions;

  const handleSelect = (nextValue) => {
    if (onChange) {
      onChange({ target: { value: nextValue } });
    }
  };

  const handleKeyDown = (e, idx) => {
    const total = visibleOptions.length;
    if (total === 0) return;

    let nextIdx = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIdx = (idx + 1) % total;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIdx = (idx - 1 + total) % total;
    }

    if (nextIdx >= 0) {
      const targetOpt = visibleOptions[nextIdx];
      handleSelect(targetOpt.value);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  const renderCard = (opt, idx) => {
    const isSelected = value === opt.value;
    const Icon = opt.Icon;
    const isTabStop = isSelected || (!value && idx === 0);

    return (
      <button
        key={opt.value}
        ref={(el) => {
          buttonRefs.current[idx] = el;
        }}
        type="button"
        role="radio"
        aria-checked={isSelected}
        tabIndex={isTabStop ? 0 : -1}
        onClick={() => handleSelect(opt.value)}
        onKeyDown={(e) => handleKeyDown(e, idx)}
        className={`relative flex min-h-[56px] w-full items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68] ${
          isSelected
            ? "border-2 border-[#6F4E9C] bg-[#F3EEFA]"
            : "border border-[#E6DEF2] bg-white hover:border-[#BBA7DA] hover:bg-[#FAF7FD]"
        }`}
      >
        {/* 36px Icon Square */}
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
            isSelected
              ? "bg-[#6F4E9C] text-white"
              : "bg-[#F3EEFA] text-[#6F4E9C]"
          }`}
          aria-hidden="true"
        >
          <Icon size={18} />
        </span>

        {/* Text Stack (English + Khmer) */}
        <span className="min-w-0 flex-1 pr-4">
          <span
            className="block text-[14px] font-semibold leading-snug text-[#2B2438]"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            {opt.en}
          </span>
          <span
            className="mt-0.5 block break-words text-[12px] leading-[1.6] text-[#5E5870]"
            style={{ fontFamily: '"Battambang", "Noto Serif Khmer", serif' }}
          >
            {opt.km}
          </span>
        </span>

        {/* Selected Top-Right Check Icon */}
        {isSelected && (
          <span
            className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#6F4E9C] text-white"
            aria-hidden="true"
          >
            <Check size={11} strokeWidth={3} />
          </span>
        )}
      </button>
    );
  };

  return (
    <div>
      <label className="text-[11px] font-semibold text-[#8C7FA0]">Event Type</label>

      <div
        role="radiogroup"
        aria-label="Event Type"
        className="mt-1.5"
      >
        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
          {primaryOptions.map((opt, idx) => renderCard(opt, idx))}
        </div>

        {extraOptions.length > 0 && (
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                  {extraOptions.map((opt, idx) =>
                    renderCard(opt, primaryOptions.length + idx)
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {extraOptions.length > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6F4E9C] hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68] rounded"
        >
          <span>{expanded ? "Show fewer event types" : "More event types"}</span>
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
}

export default EventTypePicker;
