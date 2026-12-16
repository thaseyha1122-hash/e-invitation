import { useEffect, useState } from "react";

function getTimeLeft(targetDate) {
  const target = new Date(targetDate).getTime();
  const diff = Math.max(0, target - Date.now());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function CountdownSection({ targetDate, labels, formattedDate }) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { label: labels.days, value: timeLeft.days },
    { label: labels.hours, value: timeLeft.hours },
    { label: labels.minutes, value: timeLeft.minutes },
    { label: labels.seconds, value: timeLeft.seconds },
  ];

  return (
    <section className="px-5 py-14 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#857B8C]">
        {formattedDate}
      </p>
      <h2 className="mt-2 font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
        {labels.countdownHeading}
      </h2>

      <div className="mx-auto mt-8 grid max-w-lg grid-cols-4 gap-3 sm:gap-4">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-[#C8B6E8]/60 bg-white px-2 py-4 shadow-[0_8px_24px_rgba(64,54,74,0.05)]"
          >
            <p className="font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
              {String(unit.value).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#857B8C]">
              {unit.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default CountdownSection;
