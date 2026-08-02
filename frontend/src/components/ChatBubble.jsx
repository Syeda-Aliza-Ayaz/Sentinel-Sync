export function ChatBubble({ message, compact = false }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex animate-fade-up ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl leading-relaxed ${compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3 text-sm"} ${
          isUser
            ? "rounded-br-sm bg-navy text-cream"
            : "rounded-bl-sm border border-line bg-card text-ink"
        }`}
      >
        <p>{message.text}</p>
        {message.sources?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-cream/20 pt-2">
            {message.sources.map((s) => (
              <span
                key={s}
                className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy"
              >
                {s.replace("_", " ")}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TypingBubble({ compact = false }) {
  return (
    <div className="flex justify-start">
      <div
        className={`flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-line bg-card ${
          compact ? "px-3.5 py-3" : "px-4 py-3.5"
        }`}
      >
        <span className="dot-bounce h-1.5 w-1.5 rounded-full bg-ink-muted" style={{ animationDelay: "0ms" }} />
        <span className="dot-bounce h-1.5 w-1.5 rounded-full bg-ink-muted" style={{ animationDelay: "150ms" }} />
        <span className="dot-bounce h-1.5 w-1.5 rounded-full bg-ink-muted" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}
