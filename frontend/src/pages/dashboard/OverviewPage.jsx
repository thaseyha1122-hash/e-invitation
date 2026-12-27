import {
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
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useDashboard } from "../../contexts/DashboardContext";
import { getTemplateSampleMedia } from "../../utils/templateSampleMedia";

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

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });

  const publishedCount = events.filter((e) => e.status === "PUBLISHED").length;
  const totalGuestsAcrossEvents = events.reduce((sum, e) => sum + (e._count?.guests || 0), 0);
  const totalRsvpsAcrossEvents = events.reduce((sum, e) => sum + (e._count?.rsvps || 0), 0);

  const upcomingEvents = useMemo(() => {
    const now = Date.now();
    return events
      .filter((e) => e.status !== "ARCHIVED" && new Date(e.eventDate).getTime() >= now - 86400000)
      .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate));
  }, [events]);

  const nextUpcomingEvent = upcomingEvents[0] || null;

  useEffect(() => {
    if (!nextUpcomingEvent?.eventDate) return undefined;
    const targetMs = new Date(nextUpcomingEvent.eventDate).getTime();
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
            {t.welcomePrefix}, {user?.fullName?.split(" ")[0] || "Guest"}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {events[0] && (
            <button
              type="button"
              onClick={() => navigateToSection("guest-invitations")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-4 py-2.5 text-sm font-semibold text-[#191919] transition hover:border-[#EAECF0] hover:bg-[#F7F8FA]"
            >
              <Send size={15} className="text-[#E52D43]" />
              {t.guestInvitations}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCreateEvent(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E52D43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
          >
            <Plus size={16} />
            {t.newEvent}
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, iconClass }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-white p-4 sm:p-5"
          >
            <div>
              <p className="text-[13px] font-medium leading-snug text-[#667085] sm:text-sm">{label}</p>
              <p className="mt-1 font-display text-[28px] font-bold tracking-tight text-[#191919] sm:text-[34px]">
                {value}
              </p>
            </div>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconClass}`}>
              <Icon size={18} />
            </span>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Spotlight + Events */}
        <div className="space-y-6 lg:col-span-8">
          {/* Next Upcoming Celebration Spotlight */}
          {nextUpcomingEvent && (
            <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1 text-xs font-semibold text-[#E52D43]">
                    <Clock size={13} />
                    <span>
                      {language === "km" ? "កម្មវិធីបន្ទាប់" : "Next Celebration"}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold leading-snug text-[#191919] sm:text-2xl">
                    {nextUpcomingEvent.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#667085] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-[#E52D43]" />
                      {new Date(nextUpcomingEvent.eventDate).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-[#E52D43]" />
                      {nextUpcomingEvent.venueName || "Venue not set"}
                    </span>
                  </div>
                </div>

                {/* Compact Countdown */}
                <div className="flex items-center gap-2">
                  {[
                    { label: "D", value: countdown.days },
                    { label: "H", value: countdown.hours },
                    { label: "M", value: countdown.minutes },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-[52px] rounded-xl border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-center"
                    >
                      <p className="font-display text-lg font-bold text-[#191919]">
                        {String(unit.value).padStart(2, "0")}
                      </p>
                      <p className="text-[11px] font-semibold text-[#667085]">{unit.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F7F8FA] pt-4">
                <button
                  type="button"
                  onClick={() => openEventWorkspace(nextUpcomingEvent.id, "invitation")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E52D43] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#C91F35]"
                >
                  {t.manage}
                  <ArrowRight size={14} />
                </button>
                {nextUpcomingEvent.invitation?.isPublished &&
                  nextUpcomingEvent.invitation?.slug && (
                    <Link
                      to={`/i/${nextUpcomingEvent.invitation.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-4 py-2 text-[13px] font-semibold text-[#191919] transition hover:bg-[#F7F8FA]"
                    >
                      <Eye size={14} />
                      {t.preview}
                    </Link>
                  )}
              </div>
            </div>
          )}

          {/* Events List */}
          <div className="rounded-[12px] border border-[#EAECF0] bg-white">
            <div className="flex items-center justify-between border-b border-[#F7F8FA] px-5 py-4">
              <h2 className="text-base font-bold text-[#191919]">{t.celebrations}</h2>
              {events.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateToSection("events")}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#E52D43] hover:text-[#C91F35]"
                >
                  <span>{language === "km" ? "មើលទាំងអស់" : "View all"}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 animate-pulse rounded-xl bg-[#F7F8FA]" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="p-10 text-center">
                <span className="mx-auto grid size-11 place-items-center rounded-[12px] bg-[#FFF0F1] text-[#E52D43]">
                  <Sparkles size={20} />
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#191919]">{t.emptyTitle}</h3>
                <p className="mt-1 text-xs text-[#667085]">{t.emptySub}</p>
                <button
                  type="button"
                  onClick={() => setShowCreateEvent(true)}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#E52D43] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C91F35]"
                >
                  <Plus size={14} />
                  {t.newEvent}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#F7F8FA]">
                {recentEvents.map((ev) => {
                  const invUrl = ev.invitation?.slug
                    ? `${window.location.origin}/i/${ev.invitation.slug}`
                    : "";
                  const isLive = ev.status === "PUBLISHED";
                  const coverImg =
                    ev.invitation?.customDataJson?.coverImageUrl ||
                    ev.media?.find((m) => m.purpose === "COVER")?.url ||
                    getTemplateSampleMedia(ev.invitation?.template?.slug)?.cover ||
                    "";
                  return (
                    <div
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#F7F8FA]/60"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        {coverImg ? (
                          <img
                            src={coverImg}
                            alt={ev.title}
                            className="size-11 shrink-0 rounded-xl border border-[#EAECF0] object-cover"
                          />
                        ) : (
                          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] font-serif text-base font-bold text-[#E52D43]">
                            {(ev.hostNames || ev.title || "E").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-[15px] font-semibold text-[#191919]">
                              {ev.title}
                            </h3>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                isLive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-[#FFF0F1] text-[#E52D43]"
                              }`}
                            >
                              {isLive ? t.live : t.draft}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[13px] text-[#667085]">
                            {new Date(ev.eventDate).toLocaleDateString()} ·{" "}
                            {ev.venueName || "Venue not set"} · {ev._count?.guests || 0} guests ·{" "}
                            {ev._count?.rsvps || 0} RSVPs
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {invUrl && (
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(invUrl, ev.id)}
                            title="Copy public link"
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#EAECF0] hover:text-[#191919]"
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
                            className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] bg-white text-[#667085] transition hover:border-[#EAECF0] hover:text-[#191919]"
                          >
                            <Eye size={14} />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEventWorkspace(ev.id, "invitation")}
                          className="rounded-lg border border-[#EAECF0] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#191919] transition hover:border-[#E52D43] hover:bg-[#F7F8FA]"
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
        </div>

        {/* Right Column: Quick Actions + Recent Activity */}
        <div className="space-y-6 lg:col-span-4">
          {/* Quick Actions */}
          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#191919]">
              {language === "km" ? "សកម្មភាពរហ័ស" : "Quick Actions"}
            </h2>
            <div className="mt-3 space-y-2.5">
              {[
                {
                  title: language === "km" ? "បង្កើតកម្មវិធីថ្មី" : "Create New Event",
                  desc: language === "km" ? "កំណត់ឈ្មោះ កាលបរិច្ឆេទ និងទីតាំង" : "Title, date & venue",
                  icon: Plus,
                  onClick: () => setShowCreateEvent(true),
                },
                {
                  title: t.studio,
                  desc: language === "km" ? "កែសម្រួលគំរូ និងផ្សព្វផ្សាយ" : "Design & publish invite",
                  icon: Sparkles,
                  onClick: () => navigateToSection("studio"),
                },
                {
                  title: t.guestInvitations,
                  desc: language === "km" ? "ផ្ញើតំណភ្ជាប់ និង QR កូដ" : "Share links & QR codes",
                  icon: Send,
                  onClick: () => navigateToSection("guest-invitations"),
                },
              ].map(({ title, desc, icon: Icon, onClick }) => (
                <button
                  key={title}
                  type="button"
                  onClick={onClick}
                  className="flex w-full items-center justify-between rounded-xl border border-[#F7F8FA] bg-[#F7F8FA]/60 px-3.5 py-3 text-left transition hover:border-[#EAECF0] hover:bg-[#FFF0F1]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[#E52D43] shadow-2xs">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#191919]">{title}</p>
                      <p className="truncate text-xs text-[#667085]">{desc}</p>
                    </div>
                  </div>
                  <ArrowRight size={15} className="shrink-0 text-[#667085]" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#191919]">
                {language === "km" ? "សកម្មភាពថ្មីៗ" : "Recent Activity"}
              </h2>
              <span className="text-xs font-medium text-[#667085]">
                {activityFeed.length} {language === "km" ? "បច្ចុប្បន្នភាព" : "updates"}
              </span>
            </div>

            {activityFeed.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-[#667085]">
                {language === "km" ? "មិនទាន់មានសកម្មភាពថ្មីៗទេ។" : "No recent activity yet."}
              </p>
            ) : (
              <div className="mt-4 space-y-3.5">
                {activityFeed.slice(0, 6).map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-[#EAECF0]" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#191919]">{item.title}</p>
                      <p className="truncate text-xs text-[#667085]">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 text-xs text-[#667085]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewPage;
