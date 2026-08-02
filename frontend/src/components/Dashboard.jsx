import { useMemo, useState } from "react";
import StatusPill from "./StatusPill.jsx";
import { WrenchIcon, CupIcon, BusIcon, BellIcon, ClockIcon } from "./icons.jsx";
import { CATEGORIES, listings, statTiles, notices } from "../data/mockData.js";

const CATEGORY_ICON = {
  equipment: WrenchIcon,
  cafe: CupIcon,
  transit: BusIcon,
};

const CATEGORY_ACCENT = {
  equipment: "bg-steel-soft text-steel",
  cafe: "bg-terracotta-soft text-terracotta",
  transit: "bg-sage-soft text-sage",
};

function ListingCard({ item, delay = 0 }) {
  const Icon = CATEGORY_ICON[item.category];
  return (
    <article
      className="group animate-rise-in flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(43,38,32,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-navy/15 hover:shadow-[0_16px_32px_-14px_rgba(43,38,32,0.22)]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 ${CATEGORY_ACCENT[item.category]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <StatusPill label={item.statusLabel} level={item.statusLevel} />
      </div>
      <div>
        <h3 className="font-display text-lg font-medium text-ink transition-colors group-hover:text-navy">
          {item.title}
        </h3>
        <p className="mt-0.5 text-sm text-ink-muted">{item.subtitle}</p>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-sm">
        <span className="text-ink-soft">{item.meta}</span>
      </div>
      <p className="-mt-2 text-xs text-ink-muted">{item.updated}</p>
    </article>
  );
}

function StatTile({ label, value, delay = 0 }) {
  return (
    <div
      className="animate-rise-in cursor-default rounded-2xl border border-line bg-card px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-navy/15 hover:shadow-[0_10px_24px_-14px_rgba(43,38,32,0.2)]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className="font-display text-2xl font-medium text-navy transition-transform duration-200 hover:scale-105">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const [active, setActive] = useState("all");
  const [ringing, setRinging] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const filtered = useMemo(
    () => (active === "all" ? listings : listings.filter((l) => l.category === active)),
    [active],
  );

  const ringBell = () => {
    if (ringing) return;
    setRinging(true);
    setTimeout(() => setRinging(false), 600);
  };

  const resync = () => {
    if (syncing) return;
    setSyncing(true);
    setTimeout(() => setSyncing(false), 900);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-terracotta">Live campus snapshot</p>
        <h1 className="mt-1 font-display text-3xl font-medium text-ink sm:text-4xl">
          Where's everything at, right now?
        </h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          A quick read on labs, the café, and the shuttle loop — the same feed that keeps every
          Ibasho service in sync.
        </p>
      </header>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statTiles.map((s, i) => (
          <StatTile key={s.label} {...s} delay={i * 60} />
        ))}
      </div>

      <section className="mb-8 rounded-2xl border border-line bg-navy px-5 py-4 text-cream">
        <div className="mb-3 flex items-center gap-2">
          <button
            onClick={ringBell}
            className="rounded-full p-1 text-gold transition-transform duration-200 hover:scale-125 active:scale-90"
            aria-label="Notices"
            title="Ring for notices"
          >
            <BellIcon className={`h-4 w-4 ${ringing ? "animate-bell-ring" : ""}`} />
          </button>
          <h2 className="font-display text-base font-medium">Campus notices</h2>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {notices.map((n) => (
            <li
              key={n.id}
              className="cursor-default rounded-xl bg-navy-soft/60 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-soft"
            >
              <p className="text-sm font-semibold text-gold-soft">{n.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-cream/80">{n.body}</p>
              <p className="mt-2 text-[11px] uppercase tracking-wide text-cream/50">— {n.postedBy}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`group relative overflow-hidden rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 ${
              active === c.id
                ? "border-navy bg-navy text-cream"
                : "border-line bg-card text-ink-soft hover:border-navy/30 hover:shadow-sm"
            }`}
          >
            <span className="shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <span className="relative">{c.label}</span>
          </button>
        ))}
        <button
          onClick={resync}
          className="ml-auto flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-ink-muted transition-all duration-200 hover:scale-105 hover:bg-cream-soft hover:text-navy active:scale-95"
          title="Refresh sync status"
        >
          <ClockIcon className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing…" : "Synced just now"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, i) => (
          <ListingCard key={item.id} item={item} delay={i * 70} />
        ))}
      </div>
    </div>
  );
}
