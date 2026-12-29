import { CalendarDays, Home, Plus, Send, User } from "lucide-react";

const LABELS = {
  en: {
    home: "Home",
    events: "My Events",
    create: "Create",
    invitations: "Invitations",
    profile: "Profile",
  },
  km: {
    home: "ទំព័រដើម",
    events: "កម្មវិធី",
    create: "បង្កើត",
    invitations: "សំបុត្រ",
    profile: "គណនី",
  },
};

function CustomerBottomNav({ activeSection, language, onNavigate, onCreate }) {
  const t = LABELS[language] || LABELS.en;

  const isHome = activeSection === "overview";
  const isEvents = activeSection === "events";
  const isInvitations = activeSection === "guests" || activeSection === "guest-invitations";
  const isProfile = activeSection === "profile" || activeSection === "settings";

  const isKm = language === "km";
  const labelSize = isKm ? "text-[12px] leading-snug" : "text-[11px] leading-tight";

  const itemClass = (active) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 font-semibold transition-colors ${labelSize} ${
      active ? "text-[#BE123C]" : "text-[#667085] active:text-[#191919]"
    }`;

  return (
    <nav
      aria-label="Mobile customer navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EAECF0] bg-white/98 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(16,24,40,0.06)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        <button
          type="button"
          onClick={() => onNavigate("overview")}
          aria-current={isHome ? "page" : undefined}
          className={itemClass(isHome)}
        >
          <Home size={20} strokeWidth={isHome ? 2.4 : 1.9} />
          <span className="truncate">{t.home}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("events")}
          aria-current={isEvents ? "page" : undefined}
          className={itemClass(isEvents)}
        >
          <CalendarDays size={20} strokeWidth={isEvents ? 2.4 : 1.9} />
          <span className="truncate">{t.events}</span>
        </button>

        {/* Prominent Center Action */}
        <div className="flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={onCreate}
            aria-label={language === "km" ? "បង្កើតសំបុត្រអញ្ជើញថ្មី" : "Create Invitation"}
            className="-mt-6 grid size-13 place-items-center rounded-full border-4 border-white bg-[#BE123C] text-white shadow-[0_6px_18px_rgba(190,18,60,0.38)] transition active:scale-95 hover:bg-[#9F1239]"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
          <span className={`mt-0.5 font-semibold text-[#667085] ${labelSize}`}>{t.create}</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("guests")}
          aria-current={isInvitations ? "page" : undefined}
          className={itemClass(isInvitations)}
        >
          <Send size={19} strokeWidth={isInvitations ? 2.4 : 1.9} />
          <span className="truncate">{t.invitations}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("profile")}
          aria-current={isProfile ? "page" : undefined}
          className={itemClass(isProfile)}
        >
          <User size={20} strokeWidth={isProfile ? 2.4 : 1.9} />
          <span className="truncate">{t.profile}</span>
        </button>
      </div>
    </nav>
  );
}

export default CustomerBottomNav;
