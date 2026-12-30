import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  QrCode,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import brandLogo from "../assets/logo/second-logo.png";
import { TelegramIcon } from "../components/auth/TelegramSignInButton";
import { BAKONG_PAYMENT_ENABLED, MANUAL_PAYMENT_TELEGRAM_URL } from "../config/payments";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { apiRequest } from "../services/api";

function formatCountdown(secondsLeft) {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { language } = useLanguage();
  const isKm = language === "km";
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const upgradeSlug = (searchParams.get("upgrade") || "").toLowerCase();
  const planSlug = upgradeSlug ? "" : (searchParams.get("plan") || "celebration").toLowerCase();
  const isUpgradeMode = Boolean(upgradeSlug);
  const preselectedEventId = searchParams.get("eventId") || "";

  const [packages, setPackages] = useState([]);
  const [upgrades, setUpgrades] = useState([]);
  const [events, setEvents] = useState([]);
  const [providerConfig, setProviderConfig] = useState(null);
  const [selectedEventId, setSelectedEventId] = useState(preselectedEventId);

  const [loadingInit, setLoadingInit] = useState(true);
  const [creating, setCreating] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [payment, setPayment] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const qrWrapperRef = useRef(null);

  const handleDownloadQr = () => {
    const svgEl = qrWrapperRef.current?.querySelector("svg");
    if (!svgEl || !payment) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const img = new Image();
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const size = 640;
      const pad = 48;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size + 120;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#E1232E";
      ctx.fillRect(0, 0, canvas.width, 72);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("KHQR", canvas.width / 2, 47);
      ctx.drawImage(img, pad, 96, size - pad * 2, size - pad * 2);
      ctx.fillStyle = "#202124";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(displayAmount, canvas.width / 2, size + 84);
      URL.revokeObjectURL(url);
      const link = document.createElement("a");
      link.download = `${payment.referenceCode || "khqr-payment"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = url;
  };

  const selectedPackage = useMemo(() => {
    if (isUpgradeMode) {
      const up = upgrades.find((u) => u.slug === upgradeSlug);
      if (!up) return null;
      const effectivePrice =
        up.discountedPrice !== null && up.discountedPrice !== undefined ? up.discountedPrice : up.price;
      return {
        ...up,
        price: effectivePrice,
        features: [
          {
            id: "up-1",
            text: up.type ? `Category: ${String(up.type).replace(/_/g, " ")}` : "Individual Add-on",
            textKm: up.type ? `ប្រភេទ៖ ${String(up.type).replace(/_/g, " ")}` : "មុខងារបន្ថែមដាច់ដោយឡែក",
            included: true,
          },
          {
            id: "up-2",
            text: "Unlocked immediately after payment verification",
            textKm: "ដំណើរការភ្លាមៗបន្ទាប់ពីផ្ទៀងផ្ទាត់ការទូទាត់",
            included: true,
          },
        ],
      };
    }
    return packages.find((p) => p.slug === planSlug) || null;
  }, [isUpgradeMode, upgrades, upgradeSlug, packages, planSlug]);

  useEffect(() => {
    let active = true;
    setLoadingInit(true);
    Promise.all([
      apiRequest("/pricing/packages"),
      apiRequest("/pricing/upgrades").catch(() => ({ data: [] })),
      apiRequest("/events").catch(() => ({ data: [] })),
      apiRequest("/payments/config").catch(() => ({ data: null })),
    ])
      .then(([pkgRes, upRes, evRes, cfgRes]) => {
        if (!active) return;
        const pkgList = Array.isArray(pkgRes.data) ? pkgRes.data : [];
        setPackages(pkgList);
        setUpgrades(Array.isArray(upRes.data) ? upRes.data : []);
        const evList = Array.isArray(evRes.data) ? evRes.data : [];
        setEvents(evList);
        if (!preselectedEventId && evList.length === 1) {
          setSelectedEventId(evList[0].id);
        }
        setProviderConfig(cfgRes?.data || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load checkout details.");
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [preselectedEventId]);

  // Countdown timer for active KHQR
  useEffect(() => {
    if (!payment?.expiresAt || payment.displayStatus !== "PENDING") {
      setSecondsLeft(0);
      return undefined;
    }
    const update = () => {
      const diff = Math.floor((new Date(payment.expiresAt).getTime() - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, diff));
      if (diff <= 0) {
        setPayment((prev) => (prev ? { ...prev, displayStatus: "EXPIRED" } : prev));
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [payment?.expiresAt, payment?.displayStatus]);

  const handleGenerateQr = async () => {
    if (!BAKONG_PAYMENT_ENABLED || !selectedPackage) return;
    setCreating(true);
    setError("");
    setStatusMessage("");
    try {
      const res = await apiRequest("/payments/khqr/create", {
        method: "POST",
        body: JSON.stringify({
          ...(isUpgradeMode
            ? { upgradeSlug: selectedPackage.slug }
            : { packageSlug: selectedPackage.slug }),
          eventId: selectedEventId || null,
          currency: "USD",
        }),
      });
      setPayment(res.data);
      setStatusMessage(
        isKm
          ? "សូមស្កេន KHQR តាម ABA Mobile ឬកម្មវិធីធនាគារដើម្បីបង់ប្រាក់។"
          : "Scan the KHQR with ABA Mobile or any Bakong-supported banking app."
      );
    } catch (err) {
      setError(err.message || "Failed to generate KHQR payment.");
    } finally {
      setCreating(false);
    }
  };

  const handleVerifyPayment = useCallback(
    async (silent = false) => {
      if (!payment?.id || payment.displayStatus === "PAID" || payment.displayStatus === "EXPIRED") {
        return;
      }
      if (!silent) setVerifying(true);
      setError("");
      try {
        const res = await apiRequest(`/payments/${payment.id}/verify`, {
          method: "POST",
        });
        if (res.data) {
          setPayment(res.data);
          if (res.data.displayStatus === "PAID") {
            setStatusMessage(
              isKm
                ? "ការទូទាត់ជោគជ័យ! កញ្ចប់របស់អ្នកត្រូវបានដំណើរការហើយ។"
                : "Payment verified! Your package is now active."
            );
            if (refreshUser) refreshUser();
          } else if (res.verificationState === "NOT_CONFIGURED" && !silent) {
            setStatusMessage(res.message);
          } else if (res.data.displayStatus === "EXPIRED") {
            setStatusMessage(
              isKm
                ? "កូដ QR បានផុតកំណត់។ សូមបង្កើតការទូទាត់ថ្មី។"
                : "This QR code has expired. Please generate a new payment."
            );
          } else if (!silent) {
            setStatusMessage(
              isKm
                ? "កំពុងរង់ចាំការបញ្ជាក់ការទូទាត់ពី Bakong..."
                : "Still waiting for payment confirmation from Bakong..."
            );
          }
        }
      } catch (err) {
        if (!silent) setError(err.message || "Unable to verify payment right now.");
      } finally {
        if (!silent) setVerifying(false);
      }
    },
    [payment?.id, payment?.displayStatus, isKm, refreshUser]
  );

  // Automatic server-side polling while pending and live Bakong credentials are configured
  useEffect(() => {
    if (
      !payment?.id ||
      payment.displayStatus !== "PENDING" ||
      !providerConfig?.configured
    ) {
      return undefined;
    }
    const interval = setInterval(() => {
      handleVerifyPayment(true);
    }, 6000);
    return () => clearInterval(interval);
  }, [payment?.id, payment?.displayStatus, providerConfig?.configured, handleVerifyPayment]);

  const handleCancel = async () => {
    if (!payment?.id) return;
    setCancelling(true);
    setError("");
    try {
      const res = await apiRequest(`/payments/${payment.id}/cancel`, { method: "POST" });
      setPayment(res.data);
      setStatusMessage(isKm ? "ការទូទាត់ត្រូវបានបោះបង់។" : "Payment cancelled.");
    } catch (err) {
      setError(err.message || "Unable to cancel payment.");
    } finally {
      setCancelling(false);
    }
  };

  const displayAmount = useMemo(() => {
    if (payment) {
      return `$${Number(payment.amount).toFixed(2)}`;
    }
    if (!selectedPackage) return "$0.00";
    return `$${Number(selectedPackage.price || 0).toFixed(2)}`;
  }, [payment, selectedPackage]);

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-[#202124]">
      {/* Top Bar */}
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src={brandLogo} alt="Likhit Digital" className="size-9 rounded-md object-contain" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#202124]">
              LIKHiT <span className="text-[#C6283D]">Digital</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => navigate("/?view=public#pricing")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#202124] transition hover:border-[#C6283D] hover:text-[#C6283D]"
          >
            <ArrowLeft size={14} />
            <span>{isKm ? "ត្រឡប់ទៅកញ្ចប់តម្លៃ" : "Back to Pricing"}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {loadingInit ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#EAECF0] bg-white">
            <Loader2 size={28} className="animate-spin text-[#C6283D]" />
          </div>
        ) : !selectedPackage ? (
          <div className="rounded-2xl border border-[#EAECF0] bg-white p-10 text-center">
            <AlertCircle size={36} className="mx-auto text-[#C6283D]" />
            <h1 className="mt-3 font-display text-xl font-bold">
              {isKm ? "រកមិនឃើញកញ្ចប់ដែលអ្នកជ្រើសរើសទេ" : "Selected package not found"}
            </h1>
            <Link
              to="/?view=public#pricing"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#C6283D] px-5 text-sm font-semibold text-white hover:bg-[#A81E31]"
            >
              {isKm ? "មើលកញ្ចប់តម្លៃទាំងអស់" : "View All Packages"}
            </Link>
          </div>
        ) : !BAKONG_PAYMENT_ENABLED ? (
          <div className="mx-auto w-full max-w-md">
            <section className="space-y-5 rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] text-[#C6283D]">
                  <Clock size={20} />
                </span>
                <div>
                  <h1 className="font-display text-lg font-bold text-[#191919]">
                    {isKm ? "ការទូទាត់នឹងមកដល់ឆាប់ៗនេះ" : "Payment Coming Soon"}
                  </h1>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C6283D]">
                    {isKm ? "ការទូទាត់ដោយដៃតាម Telegram" : "Manual Payment via Telegram"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAECF0] bg-[#FAFAFB] px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    {isKm ? "កញ្ចប់ដែលបានជ្រើសរើស" : "Selected Package"}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold text-[#191919] sm:text-base">
                    {selectedPackage.name}
                  </p>
                </div>
                <p className="shrink-0 font-display text-2xl font-extrabold text-[#C6283D]">
                  {displayAmount}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#475467]">
                {isKm
                  ? "ការទូទាត់អនឡាញតាម Bakong មិនទាន់អាចប្រើប្រាស់បាននៅឡើយទេ។ សូមទាក់ទងក្រុមការងាររបស់យើងតាម Telegram ដើម្បីរៀបចំការទូទាត់ដោយផ្ទាល់។"
                  : "Bakong online payment is not available yet. Please contact our team on Telegram to arrange your payment manually."}
              </p>

              <div className="flex flex-col gap-2.5">
                <a
                  href={MANUAL_PAYMENT_TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(34,158,217,0.28)] transition hover:bg-[#1D8CC2]"
                >
                  <TelegramIcon className="h-[18px] w-[18px]" />
                  <span>{isKm ? "ទាក់ទងមកយើងតាម Telegram" : "Contact Us on Telegram"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => navigate("/?view=public#pricing")}
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#344054] transition hover:border-[#191919] hover:text-[#191919]"
                >
                  {isKm ? "ត្រឡប់ទៅកញ្ចប់តម្លៃ" : "Close"}
                </button>
              </div>
            </section>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-md">
            {/* Compact Centered QR Payment Card */}
            <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 text-center shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] pb-4 text-left">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C6283D]">
                    {isUpgradeMode
                      ? isKm
                        ? "មុខងារបន្ថែម"
                        : "Upgrade"
                      : isKm
                        ? "កញ្ចប់បង់ប្រាក់ម្តង"
                        : "One-time package"}
                  </p>
                  <h1 className="truncate font-display text-xl font-extrabold text-[#202124]">
                    {selectedPackage.name}
                  </h1>
                </div>
                <p className="shrink-0 font-display text-2xl font-extrabold text-[#C6283D]">
                  {displayAmount}
                </p>
              </div>

              {!providerConfig?.configured && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-left text-[11.5px] leading-snug text-amber-800">
                  <strong>{isKm ? "Sandbox:" : "Sandbox:"}</strong>{" "}
                  {isKm
                    ? "ត្រូវការ BAKONG_API_TOKEN និង BAKONG_ACCOUNT_ID ដើម្បីផ្ទៀងផ្ទាត់ផ្ទាល់។"
                    : "Set BAKONG_API_TOKEN & BAKONG_ACCOUNT_ID on backend for live verification."}
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              {!payment ? (
                <div className="pt-5">
                  {events.length > 0 && (
                    <div className="text-left">
                      <select
                        value={selectedEventId}
                        onChange={(e) => setSelectedEventId(e.target.value)}
                        aria-label={isKm ? "ភ្ជាប់ជាមួយកម្មវិធី" : "Link to event"}
                        className="h-11 w-full rounded-xl border border-[#D0D5DD] bg-white px-3 text-sm outline-none focus:border-[#C6283D]"
                      >
                        <option value="">
                          {isKm ? "— ភ្ជាប់កម្មវិធី (ជម្រើស) —" : "— Link to event (optional) —"}
                        </option>
                        {events.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleGenerateQr}
                    disabled={creating}
                    className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-6 text-sm font-bold text-white shadow-[0_6px_16px_rgba(198,40,61,0.28)] transition hover:bg-[#A81E31] disabled:opacity-60"
                  >
                    {creating ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
                    <span>
                      {creating
                        ? isKm
                          ? "កំពុងបង្កើត KHQR..."
                          : "Generating KHQR..."
                        : isKm
                          ? `បង្ហាញ KHQR (${displayAmount})`
                          : `Show KHQR (${displayAmount})`}
                    </span>
                  </button>
                </div>
              ) : payment.displayStatus === "PAID" ? (
                <div className="py-6">
                  <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-[#047857]">
                    <CheckCircle2 size={36} />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-[#047857]">
                    {isKm ? "ការទូទាត់ជោគជ័យ!" : "Payment Successful!"}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5F6368]">
                    {isKm
                      ? `${payment.packageName} ត្រូវបានដំណើរការហើយ។`
                      : `${payment.packageName} is now active.`}
                  </p>
                  <p className="mt-3 rounded-lg bg-[#FAFAFB] px-3 py-1.5 font-mono text-xs text-[#5F6368]">
                    Ref: {payment.referenceCode}
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                    <Link
                      to="/dashboard/events"
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-[#C6283D] px-6 text-sm font-semibold text-white hover:bg-[#A81E31]"
                    >
                      {isKm ? "ទៅកាន់កម្មវិធីរបស់ខ្ញុំ" : "Go to My Events"}
                    </Link>
                    <Link
                      to="/dashboard/payments"
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-[#D0D5DD] bg-white px-6 text-sm font-semibold text-[#202124] hover:bg-[#FAFAFB]"
                    >
                      {isKm ? "មើលបង្កាន់ដៃ" : "View Payment History"}
                    </Link>
                  </div>
                </div>
              ) : payment.displayStatus === "EXPIRED" || payment.displayStatus === "CANCELLED" ? (
                <div className="py-6">
                  <div className="mx-auto grid size-16 place-items-center rounded-full bg-rose-100 text-[#C6283D]">
                    <XCircle size={34} />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-[#202124]">
                    {payment.displayStatus === "EXPIRED"
                      ? isKm
                        ? "កូដ KHQR បានផុតកំណត់"
                        : "QR Code Expired"
                      : isKm
                        ? "ការទូទាត់ត្រូវបានបោះបង់"
                        : "Payment Cancelled"}
                  </h2>
                  <p className="mt-2 text-sm text-[#5F6368]">
                    {isKm
                      ? "សូមបង្កើតកូដ KHQR ថ្មីដើម្បីបន្តការទូទាត់។"
                      : "Please generate a new KHQR code to continue."}
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerateQr}
                    disabled={creating}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-6 text-sm font-semibold text-white hover:bg-[#A81E31]"
                  >
                    <RefreshCw size={15} />
                    <span>{isKm ? "បង្កើត KHQR ថ្មី" : "Generate New KHQR"}</span>
                  </button>
                </div>
              ) : (
                <div className="mx-auto mt-5 w-full max-w-[320px]">
                  {/* Authentic Bakong KHQR Standee Card */}
                  <div className="overflow-hidden rounded-[22px] border border-[#EAECF0] bg-white shadow-[0_14px_38px_rgba(16,24,40,0.10)]">
                    {/* Angled Crimson Header */}
                    <div className="relative bg-[#E1232E] px-6 py-4 text-center">
                      <span className="font-display text-lg font-black tracking-[0.22em] text-white">
                        KHQR
                      </span>
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-px right-0 h-5 w-10 bg-white"
                        style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                      />
                    </div>

                    {/* Merchant & Amount */}
                    <div className="px-6 pb-3 pt-4 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                          {providerConfig?.merchantName || "Likhit Digital"}
                        </p>
                        <span className="shrink-0 rounded bg-[#F2F4F7] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#475467]">
                          {payment.referenceCode}
                        </span>
                      </div>
                      <p className="mt-1 flex items-baseline gap-1.5 font-display text-3xl font-extrabold tracking-tight text-[#202124]">
                        <span>{Number(payment.amount).toFixed(2)}</span>
                        <span className="text-sm font-bold text-[#5F6368]">USD</span>
                      </p>
                    </div>

                    {/* Classic Dashed Divider */}
                    <div className="border-t-2 border-dashed border-[#E4E7EC]" />

                    {/* High-Contrast QR with Center Currency Emblem */}
                    <div className="flex flex-col items-center px-6 pb-6 pt-5">
                      <div
                        ref={qrWrapperRef}
                        className="relative inline-flex items-center justify-center rounded-2xl bg-white p-2"
                      >
                        <QRCodeSVG
                          value={payment.qrString}
                          size={212}
                          level="H"
                          includeMargin={false}
                        />
                        <div className="pointer-events-none absolute grid size-10 place-items-center rounded-full border-[3px] border-white bg-[#202124] text-sm font-black text-white shadow-sm">
                          $
                        </div>
                      </div>

                      <p className={`mt-3 text-[#5F6368] ${isKm ? "text-[13px]" : "text-xs"}`}>
                        {isKm
                          ? "ស្កេនតាម ABA Mobile ឬធនាគារ Bakong"
                          : "Scan with ABA Mobile or any Bakong app"}
                      </p>
                    </div>
                  </div>

                  {/* Timer Pill + Save QR */}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F1] px-3 py-1.5 text-xs font-semibold text-[#C6283D]">
                      <Clock size={13} />
                      <span className="font-mono">{formatCountdown(secondsLeft)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleDownloadQr}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D0D5DD] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition hover:border-[#202124]"
                    >
                      <Download size={13} />
                      <span>{isKm ? "រក្សាទុក QR" : "Save QR"}</span>
                    </button>
                  </div>

                  {statusMessage && (
                    <p className="mt-3 rounded-xl bg-[#FAFAFB] px-3 py-2 text-xs text-[#5F6368]">
                      {statusMessage}
                    </p>
                  )}

                  <div className="mt-4 space-y-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyPayment(false)}
                      disabled={verifying}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C6283D] px-4 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(198,40,61,0.28)] transition hover:bg-[#A81E31] disabled:opacity-60"
                    >
                      {verifying ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <RefreshCw size={15} />
                      )}
                      <span>
                        {verifying
                          ? isKm
                            ? "កំពុងផ្ទៀងផ្ទាត់..."
                            : "Verifying Payment..."
                          : isKm
                            ? "ពិនិត្យស្ថានភាពទូទាត់"
                            : "Check Payment Status"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#5F6368] transition hover:border-rose-300 hover:text-rose-600"
                    >
                      {isKm ? "បោះបង់ការទូទាត់" : "Cancel Payment"}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default CheckoutPage;
