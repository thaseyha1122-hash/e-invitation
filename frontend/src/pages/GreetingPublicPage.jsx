import { motion } from "framer-motion";
import { Loader2, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FireworksCanvas from "../components/newyear/FireworksCanvas";
import FloatingCheersButton from "../components/newyear/FloatingCheersButton";
import FloatingFireworksButton from "../components/newyear/FloatingFireworksButton";
import NewYearCelebrationWebsite from "../components/newyear/NewYearCelebrationWebsite";
import { getNewYearTemplateById } from "../config/newYear2027";
import { apiRequest } from "../services/api";

function GreetingPublicPage() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState(null);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [fireworksCount, setFireworksCount] = useState(0);
  const audioCtxRef = useRef(null);
  const chimeIntervalRef = useRef(null);
  const trackAudioRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest(`/greetings/${encodeURIComponent(slug || "")}`)
      .then((res) => {
        if (active) setGreeting(res.data);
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

  useEffect(() => {
    return () => {
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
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

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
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

  const toggleMusic = () => {
    if (musicPlaying) {
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
      if (trackAudioRef.current) {
        trackAudioRef.current.pause();
      }
      setMusicPlaying(false);
    } else if (greeting?.musicUrl) {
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

  const handleOpen = () => {
    setOpened(true);
    if (greeting?.musicEnabled) {
      toggleMusic();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101014] text-[#D6B56D]">
        <Loader2 size={28} className="animate-spin" />
        <p className="mt-3 text-xs font-semibold tracking-wider text-[#DDD5BF]">
          Loading your greeting...
        </p>
      </div>
    );
  }

  if (error || !greeting) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101014] px-4 text-center text-white">
        <Sparkles size={32} className="text-[#D6B56D]" />
        <h1 className="mt-4 font-display text-2xl font-bold">Greeting Not Found</h1>
        <p className="mt-2 max-w-sm text-sm text-[#BFB69D]">
          {error || "This New Year 2027 greeting link may be invalid or removed."}
        </p>
        <Link
          to="/new-year-2027"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#D6B56D] px-6 text-sm font-bold text-[#101014]"
        >
          Create Your Own Free Greeting
        </Link>
      </div>
    );
  }

  const template = getNewYearTemplateById(greeting.templateId);
  const isKm = greeting.language === "km";

  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-x-clip px-4 py-10 sm:px-6 ${template.theme.bg}`}
    >
      <FireworksCanvas colors={template.theme.confettiColors} intensity="normal" />

      {/* Optional Cheers & Fireworks Buttons */}
      {opened && greeting.cheersEnabled && (
        <FloatingCheersButton
          language={greeting.language}
          stackedAboveFireworks={greeting.fireworksEnabled !== false}
          showMuteToggle
        />
      )}
      {opened && greeting.fireworksEnabled !== false && (
        <FloatingFireworksButton
          language={greeting.language}
          externalTrigger={fireworksCount}
        />
      )}

      {/* Music Play / Pause Control */}
      {opened && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? (isKm ? "បិទសំឡេង" : "Pause music") : (isKm ? "បើកសំឡេង" : "Play music")}
          className="fixed right-4 top-4 z-30 inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#D6B56D]"
        >
          {musicPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span className="hidden sm:inline">
            {musicPlaying ? (isKm ? "បើកសំឡេង" : "Sound On") : isKm ? "បិទសំឡេង" : "Sound Off"}
          </span>
        </button>
      )}

      {!opened ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 w-full max-w-sm rounded-2xl border border-[#D6B56D]/40 bg-[#15151B]/90 p-8 text-center shadow-2xl backdrop-blur-sm"
        >
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#D6B56D]/15 text-[#D6B56D]">
            <Sparkles size={26} />
          </span>
          <p
            className={`mt-5 font-bold text-[#D6B56D] ${
              isKm ? "text-[14px]" : "text-[11px] uppercase tracking-[0.18em]"
            }`}
          >
            {isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027"}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            {isKm
              ? `សួស្តី ${greeting.recipientName}!`
              : `For ${greeting.recipientName}`}
          </h1>
          <p className="mt-2 text-xs text-[#BFB69D]">
            {isKm
              ? `អ្នកមានកាតជូនពរពិសេសពី ${greeting.senderName}`
              : `${greeting.senderName} sent you a special New Year greeting`}
          </p>
          <button
            type="button"
            onClick={handleOpen}
            className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D6B56D] px-6 text-sm font-bold text-[#101014] shadow-[0_8px_24px_rgba(214,181,109,0.3)] transition hover:bg-[#E5C982]"
          >
            <Sparkles size={16} />
            <span>{isKm ? "បើកកាតជូនពរ" : "Open Your Greeting"}</span>
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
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
