import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Cake,
  CalendarHeart,
  Check,
  ExternalLink,
  Gem,
  GraduationCap,
  Heart,
  Home,
  Lock,
  PartyPopper,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import GreetingCardPreview from "../newyear/GreetingCardPreview";
import { NEW_YEAR_TEMPLATES } from "../../config/newYear2027";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const STEPS = [
  { id: 1, title: "Event Type" },
  { id: 2, title: "Choose Template" },
];

const DEMO_ROUTES = {
  "emerald-palace": "/templates/emerald-palace",
  "royal-angkor": "/templates/royal-angkor",
  "scratch-of-love": "/templates/scratch-of-love",
  "wedding-trifold-card": "/templates/wedding-trifold-card",
  "royal-lavender": "/templates/royal-lavender",
  "lavender-promise": "/templates/royal-lavender",
};

function getCategoryIcon(cat) {
  const key = `${cat?.slug || ""} ${cat?.nameEn || ""}`.toLowerCase();
  if (key.includes("grad")) return GraduationCap;
  if (key.includes("wed")) return Heart;
  if (key.includes("engag")) return Gem;
  if (key.includes("birth")) return Cake;
  if (key.includes("house")) return Home;
  if (key.includes("baby")) return Baby;
  if (key.includes("anniv")) return CalendarHeart;
  if (key.includes("relig")) return Sparkles;
  return PartyPopper;
}

function CategoryImage({ category }) {
  const [failed, setFailed] = useState(false);
  const Icon = getCategoryIcon(category);

  useEffect(() => {
    setFailed(false);
  }, [category?.coverImageUrl]);

  if (!category?.coverImageUrl || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#F7F8FA] to-[#FFF0F1]/70 text-[#E52D43]">
        <div className="grid size-11 place-items-center rounded-xl bg-white shadow-xs ring-1 ring-[#EAECF0]">
          <Icon size={22} strokeWidth={1.75} />
        </div>
      </div>
    );
  }

  return (
    <img
      src={category.coverImageUrl}
      alt={category.nameEn}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
    />
  );
}

