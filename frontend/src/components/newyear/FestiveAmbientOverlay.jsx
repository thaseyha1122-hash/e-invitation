import { useEffect, useRef } from "react";

const PETAL_COLORS = [
  "rgba(220, 38, 38, 0.3)", // crimson
  "rgba(244, 151, 182, 0.42)", // soft blush rose
  "rgba(255, 255, 255, 0.45)", // crisp white petal
  "rgba(214, 181, 109, 0.38)", // champagne gold
];

const FIREWORK_COLORS = ["#DC2626", "#D6B56D", "#FDE68A", "#FFFFFF", "#F43F5E"];
const CONFETTI_COLORS = ["#D6B56D", "#FDE68A", "#E5E7EB", "#DC2626", "#FFFFFF"];

function FestiveAmbientOverlay({ celebrateCount = 0 }) {
  const canvasRef = useRef(null);
  const triggerRef = useRef(null);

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
    let lastBurst = 0;
    const isMobile = window.innerWidth < 768;
    const petalCount = isMobile ? 14 : 24;

    const petals = [];
    const sparks = [];
    const confetti = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createPetal = (randomY = false) => ({
      x: Math.random() * (width || window.innerWidth),
      y: randomY ? Math.random() * (height || window.innerHeight) : -18 - Math.random() * 40,
      size: 5 + Math.random() * 6,
      speedY: 0.45 + Math.random() * 0.7,
      drift: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    });

    const spawnFirework = (customX, customY, big = false) => {
      const x = customX ?? width * (0.1 + Math.random() * 0.8);
      const y = customY ?? height * (0.08 + Math.random() * 0.36);
      const count = big ? (isMobile ? 36 : 56) : isMobile ? 16 : 24;
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const secondary = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = big ? 1.8 + Math.random() * 4.2 : 0.8 + Math.random() * 1.9;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: big ? 0.009 + Math.random() * 0.008 : 0.008 + Math.random() * 0.008,
          size: big ? 2 + Math.random() * 2.4 : 1.4 + Math.random() * 1.8,
          color: i % 2 === 0 ? color : secondary,
        });
      }
    };

    const spawnConfettiShower = (amount = 85) => {
      for (let i = 0; i < amount; i += 1) {
        confetti.push({
          x: Math.random() * width,
          y: -20 - Math.random() * height * 0.35,
          w: 6 + Math.random() * 7,
          h: 3 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 2.2 + Math.random() * 3.1,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.16,
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.08 + Math.random() * 0.08,
          alpha: 1,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
    };

    // Expose celebratory burst launcher
    triggerRef.current = () => {
      const positions = [
        [width * 0.22, height * 0.28],
        [width * 0.5, height * 0.18],
        [width * 0.78, height * 0.26],
        [width * 0.36, height * 0.4],
        [width * 0.66, height * 0.38],
      ];
      positions.forEach(([px, py], idx) => {
        setTimeout(() => spawnFirework(px, py, true), idx * 180);
      });
      spawnConfettiShower(isMobile ? 65 : 110);
    };

    resize();
    for (let i = 0; i < petalCount; i += 1) {
      petals.push(createPetal(true));
    }
    window.addEventListener("resize", resize);

    const frame = (now) => {
      ctx.clearRect(0, 0, width, height);

      // Ambient drifting flower petals (ផ្កាធ្លាក់)
      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.y += p.speedY;
        p.phase += 0.015;
        p.x += Math.sin(p.phase) * p.drift;
        p.rotation += p.rotSpeed;

        if (p.y > height + 24) {
          petals[i] = createPetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Shiny celebration confetti ribbons (Gold / Silver / Crimson)
      for (let i = confetti.length - 1; i >= 0; i -= 1) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.025;
        c.vx *= 0.992;
        c.rotation += c.rotSpeed;
        c.tilt += c.tiltSpeed;
        if (c.y > height * 0.8) c.alpha -= 0.018;

        if (c.y > height + 30 || c.alpha <= 0) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * Math.abs(Math.cos(c.tilt)));
        ctx.restore();
      }

      // Occasional soft firework bursts (កាំជ្រួច)
      if (now - lastBurst > 2800) {
        spawnFirework();
        lastBurst = now;
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.022;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);

    return () => {
      triggerRef.current = null;
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    if (celebrateCount > 0 && triggerRef.current) {
      triggerRef.current();
    }
  }, [celebrateCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

export default FestiveAmbientOverlay;
