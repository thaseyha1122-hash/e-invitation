import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Images,
  Loader2,
  Maximize2,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, getStoredToken } from "../../services/api";

const MAX_MEMORIES = 6;
const MAX_FILE_BYTES = 100 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function resizeToDataUrl(file, maxWidth, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

function Memories2026Editor({
  enabled,
  onToggleEnabled,
  memories,
  onChangeMemories,
  language = "en",
  layoutName = "collage",
  onError,
}) {
  const isKm = language === "km";
  const [uploading, setUploading] = useState(false);
  const [replacingIdx, setReplacingIdx] = useState(null);
  const [previewIdx, setPreviewIdx] = useState(null);
  const [localError, setLocalError] = useState("");
  const replaceInputRef = useRef(null);
  const pendingReplaceIdxRef = useRef(null);

  useEffect(() => {
    if (previewIdx === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPreviewIdx(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewIdx]);

  const optimizeAndUpload = async (file) => {
    const token = getStoredToken();
    const optimizedDataUrl = await resizeToDataUrl(file, 1080, 0.8);
    const thumbnailDataUrl = await resizeToDataUrl(file, 420, 0.72);

    let uploadedUrl = "";
    try {
      const optimizedBlob = await dataUrlToBlob(optimizedDataUrl);
      const formData = new FormData();
      formData.append(
        "file",
        optimizedBlob,
        file.name.replace(/\.[^.]+$/, "") + ".jpg"
      );
      const res = await fetch(`${API_BASE_URL}/greetings/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) {
          uploadedUrl = json.data.url;
        }
      }
    } catch {
      // Gracefully fall back to compressed local data URL
    }

    return {
      url: uploadedUrl || (await resizeToDataUrl(file, 780, 0.72)),
      thumbnailUrl: uploadedUrl || thumbnailDataUrl,
    };
  };

  const triggerReplace = (idx) => {
    pendingReplaceIdxRef.current = idx;
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files?.[0];
    const targetIdx = pendingReplaceIdxRef.current;
    e.target.value = "";
    pendingReplaceIdxRef.current = null;
    if (!file || targetIdx === null || targetIdx < 0 || targetIdx >= memories.length) return;

    setLocalError("");
    if (!ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_BYTES) {
      const msg = isKm
        ? "សូមជ្រើសរើសរូបភាព JPEG, PNG, WEBP ឬ GIF តូចជាង 100 MB។"
        : "Only JPEG, PNG, WEBP, or GIF images smaller than 100 MB are allowed.";
      if (onError) onError(msg);
      else setLocalError(msg);
      return;
    }

    setReplacingIdx(targetIdx);
    try {
      const { url, thumbnailUrl } = await optimizeAndUpload(file);
      const next = memories.map((m, i) =>
        i === targetIdx ? { ...m, url, thumbnailUrl } : m
      );
      onChangeMemories(next);
    } catch {
      const msg = isKm
        ? "មិនអាចផ្ទុករូបភាពថ្មីឡើងបានទេ។ សូមព្យាយាមម្តងទៀត។"
        : "Could not replace this image. Please try again.";
      if (onError) onError(msg);
      else setLocalError(msg);
    } finally {
      setReplacingIdx(null);
    }
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    setLocalError("");
    const remaining = MAX_MEMORIES - memories.length;
    if (remaining <= 0) {
      const msg = isKm
        ? `អ្នកអាចបញ្ចូលបានអតិបរមា ${MAX_MEMORIES} សន្លឹកប៉ុណ្ណោះ។`
        : `You can upload up to ${MAX_MEMORIES} memory photos.`;
      if (onError) onError(msg);
      else setLocalError(msg);
      return;
    }

    const toProcess = files.slice(0, remaining);
    const invalid = toProcess.find(
      (f) => !ALLOWED_TYPES.has(f.type) || f.size > MAX_FILE_BYTES
    );
    if (invalid) {
      const msg = isKm
        ? "សូមជ្រើសរើសរូបភាព JPEG, PNG, WEBP ឬ GIF តូចជាង 100 MB។"
        : "Only JPEG, PNG, WEBP, or GIF images smaller than 100 MB are allowed.";
      if (onError) onError(msg);
      else setLocalError(msg);
      return;
    }

    setUploading(true);
    try {
      const createdItems = [];

      for (const file of toProcess) {
        const { url: finalUrl, thumbnailUrl: finalThumb } = await optimizeAndUpload(file);

        createdItems.push({
          id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          url: finalUrl,
          thumbnailUrl: finalThumb,
          caption: "",
          date: "",
        });
      }

      onChangeMemories([...memories, ...createdItems]);
      if (!enabled) onToggleEnabled(true);
    } catch {
      const msg = isKm
        ? "មិនអាចផ្ទុករូបភាពឡើងបានទេ។ សូមព្យាយាមម្តងទៀត។"
        : "Could not process the selected images. Please try again.";
      if (onError) onError(msg);
      else setLocalError(msg);
    } finally {
      setUploading(false);
    }
  };

  const updateItem = (idx, field, value) => {
    const next = memories.map((m, i) => (i === idx ? { ...m, [field]: value } : m));
    onChangeMemories(next);
  };

  const moveItem = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= memories.length) return;
    const next = [...memories];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChangeMemories(next);
  };

  const removeItem = (idx) => {
    const next = memories.filter((_, i) => i !== idx);
    onChangeMemories(next);
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Images size={15} className="text-[#E52D43]" />
          <div>
            <p className="text-xs font-bold text-[#191919]">
              {isKm ? "អនុស្សាវរីយ៍ ២០២៦ (3–6 រូប)" : "2026 Memories Section"}
            </p>
            <p className="text-[10.5px] text-[#667085]">
              {isKm
                ? `រចនាប័ទ្ម: ${layoutName}`
                : `Template layout: ${layoutName.replace("-", " ")}`}
            </p>
          </div>
        </div>

        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onToggleEnabled(e.target.checked)}
            className="peer sr-only"
          />
          <div className="h-5 w-9 rounded-full bg-[#D0D5DD] transition after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition peer-checked:bg-[#E52D43] peer-checked:after:translate-x-4" />
        </label>
      </div>

      {enabled && (
        <div className="space-y-3 pt-1">
          {localError && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
              {localError}
            </p>
          )}

          {/* Upload Button */}
          <div className="flex items-center justify-between gap-2">
            <label
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#E52D43]/45 bg-white px-3.5 text-xs font-semibold text-[#E52D43] transition hover:bg-[#FFF0F1] ${
                memories.length >= MAX_MEMORIES || uploading ? "pointer-events-none opacity-55" : ""
              }`}
            >
              {uploading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <ImagePlus size={14} />
              )}
              <span>
                {uploading
                  ? isKm
                    ? "កំពុងរៀបចំរូបភាព..."
                    : "Optimizing..."
                  : isKm
                    ? "បន្ថែមរូបថត"
                    : "Add Photos"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFiles}
                disabled={memories.length >= MAX_MEMORIES || uploading}
                className="hidden"
              />
            </label>

            <span className="text-[11px] font-semibold text-[#667085]">
              {memories.length}/{MAX_MEMORIES} {isKm ? "រូប" : "photos"}
            </span>
          </div>

          {memories.length > 0 && memories.length < 3 && (
            <p className="text-[11px] text-[#9C6B2F]">
              {isKm
                ? "ណែនាំ: បញ្ចូលរូបថតពី ៣ ដល់ ៦ សន្លឹក ដើម្បីឱ្យប្លង់មើលទៅកាន់តែស្អាត។"
                : "Tip: Upload 3–6 photos for the best balanced layout."}
            </p>
          )}

          {/* Hidden single-file input for replacing an existing memory photo */}
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleReplaceFile}
            className="hidden"
          />

          {/* Editable Memory List with Full Preview, Replace, Reorder & Delete */}
          {memories.length > 0 && (
            <div className="space-y-2.5">
              {memories.map((mem, idx) => (
                <div
                  key={mem.id}
                  className="flex items-start gap-2.5 rounded-lg border border-[#EAECF0] bg-white p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewIdx(idx)}
                    title={isKm ? "ចុចមើលរូបពេញ" : "Click to view full photo"}
                    className="group relative size-16 shrink-0 cursor-zoom-in overflow-hidden rounded-md border border-[#EAECF0] bg-[#F2F4F7]"
                  >
                    <img
                      src={mem.thumbnailUrl || mem.url}
                      alt={mem.caption || `Memory ${idx + 1}`}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    {replacingIdx === idx ? (
                      <span className="absolute inset-0 grid place-items-center bg-black/55 text-white">
                        <Loader2 size={16} className="animate-spin" />
                      </span>
                    ) : (
                      <span className="absolute inset-0 grid place-items-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
                        <Maximize2 size={14} />
                      </span>
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      maxLength={140}
                      value={mem.caption}
                      onChange={(e) => updateItem(idx, "caption", e.target.value)}
                      placeholder={
                        isKm ? "ចំណងជើងអនុស្សាវរីយ៍ (មិនបាច់ក៏បាន)" : "Caption (optional)"
                      }
                      className="h-8 w-full rounded-md border border-[#EAECF0] bg-[#FAFAFB] px-2.5 text-xs text-[#191919] outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                    <input
                      type="text"
                      maxLength={40}
                      value={mem.date}
                      onChange={(e) => updateItem(idx, "date", e.target.value)}
                      placeholder={isKm ? "កាលបរិច្ឆេទ ឧ. ឧសភា ២០២៦" : "Date (e.g. Aug 2026)"}
                      className="h-8 w-full rounded-md border border-[#EAECF0] bg-[#FAFAFB] px-2.5 text-xs text-[#191919] outline-none focus:border-[#E52D43] focus:bg-white"
                    />
                    <button
                      type="button"
                      disabled={replacingIdx === idx}
                      onClick={() => triggerReplace(idx)}
                      className="inline-flex h-6 items-center gap-1 rounded-md border border-[#EAECF0] bg-white px-2 text-[10.5px] font-semibold text-[#475467] transition hover:border-[#E52D43] hover:text-[#E52D43] disabled:opacity-50"
                    >
                      <RefreshCw size={10.5} className={replacingIdx === idx ? "animate-spin" : ""} />
                      <span>
                        {replacingIdx === idx
                          ? isKm
                            ? "កំពុងប្តូរ..."
                            : "Replacing..."
                          : isKm
                            ? "ប្តូររូបភាព"
                            : "Re-upload"}
                      </span>
                    </button>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="grid size-6 place-items-center rounded border border-[#EAECF0] text-[#475467] hover:bg-[#F2F4F7] disabled:opacity-30"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === memories.length - 1}
                      aria-label="Move down"
                      className="grid size-6 place-items-center rounded border border-[#EAECF0] text-[#475467] hover:bg-[#F2F4F7] disabled:opacity-30"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label="Delete photo"
                      className="grid size-6 place-items-center rounded bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full-Image Lightbox Modal */}
          {previewIdx !== null && memories[previewIdx] && (
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-label={isKm ? "មើលរូបភាពពេញ" : "Full image preview"}
              onClick={() => setPreviewIdx(null)}
            >
              <div
                className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#111318] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">
                      {memories[previewIdx].caption ||
                        (isKm ? `រូបអនុស្សាវរីយ៍ទី ${previewIdx + 1}` : `Memory ${previewIdx + 1}`)}
                    </p>
                    {memories[previewIdx].date && (
                      <p className="text-[10.5px] text-white/65">{memories[previewIdx].date}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={replacingIdx === previewIdx}
                      onClick={() => triggerReplace(previewIdx)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
                    >
                      <RefreshCw
                        size={13}
                        className={replacingIdx === previewIdx ? "animate-spin" : ""}
                      />
                      <span>{isKm ? "ប្តូររូបភាព" : "Re-upload"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewIdx(null)}
                      aria-label="Close"
                      className="grid size-8 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex min-h-[260px] flex-1 items-center justify-center overflow-auto bg-black/40 p-3">
                  <img
                    src={memories[previewIdx].url || memories[previewIdx].thumbnailUrl}
                    alt={memories[previewIdx].caption || `Memory ${previewIdx + 1}`}
                    className="max-h-[72vh] w-auto rounded-lg object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Memories2026Editor;
