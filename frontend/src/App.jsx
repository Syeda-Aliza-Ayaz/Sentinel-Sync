import { useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import Dashboard from "./components/Dashboard.jsx";
import AIAssistant from "./components/AIAssistant.jsx";
import FloatingChat from "./components/FloatingChat.jsx";
import CustomCursor from "./components/CustomCursor.jsx";
import { SparkleIcon } from "./components/icons.jsx";

const TABS = [
  { to: "/", label: "Dashboard" },
  { to: "/assistant", label: "Ask Ibasho" },
];

export default function App() {
  const location = useLocation();
  const onAssistantPage = location.pathname === "/assistant";
  const [spinning, setSpinning] = useState(false);
  const [sparkling, setSparkling] = useState(false);

  const spinLogo = () => {
    if (spinning) return;
    setSpinning(true);
    setTimeout(() => setSpinning(false), 500);
  };

  const twinkle = () => {
    if (sparkling) return;
    setSparkling(true);
    setTimeout(() => setSparkling(false), 500);
  };

  return (
    <div className="min-h-screen bg-cream">
      <CustomCursor />

      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              onClick={spinLogo}
              aria-label="Ibasho"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy font-display text-sm text-gold transition-transform duration-500 hover:scale-110 active:scale-95 ${
                spinning ? "rotate-360" : ""
              }`}
            >
              居
            </button>
            <div className="min-w-0 leading-tight">
              <p className="font-display text-base font-medium text-ink">Ibasho</p>
              <p className="hidden truncate text-[11px] text-ink-muted sm:block">Campus Intelligence Hub</p>
            </div>
          </div>

          <nav className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-card p-1">
            {TABS.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.to === "/"}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-90 sm:px-4 sm:text-sm ${
                    isActive ? "bg-navy text-cream" : "text-ink-soft hover:scale-105 hover:text-navy"
                  }`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={twinkle}
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-navy transition-transform duration-200 hover:scale-105 active:scale-95 lg:flex"
          >
            <SparkleIcon className={`h-3 w-3 ${sparkling ? "animate-sparkle-pop" : ""}`} />
            Phase 4 · static preview
          </button>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/assistant" element={<AIAssistant />} />
        </Routes>
      </main>

      {/* The dedicated /assistant page already is the full chat experience —
          the floating bubble would just be a redundant shortcut to itself. */}
      {!onAssistantPage && <FloatingChat />}
    </div>
  );
}
