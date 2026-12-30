import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import FireworksCanvas from "./FireworksCanvas";

// Exact midnight January 1, 2027 in Asia/Phnom_Penh (UTC+7)
const TARGET_TIMESTAMP = new Date("2027-01-01T00:00:00+07:00").getTime();

function getTimeRemaining() {
  const diff = TARGET_TIMESTAMP - Date.now();
  if (diff <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    finished: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function CountdownUnit({ value, label, isKm, reduced }) {
  const formatted = String(value).padStart(2, "0");

  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#F0E1DD] bg-white px-3 py-5 shadow-[0_8px_24px_rgba(23,23,23,0.04)] sm:px-5 sm:py-7">
      {/* Subtle top crimson & gold accent line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#DC2626] via-[#D6B56D] to-[#DC2626]/40"
      />

      <div className="relative h-12 overflow-hidden sm:h-16">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={reduced ? false : { y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? undefined : { y: -18, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="block font-display text-4xl font-extrabold leading-[3rem] tabular-nums tracking-tight text-[#DC2626] sm:text-6xl sm:leading-[4rem]"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>

      <span
        className={`mt-1.5 font-semibold text-[#737373] ${
          isKm ? "text-[14.5px] leading-snug sm:text-[15.5px]" : "text-xs uppercase tracking-[0.14em]"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export function HeroCountdown({ isKm, reduced }) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining);

  useEffect(() => {
    if (timeLeft.finished) return undefined;
    const timer = setInterval(() => {
      const next = getTimeRemaining();
      setTimeLeft(next);
      if (next.finished) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft.finished]);

  if (timeLeft.finished) {
    return (
      <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-[#FDE68A]/50 bg-[#7F1D1D]/55 px-4 py-2.5 text-sm font-bold text-[#FDE68A] backdrop-blur-sm lg:mx-0">
        <Gift size={16} />
        <span>{isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧!" : "Happy New Year 2027!"}</span>
      </div>
    );
  }

  const units = [
    { key: "days", value: timeLeft.days, label: isKm ? "ថ្ងៃ" : "Days" },
    { key: "hours", value: timeLeft.hours, label: isKm ? "ម៉ោង" : "Hours" },
    { key: "minutes", value: timeLeft.minutes, label: isKm ? "នាទី" : "Mins" },
    { key: "seconds", value: timeLeft.seconds, label: isKm ? "វិនាទី" : "Secs" },
  ];

  return (
    <div
      aria-label={isKm ? "រាប់ថយក្រោយទៅឆ្នាំថ្មី ២០២៧" : "Countdown to 2027"}
      className="mx-auto mt-6 inline-grid grid-cols-4 gap-2 sm:gap-3 lg:mx-0"
    >
      {units.map((unit) => {
        const formatted = String(unit.value).padStart(2, "0");
        return (
          <div
            key={unit.key}
            className="flex min-w-[66px] flex-col items-center justify-center rounded-xl border border-[#FDE68A]/35 bg-[#5C0E0E]/55 px-2.5 py-2 shadow-[0_8px_20px_rgba(0,0,0,0.18)] backdrop-blur-sm sm:min-w-[78px] sm:px-3.5 sm:py-2.5"
          >
            <div className="relative h-7 overflow-hidden sm:h-9">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={formatted}
                  initial={reduced ? false : { y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduced ? undefined : { y: -10, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="block font-display text-2xl font-extrabold leading-7 tabular-nums text-[#FDE68A] sm:text-3xl sm:leading-9"
                >
                  {formatted}
                </motion.span>
              </AnimatePresence>
            </div>
            <span
              className={`mt-0.5 font-semibold text-white/85 ${
                isKm ? "text-[11px] leading-snug" : "text-[10px] uppercase tracking-[0.14em]"
              }`}
            >
              {unit.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function NewYearCountdownSection() {
  const { language } = useLanguage();
  const isKm = language === "km";
  const prefersReduced = useReducedMotion();

  const [timeLeft, setTimeLeft] = useState(getTimeRemaining);

  useEffect(() => {
    if (timeLeft.finished) return undefined;
    const timer = setInterval(() => {
      const next = getTimeRemaining();
      setTimeLeft(next);
      if (next.finished) {
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft.finished]);

  const units = [
    { key: "days", value: timeLeft.days, label: isKm ? "ថ្ងៃ" : "Days" },
    { key: "hours", value: timeLeft.hours, label: isKm ? "ម៉ោង" : "Hours" },
    { key: "minutes", value: timeLeft.minutes, label: isKm ? "នាទី" : "Minutes" },
    { key: "seconds", value: timeLeft.seconds, label: isKm ? "វិនាទី" : "Seconds" },
  ];

  const displaySerif = isKm
    ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

  return (
    <section
      aria-label={isKm ? "ការរាប់ថយក្រោយឆ្នាំថ្មី ២០២៧" : "New Year 2027 Countdown"}
      className="relative overflow-hidden border-b border-[#F0E1DD] bg-white py-14 sm:py-16"
    >
      {/* Subtle ambient fireworks — stronger when countdown reaches zero */}
      <FireworksCanvas
        colors={["#DC2626", "#D6B56D", "#991B1B", "#FDE68A"]}
        intensity={timeLeft.finished ? "normal" : "subtle"}
        className={timeLeft.finished ? "opacity-65" : "opacity-25"}
      />

      <div className="relative z-10 mx-auto max-w-[1040px] px-5 lg:px-8">
        <div className="text-center">
          <p
            className={`inline-flex items-center gap-2.5 font-semibold text-[#DC2626] ${
              isKm ? "text-[14px]" : "text-[11px] uppercase tracking-[0.18em]"
            }`}
          >
            <span className="h-[2px] w-5 bg-[#D6B56D]" aria-hidden="true" />
            <span>
              {isKm ? "ម៉ោងនៅកម្ពុជា (UTC+7)" : "Cambodia Time · Asia/Phnom_Penh"}
            </span>
            <span className="h-[2px] w-5 bg-[#D6B56D]" aria-hidden="true" />
          </p>

          <h2
            className={`mt-2.5 font-bold text-[#171717] ${
              isKm ? "text-[26px] leading-snug sm:text-4xl" : "text-2xl sm:text-4xl"
            }`}
            style={{ fontFamily: displaySerif }}
          >
            {timeLeft.finished
              ? isKm
                ? "សួស្តីឆ្នាំថ្មី ២០២៧!"
                : "Happy New Year 2027!"
              : isKm
                ? "រាប់ថយក្រោយទៅឆ្នាំថ្មី ២០២៧"
                : "Counting Down to 2027"}
          </h2>

          <p
            className={`mx-auto mt-2 max-w-lg text-[#737373] ${
              isKm ? "text-[15.5px] leading-relaxed" : "text-sm"
            }`}
          >
            {timeLeft.finished
              ? isKm
                ? "សូមជូនពរឱ្យអ្នក និងក្រុមគ្រួសារជួបតែសុខភាពល្អ សុភមង្គល និងសំណាងល្អពេញមួយឆ្នាំថ្មី!"
                : "Wishing you and your loved ones peace, health, and endless happiness in 2027!"
              : isKm
                ? "ត្រៀមខ្លួនផ្ញើសារជូនពរពិសេសទៅកាន់មនុស្សជាទីស្រឡាញ់ មុនពេលឆ្នាំថ្មីមកដល់។"
                : "Prepare your personalized greeting card before midnight strikes in Phnom Penh."}
          </p>
        </div>

        {timeLeft.finished ? (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mt-8 flex max-w-xl flex-col items-center rounded-2xl border border-[#F0D5D5] bg-[#FFF7F5] px-6 py-8 text-center shadow-sm"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-[#DC2626] text-white shadow-sm">
              <Gift size={26} />
            </span>
            <p className="mt-4 font-display text-2xl font-extrabold text-[#991B1B] sm:text-3xl">
              {isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧!" : "Happy New Year 2027!"}
            </p>
            <p className={`mt-1.5 text-[#737373] ${isKm ? "text-[15px]" : "text-sm"}`}>
              {isKm
                ? "ឆ្នាំថ្មីបានមកដល់ហើយ — ចែករំលែកសុភមង្គលឥឡូវនេះ!"
                : "The celebration has begun — share your wishes with everyone you love."}
            </p>
          </motion.div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {units.map((unit) => (
              <CountdownUnit
                key={unit.key}
                value={unit.value}
                label={unit.label}
                isKm={isKm}
                reduced={prefersReduced}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default NewYearCountdownSection;
