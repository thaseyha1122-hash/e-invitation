import { motion, useReducedMotion } from "framer-motion";
import { PartyPopper, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const FIREWORKS_AUDIO_SRC = "/audio/fireworks-celebration.wav";

const PALETTES = [
  ["#FDE68A", "#D6B56D", "#FFFFFF"], // Classic gold & white
  ["#EF4444", "#FCA5A5", "#FDE68A"], // Crimson & gold
  ["#FFFFFF", "#60A5FA", "#FDE68A"], // Starlight blue & gold
  ["#FB7185", "#FDE68A", "#FFFFFF"], // Rose champagne
  ["#34D399", "#FDE68A", "#FFFFFF"], // Emerald sparkle
];

const CELEBRATION_DURATION_MS = 5000;

// 5-second staggered fireworks show launched from bottom-left & bottom-right corners
// Mixes classic radial bursts, glowing hearts, and coconut-palm tree bursts
const BURST_SEQUENCE = [
  { delay: 0, flightMs: 320, startXRatio: 0.06, xRatio: 0.28, yRatio: 0.28, scale: 1.05, paletteIdx: 1, shape: "heart" },
  { delay: 520, flightMs: 300, startXRatio: 0.94, xRatio: 0.72, yRatio: 0.24, scale: 1.08, paletteIdx: 0, shape: "palm" },
  { delay: 1020, flightMs: 340, startXRatio: 0.08, xRatio: 0.5, yRatio: 0.2, scale: 1.18, paletteIdx: 3, shape: "heart" },
  { delay: 1550, flightMs: 280, startXRatio: 0.92, xRatio: 0.76, yRatio: 0.34, scale: 0.95, paletteIdx: 2, shape: "circle" },
  { delay: 2050, flightMs: 300, startXRatio: 0.05, xRatio: 0.24, yRatio: 0.3, scale: 1.12, paletteIdx: 0, shape: "palm" },
  { delay: 2550, flightMs: 320, startXRatio: 0.94, xRatio: 0.52, yRatio: 0.22, scale: 1.15, paletteIdx: 1, shape: "heart" },
  { delay: 3050, flightMs: 300, startXRatio: 0.06, xRatio: 0.34, yRatio: 0.24, scale: 1.02, paletteIdx: 0, shape: "circle" },
  { delay: 3500, flightMs: 290, startXRatio: 0.93, xRatio: 0.68, yRatio: 0.28, scale: 1.05, paletteIdx: 2, shape: "heart" },
  // Grand finale double burst: coconut palm + heart + center heart
  { delay: 4050, flightMs: 320, startXRatio: 0.06, xRatio: 0.3, yRatio: 0.21, scale: 1.18, paletteIdx: 0, shape: "palm" },
  { delay: 4180, flightMs: 320, startXRatio: 0.94, xRatio: 0.7, yRatio: 0.21, scale: 1.12, paletteIdx: 1, shape: "heart" },
  { delay: 4520, flightMs: 300, startXRatio: 0.08, xRatio: 0.5, yRatio: 0.18, scale: 1.24, paletteIdx: 3, shape: "heart" },
];

function FloatingFireworksButton({ language = "en", externalTrigger = 0 }) {
  const isKm = language === "km";
  const prefersReduced = useReducedMotion();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isCelebrating, setIsCelebrating] = useState(false);

  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const timersRef = useRef([]);
  const rafRef = useRef(0);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const loopActiveRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  const lastExternalRef = useRef(externalTrigger);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    loopActiveRef.current = false;
    rocketsRef.current = [];
    sparksRef.current = [];

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.clearRect(0, 0, sizeRef.current.width, sizeRef.current.height);
    }
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    sizeRef.current = { width, height };
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Pre-create audio element without autoplaying or eager network fetch
    const audio = new Audio(FIREWORKS_AUDIO_SRC);
    audio.preload = "none";
    audio.volume = 0.65;
    audio.loop = true;
    audioRef.current = audio;

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      clearTimers();
      stopAnimation();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
        audioRef.current = null;
      }
    };
  }, [clearTimers, resizeCanvas, stopAnimation]);

  const spawnExplosion = useCallback((x, y, palette, scale = 1, shape = "circle") => {
    const isMobile = sizeRef.current.width < 768;
    const baseCount = isMobile ? 42 : 66;
    const count = Math.round(baseCount * scale);

    // Bright center flash particle
    sparksRef.current.push({
      x,
      y,
      px: x,
      py: y,
      vx: 0,
      vy: 0,
      alpha: 0.9,
      decay: 0.08,
      size: (isMobile ? 22 : 30) * scale,
      color: shape === "heart" ? "#FDA4AF" : "#FFFFFF",
      isFlash: true,
      twinkle: false,
    });

    if (shape === "palm") {
      // Coconut / Palm tree firework: arched drooping fronds + golden trunk
      const frondCount = isMobile ? 7 : 9;
      const frondAngles = Array.from({ length: frondCount }, (_, i) => {
        // Fan upward & outward symmetrically like palm leaves
        const spread = Math.PI * 1.15;
        return -Math.PI / 2 - spread / 2 + (spread * i) / (frondCount - 1);
      });
      const sparksPerFrond = isMobile ? 5 : 7;

      // Subtle glowing golden trunk sparks dropping beneath the crown
      const trunkCount = isMobile ? 7 : 10;
      for (let t = 1; t <= trunkCount; t += 1) {
        sparksRef.current.push({
          x: x + (Math.random() - 0.5) * 3,
          y: y + t * 4,
          px: x,
          py: y,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.9 + t * 0.18,
          alpha: 0.95,
          decay: 0.014,
          size: (2.2 + Math.random() * 0.8) * (isMobile ? 0.9 : 1),
          color: t % 2 === 0 ? "#D6B56D" : "#FDE68A",
          isFlash: false,
          twinkle: true,
        });
      }

      // Arching coconut tree fronds with heavy drooping gravity feel
      frondAngles.forEach((baseAngle) => {
        for (let s = 1; s <= sparksPerFrond; s += 1) {
          const frac = s / sparksPerFrond;
          const speed = (2.0 + frac * 4.4) * scale * (isMobile ? 0.82 : 1);
          const angle = baseAngle + (Math.random() - 0.5) * 0.08;
          const color =
            s === sparksPerFrond
              ? "#FFFFFF"
              : s >= sparksPerFrond - 2
                ? "#FDE68A"
                : "#D6B56D";

          sparksRef.current.push({
            x,
            y,
            px: x,
            py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.35,
            alpha: 1,
            decay: 0.0085 + (1 - frac) * 0.0045,
            size: (1.9 + frac * 1.4) * (isMobile ? 0.9 : 1),
            color,
            isFlash: false,
            twinkle: s >= sparksPerFrond - 1,
          });
        }
      });
      return;
    }

    if (shape === "heart") {
      // Crisp parametric heart firework burst
      const heartPalette = ["#FB7185", "#EF4444", "#FDE68A", "#FFFFFF"];
      const heartScale = (isMobile ? 0.2 : 0.27) * scale;
      for (let i = 0; i < count; i += 1) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const jitter = 0.94 + Math.random() * 0.12;
        const color = heartPalette[i % heartPalette.length];

        sparksRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: hx * heartScale * jitter,
          vy: hy * heartScale * jitter,
          alpha: 1,
          decay: 0.0095 + Math.random() * 0.0065,
          size: (2.0 + Math.random() * 1.4) * (isMobile ? 0.9 : 1),
          color,
          isFlash: false,
          twinkle: Math.random() < 0.4,
        });
      }
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const ringBias = i % 3 === 0 ? 0.55 : 1;
      const speed = (2.1 + Math.random() * 4.4) * ringBias * scale * (isMobile ? 0.85 : 1);
      const color = palette[i % palette.length];

      sparksRef.current.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.011,
        size: (1.7 + Math.random() * 1.9) * (isMobile ? 0.9 : 1),
        color,
        isFlash: false,
        twinkle: Math.random() < 0.35,
      });
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (loopActiveRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    loopActiveRef.current = true;

    const frame = (now) => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      // Update & draw ascending rockets
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        const progress = Math.min(1, (now - r.startTime) / r.flightMs);
        const eased = 1 - (1 - progress) * (1 - progress);
        const prevX = r.x;
        const prevY = r.y;

        r.x = r.startX + (r.targetX - r.startX) * eased;
        r.y = r.startY + (r.targetY - r.startY) * eased;

        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (progress >= 1) {
          spawnExplosion(r.targetX, r.targetY, r.palette, r.scale, r.shape);
          rockets.splice(i, 1);
        }
      }

      // Update & draw exploding sparks with smooth trails
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;

        if (!s.isFlash) {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.048; // gentle gravity
          s.vx *= 0.982; // air drag
          s.vy *= 0.982;
        }

        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        if (s.isFlash) {
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size);
          grad.addColorStop(0, `rgba(255,255,255,${Math.max(0, s.alpha * 0.85)})`);
          grad.addColorStop(0.45, `rgba(253,230,138,${Math.max(0, s.alpha * 0.45)})`);
          grad.addColorStop(1, "rgba(253,230,138,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const flicker = s.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);

        // Glowing trail line
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp spark head
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.7, s.size * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (rockets.length > 0 || sparks.length > 0) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        loopActiveRef.current = false;
        rafRef.current = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafRef.current = window.requestAnimationFrame(frame);
  }, [spawnExplosion]);

  const playSound = useCallback(() => {
    if (!soundEnabledRef.current || !audioRef.current) return;
    const audio = audioRef.current;
    // Prevent overlapping playback on rapid clicks
    audio.pause();
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay or interruption errors silently
      });
    }
  }, []);

  const launchCelebration = useCallback(() => {
    setIsCelebrating(true);
    clearTimers();

    // Sync sound effect across the full 5-second show (loops cleanly, then stops)
    playSound();

    const finishTimer = window.setTimeout(() => {
      setIsCelebrating(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }, CELEBRATION_DURATION_MS);
    timersRef.current.push(finishTimer);

    if (prefersReduced) {
      return;
    }

    resizeCanvas();
    const { width, height } = sizeRef.current;
    const isMobile = width < 768;

    BURST_SEQUENCE.forEach((shot, idx) => {
      // Slightly lighter cadence on narrow mobile screens for smooth FPS
      if (isMobile && (idx === 3 || idx === 6)) return;

      const timerId = window.setTimeout(() => {
        const jitterX = (Math.random() - 0.5) * 0.08;
        const jitterY = (Math.random() - 0.5) * 0.06;
        const palette = PALETTES[(shot.paletteIdx + Math.floor(Math.random() * 2)) % PALETTES.length];
        const startX = width * shot.startXRatio;
        const targetX = width * Math.min(0.9, Math.max(0.1, shot.xRatio + jitterX));
        const targetY = height * Math.min(0.45, Math.max(0.12, shot.yRatio + jitterY));

        // Add subtle corner launch boom flash at bottom-left / bottom-right
        sparksRef.current.push({
          x: startX,
          y: height - 10,
          px: startX,
          py: height - 10,
          vx: 0,
          vy: 0,
          alpha: 0.85,
          decay: 0.09,
          size: isMobile ? 22 : 34,
          color: palette[0],
          isFlash: true,
          twinkle: false,
        });

        rocketsRef.current.push({
          startX,
          startY: height + 4,
          x: startX,
          y: height + 4,
          targetX,
          targetY,
          startTime: performance.now(),
          flightMs: shot.flightMs,
          palette,
          color: palette[0],
          scale: shot.scale,
          shape: shot.shape || "circle",
        });
        ensureLoop();
      }, shot.delay);
      timersRef.current.push(timerId);
    });
  }, [clearTimers, ensureLoop, playSound, prefersReduced, resizeCanvas]);

  // Allow hero "Fireworks" button (or any parent trigger) to fire the same celebration
  useEffect(() => {
    if (externalTrigger > lastExternalRef.current) {
      lastExternalRef.current = externalTrigger;
      launchCelebration();
    }
  }, [externalTrigger, launchCelebration]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return next;
    });
  };

  const tooltipText = isKm ? "អបអរសាទរជាមួយកាំជ្រួច!" : "Celebrate with Fireworks!";
  const soundLabel = soundEnabled
    ? isKm
      ? "បិទសំឡេងកាំជ្រួច"
      : "Mute fireworks sound"
    : isKm
      ? "បើកសំឡេងកាំជ្រួច"
      : "Enable fireworks sound";

  return (
    <>
      {/* Dedicated temporary fireworks celebration canvas — never blocks scrolling/clicks */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] h-full w-full"
      />

      {/* Floating Bottom-Right Fireworks Control Cluster */}
      <div
        className="fixed right-4 z-[56] flex flex-col items-end gap-2 sm:right-6"
        style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        {/* Small Sound On/Off Toggle */}
        <motion.button
          type="button"
          onClick={toggleSound}
          aria-label={soundLabel}
          aria-pressed={soundEnabled}
          title={soundLabel}
          whileHover={prefersReduced ? undefined : { scale: 1.08 }}
          whileTap={prefersReduced ? undefined : { scale: 0.92 }}
          className={`grid size-8 place-items-center rounded-full border shadow-md backdrop-blur-sm transition ${
            soundEnabled
              ? "border-[#FECACA] bg-white/95 text-[#991B1B] hover:bg-[#FFF7F5]"
              : "border-[#E5E7EB] bg-white/90 text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          {soundEnabled ? <Volume2 size={15} strokeWidth={2.1} /> : <VolumeX size={15} strokeWidth={2.1} />}
        </motion.button>

        {/* Primary Floating Crimson Fireworks Button + Hover Tooltip */}
        <div className="group relative flex items-center">
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[#171717]/92 px-3.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:opacity-100 sm:inline-flex"
          >
            {tooltipText}
          </span>

          {/* Subtle ambient glow ring */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              animate={{ scale: isCelebrating ? [1, 1.45, 1] : [1, 1.18, 1], opacity: isCelebrating ? [0.65, 0, 0.35] : [0.42, 0.12, 0.42] }}
              transition={{ duration: isCelebrating ? 0.9 : 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#DC2626]"
            />
          )}

          <motion.button
            type="button"
            onClick={launchCelebration}
            aria-label={tooltipText}
            title={tooltipText}
            animate={
              prefersReduced
                ? undefined
                : isCelebrating
                  ? { y: [0, -6, 0], rotate: [0, -10, 10, 0] }
                  : { y: [0, -4, 0] }
            }
            transition={
              prefersReduced
                ? undefined
                : isCelebrating
                  ? { duration: 0.55, ease: "easeOut" }
                  : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
            }
            whileHover={prefersReduced ? undefined : { scale: 1.09 }}
            whileTap={prefersReduced ? undefined : { scale: 0.91 }}
            className="relative grid size-14 place-items-center rounded-full border-2 border-[#FDE68A]/70 bg-gradient-to-br from-[#E11D48] via-[#DC2626] to-[#991B1B] text-white shadow-[0_12px_28px_rgba(185,28,28,0.45),0_0_20px_rgba(253,230,138,0.28)] transition hover:border-[#FDE68A] hover:shadow-[0_14px_34px_rgba(185,28,28,0.58),0_0_26px_rgba(253,230,138,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:ring-offset-2 sm:size-[58px]"
          >
            <PartyPopper size={25} strokeWidth={2} className="drop-shadow-xs" />
          </motion.button>
        </div>
      </div>
    </>
  );
}

export default FloatingFireworksButton;
