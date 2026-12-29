import {
  Activity,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Eye,
  Globe,
  Heart,
  MapPin,
  Plus,
  Send,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import KpiCard from "../../components/ui/KpiCard";
import { useAuth } from "../../contexts/AuthContext";
import { useDashboard } from "../../contexts/DashboardContext";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

function getActivityIcon(item) {
  const text = `${item?.type || ""} ${item?.title || ""}`.toLowerCase();
  if (text.includes("rsvp") || text.includes("heart")) return Heart;
  if (text.includes("guest") || text.includes("invite")) return UserPlus;
  if (text.includes("publish") || text.includes("live")) return Globe;
  if (text.includes("event")) return CalendarDays;
  return Activity;
}

function getEventCover(ev) {
  return (
    ev?.invitation?.customDataJson?.coverImageUrl ||
    ev?.media?.find((m) => m.purpose === "COVER")?.url ||
    getTemplateSampleMedia(ev?.invitation?.template?.slug)?.cover ||
    ""
  );
}

function getStatusMeta(status, t) {
  if (status === "PUBLISHED") {
    return { label: t.live, cls: "bg-emerald-600 text-white" };
  }
  if (status === "ARCHIVED") {
    return { label: "Archived", cls: "bg-slate-700 text-white" };
  }
  return { label: t.draft, cls: "bg-white/95 text-[#191919]" };
}

function OverviewPage() {
  const { user } = useAuth();
  const {
    t,
    language,
    events,
    activityFeed,
    loading,
    copiedSlug,
    setShowCreateEvent,
    navigateToSection,
    openEventWorkspace,
    handleCopyUrl,
  } = useDashboard();

  const [countdown, setCountdown] = useState(null);

  const publishedCount = useMemo(
    () => events.filter((e) => e.status === "PUBLISHED").length,
    [events]
  );
  const totalGuestsAcrossEvents = useMemo(
    () => events.reduce((sum, e) => sum + (e._count?.guests || 0), 0),
    [events]
  );
  const totalRsvpsAcrossEvents = useMemo(
    () => events.reduce((sum, e) => sum + (e._count?.rsvps || 0), 0),
    [events]
  );

  const nextUpcomingEvent = useMemo(() => {
    const now = Date.now();
    const eligible = events
      .filter((e) => {
        if (e.status === "ARCHIVED" || !e.eventDate) return false;
        const ms = new Date(e.eventDate).getTime();
        return Number.isFinite(ms) && ms >= now - 86400000;
      })
      .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
    return eligible[0] || null;
  }, [events]);

  useEffect(() => {
    if (!nextUpcomingEvent?.eventDate) {
      setCountdown(null);
      return undefined;
    }
    const targetMs = new Date(nextUpcomingEvent.eventDate).getTime();
    if (!Number.isFinite(targetMs)) {
      setCountdown(null);
      return undefined;
    }
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, [nextUpcomingEvent?.eventDate]);

  const stats = [
    {
      label: t.stats.totalEvents,
      value: events.length,
      icon: CalendarDays,
      iconClass: "bg-[#FFF0F1] text-[#E52D43]",
    },
    {
      label: t.stats.liveInvitations,
      value: publishedCount,
      icon: Globe,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: t.stats.eventGuests,
      value: totalGuestsAcrossEvents,
      icon: Users,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: t.stats.rsvpResponses,
      value: totalRsvpsAcrossEvents,
      icon: Heart,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  const recentEvents = events.slice(0, 4);
  const nextCover = nextUpcomingEvent ? getEventCover(nextUpcomingEvent) : "";
  const rawFirstName = user?.fullName?.trim().split(/\s+/)[0] || "Guest";
  const firstName = rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1);
  const todayLabel = new Date().toLocaleDateString(language === "km" ? "km-KH" : "en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      {/* 1. Welcome Header Card */}
      <section className="flex flex-col gap-4 rounded-xl border border-[#EAECF0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="hidden h-11 w-1 shrink-0 rounded-full bg-[#E52D43] sm:block"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E52D43]">
              {todayLabel}
            </p>
            <h1 className="mt-0.5 truncate text-xl font-bold tracking-[-0.02em] text-[#191919] sm:text-2xl">
              {language === "km" ? `សូមស្វាគមន៍, ${firstName}` : `Hello, ${firstName}`}
            </h1>
            <p className="mt-0.5 truncate text-xs text-[#667085]">
              {language === "km"
                ? "គ្រប់គ្រងកម្មវិធី និងពិនិត្យស្ថានភាពសំបុត្រអញ្ជើញរបស់អ្នកនៅទីនេះ។"
                : "Here is a quick overview of your upcoming celebrations and guests."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateToSection("guests")}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#EAECF0] bg-[#FAFAFB] px-3.5 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:bg-[#FFF0F1] hover:text-[#E52D43]"
          >
            <Send size={13} className="text-[#E52D43]" />
            {t.guestInvitations}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateEvent(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Plus size={14} />
            {t.newEvent}
          </button>
        </div>
      </section>

      {/* 2. Statistics Row */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {loading
          ? [1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[62px] animate-pulse rounded-xl border border-[#EAECF0] bg-white"
              />
            ))
          : stats.map(({ label, value, icon, iconClass }) => (
              <KpiCard key={label} label={label} value={value} icon={icon} iconClass={iconClass} />
            ))}
      </div>

      {/* Main Content Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Primary Column: Next Celebration + Your Celebrations */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* 3. Next Celebration */}
          {!loading && nextUpcomingEvent && (
            <section className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                {/* Thumbnail + Event Info (side-by-side even on mobile) */}
                <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-4">
                  {nextCover ? (
                    <img
                      src={nextCover}
                      alt={nextUpcomingEvent.title}
                      loading="lazy"
                      className="size-20 shrink-0 rounded-xl border border-[#EAECF0] object-cover sm:size-24"
                    />
                  ) : (
                    <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] font-display text-2xl font-bold text-[#E52D43] sm:size-24">
                      {(nextUpcomingEvent.hostNames || nextUpcomingEvent.title || "E")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#E52D43] sm:text-[11px]">
                      <Clock size={11} />
                      <span>{language === "km" ? "កម្មវិធីបន្ទាប់" : "Next Celebration"}</span>
                    </div>

                    <h2 className="truncate text-lg font-bold tracking-[-0.015em] text-[#191919] sm:text-xl">
                      {nextUpcomingEvent.title}
                    </h2>

                    <div className="flex flex-col gap-1 text-xs text-[#667085] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3.5">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <CalendarDays size={13} className="shrink-0 text-[#E52D43]" />
                        {new Date(nextUpcomingEvent.eventDate).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin size={13} className="shrink-0 text-[#E52D43]" />
                        {nextUpcomingEvent.venueName ||
                          (language === "km" ? "មិនទាន់កំណត់ទីតាំង" : "Venue not set yet")}
                      </span>
                    </div>

                    {/* Desktop/tablet inline actions */}
                    <div className="hidden flex-wrap items-center gap-2 pt-1.5 sm:flex">
                      <button
                        type="button"
                        onClick={() => openEventWorkspace(nextUpcomingEvent.id, "invitation")}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                      >
                        {t.manage}
                        <ArrowRight size={13} />
                      </button>
                      {nextUpcomingEvent.invitation?.isPublished &&
                        nextUpcomingEvent.invitation?.slug && (
                          <Link
                            to={`/i/${nextUpcomingEvent.invitation.slug}`}
                            target="_blank"
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                          >
                            <Eye size={13} />
                            {t.preview}
                          </Link>
                        )}
                    </div>
                  </div>
                </div>

                {/* Countdown (full-width 3-col grid on mobile, compact inline on desktop) */}
                {countdown && (
                  <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0 sm:items-center">
                    {[
                      { label: "Days", value: countdown.days },
                      { label: "Hrs", value: countdown.hours },
                      { label: "Min", value: countdown.minutes },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-2 text-center sm:min-w-[56px] sm:py-2.5"
                      >
                        <p className="font-display text-lg font-bold leading-tight tabular-nums text-[#191919]">
                          {String(unit.value).padStart(2, "0")}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#667085]">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Mobile full-width actions */}
                <div className="flex items-center gap-2 sm:hidden">
                  <button
                    type="button"
                    onClick={() => openEventWorkspace(nextUpcomingEvent.id, "invitation")}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                  >
                    {t.manage}
                    <ArrowRight size={13} />
                  </button>
                  {nextUpcomingEvent.invitation?.isPublished &&
                    nextUpcomingEvent.invitation?.slug && (
                      <Link
                        to={`/i/${nextUpcomingEvent.invitation.slug}`}
                        target="_blank"
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
                      >
                        <Eye size={13} />
                        {t.preview}
                      </Link>
                    )}
                </div>
              </div>
            </section>
          )}

          {/* 4. Your Celebrations Card Grid */}
          <section className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#EAECF0] bg-[#FAFAFB] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="h-4 w-1 shrink-0 rounded-full bg-[#E52D43]" aria-hidden="true" />
                <h2 className="truncate text-sm font-bold text-[#191919] sm:text-base">
                  {t.celebrations}
                </h2>
                <span className="inline-flex shrink-0 items-center rounded-full bg-[#FFF0F1] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#E52D43]">
                  {events.length}
                </span>
              </div>
              {events.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateToSection("events")}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#EAECF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                >
                  <span>{language === "km" ? "មើលទាំងអស់" : "View All"}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>

            <div>
            {loading ? (
              <div className="space-y-2.5 p-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-14 animate-pulse rounded-xl bg-[#F7F8FA]" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="p-10 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#FFF0F1] text-[#E52D43]">
                  <Sparkles size={22} />
                </span>
                <h3 className="mt-3 text-base font-bold text-[#191919]">{t.emptyTitle}</h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-[#667085]">{t.emptySub}</p>
                <button
                  type="button"
                  onClick={() => setShowCreateEvent(true)}
                  className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E52D43] px-5 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                >
                  <Plus size={15} />
                  {t.newEvent}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EAECF0]">
                {recentEvents.map((ev) => {
                  const invUrl = ev.invitation?.slug
                    ? `${window.location.origin}/i/${ev.invitation.slug}`
                    : "";
                  const coverImg = getEventCover(ev);
                  const statusMeta = getStatusMeta(ev.status, t);

                  return (
                    <div
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#FAFAFB] sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {coverImg ? (
                          <img
                            src={coverImg}
                            alt={ev.title}
                            loading="lazy"
                            className="size-11 shrink-0 rounded-lg border border-[#EAECF0] object-cover"
                          />
                        ) : (
                          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#FFF0F1] font-display text-sm font-bold text-[#E52D43]">
                            {(ev.hostNames || ev.title || "E").charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-sm font-semibold text-[#191919]">
                              {ev.title}
                            </h3>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                ev.status === "PUBLISHED"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : ev.status === "ARCHIVED"
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-[#FFF0F1] text-[#E52D43]"
                              }`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#667085]">
                            {ev.eventDate
                              ? new Date(ev.eventDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Date not set"}
                            {ev.venueName ? ` · ${ev.venueName}` : ""}
                            {` · ${ev._count?.guests || 0} guests · ${ev._count?.rsvps || 0} RSVPs`}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {invUrl && (
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(invUrl, ev.id)}
                            title="Copy invitation link"
                            aria-label={`Copy link for ${ev.title}`}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
                          >
                            {copiedSlug === ev.id ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        )}
                        {ev.invitation?.isPublished && ev.invitation?.slug && (
                          <Link
                            to={`/i/${ev.invitation.slug}`}
                            target="_blank"
                            title={t.preview}
                            aria-label={`Preview ${ev.title}`}
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#191919] transition hover:border-[#191919]"
                          >
                            <Eye size={14} />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEventWorkspace(ev.id, "invitation")}
                          className="inline-flex h-8 items-center rounded-lg border border-[#EAECF0] bg-white px-3 text-xs font-semibold text-[#191919] transition hover:border-[#E52D43] hover:text-[#E52D43]"
                        >
                          {t.manage}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            </div>
          </section>
        </div>

        {/* Secondary Column: Quick Actions + Recent Activity */}
        <div className="min-w-0 space-y-6 lg:col-span-4">
          {/* 5. Quick Actions */}
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h2 className="text-sm font-bold text-[#191919]">
              {language === "km" ? "សកម្មភាពរហ័ស" : "Quick Actions"}
            </h2>
            <div className="mt-3 space-y-2">
              {[
                {
                  title: language === "km" ? "បង្កើតកម្មវិធីថ្មី" : "Create New Event",
                  desc:
                    language === "km" ? "កំណត់ឈ្មោះ កាលបរិច្ឆេទ និងទីតាំង" : "Title, date & venue",
                  icon: Plus,
                  onClick: () => setShowCreateEvent(true),
                },
                {
                  title: t.studio,
                  desc:
                    language === "km" ? "កែសម្រួលគំរូ និងផ្សព្វផ្សាយ" : "Design & publish invite",
                  icon: Sparkles,
                  onClick: () => navigateToSection("invitation-studio"),
                },
                {
                  title: t.guestInvitations,
                  desc: language === "km" ? "ផ្ញើតំណភ្ជាប់ និង QR កូដ" : "Share links & QR codes",
                  icon: Send,
                  onClick: () => navigateToSection("guests"),
                },
              ].map(({ title, desc, icon: Icon, onClick }) => (
                <button
                  key={title}
                  type="button"
                  onClick={onClick}
                  className="group flex w-full items-center justify-between rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-3.5 py-3 text-left transition hover:border-[#E52D43]/40 hover:bg-[#FFF0F1]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[#E52D43] shadow-2xs ring-1 ring-[#EAECF0]">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#191919]">{title}</p>
                      <p className="truncate text-[11px] text-[#667085]">{desc}</p>
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className="shrink-0 text-[#667085] transition group-hover:translate-x-0.5 group-hover:text-[#E52D43]"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* 6. Recent Activity Timeline */}
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#191919]">
                {language === "km" ? "សកម្មភាពថ្មីៗ" : "Recent Activity"}
              </h2>
              <span className="rounded-full bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#667085]">
                {activityFeed.length}
              </span>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-10 animate-pulse rounded-lg bg-[#F7F8FA]" />
                ))}
              </div>
            ) : activityFeed.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#667085]">
                {language === "km" ? "មិនទាន់មានសកម្មភាពថ្មីៗទេ។" : "No recent activity yet."}
              </p>
            ) : (
              <div className="relative mt-4 space-y-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 left-3.5 top-2 w-px bg-[#EAECF0]"
                />
                {activityFeed.slice(0, 6).map((item) => {
                  const Icon = getActivityIcon(item);
                  return (
                    <div key={item.id} className="relative flex items-start gap-3">
                      <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border border-[#EAECF0] bg-white text-[#E52D43]">
                        <Icon size={12} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#191919]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[#667085]">{item.subtitle}</p>
                        <p className="mt-0.5 text-[10px] text-[#9CA3AF]">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })
                            : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default OverviewPage;
