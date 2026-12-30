import { useEffect, useRef } from "react";

const DEFAULT_COLORS = ["#D6B56D", "#F4E2B0", "#FFFFFF", "#C69C47"];

function FireworksCanvas({
  colors = DEFAULT_COLORS,
  intensity = "normal",
  className = "",
  burstRequest = null,
}) {
  const canvasRef = useRef(null);
  const spawnAtRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = 0;
    let width = 0;
    let height = 0;
    const particles = [];
    const burstsPerCycle = intensity === "subtle" ? 1 : 2;
    const spawnIntervalMs = intensity === "subtle" ? 2100 : 1450;
    let lastSpawn = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = (customX, customY, shape = "circle", big = false) => {
      const x = typeof customX === "number" ? customX : width * (0.15 + Math.random() * 0.7);
      const y = typeof customY === "number" ? customY : height * (0.12 + Math.random() * 0.42);
      const isHeart = shape === "heart";
      const count = big ? (isHeart ? 42 : 44) : intensity === "subtle" ? 22 : 34;
      const color = isHeart
        ? "#FB7185"
        : colors[Math.floor(Math.random() * colors.length)] || "#D6B56D";

      if (shape === "palm") {
        // Coconut / Palm tree burst with arching golden fronds & subtle trunk
        const frondCount = 8;
        const spread = Math.PI * 1.15;
        for (let f = 0; f < frondCount; f += 1) {
          const baseAngle = -Math.PI / 2 - spread / 2 + (spread * f) / (frondCount - 1);
          for (let s = 1; s <= 5; s += 1) {
            const frac = s / 5;
            const speed = (1.6 + frac * 3.1) * (big ? 1.12 : 0.85);
            particles.push({
              x,
              y,
              vx: Math.cos(baseAngle) * speed,
              vy: Math.sin(baseAngle) * speed - 0.3,
              alpha: 1,
              decay: 0.01 + (1 - frac) * 0.005,
              size: 1.7 + frac * 1.3,
              color: s === 5 ? "#FFFFFF" : s >= 3 ? "#FDE68A" : "#D6B56D",
            });
          }
        }
        // Subtle trunk trail below the crown
        for (let t = 1; t <= 7; t += 1) {
          particles.push({
            x: x + (Math.random() - 0.5) * 2,
            y: y + t * 3.5,
            vx: (Math.random() - 0.5) * 0.2,
            vy: 0.7 + t * 0.14,
            alpha: 0.9,
            decay: 0.014,
            size: 2.0,
            color: t % 2 === 0 ? "#D6B56D" : "#FDE68A",
          });
        }
        return;
      }

      if (isHeart) {
        const heartColors = ["#FB7185", "#EF4444", "#FDE68A", "#FFFFFF"];
        const scale = big ? 0.24 : 0.16;
        for (let i = 0; i < count; i += 1) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          particles.push({
            x,
            y,
            vx: hx * scale * (0.94 + Math.random() * 0.12),
            vy: hy * scale * (0.94 + Math.random() * 0.12),
            alpha: 1,
            decay: 0.011 + Math.random() * 0.008,
            size: 1.8 + Math.random() * 1.5,
            color: heartColors[i % heartColors.length],
          });
        }
        return;
      }

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed =
          (big ? 1.8 + Math.random() * 3.4 : 1.1 + Math.random() * 2.2) *
          (intensity === "subtle" && !big ? 0.75 : 1);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: big ? 0.01 + Math.random() * 0.009 : 0.008 + Math.random() * 0.01,
          size: (big ? 1.8 : 1.5) + Math.random() * 2,
          color: big ? colors[i % colors.length] || color : color,
        });
      }
    };

    spawnAtRef.current = spawnBurst;

    resize();
    window.addEventListener("resize", resize);
    spawnBurst();

    const frame = (now) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastSpawn > spawnIntervalMs) {
        for (let i = 0; i < burstsPerCycle; i += 1) {
          if (Math.random() < 0.75) spawnBurst();
        }
        lastSpawn = now;
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.99;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);

    return () => {
      spawnAtRef.current = null;
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [colors, intensity]);

  useEffect(() => {
    if (burstRequest && spawnAtRef.current) {
      spawnAtRef.current(
        burstRequest.x,
        burstRequest.y,
        burstRequest.shape || "circle",
        Boolean(burstRequest.big)
      );
    }
  }, [burstRequest]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

export default FireworksCanvas;
