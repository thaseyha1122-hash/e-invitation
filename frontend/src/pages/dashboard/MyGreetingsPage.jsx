import {
  AlertTriangle,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  Images,
  LayoutGrid,
  List,
  PartyPopper,
  Pencil,
  Plus,
  QrCode,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TelegramIcon } from "../../components/auth/TelegramSignInButton";
import GreetingQrLetterModal from "../../components/newyear/GreetingQrLetterModal";
import { getNewYearTemplateById } from "../../config/newYear2027";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";

function GreetingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
      <div className="h-36 animate-pulse bg-[#F2F4F7]" />
      <div className="space-y-3 p-4">
        <div className="space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-[#F2F4F7]" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-[#F2F4F7]" />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <div className="h-8 flex-1 animate-pulse rounded-lg bg-[#F2F4F7]" />
          <div className="size-8 animate-pulse rounded-lg bg-[#F2F4F7]" />
          <div className="size-8 animate-pulse rounded-lg bg-[#F2F4F7]" />
          <div className="size-8 animate-pulse rounded-lg bg-[#F2F4F7]" />
        </div>
      </div>
    </div>
  );
}

function MyGreetingsPage() {
  const { language } = useLanguage();
  const isKm = language === "km";

  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 640 ? "list" : "grid"
  ); // "grid" | "list"
  const [copiedSlug, setCopiedSlug] = useState("");
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [deletingSlug, setDeletingSlug] = useState("");
  const [shareItem, setShareItem] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2400);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest("/greetings/mine")
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setWishes(res.data);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || (isKm ? "មិនអាចផ្ទុកសារជូនពរបានទេ។" : "Unable to load saved greetings."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isKm]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return wishes;
    return wishes.filter((item) => {
      const tpl = getNewYearTemplateById(item.templateId);
      return (
        String(item.greetingTitle || "").toLowerCase().includes(q) ||
        String(item.recipientName || "").toLowerCase().includes(q) ||
        String(item.senderName || "").toLowerCase().includes(q) ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.nameKm.toLowerCase().includes(q)
      );
    });
  }, [search, wishes]);

  const getShareUrl = (item) =>
    `${window.location.origin}${item.sharePath || `/greeting/${item.slug}`}`;

  const handleCopy = async (item) => {
    const url = getShareUrl(item);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(item.slug);
      showToast(isKm ? "បានចម្លងតំណភ្ជាប់រួចរាល់!" : "Share link copied!");
      window.setTimeout(() => setCopiedSlug(""), 2000);
    } catch {
      showToast(isKm ? "មិនអាចចម្លងបានទេ។" : "Could not copy link.");
    }
  };

  const handleShare = async (item) => {
    const url = getShareUrl(item);
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.greetingTitle || `Happy New Year 2027 — For ${item.recipientName}`,
          text: `Happy New Year 2027 from ${item.senderName}!`,
          url,
        });
        return;
      } catch {
        // user dismissed native share — fall back cleanly
      }
    }
    setShareItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem) return;
    const slug = confirmDeleteItem.slug;
    setDeletingSlug(slug);
    try {
      await apiRequest(`/greetings/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      setWishes((prev) => prev.filter((w) => w.slug !== slug));
      setConfirmDeleteItem(null);
      showToast(isKm ? "បានលុបសារជូនពររួចរាល់។" : "Greeting deleted.");
    } catch (err) {
      setConfirmDeleteItem(null);
      showToast(err.message || (isKm ? "មិនអាចលុបបានទេ។" : "Failed to delete greeting."));
    } finally {
      setDeletingSlug("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col gap-4 border-b border-[#EAECF0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#191919]">
              {isKm ? "សារជូនពររបស់ខ្ញុំ" : "My Greetings"}
            </h1>
            {!loading && (
              <span className="inline-flex items-center rounded-full border border-[#E5D2B0] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#8A692C]">
                {wishes.length}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#667085]">
            {isKm
              ? "គ្រប់គ្រង កែសម្រួល និងចែករំលែកសារជូនពរឆ្នាំថ្មី ២០២៧ ដែលអ្នកបានរក្សាទុក។"
              : "Manage, edit, and share your saved New Year 2027 digital greetings."}
          </p>
        </div>

        <Link
          to="/new-year-2027/create/royal-gold"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#E52D43] px-4 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
        >
          <Plus size={16} />
          <span>{isKm ? "បង្កើតសារជូនពរថ្មី" : "Create New Greeting"}</span>
        </Link>
      </header>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Search Bar */}
      {!loading && wishes.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isKm ? "ស្វែងរកចំណងជើង ឈ្មោះ ឬគំរូ..." : "Search title, name, or template..."}
              className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white pl-9 pr-8 text-sm text-[#191919] outline-none transition placeholder:text-[#98A2B3] focus:border-[#E52D43]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#191919]"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            {search && (
              <p className="text-xs text-[#667085]">
                {isKm
                  ? `បង្ហាញ ${filtered.length} ក្នុងចំណោម ${wishes.length}`
                  : `Showing ${filtered.length} of ${wishes.length}`}
              </p>
            )}
            <div className="flex items-center rounded-lg border border-[#EAECF0] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label={isKm ? "ទិដ្ឋភាពក្រឡាចត្រង្គ" : "Grid view"}
                title={isKm ? "ទិដ្ឋភាពក្រឡាចត្រង្គ" : "Grid view"}
                className={`grid size-7 place-items-center rounded-md transition ${
                  viewMode === "grid"
                    ? "bg-[#E52D43] text-white"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label={isKm ? "ទិដ្ឋភាពបញ្ជី" : "List view"}
                title={isKm ? "ទិដ្ឋភាពបញ្ជី" : "List view"}
                className={`grid size-7 place-items-center rounded-md transition ${
                  viewMode === "list"
                    ? "bg-[#E52D43] text-white"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                <List size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <GreetingCardSkeleton key={n} />
          ))}
        </div>
      ) : wishes.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D0D5DD] bg-white px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-xl border border-[#F4D6D9] bg-[#FFF5F6] text-[#E52D43]">
            <PartyPopper size={22} />
          </span>
          <h2 className="mt-4 font-display text-base font-bold text-[#191919]">
            {isKm ? "មិនទាន់មានសារជូនពរនៅឡើយទេ" : "No saved greetings yet"}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#667085]">
            {isKm
              ? "បង្កើតសារជូនពរឆ្នាំថ្មី ២០២៧ ដំបូងរបស់អ្នក ដើម្បីចែករំលែកទៅកាន់មិត្តភក្តិ និងគ្រួសារ។"
              : "Create your first personalized New Year 2027 greeting and share a unique link with everyone you love."}
          </p>
          <Link
            to="/new-year-2027/create/royal-gold"
            className="mt-5 inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Sparkles size={15} />
            <span>{isKm ? "បង្កើតសារជូនពរដំបូង" : "Create New Greeting"}</span>
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#EAECF0] bg-white py-12 text-center text-sm text-[#667085]">
          {isKm ? "រកមិនឃើញសារជូនពរដែលត្រូវនឹងការស្វែងរកទេ។" : "No greetings match your search."}
        </div>
      ) : (
        /* Saved Greetings Grid or List */
        viewMode === "list" ? (
          <div className="divide-y divide-[#EAECF0] overflow-hidden rounded-xl border border-[#EAECF0] bg-white">
            {filtered.map((item) => {
              const tpl = getNewYearTemplateById(item.templateId);
              const thumbUrl = item.customBgUrl || tpl.backgroundImage;
              const copied = copiedSlug === item.slug;
              const displayTitle = item.greetingTitle || (isKm ? tpl.nameKm : tpl.name);
              const dateLabel = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString(isKm ? "km-KH" : "en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "";

              return (
                <article
                  key={item.slug}
                  className="flex flex-col gap-3 p-3.5 transition hover:bg-[#FAFAFB] sm:flex-row sm:items-center sm:justify-between"
                >
                  <Link
                    to={item.sharePath || `/greeting/${item.slug}`}
                    className="flex min-w-0 items-center gap-3.5"
                  >
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-[#EAECF0] bg-[#191919]">
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt={displayTitle}
                          loading="lazy"
                          className="h-full w-full object-cover object-center"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-sm font-bold text-[#191919]">
                          {displayTitle}
                        </h2>
                        <span className="shrink-0 rounded-full border border-[#E5D2B0] bg-[#FFFBEB] px-2 py-px text-[10px] font-semibold text-[#8A692C]">
                          {isKm ? tpl.nameKm : tpl.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#667085]">
                        {isKm ? `ជូន ${item.recipientName}` : `To ${item.recipientName}`} ·{" "}
                        {isKm ? `ពី ${item.senderName}` : `From ${item.senderName}`}
                        {item.memoriesCount > 0 ? ` · ${item.memoriesCount} ${isKm ? "រូប" : "photos"}` : ""}
                        {dateLabel ? ` · ${dateLabel}` : ""}
                      </p>
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center gap-1.5 sm:justify-end">
                    <Link
                      to={item.sharePath || `/greeting/${item.slug}`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                    >
                      <ExternalLink size={12} />
                      <span>{isKm ? "បើក" : "Open"}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                      title={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrItem(item)}
                      aria-label={isKm ? "លិខិត QR" : "QR Letter"}
                      title={isKm ? "លិខិត QR" : "QR Letter"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      <QrCode size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      aria-label={isKm ? "ចែករំលែក" : "Share"}
                      title={isKm ? "ចែករំលែក" : "Share"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      <Share2 size={13} />
                    </button>
                    <Link
                      to={`/new-year-2027/create/${item.templateId}?edit=${encodeURIComponent(item.slug)}`}
                      aria-label={isKm ? "កែសម្រួល" : "Edit"}
                      title={isKm ? "កែសម្រួល" : "Edit"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
                    >
                      <Pencil size={13} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(item)}
                      aria-label={isKm ? "លុប" : "Delete"}
                      title={isKm ? "លុប" : "Delete"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const tpl = getNewYearTemplateById(item.templateId);
            const thumbUrl = item.customBgUrl || tpl.backgroundImage;
            const copied = copiedSlug === item.slug;
            const displayTitle = item.greetingTitle || (isKm ? tpl.nameKm : tpl.name);
            const dateLabel = item.createdAt
              ? new Date(item.createdAt).toLocaleDateString(isKm ? "km-KH" : "en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "";

            return (
              <article
                key={item.slug}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white transition hover:border-[#D0D5DD] hover:shadow-[0_6px_18px_rgba(16,24,40,0.06)]"
              >
                {/* Actual Greeting Thumbnail Preview (fitted aspect ratio) */}
                <Link
                  to={item.sharePath || `/greeting/${item.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#EAECF0] bg-[#191919]"
                >
                  {thumbUrl && (
                    <img
                      src={thumbUrl}
                      alt={displayTitle}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                  />
                  {/* Subtle gold top hairline accent */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#C6A66B]/80"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#191919]">
                    {isKm ? tpl.nameKm : tpl.name}
                  </span>

                  {item.memoriesCount > 0 && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-xs">
                      <Images size={11} />
                      {item.memoriesCount}
                    </span>
                  )}

                  <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 text-white">
                    {item.photoUrl && (
                      <img
                        src={item.photoUrl}
                        alt={item.recipientName}
                        className="size-8 shrink-0 rounded-full border border-[#C6A66B] object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold leading-snug text-white drop-shadow-xs">
                        {displayTitle}
                      </h2>
                      <p className="truncate text-[11px] text-white/85">
                        {isKm ? `ជូន ${item.recipientName}` : `To ${item.recipientName}`}
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Metadata + Actions */}
                <div className="flex flex-1 flex-col gap-3 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#667085]">
                    <span className="truncate">
                      {isKm ? `ពី ${item.senderName}` : `From ${item.senderName}`}
                    </span>
                    {dateLabel && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#667085]">
                        <CalendarDays size={12} className="text-[#C6A66B]" />
                        {dateLabel}
                      </span>
                    )}
                  </div>

                  {/* Primary + Secondary Actions */}
                  <div className="mt-auto flex items-center gap-1.5 border-t border-[#F2F4F7] pt-3">
                    <Link
                      to={item.sharePath || `/greeting/${item.slug}`}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-2.5 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                    >
                      <ExternalLink size={12} />
                      <span>{isKm ? "បើក" : "Open"}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                      title={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setQrItem(item)}
                      aria-label={isKm ? "លិខិត QR" : "QR Letter"}
                      title={isKm ? "លិខិត QR" : "QR Letter"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      <QrCode size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      aria-label={isKm ? "ចែករំលែក" : "Share"}
                      title={isKm ? "ចែករំលែក" : "Share"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#C6A66B] hover:text-[#8A692C]"
                    >
                      <Share2 size={13} />
                    </button>

                    <Link
                      to={`/new-year-2027/create/${item.templateId}?edit=${encodeURIComponent(item.slug)}`}
                      aria-label={isKm ? "កែសម្រួល" : "Edit"}
                      title={isKm ? "កែសម្រួល" : "Edit"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
                    >
                      <Pencil size={13} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(item)}
                      aria-label={isKm ? "លុប" : "Delete"}
                      title={isKm ? "លុប" : "Delete"}
                      className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        )
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="alertdialog"
          aria-modal="true"
          onClick={() => !deletingSlug && setConfirmDeleteItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
                <AlertTriangle size={18} />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-[#191919]">
                  {isKm ? "លុបសារជូនពរនេះ?" : "Delete this greeting?"}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                  {isKm
                    ? `តំណភ្ជាប់សម្រាប់ «${confirmDeleteItem.recipientName}» នឹងលែងអាចបើកបានទៀតហើយ។`
                    : `The shared link for "${confirmDeleteItem.recipientName}" will stop working permanently.`}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(deletingSlug)}
                onClick={() => setConfirmDeleteItem(null)}
                className="h-9 rounded-lg border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#344054] transition hover:bg-[#F7F8FA] disabled:opacity-50"
              >
                {isKm ? "បោះបង់" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={Boolean(deletingSlug)}
                onClick={handleConfirmDelete}
                className="h-9 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
              >
                {deletingSlug
                  ? isKm
                    ? "កំពុងលុប..."
                    : "Deleting..."
                  : isKm
                    ? "លុប"
                    : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Fallback Modal */}
      {shareItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShareItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#191919]">
                {isKm ? "ចែករំលែកសារជូនពរ" : "Share Greeting"}
              </h2>
              <button
                type="button"
                onClick={() => setShareItem(null)}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-full text-[#667085] hover:bg-[#F7F8FA]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] p-1.5">
              <input
                type="text"
                readOnly
                value={getShareUrl(shareItem)}
                className="min-w-0 flex-1 bg-transparent px-2 text-xs text-[#344054] outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopy(shareItem)}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-[#E52D43] px-3 text-xs font-semibold text-white"
              >
                <Copy size={12} />
                <span>{isKm ? "ចម្លង" : "Copy"}</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  getShareUrl(shareItem)
                )}&text=${encodeURIComponent(
                  `Happy New Year 2027, ${shareItem.recipientName}!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#229ED9] text-xs font-semibold text-white hover:bg-[#1D8CC2]"
              >
                <TelegramIcon className="h-4 w-4" />
                <span>Telegram</span>
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  getShareUrl(shareItem)
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#1877F2] text-xs font-semibold text-white hover:bg-[#166FE5]"
              >
                <Share2 size={13} />
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* QR Letter Modal */}
      {qrItem && (
        <GreetingQrLetterModal
          greeting={qrItem}
          url={getShareUrl(qrItem)}
          language={language}
          canSaveSharePreview
          onSharePreviewSaved={(saved) => {
            setWishes((prev) =>
              prev.map((w) =>
                w.slug === saved.slug
                  ? {
                      ...w,
                      ogImageUrl: saved.ogImageUrl,
                      ogIncludeQr: saved.ogIncludeQr,
                      ogIncludeExcerpt: saved.ogIncludeExcerpt,
                    }
                  : w
              )
            );
          }}
          onClose={() => setQrItem(null)}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-[#E5D2B0] bg-[#191919] px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default MyGreetingsPage;
