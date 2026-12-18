import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FloralCorner, GoldFoilDivider } from "./TrifoldDecorations";

/**
 * 1. Scratch-to-Reveal Gold Foil Card for KHQR Gift Box.
 */
export function GoldFoilScratchCard({ children, hint, revealLabel }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#E8CD8C");
    grad.addColorStop(0.5, "#C6A66B");
    grad.addColorStop(1, "#9E7B3B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle shimmer diagonal stripes
    ctx.strokeStyle = "rgba(255, 248, 224, 0.25)";
    ctx.lineWidth = 2;
    for (let i = -rect.height; i < rect.width + rect.height; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - rect.height * 0.4, rect.height);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    if (!revealed) {
      paintFoil();
    }
  }, [revealed, paintFoil]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let transparent = 0;
      const step = 32;
      for (let i = 3; i < data.length; i += step) {
        if (data[i] < 40) transparent += 1;
      }
      const total = Math.ceil(data.length / step);
      if (transparent / total > 0.4) {
        setRevealed(true);
      }
    } catch {
      // Ignore security errors if any
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  return (
    <div className="relative mt-4 flex flex-col items-center">
      <div className="relative overflow-hidden rounded-xl border border-[#C6A66B]/60 bg-white/80 p-3 shadow-xs">
        {children}

        <AnimatePresence>
          {!revealed ? (
            <motion.div
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center"
            >
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  drawingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!drawingRef.current) return;
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  drawingRef.current = false;
                  checkProgress();
                }}
                className="h-full w-full cursor-crosshair touch-none"
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                <Sparkles size={20} className="text-[#FFF8E4] drop-shadow" />
                <p className="mt-1.5 text-xs font-semibold text-[#FFF8E4] drop-shadow">
                  {hint}
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-2 text-[11px] font-medium text-[#9E7B3B] underline underline-offset-2 hover:text-[#7D5E29] cursor-pointer"
        >
          {revealLabel}
        </button>
      ) : null}
    </div>
  );
}

/**
 * 2. Subtle slow-drifting golden fireflies after the wax seal opens.
 */
const FIREFLIES = [
  { id: "f1", left: "10%", top: "28%", size: 5, duration: 9, delay: 0 },
  { id: "f2", left: "26%", top: "55%", size: 4, duration: 11, delay: 1.2 },
  { id: "f3", left: "48%", top: "22%", size: 6, duration: 10, delay: 0.6 },
  { id: "f4", left: "68%", top: "64%", size: 5, duration: 12, delay: 2.0 },
  { id: "f5", left: "84%", top: "36%", size: 4, duration: 9.5, delay: 0.9 },
  { id: "f6", left: "91%", top: "74%", size: 5, duration: 13, delay: 1.7 },
  { id: "f7", left: "16%", top: "82%", size: 4, duration: 11.5, delay: 2.4 },
];

export function GoldenFireflies({ active = false }) {
  const prefersReduced = useReducedMotion();
  if (!active || prefersReduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {FIREFLIES.map((f) => (
        <motion.span
          key={f.id}
          style={{ left: f.left, top: f.top, width: f.size, height: f.size }}
          animate={{
            y: [0, -42, -16, 0],
            x: [0, 14, -10, 0],
            opacity: [0.15, 0.85, 0.35, 0.15],
            scale: [0.85, 1.35, 0.95, 0.85],
          }}
          transition={{
            duration: f.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: f.delay,
          }}
          className="absolute rounded-full bg-[#E6C98A] shadow-[0_0_12px_3px_rgba(198,166,107,0.65)]"
        />
      ))}
    </div>
  );
}

/**
 * 3. Tap-to-Pop Hearts & Gold Sparkles wherever the guest taps on the background.
 */
