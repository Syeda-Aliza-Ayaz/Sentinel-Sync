const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function WrenchIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-2-2z" />
    </svg>
  );
}

export function CupIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3.5c.5.8-.5 1.2-.5 2s.9 1.3.5 2.2M12 3.5c.5.8-.5 1.2-.5 2s.9 1.3.5 2.2" />
    </svg>
  );
}

export function BusIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <rect x="4" y="4.5" width="16" height="12" rx="2.5" />
      <path d="M4 12h16M8 16.5v2M16 16.5v2" />
      <circle cx="8.3" cy="13.3" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="13.3" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BellIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10z" />
      <path d="M10 18a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function SparkleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} fill="currentColor" stroke="none" {...props}>
      <path d="M12 2.5c.4 3.6 1.4 5.9 3.2 7.3 1.8 1.4 4.1 1.9 6.3 2-2.2.4-4.4 1.2-6 2.7-1.6 1.5-2.7 4-3.5 7.5-.4-3.6-1.4-5.9-3.2-7.3-1.8-1.4-4.1-1.9-6.3-2 2.2-.4 4.4-1.2 6-2.7 1.6-1.5 2.7-4 3.5-7.5z" />
    </svg>
  );
}

export function SendIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4.5 11.5 19 4l-6 15-2.7-6-6.3-1.5z" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronRightIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function DotIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <circle cx="12" cy="12" r="5" />
    </svg>
  );
}

export function ClockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function ChatIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4 5.5h16v11H9.5L5 20.5v-4H4z" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function ExternalLinkIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M9 5H5.5a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 5.5 20h12a1.5 1.5 0 0 0 1.5-1.5V15" />
      <path d="M12 4h8v8M20 4l-9 9" />
    </svg>
  );
}
