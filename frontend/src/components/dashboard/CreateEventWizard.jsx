import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

const STEPS = [
  { id: 1, title: "Event Type" },
  { id: 2, title: "Template" },
];

function CreateEventWizard({
  open,
  onClose,
  eventTypes = [],
  templates = [],
  onSubmit,
}) {
  const [step, setStep] = useState(1);
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [eventTypeId, setEventTypeId] = useState("");
  const [templateId, setTemplateId] = useState("");

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setShowAllTemplates(false);
    const defaultType = eventTypes[0];
    const defaultTpl = defaultType?.recommendedTemplates?.[0] || templates[0] || null;
    setEventTypeId(defaultType?.id || "");
    setTemplateId(defaultTpl?.id || "");
  }, [open, eventTypes, templates]);

  const selectedCategory = useMemo(
    () => eventTypes.find((et) => et.id === eventTypeId) || eventTypes[0] || null,
    [eventTypes, eventTypeId]
  );

  const recommendedTemplates = useMemo(() => {
    const rec = selectedCategory?.recommendedTemplates || [];
    return rec.length > 0 ? rec : templates;
  }, [selectedCategory, templates]);

  const displayedTemplates = showAllTemplates ? templates : recommendedTemplates;

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === templateId) || displayedTemplates[0] || null,
    [templates, templateId, displayedTemplates]
  );

  if (!open) return null;

  const handleSelectCategory = (category) => {
    setEventTypeId(category.id);
    const recTpl = category.recommendedTemplates?.[0] || templates[0];
    if (recTpl?.id) setTemplateId(recTpl.id);
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    try {
      const defaultDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      await onSubmit({
        eventTypeId: eventTypeId || selectedCategory?.id,
        templateId: templateId || selectedTemplate?.id,
        category: selectedCategory,
        title: `My ${selectedCategory?.nameEn || "Event"}`,
        titleKm: selectedCategory?.nameKm || "",
        eventDate: defaultDate,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#EAE4F1] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE4F1] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F78A8]">
              Step {step} of {STEPS.length} · {STEPS[step - 1].title}
            </p>
            <h2 className="text-lg font-bold text-[#403747]">Create New Event</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wizard"
            className="grid size-8 place-items-center rounded-xl border border-[#EAE4F1] text-[#9589A8] hover:text-[#403747]"
          >
            <X size={16} />
          </button>
        </div>

        {/* 2-Step Bar */}
        <div className="grid grid-cols-2 gap-2 border-b border-[#F1ECF6] bg-[#FAF7FD] px-6 py-2.5">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  current
                    ? "bg-[#8F78A8] text-white"
                    : done
                      ? "bg-[#EFE7F6] text-[#6F5A9B]"
                      : "text-[#9589A8]"
                }`}
              >
                <span>{s.id}.</span>
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#403747]">Select Event Type</h3>
                <p className="text-xs text-[#8C7FA0]">
                  Choose your celebration type, then pick a template. You can customize all details in Invitation Studio.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {eventTypes.map((cat) => {
                  const selected = cat.id === eventTypeId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`group overflow-hidden rounded-2xl border text-left transition ${
                        selected
                          ? "border-[#8F78A8] bg-[#FAF7FD] ring-2 ring-[#8F78A8]/25"
                          : "border-[#EAE4F1] bg-white hover:border-[#C8B5D8]"
                      }`}
                    >
                      <div className="relative h-24 w-full overflow-hidden bg-[#F5EFF8]">
                        {cat.coverImageUrl && (
                          <img
                            src={cat.coverImageUrl}
                            alt={cat.nameEn}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        )}
                        {selected && (
                          <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[#8F78A8] text-white shadow-xs">
                            <Check size={13} />
                          </span>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-bold text-[#403747]">{cat.nameEn}</p>
                        {cat.nameKm && (
                          <p className="text-[11px] font-medium text-[#8F78A8]">{cat.nameKm}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#403747]">
                    {showAllTemplates
                      ? "All Templates"
                      : `Recommended for ${selectedCategory?.nameEn || "Event"}`}
                  </h3>
                  <p className="text-xs text-[#8C7FA0]">
                    Select a template to open Invitation Studio and customize your event.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllTemplates((v) => !v)}
                  className="rounded-xl border border-[#EAE4F1] bg-[#FAF7FD] px-3 py-1.5 text-xs font-semibold text-[#8F78A8] hover:border-[#C8B5D8]"
                >
                  {showAllTemplates ? "Show Recommended Only" : "Browse All Templates"}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {displayedTemplates.map((tpl) => {
                  const active = (templateId || selectedTemplate?.id) === tpl.id;
                  const sampleCover = tpl.coverImageUrl || getTemplateSampleMedia(tpl.slug).cover;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-[#8F78A8] bg-[#FAF7FD] ring-2 ring-[#8F78A8]/25"
                          : "border-[#EAE4F1] bg-white hover:border-[#C8B5D8]"
                      }`}
                    >
                      <img
                        src={sampleCover}
                        alt={tpl.name}
                        className="size-16 shrink-0 rounded-xl object-cover shadow-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#403747]">{tpl.name}</p>
                          {active && <Check size={15} className="shrink-0 text-[#8F78A8]" />}
                        </div>
                        <p className="text-[11px] font-medium text-[#8F78A8]">{tpl.category}</p>
                        {tpl.description && (
                          <p className="mt-1 line-clamp-2 text-[11px] text-[#8C7FA0]">
                            {tpl.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-[#EAE4F1] px-6 py-4">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep(1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4F1] px-4 py-2 text-xs font-semibold text-[#403747] hover:bg-[#FAF7FD]"
          >
            <ArrowLeft size={14} />
            {step === 1 ? "Cancel" : "Back"}
          </button>

          {step === 1 ? (
            <button
              type="button"
              disabled={!eventTypeId}
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8F78A8] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#7A6295] disabled:opacity-50"
            >
              Next: Select Template
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8F78A8] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#7A6295] disabled:opacity-60"
            >
              <Sparkles size={14} />
              {submitting ? "Opening Studio..." : "Open Invitation Studio"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateEventWizard;
