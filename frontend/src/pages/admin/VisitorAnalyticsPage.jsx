import {
  Activity,
  Clock,
  CreditCard,
  Eye,
  Globe,
  Laptop,
  MapPin,
  RefreshCw,
  Repeat2,
  Settings2,
  Smartphone,
  Sparkles,
  Tablet,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import KpiCard from "../../components/ui/KpiCard";
import VisitorActivityTable from "../../components/admin/VisitorActivityTable";
import { apiRequest } from "../../services/api";

const PERIODS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

const SOURCE_META = {
  Facebook: { color: "#1D4ED8", label: "Facebook" },
  Telegram: { color: "#0E7490", label: "Telegram" },
  Google: { color: "#047857", label: "Google" },
  Direct: { color: "#BE123C", label: "Direct Traffic" },
  Other: { color: "#7E22CE", label: "Other Referrals" },
};

const DEVICE_META = {
  mobile: { icon: Smartphone, color: "#BE123C" },
  desktop: { icon: Laptop, color: "#1D4ED8" },
  tablet: { icon: Tablet, color: "#7E22CE" },
};

function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds || 0)));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function formatTimeAgo(iso) {
  if (!iso) return "just now";
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  return `${Math.floor(diffSec / 60)}m ago`;
}

function VisitorAnalyticsPage() {
  const [period, setPeriod] = useState("monthly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [gaId, setGaId] = useState("");
  const [savingGa, setSavingGa] = useState(false);
  const [configMsg, setConfigMsg] = useState("");
  const [configErr, setConfigErr] = useState("");

  const fetchAnalytics = useCallback(
    async (opts = { silent: false }) => {
      if (opts.silent) setRefreshing(true);
      else setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/admin/analytics/visitors?period=${period}`);
        setData(res.data || null);
      } catch (err) {
        setError(err.message || "Failed to load visitor analytics.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [period]
  );

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Auto-refresh live analytics every 30s
  useEffect(() => {
    const timer = window.setInterval(() => {
      fetchAnalytics({ silent: true });
    }, 30 * 1000);
    return () => window.clearInterval(timer);
  }, [fetchAnalytics]);

  const openConfigModal = async () => {
    setConfigMsg("");
    setConfigErr("");
    setShowConfigModal(true);
    try {
      const res = await apiRequest("/admin/analytics/config");
      setGaId(res.data?.gaMeasurementId || "");
    } catch {
      // Leave current state
    }
  };

  const handleSaveGaConfig = async (e) => {
    e.preventDefault();
    setSavingGa(true);
    setConfigMsg("");
    setConfigErr("");
    try {
      const res = await apiRequest("/admin/analytics/config", {
        method: "PUT",
        body: JSON.stringify({ gaMeasurementId: gaId.trim() }),
      });
      setGaId(res.data?.gaMeasurementId || "");
      setConfigMsg(res.message || "Saved successfully.");
    } catch (err) {
      setConfigErr(err.message || "Failed to save GA4 configuration.");
    } finally {
      setSavingGa(false);
    }
  };

  const overview = data?.overview || {
    totalVisitors: 0,
    todayVisitors: 0,
    uniqueVisitors: 0,
    totalPageViews: 0,
    avgSessionDurationSec: 0,
    returningVisitors: 0,
  };
  const series = data?.series || [];
  const maxTraffic = Math.max(1, ...series.map((s) => Math.max(s.visitors, s.pageViews)));
  const trafficSources = data?.trafficSources || [];
  const devices = data?.devices || [];
  const geography = data?.geography || [];
  const popularPages = data?.popularPages || [];
  const live = data?.live || { activeCount: 0, visitors: [] };
  const conversion = data?.conversion || {
    visits: 0,
    registrations: 0,
    invitationsCreated: 0,
    successfulPayments: 0,
    visitToRegistrationRate: 0,
    registrationToInvitationRate: 0,
    invitationToPaymentRate: 0,
  };

  const funnelSteps = [
    {
      label: "Unique Website Visits",
      value: conversion.visits,
      icon: Globe,
      color: "#1D4ED8",
      rate: null,
    },
    {
      label: "Customer Registrations",
      value: conversion.registrations,
      icon: UserPlus,
      color: "#7E22CE",
      rate: `${conversion.visitToRegistrationRate}% of visits`,
    },
    {
      label: "Invitations Created",
      value: conversion.invitationsCreated,
      icon: Sparkles,
      color: "#C2410C",
      rate: `${conversion.registrationToInvitationRate}% of registrations`,
    },
    {
      label: "Successful Payments",
      value: conversion.successfulPayments,
      icon: CreditCard,
      color: "#047857",
      rate: `${conversion.invitationToPaymentRate}% of invitations`,
    },
  ];

  const maxFunnel = Math.max(1, ...funnelSteps.map((s) => s.value));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#191919] sm:text-2xl">
            Website Visitor Analytics
          </h1>
          <p className="mt-0.5 text-xs text-[#667085] sm:text-sm">
            Real-time public traffic, browsing behavior, and business conversion funnel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#EAECF0] bg-white p-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  period === p.id
                    ? "bg-[#E52D43] text-white shadow-xs"
                    : "text-[#667085] hover:text-[#191919]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchAnalytics({ silent: true })}
            disabled={refreshing}
            title="Refresh analytics"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-3 text-xs font-semibold text-[#344054] transition hover:border-[#E52D43] hover:text-[#E52D43] disabled:opacity-60"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={openConfigModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#EAECF0] bg-white px-3 text-xs font-semibold text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
          >
            <Settings2 size={14} />
            <span>GA4 Setup</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchAnalytics()}
            className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* 6 Overview KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Visitors"
          value={loading ? "—" : overview.totalVisitors.toLocaleString()}
          icon={Users}
          bgColor="#BE123C"
        />
        <KpiCard
          label="Today's Visitors"
          value={loading ? "—" : overview.todayVisitors.toLocaleString()}
          icon={TrendingUp}
          bgColor="#1D4ED8"
        />
        <KpiCard
          label="Unique Visitors"
          value={loading ? "—" : overview.uniqueVisitors.toLocaleString()}
          icon={UserCheck}
          bgColor="#047857"
        />
        <KpiCard
          label="Total Page Views"
          value={loading ? "—" : overview.totalPageViews.toLocaleString()}
          icon={Eye}
          bgColor="#7E22CE"
        />
        <KpiCard
          label="Avg. Session"
          value={loading ? "—" : formatDuration(overview.avgSessionDurationSec)}
          icon={Clock}
          bgColor="#C2410C"
        />
        <KpiCard
          label="Returning"
          value={loading ? "—" : overview.returningVisitors.toLocaleString()}
          icon={Repeat2}
          bgColor="#334155"
        />
      </div>

      {/* Chart + Live Visitors */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        {/* Traffic Chart */}
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#191919]">Visitor Traffic Over Time</h2>
              <p className="text-xs text-[#667085]">
                Compare unique visitors and page views ({period}).
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#344054]">
                <span className="size-2.5 rounded-sm bg-[#BE123C]" />
                Page Views
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#344054]">
                <span className="size-2.5 rounded-sm bg-[#1D4ED8]" />
                Visitors
              </span>
            </div>
          </div>

          {loading ? (
            <div className="h-56 animate-pulse rounded-xl bg-[#F7F8FA]" />
          ) : overview.totalPageViews === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#EAECF0] bg-[#FAFAFB] text-center">
              <Activity size={24} className="text-[#98A2B3]" />
              <p className="mt-2 text-sm font-semibold text-[#191919]">No visitor data yet</p>
              <p className="mt-0.5 max-w-xs text-xs text-[#667085]">
                Visit public pages like Homepage or Templates to start recording real traffic.
              </p>
            </div>
          ) : (
            <div className="relative overflow-x-auto pb-2">
              <div className="flex h-56 min-w-[520px] items-end gap-1.5 px-1 pt-6">
                {series.map((point, idx) => {
                  const pvH = Math.max(
                    point.pageViews > 0 ? 6 : 2,
                    Math.round((point.pageViews / maxTraffic) * 100)
                  );
                  const visH = Math.max(
                    point.visitors > 0 ? 6 : 2,
                    Math.round((point.visitors / maxTraffic) * 100)
                  );
                  const showLabel =
                    series.length <= 12 || idx % Math.ceil(series.length / 8) === 0 || idx === series.length - 1;

                  return (
                    <div
                      key={`${point.label}-${idx}`}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="relative flex h-full flex-1 flex-col items-center justify-end"
                    >
                      {hoveredIdx === idx && (
                        <div className="pointer-events-none absolute -top-2 z-20 whitespace-nowrap rounded-lg bg-[#191919] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg">
                          <p className="font-bold">{point.label}</p>
                          <p>{point.pageViews} views · {point.visitors} visitors</p>
                        </div>
                      )}
                      <div className="flex h-44 w-full items-end justify-center gap-0.5">
                        <div
                          style={{ height: `${pvH}%` }}
                          className={`w-1/2 max-w-[14px] rounded-t transition-all ${
                            hoveredIdx === idx ? "bg-[#E52D43]" : "bg-[#BE123C]/85"
                          }`}
                        />
                        <div
                          style={{ height: `${visH}%` }}
                          className={`w-1/2 max-w-[14px] rounded-t transition-all ${
                            hoveredIdx === idx ? "bg-[#2563EB]" : "bg-[#1D4ED8]/80"
                          }`}
                        />
                      </div>
                      <span className="mt-1.5 h-4 text-[10px] font-medium text-[#667085]">
                        {showLabel ? point.label : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Live Visitors */}
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3.5">
            <div className="flex items-center gap-2">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
              <h2 className="text-base font-bold text-[#191919]">Live Visitors</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-emerald-700">
              {live.activeCount} active
            </span>
          </div>

          <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
            {live.visitors.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#667085]">
                No active visitors in the last 5 minutes.
              </div>
            ) : (
              live.visitors.map((v) => {
                const DevIcon = DEVICE_META[v.deviceType]?.icon || Laptop;
                return (
                  <div
                    key={v.sessionId}
                    className="flex items-center gap-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-3 py-2.5"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-[#BE123C] shadow-2xs ring-1 ring-[#EAECF0]">
                      <DevIcon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#191919]">
                        {v.pageLabel || v.currentPage}
                      </p>
                      <p className="truncate text-[11px] text-[#667085]">
                        {v.city || v.country
                          ? [v.city, v.country].filter(Boolean).join(", ")
                          : "Location unavailable"}{" "}
                        · {v.deviceType}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium text-[#98A2B3]">
                      {formatTimeAgo(v.lastSeenAt)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Traffic Sources + Device Analytics + Conversion Funnel */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Traffic Sources */}
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
          <h2 className="text-base font-bold text-[#191919]">Traffic Sources</h2>
          <p className="mt-0.5 text-xs text-[#667085]">Where public visitors come from.</p>
          <div className="mt-4 space-y-3">
            {trafficSources.map((src) => {
              const meta = SOURCE_META[src.name] || SOURCE_META.Other;
              return (
                <div key={src.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#344054]">{meta.label}</span>
                    <span className="tabular-nums text-[#667085]">
                      <strong className="text-[#191919]">{src.count}</strong> ({src.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <div
                      style={{
                        width: `${src.percentage}%`,
                        backgroundColor: meta.color,
                      }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Device Analytics */}
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
          <h2 className="text-base font-bold text-[#191919]">Device Analytics</h2>
          <p className="mt-0.5 text-xs text-[#667085]">Mobile, Desktop &amp; Tablet breakdown.</p>
          <div className="mt-4 space-y-3.5">
            {devices.map((dev) => {
              const meta = DEVICE_META[dev.key] || DEVICE_META.desktop;
              const DevIcon = meta.icon;
              return (
                <div
                  key={dev.key}
                  className="flex items-center gap-3 rounded-xl border border-[#EAECF0] p-3"
                >
                  <span
                    style={{ backgroundColor: `${meta.color}15`, color: meta.color }}
                    className="grid size-10 shrink-0 place-items-center rounded-xl"
                  >
                    <DevIcon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#191919]">{dev.name}</span>
                      <span className="font-bold tabular-nums text-[#191919]">
                        {dev.percentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F2F4F7]">
                      <div
                        style={{
                          width: `${dev.percentage}%`,
                          backgroundColor: meta.color,
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#667085]">
                      {dev.count.toLocaleString()} page views
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Conversion Funnel */}
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
          <h2 className="text-base font-bold text-[#191919]">Conversion Analytics</h2>
          <p className="mt-0.5 text-xs text-[#667085]">
            Real funnel from visits to paid orders.
          </p>
          <div className="mt-4 space-y-3">
            {funnelSteps.map((step) => {
              const StepIcon = step.icon;
              const widthPct = Math.max(step.value > 0 ? 8 : 0, Math.round((step.value / maxFunnel) * 100));
              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#344054]">
                      <StepIcon size={13} style={{ color: step.color }} />
                      {step.label}
                    </span>
                    <span className="font-bold tabular-nums text-[#191919]">
                      {step.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <div
                      style={{ width: `${widthPct}%`, backgroundColor: step.color }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                  {step.rate && (
                    <p className="text-right text-[10px] font-semibold text-[#667085]">
                      {step.rate}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Popular Pages + Geographic Analytics */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Popular Pages */}
        <section className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)] lg:col-span-7">
          <div className="border-b border-[#EAECF0] px-4 py-3.5 sm:px-5">
            <h2 className="text-base font-bold text-[#191919]">Popular Pages</h2>
            <p className="text-xs text-[#667085]">Most visited public website pages.</p>
          </div>
          {popularPages.length === 0 ? (
            <div className="px-5 py-12 text-center text-xs text-[#667085]">
              No page views recorded in this period yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                    <th className="px-4 py-3">Page</th>
                    <th className="px-4 py-3">Path</th>
                    <th className="px-4 py-3 text-right">Views</th>
                    <th className="px-4 py-3 text-right">Visitors</th>
                    <th className="px-4 py-3 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {popularPages.map((pg) => (
                    <tr key={`${pg.label}-${pg.path}`} className="hover:bg-[#F7F8FA]/60">
                      <td className="px-4 py-3 font-semibold text-[#191919]">{pg.label}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#667085]">{pg.path}</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-[#191919]">
                        {pg.views.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#667085]">
                        {pg.uniqueVisitors.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="rounded-full bg-[#FFF0F1] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#BE123C]">
                          {pg.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Geographic Analytics */}
        <section className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_2px_10px_rgba(16,24,40,0.03)] lg:col-span-5">
          <div className="border-b border-[#EAECF0] px-4 py-3.5 sm:px-5">
            <h2 className="text-base font-bold text-[#191919]">Geographic Analytics</h2>
            <p className="text-xs text-[#667085]">
              Visitors by country and city (from proxy/CDN geo headers).
            </p>
          </div>
          {geography.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <MapPin size={22} className="text-[#98A2B3]" />
              <p className="mt-2 text-xs font-semibold text-[#191919]">
                No geographic headers detected yet
              </p>
              <p className="mt-0.5 max-w-xs text-[11px] text-[#667085]">
                Country and city are automatically populated on production requests behind Vercel or Cloudflare.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EAECF0]">
              {geography.map((geo) => (
                <div
                  key={`${geo.country}-${geo.city}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#191919]">{geo.country}</p>
                    <p className="truncate text-[11px] text-[#667085]">{geo.city}</p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-bold text-[#191919]">{geo.count.toLocaleString()}</p>
                    <p className="text-[10px] text-[#667085]">{geo.percentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Visitor Activity Table (bottom of analytics page) */}
      <VisitorActivityTable />

      {/* Optional GA4 Configuration Modal */}
      {showConfigModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowConfigModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#191919]">
                  Google Analytics 4 Integration
                </h3>
                <p className="text-xs text-[#667085]">
                  Optional: forward public page views to your GA4 property.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#667085] hover:text-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveGaConfig} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  GA4 Measurement ID
                </label>
                <input
                  type="text"
                  value={gaId}
                  onChange={(e) => setGaId(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#EAECF0] px-3.5 font-mono text-sm uppercase outline-none focus:border-[#E52D43]"
                />
                <p className="mt-1 text-[11px] text-[#667085]">
                  Leave blank to use only built-in privacy-safe database analytics.
                </p>
              </div>

              {configErr && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {configErr}
                </p>
              )}
              {configMsg && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {configMsg}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="h-10 rounded-xl border border-[#EAECF0] px-4 text-xs font-semibold text-[#344054]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingGa}
                  className="h-10 rounded-xl bg-[#E52D43] px-5 text-xs font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {savingGa ? "Saving..." : "Save Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VisitorAnalyticsPage;
