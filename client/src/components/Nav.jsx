import { House, Radio, Trophy, MessageCircle, User } from "lucide-react";

const LINKS = [
  ["home", "Home", House],
  ["live", "Live", Radio],
  ["leaderboard", "Ranks", Trophy],
  ["chat", "Chat", MessageCircle],
  ["profile", "Profile", User],
];

export default function Nav({ page }) {
  return (
    <nav className="fixed inset-x-2 bottom-2 z-10 flex justify-around gap-1 rounded-full border border-white/10 bg-card/95 p-2 lg:static">
      {LINKS.map(([id, label, Icon]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={label}
          aria-current={page === id ? "page" : undefined}
          className={`flex items-center gap-2 rounded-full p-3 lg:px-4 lg:py-2 ${page === id ? "bg-white text-black" : "bg-white/5"}`}
        >
          <Icon size={20} aria-hidden="true" />
          <span className="hidden text-sm lg:inline">{label}</span>
        </a>
      ))}
    </nav>
  );
}
