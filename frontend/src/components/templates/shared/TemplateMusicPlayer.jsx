import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

const MUTE_STORAGE_KEY = "evora_music_muted";

function EqualizerBars({ playing, accentColor }) {
  const prefersReduced = useReducedMotion();
  const bars = [
    { delay: 0, idleH: 5 },
    { delay: 0.18, idleH: 9 },
    { delay: 0.34, idleH: 6 },
  ];

  return (
    <span className="inline-flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
      {bars.map((bar, idx) => (
        <motion.span
          key={idx}
          className="w-[2.5px] rounded-full"
          style={{ backgroundColor: accentColor }}
          animate={
            playing && !prefersReduced
              ? { height: ["4px", "14px", "6px", "12px", "4px"] }
              : { height: `${bar.idleH}px` }
          }
          transition={
            playing && !prefersReduced
              ? { duration: 0.9, repeat: Infinity, delay: bar.delay, ease: "easeInOut" }
              : { duration: 0.2 }
          }
        />
      ))}
    </span>
  );
}

function TemplateMusicPlayer({
  musicUrl,
  autoplay = false,
  opened = false,
  accentColor = "#C6A66B",
  primaryColor = "#8F78A8",
}) {
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const getIsMutedPref = () => {
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  };

  const saveMutedPref = (muted) => {
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // ignore storage errors
    }
  };

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeIn = useCallback(
    (audio) => {
      clearFade();
      audio.volume = 0;
      const start = performance.now();
      const duration = 1000;
      fadeTimerRef.current = setInterval(() => {
        const progress = Math.min(1, (performance.now() - start) / duration);
        audio.volume = progress;
        if (progress >= 1) clearFade();
      }, 40);
    },
    [clearFade]
  );

  const fadeOutAndPause = useCallback(
    (audio) => {
      clearFade();
      const startVol = audio.volume || 1;
      const start = performance.now();
      const duration = 1000;
      fadeTimerRef.current = setInterval(() => {
        const progress = Math.min(1, (performance.now() - start) / duration);
        audio.volume = Math.max(0, startVol * (1 - progress));
        if (progress >= 1) {
          clearFade();
          audio.pause();
        }
      }, 40);
    },
    [clearFade]
  );

  useEffect(() => {
    return () => clearFade();
  }, [clearFade]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!musicUrl || !opened || !autoplay || !audio || getIsMutedPref()) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeIn(audio);
      })
      .catch(() => setPlaying(false));
  }, [musicUrl, opened, autoplay, fadeIn]);

  if (!musicUrl) return null;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      setPlaying(false);
      saveMutedPref(true);
      fadeOutAndPause(audio);
    } else {
      saveMutedPref(false);
      audio
        .play()
        .then(() => {
          setPlaying(true);
          fadeIn(audio);
        })
        .catch(() => setPlaying(false));
    }
  };

  return (
    <>
      <audio ref={audioRef} src={musicUrl} loop preload="none" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause wedding music" : "Play wedding music"}
        className="fixed bottom-4 right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-sm transition hover:scale-105"
        style={{
          backgroundColor: primaryColor,
          borderColor: accentColor,
        }}
      >
        <EqualizerBars playing={playing} accentColor={accentColor} />
        <span>{playing ? "Playing" : "Music"}</span>
      </button>
    </>
  );
}

export default TemplateMusicPlayer;