function CreateEventWizard({
  open,
  onClose,
  initialTemplateId = "",
  eventTypes = [],
  templates = [],
  onSubmit,
}) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showAllTemplates, setShowAllTemplates] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [eventTypeId, setEventTypeId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [greetingTemplateId, setGreetingTemplateId] = useState(NEW_YEAR_TEMPLATES[0].id);
  const [eventName, setEventName] = useState("");
  const [eventNameError, setEventNameError] = useState("");

  const wizardEventTypes = useMemo(() => {
    const hasWish = eventTypes.some(
      (et) => String(et.slug || "").toLowerCase() === "new-year-wish"
    );
    if (hasWish) return eventTypes;
    return [
      ...eventTypes,
      {
        id: "new-year-wish",
        slug: "new-year-wish",
        nameEn: "New Year / Wishes",
        nameKm: "ឆ្នាំថ្មី / សារជូនពរ",
        coverImageUrl:
          "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=900&q=80",
      },
    ];
  }, [eventTypes]);

  const isWishEventSelected = eventTypeId === "new-year-wish";

  useEffect(() => {
    if (!open) return;
    setShowAllTemplates(true);
    setEventName("");
    setEventNameError("");

    const matchedTpl = initialTemplateId
      ? templates.find((t) => t.id === initialTemplateId || t.slug === initialTemplateId)
      : null;

    if (matchedTpl && !matchedTpl.isLocked) {
      const assignedEventId = matchedTpl.eventTypes?.[0]?.id;
      const matchingType =
        (assignedEventId && eventTypes.find((et) => et.id === assignedEventId)) ||
        eventTypes.find((et) =>
          (et.recommendedTemplates || []).some((rt) => rt.id === matchedTpl.id)
        ) ||
        eventTypes[0];
      setEventTypeId(matchingType?.id || "");
      setTemplateId(matchedTpl.id);
      setStep(1);
      return;
    }

    setStep(1);
    const defaultType = eventTypes[0];
    const unlockedTemplates = templates.filter((t) => !t.isLocked);
    const recUnlocked = (defaultType?.recommendedTemplates || []).filter((t) => !t.isLocked);
    const defaultTpl = recUnlocked[0] || unlockedTemplates[0] || templates[0] || null;
    setEventTypeId(defaultType?.id || "");
    setTemplateId(defaultTpl?.id || "");
  }, [open, initialTemplateId, eventTypes, templates]);

  const selectedCategory = useMemo(
    () => wizardEventTypes.find((et) => et.id === eventTypeId) || wizardEventTypes[0] || null,
    [wizardEventTypes, eventTypeId]
  );

  const usableTemplates = useMemo(
    () => templates.filter((t) => !t.isLocked),
    [templates]
  );

  const recommendedTemplates = useMemo(() => {
    const rec = (selectedCategory?.recommendedTemplates || []).filter((t) => !t.isLocked);
    return rec.length > 0 ? rec : usableTemplates;
  }, [selectedCategory, usableTemplates]);

  const displayedTemplates = showAllTemplates ? usableTemplates : recommendedTemplates;

  const selectedTemplate = useMemo(
    () => usableTemplates.find((t) => t.id === templateId) || displayedTemplates[0] || null,
    [usableTemplates, templateId, displayedTemplates]
  );

  if (!open) return null;

  const handleSelectCategory = (category) => {
    setEventTypeId(category.id);
    if (!initialTemplateId) {
      const recTpl = category.recommendedTemplates?.[0] || templates[0];
      if (recTpl?.id) setTemplateId(recTpl.id);
    }
  };

  const handleFinalSubmit = async () => {
    if (isWishEventSelected) {
      onClose?.();
      navigate(`/new-year-2027/create/${encodeURIComponent(greetingTemplateId)}`);
      return;
    }
    const trimmedName = eventName.trim();
    if (!trimmedName) {
      setEventNameError("Please enter an event name.");
      return;
    }
    setEventNameError("");
    setSubmitting(true);
    try {
      const defaultDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      await onSubmit({
        eventTypeId: eventTypeId || selectedCategory?.id,
        templateId: templateId || selectedTemplate?.id,
        category: selectedCategory,
        title: trimmedName,
        titleKm: selectedCategory?.nameKm || "",
        eventDate: defaultDate,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-[#191919]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="flex h-dvh max-h-dvh w-full max-w-[920px] flex-col overflow-hidden rounded-none border-0 bg-white shadow-[0_24px_64px_rgba(16,24,40,0.22)] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-[#EAECF0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 px-4 pb-3 pt-4 sm:gap-4 sm:px-7 sm:pb-4 sm:pt-5">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-[#191919] sm:text-xl">
              Create New Event
            </h2>
            <p className="mt-0.5 text-xs text-[#667085] sm:text-[13px]">
              {step === 1
                ? "Pick your celebration type to see matching templates."
                : `Choose a design for your ${selectedCategory?.nameEn || "event"}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wizard"
            className="grid size-8 shrink-0 place-items-center rounded-full text-[#667085] transition hover:bg-[#F2F4F7] hover:text-[#191919]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modern Horizontal Stepper */}
        <div className="flex shrink-0 items-center gap-2.5 border-y border-[#EAECF0] bg-[#FAFAFB] px-4 py-2.5 sm:gap-3 sm:px-7 sm:py-3">
          {STEPS.map((s, idx) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  className={`inline-flex items-center gap-2.5 text-[13px] font-semibold transition ${
                    current
                      ? "text-[#191919]"
                      : done
                        ? "cursor-pointer text-[#E52D43] hover:text-[#C91F35]"
                        : "cursor-default text-[#98A2B3]"
                  }`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
                      current
                        ? "bg-[#E52D43] text-white shadow-[0_2px_8px_rgba(229,45,67,0.3)]"
                        : done
                          ? "bg-[#FFF0F1] text-[#E52D43] ring-1 ring-[#E52D43]/30"
                          : "bg-[#EAECF0] text-[#667085]"
                    }`}
                  >
                    {done ? <Check size={13} strokeWidth={2.5} /> : s.id}
                  </span>
                  <span>{s.title}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px w-10 transition sm:w-16 ${
                      done ? "bg-[#E52D43]" : "bg-[#D0D5DD]"
                    }`}
                  />
                )}
              </div>
            );
          })}
          <span className="ml-auto hidden text-xs font-medium text-[#98A2B3] sm:inline">
            Step {step} of {STEPS.length}
          </span>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-5">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-3">
              {wizardEventTypes.map((cat) => {
                const selected = cat.id === eventTypeId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-200 ${
                      selected
                        ? "border-[#E52D43] bg-white shadow-[0_4px_16px_rgba(229,45,67,0.12)] ring-2 ring-[#E52D43]/20"
                        : "border-[#EAECF0] bg-white hover:-translate-y-0.5 hover:border-[#D0D5DD] hover:shadow-[0_6px_18px_rgba(16,24,40,0.06)]"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F8FA]">
                      <CategoryImage category={cat} />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                      {selected && (
                        <span className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full bg-[#E52D43] text-white shadow-sm">
                          <Check size={13} strokeWidth={2.75} />
                        </span>
                      )}
                    </div>
                    <div
                      className={`flex flex-1 items-center justify-between gap-2 px-3.5 py-3 transition ${
                        selected ? "bg-[#FFF0F1]/45" : "bg-white"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#191919]">{cat.nameEn}</p>
                        {cat.nameKm && (
                          <p className="mt-0.5 truncate text-xs font-medium leading-relaxed text-[#667085]">
                            {cat.nameKm}
                          </p>
                        )}
                      </div>
                      <span
                        className={`size-2 shrink-0 rounded-full transition ${
                          selected ? "bg-[#E52D43]" : "bg-transparent"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && isWishEventSelected && (
            <div className="space-y-4">
              <div>
                <h3 className="text-[15px] font-bold text-[#191919]">
                  Free New Year 2027 Greeting Cards ({NEW_YEAR_TEMPLATES.length})
                </h3>
                <p className="mt-0.5 text-xs text-[#667085]">
                  Pick a design to personalize and share for free — no payment or event setup required.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
                {NEW_YEAR_TEMPLATES.map((tpl) => {
                  const active = greetingTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setGreetingTemplateId(tpl.id)}
                      className={`group flex flex-col overflow-hidden rounded-xl border p-2.5 text-left transition ${
                        active
                          ? "border-[#E52D43] bg-[#FFF0F1]/30 ring-2 ring-[#E52D43]/20"
                          : "border-[#EAECF0] bg-white hover:border-[#D0D5DD]"
                      }`}
                    >
                      <div className="relative w-full">
                        <GreetingCardPreview templateId={tpl.id} mode="compact" />
                        <span className="absolute left-2 top-2 rounded-full bg-[#047857] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Free
                        </span>
                        {active && (
                          <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[#E52D43] text-white shadow-sm">
                            <Check size={13} strokeWidth={2.75} />
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 truncate text-sm font-bold text-[#191919]">{tpl.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#667085]">{tpl.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && !isWishEventSelected && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3.5">
                <label
                  htmlFor="wizard-event-name"
                  className="mb-1.5 block text-xs font-semibold text-[#344054]"
                >
                  Event Name <span className="text-[#E52D43]">*</span>
                </label>
                <input
                  id="wizard-event-name"
                  type="text"
                  autoFocus
                  value={eventName}
                  onChange={(e) => {
                    setEventName(e.target.value);
                    if (eventNameError && e.target.value.trim()) setEventNameError("");
                  }}
                  placeholder={`e.g. Sokha & Dara ${selectedCategory?.nameEn || "Event"}`}
                  className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-[#191919] outline-none transition placeholder:text-[#9CA3AF] focus:ring-2 ${
                    eventNameError
                      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                      : "border-[#D0D5DD] focus:border-[#E52D43] focus:ring-[#E52D43]/15"
                  }`}
                />
                {eventNameError && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{eventNameError}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-[15px] font-bold text-[#191919]">
                    {showAllTemplates
                      ? `All Templates (${displayedTemplates.length})`
                      : `Recommended for ${selectedCategory?.nameEn || "Event"}`}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#667085]">
                    Click a design to select it, or preview the live demo first.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllTemplates((v) => !v)}
                  className="inline-flex h-8 items-center rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-xs font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                >
                  {showAllTemplates ? "Show Recommended" : "Browse All Templates"}
                </button>
              </div>

              {/* Visual Template Gallery */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
                {displayedTemplates.map((tpl) => {
                  const active = (templateId || selectedTemplate?.id) === tpl.id;
                  const isLocked = Boolean(tpl.isLocked);
                  const sampleCover = tpl.coverImageUrl || getTemplateSampleMedia(tpl.slug).cover;
                  const demoRoute = DEMO_ROUTES[tpl.slug];
                  const priceLabel = tpl.isPremium ? `$${Number(tpl.price || 0)}` : "Free";
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => {
                        if (isLocked) {
                          setEventNameError(
                            "This premium template requires a package upgrade or individual purchase."
                          );
                          return;
                        }
                        setTemplateId(tpl.id);
                      }}
                      role="button"
                      tabIndex={isLocked ? -1 : 0}
                      onKeyDown={(e) => {
                        if (isLocked) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setTemplateId(tpl.id);
                        }
                      }}
                      className={`group flex flex-col overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-200 ${
                        isLocked
                          ? "cursor-not-allowed border-[#EAECF0] bg-[#FAFAFB] opacity-75"
                          : active
                            ? "cursor-pointer border-[#E52D43] bg-[#FFF0F1]/30 shadow-[0_4px_16px_rgba(229,45,67,0.12)] ring-2 ring-[#E52D43]/20"
                            : "cursor-pointer border-[#EAECF0] bg-white hover:-translate-y-0.5 hover:border-[#D0D5DD] hover:shadow-[0_6px_18px_rgba(16,24,40,0.06)]"
                      }`}
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#191919]">
                        <img
                          src={sampleCover}
                          alt={tpl.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191919]/65 via-transparent to-transparent" />

                        <span
                          className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
                            tpl.isPremium
                              ? "bg-[#BE123C] text-white"
                              : "bg-[#047857] text-white"
                          }`}
                        >
                          {priceLabel}
                        </span>

                        {isLocked ? (
                          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#191919]/90 px-2 py-0.5 text-[10px] font-bold text-amber-300 shadow-sm">
                            <Lock size={10} />
                            Locked
                          </span>
                        ) : active ? (
                          <span className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full bg-[#E52D43] text-white shadow-sm">
                            <Check size={13} strokeWidth={2.75} />
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col px-0.5 pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E52D43]">
                          {tpl.templateCategory?.name || tpl.category}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-[#191919]">{tpl.name}</p>
                        {tpl.description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#667085]">
                            {tpl.description}
                          </p>
                        )}
                        {demoRoute && (
                          <a
                            href={demoRoute}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-auto inline-flex items-center gap-1 pt-2.5 text-xs font-semibold text-[#E52D43] hover:text-[#C91F35] hover:underline"
                          >
                            <span>Live Preview</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#EAECF0] bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-7 sm:py-4">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep(1))}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-4 text-[13px] font-semibold text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
          >
            {step === 2 && <ArrowLeft size={15} />}
            {step === 1 ? "Cancel" : "Back"}
          </button>

          {step === 1 ? (
            <button
              type="button"
              disabled={!eventTypeId}
              onClick={() => setStep(2)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E52D43] px-5 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35] disabled:opacity-50"
            >
              <span>Next: Choose Template</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(229,45,67,0.28)] transition hover:bg-[#C91F35] disabled:opacity-60"
            >
              <Sparkles size={15} />
              <span>
                {isWishEventSelected
                  ? "Open Greeting Studio"
                  : submitting
                    ? "Opening Studio..."
                    : "Open Invitation Studio"}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateEventWizard;
