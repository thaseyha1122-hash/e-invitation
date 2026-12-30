import { Check, Copy, ExternalLink, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getNewYearTemplateById } from "../../config/newYear2027";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";

function MySavedWishesSection() {
  const { language } = useLanguage();
  const isKm = language === "km";

  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState("");
  const [deletingSlug, setDeletingSlug] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/greetings/mine")
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setWishes(res.data);
        }
      })
      .catch(() => {
        // Keep section hidden on error
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async (slug) => {
    const shareUrl = `${window.location.origin}/greeting/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(slug);
      window.setTimeout(() => setCopiedSlug(""), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDelete = async (slug) => {
    setDeletingSlug(slug);
    try {
      await apiRequest(`/greetings/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      setWishes((prev) => prev.filter((item) => item.slug !== slug));
    } catch {
      // keep item on failure
    } finally {
      setDeletingSlug("");
    }
  };

  if (loading || wishes.length === 0) return null;

  return (
    <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-[#FFF0F1] text-[#E52D43]">
            <Sparkles size={16} />
          </span>
          <div>
            <h2 className={`font-display font-bold text-[#191919] ${isKm ? "text-[16px]" : "text-sm"}`}>
              {isKm ? "សារជូនពរដែលបានរក្សាទុក" : "My Saved New Year Wishes"}
            </h2>
            <p className="text-[11px] text-[#667085]">
              {isKm
                ? "បើកមើល ចម្លងតំណភ្ជាប់ ឬលុបកាតជូនពរដែលអ្នកបានបង្កើត។"
                : "Open, copy share links, or delete your saved greetings."}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] font-bold text-[#344054]">
          {wishes.length}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {wishes.map((item) => {
          const tpl = getNewYearTemplateById(item.templateId);
          const copied = copiedSlug === item.slug;
          const dateLabel = item.createdAt
            ? new Date(item.createdAt).toLocaleDateString(isKm ? "km-KH" : "en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "";

          return (
            <div
              key={item.slug}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] p-3.5 transition hover:border-[#E52D43]/40 hover:bg-white"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate rounded-full bg-[#FFF0F1] px-2 py-0.5 text-[10px] font-bold text-[#E52D43]">
                    {isKm ? tpl.nameKm : tpl.name}
                  </span>
                  {dateLabel && (
                    <span className="shrink-0 text-[10px] text-[#667085]">{dateLabel}</span>
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-bold text-[#191919]">
                  {isKm ? `ជូន ${item.recipientName}` : `To ${item.recipientName}`}
                </p>
                <p className="truncate text-[11px] text-[#667085]">
                  {isKm ? `ពី ${item.senderName}` : `From ${item.senderName}`}
                  {item.memoriesCount > 0
                    ? ` · ${item.memoriesCount} ${isKm ? "រូបថត" : "photos"}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  to={`/greeting/${item.slug}`}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#C91F35]"
                >
                  <ExternalLink size={12} />
                  <span>{isKm ? "បើកមើល" : "Open"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleCopy(item.slug)}
                  aria-label={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                  title={isKm ? "ចម្លងតំណភ្ជាប់" : "Copy link"}
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-2.5 text-[11px] font-semibold text-[#344054] transition hover:border-[#191919]"
                >
                  {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                  <span className="hidden sm:inline">
                    {copied ? (isKm ? "បានចម្លង" : "Copied") : isKm ? "ចម្លង" : "Copy"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.slug)}
                  disabled={deletingSlug === item.slug}
                  aria-label={isKm ? "លុប" : "Delete"}
                  title={isKm ? "លុប" : "Delete"}
                  className="grid size-8 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default MySavedWishesSection;
