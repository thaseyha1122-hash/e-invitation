import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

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
  autoplay = true,
  accentColor = "#C6A66B",
  primaryColor = "#8F78A8",
}) {
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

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
      const duration = 900;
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
      const duration = 600;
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
    const pauseImmediately = () => {
      clearFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        setPlaying(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseImmediately();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", pauseImmediately);
    window.addEventListener("beforeunload", pauseImmediately);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", pauseImmediately);
      window.removeEventListener("beforeunload", pauseImmediately);
      clearFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [clearFade, musicUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!musicUrl || !audio || !autoplay) return undefined;

    userPausedRef.current = false;

    const tryPlay = () => {
      if (userPausedRef.current || !audio.paused) return;
      audio
        .play()
        .then(() => {
          setPlaying(true);
          fadeIn(audio);
        })
        .catch(() => {
          setPlaying(false);
        });
    };

    // 1. Attempt immediate autoplay on load
    tryPlay();

    // 2. If browser blocked autoplay, start automatically on the first tap/click/key anywhere
    const handleFirstInteraction = () => {
      if (userPausedRef.current) return;
      if (audio.paused) {
        tryPlay();
      }
      if (!audio.paused) {
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });

    return () => {
      cleanup();
    };
  }, [musicUrl, autoplay, fadeIn]);

  if (!musicUrl) return null;

  const togglePlay = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (playing || !audio.paused) {
      userPausedRef.current = true;
      setPlaying(false);
      fadeOutAndPause(audio);
    } else {
      userPausedRef.current = false;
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
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        autoPlay
        playsInline
        preload="auto"
      />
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
