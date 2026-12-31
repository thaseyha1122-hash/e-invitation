import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2, QrCode, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import brandLogo from "../assets/logo/second-logo.png";
import FireworksCanvas from "../components/newyear/FireworksCanvas";
import FloatingCheersButton from "../components/newyear/FloatingCheersButton";
import FloatingFireworksButton from "../components/newyear/FloatingFireworksButton";
import GreetingQrLetterModal from "../components/newyear/GreetingQrLetterModal";
import NewYearCelebrationWebsite from "../components/newyear/NewYearCelebrationWebsite";
import { getNewYearTemplateById } from "../config/newYear2027";
import { apiRequest } from "../services/api";

function GreetingPublicPage() {
  const { slug } = useParams();
  const prefersReduced = useReducedMotion();

  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState(null);
  const [cachedTemplateId, setCachedTemplateId] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get("t");
      if (fromQuery) return fromQuery;
      return sessionStorage.getItem(`ny2027_tpl:${slug || ""}`) || "royal-gold";
    } catch {
      return "royal-gold";
    }
  });
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const [openingGift, setOpeningGift] = useState(false);
  const [countdownNum, setCountdownNum] = useState(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [fireworksCount, setFireworksCount] = useState(0);
  const [countdownBurst, setCountdownBurst] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const audioCtxRef = useRef(null);
  const chimeIntervalRef = useRef(null);
  const trackAudioRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const openTimerRef = useRef(null);
  const burstTimeoutRef = useRef([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest(`/greetings/${encodeURIComponent(slug || "")}`)
      .then((res) => {
        if (active) {
          setGreeting(res.data);
          if (res.data?.templateId) {
            setCachedTemplateId(res.data.templateId);
            try {
              sessionStorage.setItem(`ny2027_tpl:${slug || ""}`, res.data.templateId);
            } catch {
              // ignore storage errors
            }
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Greeting not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  // Keep browser tab title, canonical URL, and meta tags synced for SPA navigation
  useEffect(() => {
    const upsertMeta = (selector, attr, name, content) => {
      if (!content) return;
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const canonicalUrl = `${window.location.origin}/greeting/${encodeURIComponent(slug || "")}`;
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    if (error) {
      const notFoundTitle = "Greeting Not Found | Likhit Digital";
      document.title = notFoundTitle;
      upsertMeta('meta[name="description"]', "name", "description", "This New Year 2027 greeting link may be invalid or removed.");
      upsertMeta('meta[name="robots"]', "name", "robots", "noindex, nofollow");
      upsertMeta('meta[property="og:title"]', "property", "og:title", notFoundTitle);
      return;
    }

    if (!greeting) return;

    const isKm = greeting.language === "km";
    const titleHeadline = greeting.greetingTitle || (isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027");
    const pageTitle = isKm
      ? `${titleHeadline} — ជូនចំពោះ ${greeting.recipientName} ពី ${greeting.senderName} | Likhit Digital`
      : `${titleHeadline} for ${greeting.recipientName} from ${greeting.senderName} | Likhit Digital`;
    const desc = isKm
      ? `មានកាតជូនពរឆ្នាំថ្មី ២០២៧ ពិសេសពី ${greeting.senderName} សម្រាប់ ${greeting.recipientName}។ ចុចបើកដើម្បីទទួលសារជូនពរ!`
      : `A special New Year 2027 greeting card from ${greeting.senderName} for ${greeting.recipientName}. Tap to open!`;
    const firstMemoryUrl =
      Array.isArray(greeting.memories) && greeting.memories[0]?.url
        ? greeting.memories[0].url
        : "";
    const pickHttps = (val) => (val && /^https?:\/\//i.test(val) ? val : "");
    const imgUrl =
      pickHttps(greeting.ogImageUrl) ||
      pickHttps(greeting.photoUrl) ||
      pickHttps(firstMemoryUrl) ||
      pickHttps(greeting.customBgUrl) ||
      `${window.location.origin}/og-image.jpg`;

    document.title = pageTitle;
    upsertMeta('meta[name="description"]', "name", "description", desc);
    upsertMeta('meta[name="robots"]', "name", "robots", "index, follow");
    upsertMeta('meta[property="og:type"]', "property", "og:type", "website");
    upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", "Likhit Digital");
    upsertMeta('meta[property="og:title"]', "property", "og:title", pageTitle);
    upsertMeta('meta[property="og:description"]', "property", "og:description", desc);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:image"]', "property", "og:image", imgUrl);
    upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", pageTitle);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", desc);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", imgUrl);
  }, [greeting, error, slug]);

  useEffect(() => {
    return () => {
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
      if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      burstTimeoutRef.current.forEach((id) => window.clearTimeout(id));
      burstTimeoutRef.current = [];
      if (trackAudioRef.current) {
        trackAudioRef.current.pause();
        trackAudioRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playSoftChime = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.28;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.45);
    });
  };

  const startMusic = () => {
    if (musicPlaying) return;
    if (greeting?.musicUrl) {
      if (!trackAudioRef.current) {
        const audio = new Audio(greeting.musicUrl);
        audio.loop = true;
        audio.volume = 0.65;
        trackAudioRef.current = audio;
      }
      trackAudioRef.current
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => {
          playSoftChime();
          chimeIntervalRef.current = setInterval(playSoftChime, 4200);
          setMusicPlaying(true);
        });
    } else {
      playSoftChime();
      chimeIntervalRef.current = setInterval(playSoftChime, 4200);
      setMusicPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
      if (trackAudioRef.current) {
        trackAudioRef.current.pause();
      }
      setMusicPlaying(false);
    } else {
      startMusic();
    }
  };

  const triggerCountdownFireworks = (step) => {
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const patterns = {
      5: [
        { x: w * 0.22, y: h * 0.26, shape: "circle", big: true, delay: 0 },
        { x: w * 0.78, y: h * 0.24, shape: "palm", big: true, delay: 280 },
      ],
      4: [
        { x: w * 0.16, y: h * 0.34, shape: "palm", big: true, delay: 0 },
        { x: w * 0.82, y: h * 0.32, shape: "circle", big: true, delay: 260 },
      ],
      3: [
        { x: w * 0.5, y: h * 0.2, shape: "heart", big: true, delay: 0 },
        { x: w * 0.24, y: h * 0.38, shape: "circle", big: false, delay: 320 },
      ],
      2: [
        { x: w * 0.76, y: h * 0.26, shape: "palm", big: true, delay: 0 },
        { x: w * 0.26, y: h * 0.24, shape: "heart", big: true, delay: 240 },
      ],
      1: [
        { x: w * 0.5, y: h * 0.18, shape: "palm", big: true, delay: 0 },
        { x: w * 0.2, y: h * 0.28, shape: "circle", big: true, delay: 180 },
        { x: w * 0.8, y: h * 0.28, shape: "circle", big: true, delay: 320 },
      ],
    };

    const list = patterns[step] || patterns[5];
    list.forEach((b, idx) => {
      const tid = window.setTimeout(() => {
        setCountdownBurst({
          id: `${Date.now()}-${step}-${idx}`,
          x: b.x,
          y: b.y,
          shape: b.shape,
          big: b.big,
        });
      }, b.delay);
      burstTimeoutRef.current.push(tid);
    });
  };

  const finishCountdownAndReveal = () => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    burstTimeoutRef.current.forEach((id) => window.clearTimeout(id));
    burstTimeoutRef.current = [];
    setCountdownNum(null);
    setOpeningGift(false);
    setOpened(true);
    // Final welcome burst when the greeting card lands
    if (greeting?.fireworksEnabled !== false) {
      const w = window.innerWidth || 1024;
      const h = window.innerHeight || 768;
      setCountdownBurst({
        id: `reveal-${Date.now()}`,
        x: w * 0.5,
        y: h * 0.22,
        shape: "circle",
        big: true,
      });
    }
  };

  const handleOpen = () => {
    if (opened || openingGift || countdownNum !== null) return;

    // Trigger fireworks & optional music on explicit user click
    if (greeting?.fireworksEnabled !== false) {
      setFireworksCount((n) => n + 1);
    }
    if (greeting?.musicEnabled) {
      startMusic();
    }

    if (prefersReduced) {
      finishCountdownAndReveal();
      return;
    }

    // 1. Play gift-opening animation (~550ms)
    setOpeningGift(true);
    openTimerRef.current = window.setTimeout(() => {
      // 2. Start 5-second cinematic countdown with fireworks & celebration
      let current = 5;
      setCountdownNum(current);
      triggerCountdownFireworks(current);
      countdownTimerRef.current = window.setInterval(() => {
        current -= 1;
        if (current <= 0) {
          finishCountdownAndReveal();
        } else {
          setCountdownNum(current);
          triggerCountdownFireworks(current);
        }
      }, 1000);
    }, 550);
  };

  const fallbackTemplate = getNewYearTemplateById(cachedTemplateId);
  const fallbackTheme = fallbackTemplate.theme;
  const fallbackIsLight = fallbackTemplate.id === "fresh-beginning";

  if (loading) {
    return (
      <div
        className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 ${fallbackTheme.bg}`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${fallbackTheme.gradient}`}
        />
        {fallbackTemplate.backgroundImage && (
          <img
            src={fallbackTemplate.backgroundImage}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 h-full w-full object-cover object-center ${
              fallbackIsLight ? "opacity-45" : "opacity-30"
            }`}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{ background: fallbackTemplate.backgroundOverlay || "rgba(10,10,14,0.65)" }}
        />

        <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center">
          <div
            className={`relative w-full overflow-hidden rounded-3xl bg-gradient-to-br px-7 py-9 text-center shadow-[0_28px_72px_rgba(0,0,0,0.36)] backdrop-blur-md ${fallbackTheme.gradient}`}
            style={{ border: `1px solid ${fallbackTheme.border}`, color: fallbackTheme.text }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-2xl"
              style={{ border: `1px solid ${fallbackTheme.border}`, opacity: 0.45 }}
            />

            {/* Animated Emblem */}
            <div className="relative mx-auto flex size-20 items-center justify-center">
              {!prefersReduced && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.9, 1.32, 0.9], opacity: [0.45, 0.12, 0.45] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-0 rounded-full blur-md"
                  style={{ backgroundColor: fallbackTheme.accentSoft }}
                />
              )}
              <div
                className="relative grid size-16 place-items-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg"
                style={{
                  border: `1.5px solid ${fallbackTheme.border}`,
                }}
              >
                <img
                  src={brandLogo}
                  alt="Likhit Digital"
                  className={`h-full w-full object-contain ${prefersReduced ? "" : "animate-pulse"}`}
                />
              </div>
            </div>

            <p
              className="mt-4 text-[10px] font-semibold uppercase tracking-[0.26em] opacity-85"
              style={{ color: fallbackTheme.accent }}
            >
              Likhit Digital
            </p>

            {/* Subtle Card Content Skeleton */}
            <div className="mt-4 space-y-2.5">
              <div
                className="mx-auto h-5 w-44 animate-pulse rounded-full"
                style={{ backgroundColor: fallbackTheme.accentSoft }}
              />
              <div
                className="mx-auto h-3.5 w-32 animate-pulse rounded-full opacity-75"
                style={{ backgroundColor: fallbackTheme.accentSoft }}
              />
              <div
                className="mx-auto h-3 w-52 animate-pulse rounded-full opacity-55"
                style={{ backgroundColor: fallbackTheme.accentSoft }}
              />
            </div>

            {/* Smooth Progress Bar */}
            <div
              className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full"
              style={{
                backgroundColor: fallbackIsLight
                  ? "rgba(13,92,70,0.14)"
                  : "rgba(255,255,255,0.14)",
              }}
            >
              <motion.div
                aria-hidden="true"
                className="h-full w-2/5 rounded-full"
                style={{ backgroundColor: fallbackTheme.accent }}
                animate={prefersReduced ? undefined : { x: ["-100%", "260%"] }}
                transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>

            <p
              className="mt-4 text-xs font-medium tracking-wide"
              style={{ color: fallbackTheme.muted }}
            >
              កំពុងរៀបចំកាតជូនពររបស់អ្នក...
            </p>
            <p
              className="mt-0.5 text-[11px] opacity-75"
              style={{ color: fallbackTheme.muted }}
            >
              Preparing your greeting...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !greeting) {
    return (
      <div
        className={`relative flex min-h-screen flex-col items-center justify-center px-4 text-center ${fallbackTheme.bg}`}
        style={{ color: fallbackTheme.text }}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${fallbackTheme.gradient}`}
        />
        <div className="relative z-10 flex max-w-sm flex-col items-center">
          <Sparkles size={32} style={{ color: fallbackTheme.accent }} />
          <h1 className="mt-4 font-display text-2xl font-bold">Greeting Not Found</h1>
          <p className="mt-2 text-sm" style={{ color: fallbackTheme.muted }}>
            {error || "This New Year 2027 greeting link may be invalid or removed."}
          </p>
          <Link
            to="/new-year-2027"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold transition hover:brightness-105"
            style={{
              backgroundColor: fallbackTheme.accent,
              color: fallbackIsLight ? "#FFFFFF" : "#1D1316",
            }}
          >
            Create Your Own Free Greeting
          </Link>
        </div>
      </div>
    );
  }

  const template = getNewYearTemplateById(greeting.templateId);
  const { theme, animation = {} } = template;
  const isLight = template.id === "fresh-beginning";
  const giftColors = animation.giftColors || {
    primary: "#991B1B",
    primaryLid: "#B91C1C",
    secondary: "#D6B56D",
    secondaryLid: "#E5C982",
    ribbon: "#D6B56D",
  };
  const confettiPalette =
    Array.isArray(theme.confettiColors) && theme.confettiColors.length > 0
      ? theme.confettiColors
      : ["#D6B56D", "#F4E2B0", "#FFFFFF", "#C69C47"];
  const isKm = greeting.language === "km";
  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? template.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;
  const ctaTextColor = isLight ? "#FFFFFF" : "#1F1418";

  const celebrationConfetti = [
    { left: "6%", rotate: -22, delay: 0, dur: 2.8, w: 8, h: 16 },
    { left: "14%", rotate: 34, delay: 0.25, dur: 3.1, w: 7, h: 12 },
    { left: "24%", rotate: -40, delay: 0.55, dur: 2.9, w: 9, h: 14 },
    { left: "34%", rotate: 18, delay: 0.15, dur: 3.3, w: 6, h: 13 },
    { left: "44%", rotate: -15, delay: 0.7, dur: 2.7, w: 8, h: 15 },
    { left: "56%", rotate: 28, delay: 0.35, dur: 3.0, w: 7, h: 13 },
    { left: "66%", rotate: -32, delay: 0.1, dur: 2.85, w: 9, h: 14 },
    { left: "76%", rotate: 42, delay: 0.6, dur: 3.2, w: 6, h: 12 },
    { left: "86%", rotate: -24, delay: 0.2, dur: 2.95, w: 8, h: 15 },
    { left: "93%", rotate: 20, delay: 0.45, dur: 3.05, w: 7, h: 13 },
  ];

  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-x-clip px-4 py-10 sm:px-6 ${theme.bg}`}
    >
      {/* Background Artwork & Template-Matched Atmosphere on First Screen */}
      {!opened && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${theme.gradient}`}
          />
          {(greeting.customBgUrl || template.backgroundImage) && (
            <img
              src={greeting.customBgUrl || template.backgroundImage}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none fixed inset-0 h-full w-full object-cover object-center ${
                isLight ? "opacity-55" : "opacity-45"
              }`}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background:
                template.backgroundOverlay ||
                (isLight
                  ? "radial-gradient(circle at 50% 45%, rgba(255,252,245,0.45), rgba(236,245,240,0.72))"
                  : "radial-gradient(circle at 50% 35%, rgba(16,14,18,0.42), rgba(10,10,14,0.82))"),
            }}
          />
          {!prefersReduced &&
            [
              { left: "8%", top: "16%", size: 4, delay: 0 },
              { left: "22%", top: "28%", size: 3, delay: 0.7 },
              { left: "78%", top: "18%", size: 4, delay: 0.4 },
              { left: "90%", top: "32%", size: 3, delay: 1.1 },
              { left: "14%", top: "76%", size: 3, delay: 0.9 },
              { left: "84%", top: "78%", size: 4, delay: 0.2 },
            ].map((p, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                className="pointer-events-none fixed rounded-full"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                  backgroundColor: theme.accent,
                }}
                animate={{ y: [0, -14, 0], opacity: [0.22, 0.8, 0.22] }}
                transition={{
                  duration: 4 + idx * 0.45,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
        </>
      )}

      <div
        className={`pointer-events-none fixed inset-0 ${
          countdownNum !== null ? "z-[55]" : "z-0"
        }`}
      >
        <FireworksCanvas
          colors={confettiPalette}
          intensity={countdownNum !== null ? "normal" : opened ? "normal" : "subtle"}
          burstRequest={countdownBurst}
        />
      </div>

      {/* Interactive Fireworks & Optional Cheers Buttons */}
      {opened && greeting.cheersEnabled && (
        <FloatingCheersButton
          language={greeting.language}
          stackedAboveFireworks={greeting.fireworksEnabled !== false}
          showMuteToggle
        />
      )}
      {greeting.fireworksEnabled !== false && (
        <div className={opened ? "block" : "hidden"}>
          <FloatingFireworksButton
            language={greeting.language}
            externalTrigger={fireworksCount}
          />
        </div>
      )}

      {/* Top-Right Controls: QR Letter & Music */}
      {opened && (
        <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            aria-label={isKm ? "លិខិត QR" : "QR Letter"}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#D6B56D]"
          >
            <QrCode size={15} />
            <span className="hidden sm:inline">{isKm ? "QR ស្កេន" : "QR"}</span>
          </button>
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? (isKm ? "បិទសំឡេង" : "Pause music") : isKm ? "បើកសំឡេង" : "Play music"}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#D6B56D]"
          >
            {musicPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="hidden sm:inline">
              {musicPlaying ? (isKm ? "បើកសំឡេង" : "Sound On") : isKm ? "បិទសំឡេង" : "Sound Off"}
            </span>
          </button>
        </div>
      )}

      {showQrModal && (
        <GreetingQrLetterModal
          greeting={greeting}
          url={`${window.location.origin}/greeting/${encodeURIComponent(greeting.slug || slug || "")}`}
          language={greeting.language}
          onClose={() => setShowQrModal(false)}
        />
      )}

      {/* 5-Second Countdown Overlay with Template Theme, Fireworks & Celebration */}
      <AnimatePresence>
        {countdownNum !== null && (
          <motion.div
            key="public-5s-countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className={`fixed inset-0 z-[54] flex flex-col items-center justify-center overflow-hidden px-6 text-center backdrop-blur-sm ${
              isLight ? "bg-[#FFF9EF]/82" : "bg-[#09080E]/74"
            }`}
            role="status"
            aria-live="polite"
          >
            {/* Subtle template-tinted radial glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${theme.accentSoft}, transparent 62%)`,
              }}
            />

            {/* Falling Celebration Confetti */}
            {!prefersReduced && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {celebrationConfetti.map((c, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ y: "-10vh", x: 0, rotate: c.rotate, opacity: 0.95 }}
                    animate={{
                      y: "108vh",
                      x: idx % 2 === 0 ? 28 : -28,
                      rotate: c.rotate + (idx % 2 === 0 ? 260 : -260),
                      opacity: [0.95, 1, 0.35],
                    }}
                    transition={{
                      duration: c.dur,
                      delay: c.delay,
                      repeat: Infinity,
                      ease: "easeIn",
                    }}
                    className="absolute top-0 rounded-[2px]"
                    style={{
                      left: c.left,
                      width: c.w,
                      height: c.h,
                      backgroundColor: confettiPalette[idx % confettiPalette.length],
                    }}
                  />
                ))}
              </div>
            )}

            {/* Pulsing Festive Celebration Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-[56] mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeText,
                border: `1px solid ${theme.border}`,
                fontFamily: bodyFont,
              }}
            >
              <span aria-hidden="true">🎆</span>
              <span>{isKm ? "កំពុងអបអរសាទរឆ្នាំថ្មី ២០២៧" : "Celebrating New Year 2027"}</span>
              <span aria-hidden="true">🎉</span>
            </motion.div>

            {/* Countdown Ring & Number */}
            <div className="relative z-[56] flex size-40 items-center justify-center sm:size-48">
              <motion.span
                aria-hidden="true"
                key={`pulse-${countdownNum}`}
                initial={{ scale: 0.78, opacity: 0.6 }}
                animate={{ scale: 1.38, opacity: 0 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{ border: `2px solid ${theme.accent}` }}
              />
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={isLight ? "rgba(13,92,70,0.16)" : "rgba(255,248,235,0.16)"}
                  strokeWidth="3.5"
                />
                <motion.circle
                  key={`ring-${countdownNum}`}
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={326.7}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: 326.7 }}
                  transition={{ duration: 1, ease: "linear" }}
                />
              </svg>

              <AnimatePresence mode="wait">
                <motion.span
                  key={countdownNum}
                  initial={{ scale: 0.45, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-7xl font-extrabold leading-none sm:text-8xl"
                  style={{
                    color: theme.accent,
                    textShadow: isLight
                      ? "0 8px 24px rgba(13,92,70,0.22)"
                      : `0 0 32px ${theme.accentSoft}`,
                  }}
                >
                  {countdownNum}
                </motion.span>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={`msg-${countdownNum >= 4 ? "a" : countdownNum >= 2 ? "b" : "c"}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`relative z-[56] mt-6 max-w-sm ${
                  isKm ? "text-[17px] leading-[1.85]" : "text-base font-medium"
                }`}
                style={{ fontFamily: bodyFont, color: theme.text }}
              >
                {countdownNum >= 4
                  ? isKm
                    ? "ត្រៀមខ្លួនសម្រាប់អនុស្សាវរីយ៍ ២០២៦..."
                    : "Get ready for 2026 memories..."
                  : countdownNum >= 2
                    ? isKm
                      ? "គ្រប់ស្នាមញញឹម គ្រប់ពេលវេលា សុទ្ធតែមានតម្លៃ..."
                      : "Every smile, every moment is precious..."
                    : isKm
                      ? "សួស្តីឆ្នាំថ្មី ២០២៧! 🎉"
                      : "Welcome 2027! 🎉"}
              </motion.p>
            </AnimatePresence>

            <button
              type="button"
              onClick={finishCountdownAndReveal}
              className="relative z-[57] mt-7 rounded-full px-5 py-1.5 text-xs font-semibold backdrop-blur-sm transition hover:brightness-110"
              style={{
                border: `1px solid ${theme.border}`,
                backgroundColor: isLight ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.12)",
                color: theme.text,
              }}
            >
              {isKm ? "រំលង" : "Skip"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIRST SCREEN: Template-Matched Opening Experience */}
      {!opened ? (
        <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`relative w-full overflow-hidden rounded-3xl bg-gradient-to-br px-7 py-9 text-center shadow-[0_28px_72px_rgba(0,0,0,0.38)] backdrop-blur-md sm:px-9 sm:py-11 ${theme.gradient}`}
            style={{ border: `1px solid ${theme.border}`, color: theme.text }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-2xl"
              style={{ border: `1px solid ${theme.border}`, opacity: 0.55 }}
            />

            {/* Animated Template-Matched Gift Box */}
            <div className="relative mx-auto flex h-28 w-32 items-center justify-center">
              {!prefersReduced && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [0.92, 1.24, 0.92], opacity: [0.42, 0.12, 0.42] }}
                  transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute size-24 rounded-full blur-md"
                  style={{ backgroundColor: theme.accentSoft }}
                />
              )}

              {/* Sparkle burst on click */}
              {!prefersReduced && openingGift && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {[
                    { x: -46, y: -30 },
                    { x: 46, y: -30 },
                    { x: -58, y: 0 },
                    { x: 58, y: 0 },
                    { x: 0, y: -46 },
                    { x: -24, y: -38 },
                    { x: 24, y: -38 },
                  ].map((pt, i) => (
                    <motion.span
                      key={i}
                      className="absolute size-2 rounded-full"
                      style={{
                        backgroundColor: confettiPalette[i % confettiPalette.length],
                        boxShadow: `0 0 10px ${theme.accent}`,
                      }}
                      initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                      animate={{ x: pt.x, y: pt.y, scale: [0.6, 1.35, 0], opacity: [1, 0.95, 0] }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                    />
                  ))}
                </span>
              )}

              <motion.button
                type="button"
                onClick={handleOpen}
                aria-label={isKm ? "បើកកាតជូនពរ" : "Open greeting"}
                animate={
                  prefersReduced
                    ? undefined
                    : openingGift
                      ? { scale: [1, 1.12, 0.96] }
                      : { y: [0, -5, 0], rotate: [0, -4, 4, -3, 3, 0] }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : openingGift
                      ? { duration: 0.45 }
                      : { duration: 2.8, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" }
                }
                whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                className="relative cursor-pointer focus:outline-none"
              >
                <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-[0_14px_24px_rgba(0,0,0,0.34)]">
                  <rect x="20" y="52" width="80" height="54" rx="8" fill="#FFF8EE" />
                  <rect x="20" y="52" width="80" height="54" rx="8" fill="none" stroke={giftColors.ribbon} strokeWidth="2.5" />
                  <rect x="53" y="52" width="14" height="54" fill={giftColors.primary} />
                  <rect x="20" y="74" width="80" height="9" fill={giftColors.ribbon} fillOpacity="0.9" />
                  <motion.g
                    animate={
                      prefersReduced
                        ? undefined
                        : openingGift
                          ? { y: -28, rotate: -14, opacity: 0.2 }
                          : { y: 0, rotate: 0, opacity: 1 }
                    }
                    style={{ originX: "60px", originY: "42px" }}
                    transition={{ duration: 0.48, ease: "easeOut" }}
                  >
                    <rect x="14" y="34" width="92" height="20" rx="6" fill={giftColors.primaryLid} stroke={giftColors.ribbon} strokeWidth="2" />
                    <rect x="53" y="34" width="14" height="20" fill={giftColors.secondary} />
                    <path
                      d="M60 34 C44 12, 26 18, 34 32 C39 38, 52 36, 60 34 Z"
                      fill={giftColors.secondaryLid}
                      stroke={giftColors.ribbon}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M60 34 C76 12, 94 18, 86 32 C81 38, 68 36, 60 34 Z"
                      fill={giftColors.secondaryLid}
                      stroke={giftColors.ribbon}
                      strokeWidth="1.5"
                    />
                    <circle cx="60" cy="34" r="5.5" fill={giftColors.primary} stroke={giftColors.secondaryLid} strokeWidth="1.5" />
                  </motion.g>
                </svg>
              </motion.button>
            </div>

            {/* Main Headline */}
            <h1
              className={`mt-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.22)] ${
                isKm ? "text-2xl font-normal leading-[1.65] sm:text-[28px]" : "text-3xl font-semibold sm:text-4xl"
              }`}
              style={{ fontFamily: displayFont, color: theme.accent }}
            >
              {isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027"}
            </h1>

            <div className="my-3.5 flex items-center justify-center gap-2">
              <span className="h-px w-10" style={{ background: theme.divider }} />
              <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
              <span className="h-px w-10" style={{ background: theme.divider }} />
            </div>

            {/* Dynamic Recipient Name */}
            <p
              className="font-display text-2xl font-bold tracking-tight sm:text-[26px]"
              style={{ color: theme.text }}
            >
              {greeting.recipientName}
            </p>

            {/* Dynamic Sender Line */}
            <p
              className={`mt-1.5 ${isKm ? "text-[14.5px]" : "text-sm"}`}
              style={{ fontFamily: bodyFont, color: theme.muted }}
            >
              {isKm
                ? `សារពិសេសពី ${greeting.senderName}`
                : `A special message from ${greeting.senderName}`}
            </p>

            {/* Short Emotional Subtitle */}
            <p
              className={`mx-auto mt-3 max-w-xs opacity-85 ${
                isKm ? "text-[13.5px] leading-[1.8]" : "text-xs leading-relaxed"
              }`}
              style={{ fontFamily: bodyFont, color: theme.muted }}
            >
              {isKm
                ? "មានកាដូ និងអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតកំពុងរង់ចាំអ្នក បើកមើលឥឡូវនេះ។"
                : "A warm surprise and beautiful memories are waiting inside for you."}
            </p>

            {/* Main CTA */}
            <motion.button
              type="button"
              onClick={handleOpen}
              whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition hover:brightness-105"
              style={{
                backgroundColor: theme.accent,
                color: ctaTextColor,
                border: `1px solid ${theme.border}`,
              }}
            >
              <span aria-hidden="true">🎁</span>
              <span>{isKm ? "បើកកាតជូនពរ" : "Open Greeting"}</span>
            </motion.button>
          </motion.div>

          {/* Small Likhit Digital Branding */}
          <p
            className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] opacity-75"
            style={{ color: theme.muted }}
          >
            Likhit Digital
          </p>
        </div>
      ) : (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 flex w-full max-w-[580px] flex-col items-center gap-5"
        >
          <NewYearCelebrationWebsite
            templateId={greeting.templateId}
            greetingTitle={greeting.greetingTitle || ""}
            recipientName={greeting.recipientName}
            senderName={greeting.senderName}
            wishesHeadline={greeting.wishesHeadline || ""}
            message={greeting.message}
            language={greeting.language}
            relationship={greeting.relationship}
            textAlign={greeting.textAlign || "center"}
            photoUrl={greeting.photoUrl || ""}
            customBackgroundUrl={greeting.customBgUrl || ""}
            memoriesEnabled={Boolean(greeting.memoriesEnabled)}
            memories={Array.isArray(greeting.memories) ? greeting.memories : []}
            memoryLayout={greeting.memoryLayout || ""}
            countdownEnabled={greeting.countdownEnabled !== false}
            secretWishEnabled={greeting.secretWishEnabled !== false}
            secretWishMessage={greeting.secretWishMessage || ""}
            onTriggerFireworks={
              greeting.fireworksEnabled !== false
                ? () => setFireworksCount((n) => n + 1)
                : undefined
            }
          />

          <Link
            to="/new-year-2027"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D6B56D]/50 bg-[#101014]/80 px-6 text-xs font-bold text-[#E8CA82] backdrop-blur-md transition hover:bg-[#D6B56D] hover:text-[#101014]"
          >
            <Sparkles size={14} />
            <span>
              {isKm
                ? "បង្កើតកាតជូនពរឥតគិតថ្លៃផ្ទាល់ខ្លួន"
                : "Create Your Own Free Greeting"}
            </span>
          </Link>
        </motion.div>
      )}
    </div>
  );
}

export default GreetingPublicPage;