export function TapSparkleLayer({ active = false }) {
  const prefersReduced = useReducedMotion();
  const [pops, setPops] = useState([]);

  useEffect(() => {
    if (!active || prefersReduced) return undefined;
    const handlePointerDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (["input", "textarea", "select", "button", "a"].includes(tag)) return;
      const id = `${Date.now()}-${Math.random()}`;
      setPops((prev) => [...prev.slice(-8), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== id));
      }, 950);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [active, prefersReduced]);

  if (!active || prefersReduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {pops.map((p) => (
          <motion.div
            key={p.id}
            style={{ left: p.x, top: p.y }}
            initial={{ opacity: 1, scale: 0.5, y: 0 }}
            animate={{ opacity: 0, scale: 1.35, y: -38 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 select-none"
          >
            <span className="text-sm text-[#C6A66B] drop-shadow">✦</span>
            <span className="text-base">🌸</span>
            <span className="text-xs text-[#9E7B3B]">💛</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * 4. Floating Golden Wish Lanterns drifting across the screen when a wish is sent.
 */
export function FloatingWishLanterns({ lanterns = [] }) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced || lanterns.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <AnimatePresence>
        {lanterns.map((item) => (
          <motion.div
            key={item.id}
            style={{ left: `${item.left}%` }}
            initial={{ y: "92vh", opacity: 0, scale: 0.85 }}
            animate={{ y: "-18vh", opacity: [0, 1, 0.95, 0], scale: [0.85, 1.04, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 6.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute max-w-[240px] -translate-x-1/2 rounded-2xl border border-[#C6A66B]/80 bg-gradient-to-b from-[#FFF9EA] to-[#F5E6C4] px-4 py-2.5 text-center shadow-[0_8px_24px_rgba(198,166,107,0.45)]"
          >
            <span className="text-base">{item.sticker || "💛"}</span>
            <p className="mt-0.5 text-xs font-semibold text-[#9E7B3B] truncate">
              {item.guestName}
            </p>
            <p className="text-xs text-[#5C4A2D] line-clamp-2">{item.message}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * 5. Quick Couple Mini-Quiz ("តើអ្នកស្គាល់ពួកយើងប៉ុណ្ណា?").
 */
export function CoupleMiniQuiz({ title, subtitle, scoreLabel, correctText, wrongText, items = [], isKm = true }) {
  const [answers, setAnswers] = useState({});
  const prefersReduced = useReducedMotion();

  if (!Array.isArray(items) || items.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = items.reduce(
    (acc, item, idx) => (answers[idx] === item.answer ? acc + 1 : acc),
    0
  );

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-6 sm:p-10 shadow-xs"
    >
      <FloralCorner position="top-right" className="scale-75 origin-top-right" />
      <FloralCorner position="bottom-left" className="scale-75 origin-bottom-left" />

      <div className="text-center">
        <h2
          className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
          style={{
            fontFamily: isKm
              ? "'Moul', 'Noto Serif Khmer', serif"
              : "'Cormorant Garamond', Georgia, serif",
          }}
        >
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-[#5A6158]">{subtitle}</p>
        <GoldFoilDivider className="mt-3 mb-7" />
      </div>

      <div className="mx-auto max-w-lg space-y-5">
        {items.map((item, qIdx) => {
          const picked = answers[qIdx];
          const hasPicked = typeof picked === "number";
          const isRight = picked === item.answer;

          return (
            <div
              key={qIdx}
              className="rounded-xl border border-[#C6A66B]/45 bg-[#FAF6EE]/55 p-4 sm:p-5"
            >
              <p className="text-sm sm:text-base font-semibold text-[#5C4A2D]">
                {qIdx + 1}. {item.q}
              </p>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.options.map((opt, oIdx) => {
                  const isSelected = picked === oIdx;
                  const isAnswer = oIdx === item.answer;
                  let btnClass =
                    "border-[#C6A66B]/50 bg-white/80 text-[#5C4A2D] hover:bg-[#FAF6EE]";
                  if (hasPicked) {
                    if (isAnswer) {
                      btnClass = "border-emerald-600/60 bg-emerald-50 text-emerald-800 font-semibold";
                    } else if (isSelected) {
                      btnClass = "border-amber-600/50 bg-amber-50 text-amber-800";
                    } else {
                      btnClass = "border-[#C6A66B]/25 bg-white/40 text-[#5A6158]/70";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={hasPicked}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {hasPicked ? (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2.5 text-xs font-medium text-[#9E7B3B]"
                >
                  {isRight ? correctText : wrongText} — {item.note}
                </motion.p>
              ) : null}
            </div>
          );
        })}

        {answeredCount === items.length ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border border-[#C6A66B]/60 bg-[#FAF6EE]/80 px-4 py-3 text-center text-sm font-semibold text-[#9E7B3B]"
          >
            {scoreLabel}: {correctCount} / {items.length} ✨
          </motion.div>
        ) : null}
      </div>
    </motion.section>
  );
}
