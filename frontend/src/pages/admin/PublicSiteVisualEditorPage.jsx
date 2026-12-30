import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Loader2,
  Monitor,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Star,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../../components/layout/ToastNotification";
import {
  DEFAULT_PUBLIC_SITE_CONFIG,
  DEFAULT_PUBLIC_SITE_DESIGN,
  DEFAULT_TESTIMONIALS,
  FONT_OPTIONS_EN,
  FONT_OPTIONS_KM,
  PUBLIC_SITE_SECTIONS,
  getSectionDefaultKeys,
  mergePublicSiteConfig,
} from "../../config/publicSiteConfig";
import { useLanguage } from "../../contexts/LanguageContext";
import { PublicSitePreviewProvider } from "../../contexts/PublicSitePreviewContext";
import { invalidatePublicSiteCache } from "../../hooks/usePublicSiteContent";
import PublicHomePage from "../PublicHomePage";
import { API_BASE_URL, apiRequest, getStoredToken } from "../../services/api";

const MAX_HISTORY = 30;

const PREVIEW_MODES = [
  { id: "desktop", label: "Desktop", icon: Monitor, width: "100%" },
  { id: "tablet", label: "Tablet", icon: Tablet, width: "768px" },
  { id: "mobile", label: "Mobile", icon: Smartphone, width: "390px" },
];

