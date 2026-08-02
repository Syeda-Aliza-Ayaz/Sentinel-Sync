import { DotIcon } from "./icons.jsx";

const LEVEL_STYLES = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  info: "bg-steel-soft text-steel",
};

export default function StatusPill({ label, level = "info" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-transform duration-200 hover:scale-105 ${LEVEL_STYLES[level]}`}
    >
      <DotIcon className={`h-2 w-2 ${level === "good" ? "animate-pulse-dot" : ""}`} />
      {label}
    </span>
  );
}