function compressImageFile(file, maxWidth = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadPublicSiteImage(file) {
  const token = getStoredToken();
  if (token) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", "TEMPLATE");
      const res = await fetch(`${API_BASE_URL}/media/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.url) return json.data.url;
      }
    } catch {
      // Fallback to client-compressed data URL if R2 is not configured
    }
  }
  return compressImageFile(file);
}

function ImageInput({ label, value, onChange, onError }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError?.("Please choose a valid image file.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadPublicSiteImage(file);
      onChange(url);
    } catch {
      onError?.("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-lg border border-[#EAECF0] bg-[#F7F8FA] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#344054]">{label}</span>
        <div className="flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 rounded border border-[#EAECF0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#667085] hover:text-[#191919]"
            >
              <RotateCcw size={10} /> Reset
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#E52D43] ring-1 ring-[#EAECF0] hover:bg-[#FFF0F1]">
            <Upload size={10} /> {uploading ? "Uploading..." : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </label>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2.5">
        <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded border border-[#EAECF0] bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={15} className="text-[#9CA3AF]" />
          )}
        </div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL or upload"
          className="h-8 w-full rounded border border-[#EAECF0] bg-white px-2.5 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
        />
      </div>
    </div>
  );
}

function ColorInput({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-2 rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2">
      <span className="text-xs font-medium text-[#344054]">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || "#E52D43"}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-8 cursor-pointer rounded border border-[#EAECF0] bg-white p-0.5"
        />
        <span className="w-16 font-mono text-[11px] uppercase text-[#667085]">{value}</span>
      </div>
    </label>
  );
}

function Field({ label, value, onChange, multiline = false, placeholder = "" }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold text-[#344054]">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
        />
      ) : (
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
        />
      )}
    </div>
  );
}

function PublicSiteVisualEditorPage() {
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState(null);

  const [publishedJson, setPublishedJson] = useState("");
  const [draftSavedJson, setDraftSavedJson] = useState("");
  const [draft, setDraft] = useState(() => mergePublicSiteConfig(DEFAULT_PUBLIC_SITE_CONFIG));
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);

  const [panelOpen, setPanelOpen] = useState(true);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [inspectorTab, setInspectorTab] = useState("sections");
  const [expandedSection, setExpandedSection] = useState("hero");
  const [previewMode, setPreviewMode] = useState("desktop");
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load both published & draft configurations from existing backend API
  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest("/admin/settings")
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        const pub = rows.find((s) => s.key === "public_site")?.valueJson || {};
        const drf = rows.find((s) => s.key === "public_site_draft")?.valueJson;
        const mergedPublished = mergePublicSiteConfig(pub);
        const mergedDraft = mergePublicSiteConfig(drf || pub);
        setPublishedJson(JSON.stringify(mergedPublished));
        setDraftSavedJson(JSON.stringify(mergedDraft));
        setDraft(mergedDraft);
        setHistory([]);
        setFuture([]);
      })
      .catch((err) => {
        showToast(err.message || "Failed to load site configuration", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const currentJson = useMemo(() => JSON.stringify(draft), [draft]);
  const hasUnsavedChanges = !loading && currentJson !== draftSavedJson;
  const hasUnpublishedChanges = !loading && currentJson !== publishedJson;

  // Warn before closing/refreshing tab with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  const commitChange = useCallback((updater) => {
    setDraft((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setFuture((f) => [draft, ...f.slice(0, MAX_HISTORY - 1)]);
      setDraft(previous);
      return h.slice(0, -1);
    });
  }, [draft]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), draft]);
      setDraft(next);
      return f.slice(1);
    });
  }, [draft]);

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const setField = (key, value) => commitChange((prev) => ({ ...prev, [key]: value }));

  const setDesignField = (key, value) =>
    commitChange((prev) => ({
      ...prev,
      design: { ...prev.design, [key]: value },
    }));

  const setSectionLayout = (sectionId, layoutId) =>
    commitChange((prev) => ({
      ...prev,
      sectionLayouts: { ...prev.sectionLayouts, [sectionId]: layoutId },
    }));

  const toggleSectionVisibility = (sectionId) =>
    commitChange((prev) => ({
      ...prev,
      hiddenSections: {
        ...prev.hiddenSections,
        [sectionId]: !prev.hiddenSections?.[sectionId],
      },
    }));

  const moveSection = (sectionId, direction) => {
    commitChange((prev) => {
      const order = [...prev.sectionOrder];
      const idx = order.indexOf(sectionId);
      const targetIdx = idx + direction;
      if (idx === -1 || targetIdx < 0 || targetIdx >= order.length) return prev;
      [order[idx], order[targetIdx]] = [order[targetIdx], order[idx]];
      return { ...prev, sectionOrder: order };
    });
  };

  const resetSection = (sectionId) => {
    const keys = getSectionDefaultKeys(sectionId);
    commitChange((prev) => {
      const patch = {};
      for (const k of keys) {
        patch[k] = DEFAULT_PUBLIC_SITE_CONFIG[k];
      }
      return {
        ...prev,
        ...patch,
        sectionLayouts: {
          ...prev.sectionLayouts,
          ...(sectionId === "hero" ? { hero: "split" } : {}),
        },
        hiddenSections: { ...prev.hiddenSections, [sectionId]: false },
      };
    });
    showToast("Section reset to defaults.");
  };

  const resetDesign = () => {
    commitChange((prev) => ({ ...prev, design: { ...DEFAULT_PUBLIC_SITE_DESIGN } }));
    showToast("Design settings reset to defaults.");
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key: "public_site_draft", valueJson: draft }),
      });
      setDraftSavedJson(JSON.stringify(draft));
      showToast("Draft saved! Live website was not changed.");
    } catch (err) {
      showToast(err.message || "Failed to save draft", "error");
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setConfirmPublishOpen(false);
    setPublishing(true);
    try {
      await Promise.all([
        apiRequest("/admin/settings", {
          method: "PUT",
          body: JSON.stringify({ key: "public_site", valueJson: draft }),
        }),
        apiRequest("/admin/settings", {
          method: "PUT",
          body: JSON.stringify({ key: "public_site_draft", valueJson: draft }),
        }),
      ]);
      const serialized = JSON.stringify(draft);
      setPublishedJson(serialized);
      setDraftSavedJson(serialized);
      invalidatePublicSiteCache();
      showToast("Published! Live website is now updated.");
    } catch (err) {
      showToast(err.message || "Failed to publish changes", "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleExitClick = () => {
    if (hasUnsavedChanges) {
      setConfirmExitOpen(true);
    } else {
      navigate("/admin/public-site");
    }
  };

  const langSuffix = language === "km" ? "Km" : "";
  const langTag = language === "km" ? "KM" : "EN";
  const currentWidth = PREVIEW_MODES.find((m) => m.id === previewMode)?.width || "100%";

  const orderedSections = useMemo(() => {
    const byId = new Map(PUBLIC_SITE_SECTIONS.map((s) => [s.id, s]));
    return draft.sectionOrder.map((id) => byId.get(id)).filter(Boolean);
  }, [draft.sectionOrder]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#111315] text-[#191919]">
      {/* Top Toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#191919] px-3 text-white sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleExitClick}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Exit Editor</span>
          </button>

          <div className="hidden h-5 w-px bg-white/15 md:block" />

          <div className="hidden items-center gap-2 md:flex">
            <span className="text-xs font-bold tracking-wide">Public Site Visual Editor</span>
            {hasUnsavedChanges ? (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                Unsaved
              </span>
            ) : hasUnpublishedChanges ? (
              <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                Draft Saved
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <Check size={10} /> Published
              </span>
            )}
          </div>
        </div>

        {/* Center: Viewport Switcher + Language */}
        <div className="flex items-center gap-1.5">
          {!previewOnly && (
            <button
              type="button"
              onClick={() => setPanelOpen((o) => !o)}
              title={panelOpen ? "Hide sidebar" : "Show sidebar"}
              className="grid size-8 place-items-center rounded-md border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              {panelOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            </button>
          )}

          <div className="hidden items-center rounded-md border border-white/15 bg-white/5 p-0.5 sm:flex">
            {PREVIEW_MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreviewMode(id)}
                title={`${label} preview`}
                className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-semibold transition ${
                  previewMode === id
                    ? "bg-[#E52D43] text-white"
                    : "text-white/65 hover:text-white"
                }`}
              >
                <Icon size={13} />
                <span className="hidden xl:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-md border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`h-7 rounded px-2 transition ${
                language === "en" ? "bg-white text-[#191919]" : "text-white/70 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("km")}
              className={`h-7 rounded px-2 transition ${
                language === "km" ? "bg-white text-[#191919]" : "text-white/70 hover:text-white"
              }`}
            >
              ខ្មែរ
            </button>
          </div>
        </div>

        {/* Right: Undo/Redo, Save Draft, Preview, Publish */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Undo (Ctrl+Z)"
            className="hidden size-8 place-items-center rounded-md border border-white/15 bg-white/5 text-white transition hover:bg-white/15 disabled:opacity-35 sm:grid"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="hidden size-8 place-items-center rounded-md border border-white/15 bg-white/5 text-white transition hover:bg-white/15 disabled:opacity-35 sm:grid"
          >
            <Redo2 size={14} />
          </button>

          <button
            type="button"
            onClick={() => setPreviewOnly((p) => !p)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition ${
              previewOnly
                ? "border-[#E52D43] bg-[#E52D43]/20 text-white"
                : "border-white/15 bg-white/5 text-white hover:bg-white/15"
            }`}
          >
            <Eye size={13} />
            <span className="hidden lg:inline">{previewOnly ? "Back to Edit" : "Preview Draft"}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={savingDraft || loading}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            {savingDraft ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            <span className="hidden sm:inline">Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmPublishOpen(true)}
            disabled={publishing || loading}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-50"
          >
            {publishing ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* Main Editor Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Inspector Sidebar */}
        {panelOpen && !previewOnly && (
          <aside className="flex w-[320px] shrink-0 flex-col border-r border-[#EAECF0] bg-white sm:w-[360px]">
            {/* Inspector Tabs */}
            <div className="grid grid-cols-3 border-b border-[#EAECF0] bg-[#F7F8FA] p-1">
              {[
                { id: "sections", label: "Sections", icon: Layers },
                { id: "design", label: "Design", icon: Palette },
                { id: "layout", label: "Header/Footer", icon: Type },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setInspectorTab(id)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition ${
                    inspectorTab === id
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#667085] hover:text-[#191919]"
                  }`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Inspector Scroll Body */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#667085]">
                  <Loader2 size={16} className="animate-spin" /> Loading configuration...
                </div>
              ) : inspectorTab === "sections" ? (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-[#667085]">
                    Reorder, toggle visibility, or edit each section in <strong>{langTag}</strong>.
                  </p>
                  {orderedSections.map((sec, idx) => {
                    const isHidden = Boolean(draft.hiddenSections?.[sec.id]);
                    const isExpanded = expandedSection === sec.id;
                    return (
                      <div
                        key={sec.id}
                        className={`overflow-hidden rounded-xl border transition ${
                          isExpanded ? "border-[#E52D43]/40 bg-white shadow-xs" : "border-[#EAECF0] bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => setExpandedSection(isExpanded ? "" : sec.id)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            {isExpanded ? (
                              <ChevronUp size={14} className="shrink-0 text-[#E52D43]" />
                            ) : (
                              <ChevronDown size={14} className="shrink-0 text-[#667085]" />
                            )}
                            <span
                              className={`truncate text-xs font-semibold ${
                                isHidden ? "text-[#9CA3AF] line-through" : "text-[#191919]"
                              }`}
                            >
                              {sec.label}
                            </span>
                          </button>

                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveSection(sec.id, -1)}
                              disabled={idx === 0}
                              title="Move up"
                              className="grid size-6 place-items-center rounded text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30"
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSection(sec.id, 1)}
                              disabled={idx === orderedSections.length - 1}
                              title="Move down"
                              className="grid size-6 place-items-center rounded text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30"
                            >
                              <ArrowDown size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSectionVisibility(sec.id)}
                              title={isHidden ? "Show section" : "Hide section"}
                              className={`grid size-6 place-items-center rounded hover:bg-[#F7F8FA] ${
                                isHidden ? "text-amber-600" : "text-[#667085]"
                              }`}
                            >
                              {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => resetSection(sec.id)}
                              title="Reset section to default"
                              className="grid size-6 place-items-center rounded text-[#667085] hover:bg-[#F7F8FA] hover:text-[#E52D43]"
                            >
                              <RotateCcw size={11} />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="space-y-3 border-t border-[#EAECF0] bg-[#FAFAFB] p-3">
                            {sec.supportsLayout && sec.layouts && (
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#344054]">
                                  Section Layout
                                </label>
                                <select
                                  value={draft.sectionLayouts?.[sec.id] || sec.layouts[0].id}
                                  onChange={(e) => setSectionLayout(sec.id, e.target.value)}
                                  className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs outline-none focus:border-[#E52D43]"
                                >
                                  {sec.layouts.map((l) => (
                                    <option key={l.id} value={l.id}>
                                      {l.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            {sec.id === "hero" && (
                              <>
                                <Field
                                  label={`Badge (${langTag})`}
                                  value={draft[`heroBadge${langSuffix}`]}
                                  onChange={(v) => setField(`heroBadge${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Title Highlight (${langTag})`}
                                  value={draft[`heroTitleHighlight${langSuffix}`]}
                                  onChange={(v) => setField(`heroTitleHighlight${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Title Rest (${langTag})`}
                                  value={draft[`heroTitleRest${langSuffix}`]}
                                  onChange={(v) => setField(`heroTitleRest${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Subtitle (${langTag})`}
                                  value={draft[`heroSubtitle${langSuffix}`]}
                                  onChange={(v) => setField(`heroSubtitle${langSuffix}`, v)}
                                  multiline
                                />
                                <Field
                                  label={`Primary Button (${langTag})`}
                                  value={draft[`heroCta${langSuffix}`]}
                                  onChange={(v) => setField(`heroCta${langSuffix}`, v)}
                                />
                                <ImageInput
                                  label="Main Hero Photo"
                                  value={draft.heroMainImage}
                                  onChange={(v) => setField("heroMainImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                                <ImageInput
                                  label="Secondary Hero Photo"
                                  value={draft.heroSecondaryImage}
                                  onChange={(v) => setField("heroSecondaryImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                              </>
                            )}

                            {sec.id === "about" && (
                              <>
                                <Field
                                  label={`Heading Top (${langTag})`}
                                  value={draft[`aboutHeadingTop${langSuffix}`]}
                                  onChange={(v) => setField(`aboutHeadingTop${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Heading Accent (${langTag})`}
                                  value={draft[`aboutHeadingAccent${langSuffix}`]}
                                  onChange={(v) => setField(`aboutHeadingAccent${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Description (${langTag})`}
                                  value={draft[`aboutBody${langSuffix}`]}
                                  onChange={(v) => setField(`aboutBody${langSuffix}`, v)}
                                  multiline
                                />
                                <Field
                                  label={`Customer Quote (${langTag})`}
                                  value={draft[`aboutQuote${langSuffix}`]}
                                  onChange={(v) => setField(`aboutQuote${langSuffix}`, v)}
                                  multiline
                                />
                                <ImageInput
                                  label="Collage Photo 1"
                                  value={draft.aboutImage1}
                                  onChange={(v) => setField("aboutImage1", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                                <ImageInput
                                  label="Collage Photo 2"
                                  value={draft.aboutImage2}
                                  onChange={(v) => setField("aboutImage2", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                              </>
                            )}

                            {sec.id === "categories" && (
                              <>
                                <Field
                                  label={`Heading Top (${langTag})`}
                                  value={draft[`categoriesHeadingTop${langSuffix}`]}
                                  onChange={(v) => setField(`categoriesHeadingTop${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Heading Accent (${langTag})`}
                                  value={draft[`categoriesHeadingAccent${langSuffix}`]}
                                  onChange={(v) => setField(`categoriesHeadingAccent${langSuffix}`, v)}
                                />
                                <Field
                                  label={`Description (${langTag})`}
                                  value={draft[`categoriesBody${langSuffix}`]}
                                  onChange={(v) => setField(`categoriesBody${langSuffix}`, v)}
                                  multiline
                                />
                                <ImageInput
                                  label="Wedding Card Image"
                                  value={draft.occasionWeddingImage}
                                  onChange={(v) => setField("occasionWeddingImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                                <ImageInput
                                  label="Engagement Card Image"
                                  value={draft.occasionEngagementImage}
                                  onChange={(v) => setField("occasionEngagementImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                                <ImageInput
                                  label="Birthday Card Image"
                                  value={draft.occasionBirthdayImage}
                                  onChange={(v) => setField("occasionBirthdayImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                              </>
                            )}

                            {sec.id === "howItWorks" && (
                              <ImageInput
                                label="Showcase Image"
                                value={draft.howItWorksImage}
                                onChange={(v) => setField("howItWorksImage", v)}
                                onError={(m) => showToast(m, "error")}
                              />
                            )}

                            {sec.id === "templates" && (
                              <>
                                <Field
                                  label={`Section Heading (${langTag})`}
                                  value={draft[`templatesHeadingTop${langSuffix}`]}
                                  onChange={(v) => setField(`templatesHeadingTop${langSuffix}`, v)}
                                  placeholder="Default: Featured"
                                />
                                <Field
                                  label={`Subtitle (${langTag})`}
                                  value={draft[`templatesSubtitle${langSuffix}`]}
                                  onChange={(v) => setField(`templatesSubtitle${langSuffix}`, v)}
                                  multiline
                                  placeholder="Leave blank to use default subtitle"
                                />
                              </>
                            )}

                            {sec.id === "pricing" && (
                              <>
                                <Field
                                  label={`Pricing Title (${langTag})`}
                                  value={draft[`pricingTitle${langSuffix}`]}
                                  onChange={(v) => setField(`pricingTitle${langSuffix}`, v)}
                                  placeholder="Choose the Perfect Package"
                                />
                                <Field
                                  label={`Pricing Subtitle (${langTag})`}
                                  value={draft[`pricingDescription${langSuffix}`]}
                                  onChange={(v) => setField(`pricingDescription${langSuffix}`, v)}
                                  multiline
                                />
                              </>
                            )}

                            {sec.id === "faq" && (
                              <>
                                <Field
                                  label={`FAQ Title (${langTag})`}
                                  value={draft[`faqTitle${langSuffix}`]}
                                  onChange={(v) => setField(`faqTitle${langSuffix}`, v)}
                                  placeholder="Frequently Asked Questions"
                                />
                                <Field
                                  label={`FAQ Subtitle (${langTag})`}
                                  value={draft[`faqDescription${langSuffix}`]}
                                  onChange={(v) => setField(`faqDescription${langSuffix}`, v)}
                                  multiline
                                />
                              </>
                            )}

                            {sec.id === "testimonialsCta" && (
                              <>
                                <Field
                                  label={`Testimonials Heading (${langTag})`}
                                  value={draft[`testimonialsHeading${langSuffix}`]}
                                  onChange={(v) => setField(`testimonialsHeading${langSuffix}`, v)}
                                  placeholder="What couples"
                                />
                                <Field
                                  label={`Testimonials Accent (${langTag})`}
                                  value={draft[`testimonialsAccent${langSuffix}`]}
                                  onChange={(v) => setField(`testimonialsAccent${langSuffix}`, v)}
                                  placeholder="say about us"
                                />

                                <div className="space-y-2.5 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] p-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-[#344054]">
                                      Customer Reviews ({(Array.isArray(draft.testimonials) ? draft.testimonials : DEFAULT_TESTIMONIALS).length})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const current = Array.isArray(draft.testimonials)
                                          ? draft.testimonials
                                          : DEFAULT_TESTIMONIALS;
                                        setField("testimonials", [
                                          ...current,
                                          {
                                            id: `testimonial-${Date.now()}`,
                                            rating: 5,
                                            author: "",
                                            authorKm: "",
                                            role: "",
                                            roleKm: "",
                                            text: "",
                                            textKm: "",
                                          },
                                        ]);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-md bg-[#E52D43] px-2 py-1 text-[10px] font-semibold text-white transition hover:bg-[#C91F35]"
                                    >
                                      <Plus size={11} />
                                      Add
                                    </button>
                                  </div>

                                  {(Array.isArray(draft.testimonials)
                                    ? draft.testimonials
                                    : DEFAULT_TESTIMONIALS
                                  ).map((item, idx, list) => {
                                    const updateItem = (patch) => {
                                      const next = list.map((t, i) =>
                                        i === idx ? { ...t, ...patch } : t
                                      );
                                      setField("testimonials", next);
                                    };
                                    const moveItem = (dir) => {
                                      const target = idx + dir;
                                      if (target < 0 || target >= list.length) return;
                                      const next = [...list];
                                      [next[idx], next[target]] = [next[target], next[idx]];
                                      setField("testimonials", next);
                                    };
                                    const removeItem = () => {
                                      if (list.length <= 1) {
                                        showToast("Keep at least 1 testimonial.", "error");
                                        return;
                                      }
                                      setField(
                                        "testimonials",
                                        list.filter((_, i) => i !== idx)
                                      );
                                    };

                                    return (
                                      <div
                                        key={item.id || `t-${idx}`}
                                        className="space-y-2 rounded-lg border border-[#EAECF0] bg-white p-2.5"
                                      >
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                                            #{idx + 1} {item[`author${langSuffix}`] || item.author || "New Review"}
                                          </span>
                                          <div className="flex items-center gap-1">
                                            <button
                                              type="button"
                                              onClick={() => moveItem(-1)}
                                              disabled={idx === 0}
                                              title="Move up"
                                              className="grid size-6 place-items-center rounded border border-[#EAECF0] text-[#667085] hover:border-[#191919] hover:text-[#191919] disabled:opacity-30"
                                            >
                                              <ArrowUp size={11} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => moveItem(1)}
                                              disabled={idx === list.length - 1}
                                              title="Move down"
                                              className="grid size-6 place-items-center rounded border border-[#EAECF0] text-[#667085] hover:border-[#191919] hover:text-[#191919] disabled:opacity-30"
                                            >
                                              <ArrowDown size={11} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={removeItem}
                                              title="Delete testimonial"
                                              className="grid size-6 place-items-center rounded border border-[#EAECF0] text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                                            >
                                              <Trash2 size={11} />
                                            </button>
                                          </div>
                                        </div>

                                        <Field
                                          label={`Name (${langTag})`}
                                          value={item[`author${langSuffix}`] || ""}
                                          onChange={(v) =>
                                            updateItem({ [`author${langSuffix}`]: v })
                                          }
                                          placeholder={language === "km" ? "សុខា និង តារា" : "Sokha & Dara"}
                                        />
                                        <Field
                                          label={`Event / Role (${langTag})`}
                                          value={item[`role${langSuffix}`] || ""}
                                          onChange={(v) =>
                                            updateItem({ [`role${langSuffix}`]: v })
                                          }
                                          placeholder={language === "km" ? "ពិធីមង្គលការ ភ្នំពេញ" : "Phnom Penh Wedding"}
                                        />
                                        <Field
                                          label={`Feedback (${langTag})`}
                                          value={item[`text${langSuffix}`] || ""}
                                          onChange={(v) =>
                                            updateItem({ [`text${langSuffix}`]: v })
                                          }
                                          multiline
                                        />

                                        <div className="flex items-center justify-between pt-0.5">
                                          <span className="text-[11px] font-medium text-[#667085]">
                                            Rating
                                          </span>
                                          <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((star) => {
                                              const active = star <= (Number(item.rating) || 5);
                                              return (
                                                <button
                                                  key={star}
                                                  type="button"
                                                  onClick={() => updateItem({ rating: star })}
                                                  aria-label={`Set rating to ${star}`}
                                                  className={`p-0.5 transition ${
                                                    active ? "text-[#E52D43]" : "text-[#D0D5DD]"
                                                  }`}
                                                >
                                                  <Star
                                                    size={13}
                                                    className={active ? "fill-current" : ""}
                                                  />
                                                </button>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>

                                <Field
                                  label={`CTA Heading (${langTag})`}
                                  value={draft[`ctaHeading${langSuffix}`]}
                                  onChange={(v) => setField(`ctaHeading${langSuffix}`, v)}
                                />
                                <Field
                                  label={`CTA Subtitle (${langTag})`}
                                  value={draft[`ctaSub${langSuffix}`]}
                                  onChange={(v) => setField(`ctaSub${langSuffix}`, v)}
                                  multiline
                                />
                                <Field
                                  label={`CTA Button (${langTag})`}
                                  value={draft[`ctaBtn${langSuffix}`]}
                                  onChange={(v) => setField(`ctaBtn${langSuffix}`, v)}
                                />
                                <ImageInput
                                  label="CTA Banner Image"
                                  value={draft.ctaImage}
                                  onChange={(v) => setField("ctaImage", v)}
                                  onError={(m) => showToast(m, "error")}
                                />
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : inspectorTab === "design" ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#191919]">Brand Colors</p>
                    <button
                      type="button"
                      onClick={resetDesign}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E52D43] hover:underline"
                    >
                      <RotateCcw size={11} /> Reset Design
                    </button>
                  </div>
                  <div className="space-y-2">
                    <ColorInput
                      label="Primary Color"
                      value={draft.design.primaryColor}
                      onChange={(v) => setDesignField("primaryColor", v)}
                    />
                    <ColorInput
                      label="Primary Hover"
                      value={draft.design.primaryDarkColor}
                      onChange={(v) => setDesignField("primaryDarkColor", v)}
                    />
                    <ColorInput
                      label="Background"
                      value={draft.design.backgroundColor}
                      onChange={(v) => setDesignField("backgroundColor", v)}
                    />
                    <ColorInput
                      label="Muted Surface"
                      value={draft.design.surfaceMutedColor}
                      onChange={(v) => setDesignField("surfaceMutedColor", v)}
                    />
                    <ColorInput
                      label="Accent Tint"
                      value={draft.design.accentColor}
                      onChange={(v) => setDesignField("accentColor", v)}
                    />
                    <ColorInput
                      label="Text Color"
                      value={draft.design.textColor}
                      onChange={(v) => setDesignField("textColor", v)}
                    />
                  </div>

                  <div className="space-y-3 border-t border-[#EAECF0] pt-4">
                    <p className="text-xs font-bold text-[#191919]">Typography</p>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#344054]">
                        English Font
                      </label>
                      <select
                        value={draft.design.fontEn}
                        onChange={(e) => setDesignField("fontEn", e.target.value)}
                        className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs outline-none focus:border-[#E52D43]"
                      >
                        {FONT_OPTIONS_EN.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#344054]">
                        Khmer Font (ភាសាខ្មែរ)
                      </label>
                      <select
                        value={draft.design.fontKm}
                        onChange={(e) => setDesignField("fontKm", e.target.value)}
                        className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-2.5 text-xs outline-none focus:border-[#E52D43]"
                      >
                        {FONT_OPTIONS_KM.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#344054]">
                        <span>Base Font Scale</span>
                        <span>{Math.round(Number(draft.design.fontSizeScale || 1) * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.9"
                        max="1.15"
                        step="0.02"
                        value={draft.design.fontSizeScale || 1}
                        onChange={(e) => setDesignField("fontSizeScale", Number(e.target.value))}
                        className="w-full accent-[#E52D43]"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#EAECF0] pt-4">
                    <p className="text-xs font-bold text-[#191919]">Shape &amp; Spacing</p>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#344054]">
                        <span>Button Border Radius</span>
                        <span>{draft.design.buttonRadius}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="24"
                        step="1"
                        value={draft.design.buttonRadius}
                        onChange={(e) => setDesignField("buttonRadius", Number(e.target.value))}
                        className="w-full accent-[#E52D43]"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#344054]">
                        <span>Section Spacing</span>
                        <span>{draft.design.sectionPaddingY}px</span>
                      </div>
                      <input
                        type="range"
                        min="24"
                        max="96"
                        step="4"
                        value={draft.design.sectionPaddingY}
                        onChange={(e) => setDesignField("sectionPaddingY", Number(e.target.value))}
                        className="w-full accent-[#E52D43]"
                      />
                    </div>
                  </div>

                  <p className="rounded-lg bg-[#FFF0F1] p-2.5 text-[11px] leading-relaxed text-[#C91F35]">
                    Changes here affect only the global public website. Customer invitation templates stay completely separate.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#191919]">Visibility</p>
                    <label className="flex items-center justify-between rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#344054]">
                      <span>Show Header / Navbar</span>
                      <input
                        type="checkbox"
                        checked={!draft.hiddenSections?.header}
                        onChange={() => toggleSectionVisibility("header")}
                        className="size-4 accent-[#E52D43]"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#344054]">
                      <span>Show Footer</span>
                      <input
                        type="checkbox"
                        checked={!draft.hiddenSections?.footer}
                        onChange={() => toggleSectionVisibility("footer")}
                        className="size-4 accent-[#E52D43]"
                      />
                    </label>
                  </div>

                  <div className="space-y-3 border-t border-[#EAECF0] pt-4">
                    <p className="text-xs font-bold text-[#191919]">Footer &amp; Contact</p>
                    <Field
                      label={`Footer Description (${langTag})`}
                      value={draft[`footerDesc${langSuffix}`]}
                      onChange={(v) => setField(`footerDesc${langSuffix}`, v)}
                      multiline
                    />
                    <Field
                      label="Contact Email"
                      value={draft.contactEmail}
                      onChange={(v) => setField("contactEmail", v)}
                    />
                    <Field
                      label={`Location (${langTag})`}
                      value={draft[`contactLocation${langSuffix}`]}
                      onChange={(v) => setField(`contactLocation${langSuffix}`, v)}
                    />
                    <Field
                      label="Phone Number"
                      value={draft.contactPhone}
                      onChange={(v) => setField("contactPhone", v)}
                      placeholder="+855 12 345 678"
                    />
                    <Field
                      label="Telegram (@username or URL)"
                      value={draft.contactTelegram}
                      onChange={(v) => setField("contactTelegram", v)}
                      placeholder="@evorainvite"
                    />
                    <Field
                      label="Facebook URL"
                      value={draft.facebookUrl}
                      onChange={(v) => setField("facebookUrl", v)}
                    />
                    <Field
                      label="Instagram URL"
                      value={draft.instagramUrl}
                      onChange={(v) => setField("instagramUrl", v)}
                    />
                    <Field
                      label="TikTok URL"
                      value={draft.tiktokUrl}
                      onChange={(v) => setField("tiktokUrl", v)}
                    />
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Live Website Preview Canvas */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#23262B]">
          {previewOnly && (
            <div className="flex items-center justify-center gap-2 border-b border-white/10 bg-[#191919]/90 py-1.5 text-[11px] font-semibold text-amber-300">
              <Eye size={13} /> Previewing Draft — Not live yet until published
            </div>
          )}

          <div className="flex-1 overflow-auto p-0 sm:p-4">
            <div
              className="mx-auto min-h-full overflow-hidden bg-white shadow-2xl transition-all duration-300 sm:rounded-xl"
              style={{
                width: currentWidth,
                maxWidth: "100%",
              }}
            >
              <PublicSitePreviewProvider value={draft}>
                <PublicHomePage />
              </PublicSitePreviewProvider>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Publish Modal */}
      {confirmPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmPublishOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-[#191919]">Publish Website Changes?</h3>
              <button
                type="button"
                onClick={() => setConfirmPublishOpen(false)}
                className="text-[#667085] hover:text-[#191919]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#667085]">
              Your draft changes will immediately update the live public homepage for all visitors.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmPublishOpen(false)}
                className="flex-1 rounded-lg border border-[#EAECF0] py-2 text-xs font-semibold text-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublish}
                className="flex-1 rounded-lg bg-[#E52D43] py-2 text-xs font-semibold text-white hover:bg-[#C91F35]"
              >
                Publish Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Exit with Unsaved Changes Modal */}
      {confirmExitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmExitOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle size={18} />
              <h3 className="text-base font-bold text-[#191919]">Unsaved Changes</h3>
            </div>
            <p className="mt-2 text-sm text-[#667085]">
              You have unsaved changes in the visual editor. Save a draft first, or discard and exit?
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmExitOpen(false)}
                className="flex-1 rounded-lg border border-[#EAECF0] py-2 text-xs font-semibold text-[#191919]"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/public-site")}
                className="flex-1 rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Discard &amp; Exit
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default PublicSiteVisualEditorPage;
