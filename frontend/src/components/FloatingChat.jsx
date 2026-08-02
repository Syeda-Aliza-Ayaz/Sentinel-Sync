import { useState } from "react";
import { Link } from "react-router-dom";
import { ChatIcon, CloseIcon, ExternalLinkIcon, SendIcon, SparkleIcon } from "./icons.jsx";
import { ChatBubble, TypingBubble } from "./ChatBubble.jsx";
import { useFaqChat } from "../hooks/useFaqChat.js";

const GREETING = [
  {
    id: "greet",
    role: "assistant",
    text: "Hey! Ask me about café hours, lab bookings, library rules, or general campus conduct.",
  },
];

const QUICK_PROMPTS = [
  "What time does the café close?",
  "How do I book the 3D Print Lab?",
  "How often does the shuttle run?",
];

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [sparkling, setSparkling] = useState(false);
  const { messages, draft, setDraft, thinking, ask, scrollRef } = useFaqChat(GREETING);

  const twinkle = () => {
    if (sparkling) return;
    setSparkling(true);
    setTimeout(() => setSparkling(false), 500);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[30rem] w-[calc(100vw-2.5rem)] max-w-[22rem] flex-col overflow-hidden rounded-2xl border border-line bg-cream-soft shadow-2xl animate-panel-in sm:right-6">
          <header className="flex items-center justify-between gap-2 border-b border-line bg-navy px-4 py-3 text-cream">
            <div className="flex items-center gap-2">
              <button
                onClick={twinkle}
                className="rounded-full p-0.5 text-gold transition-transform duration-200 hover:scale-125 active:scale-90"
                aria-label="Sparkle"
              >
                <SparkleIcon className={`h-4 w-4 ${sparkling ? "animate-sparkle-pop" : ""}`} />
              </button>
              <div className="leading-tight">
                <p className="font-display text-sm font-medium">Ask Ibasho</p>
                <p className="text-[10px] text-cream/60">FAQ Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link
                to="/assistant"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-lg p-1.5 text-cream/70 transition-all duration-200 hover:scale-110 hover:bg-navy-soft hover:text-gold active:scale-90"
                aria-label="Open in new tab"
                title="Open in new tab"
              >
                <ExternalLinkIcon className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-cream/70 transition-all duration-200 hover:scale-110 hover:rotate-90 hover:bg-navy-soft hover:text-cream active:scale-90"
                aria-label="Close chat"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5">
            {messages.map((m) => (
              <ChatBubble key={m.id} message={m} compact />
            ))}
            {thinking && <TypingBubble compact />}
            {messages.length <= 1 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => ask(q)}
                    className="rounded-lg border border-line bg-card px-3 py-2 text-left text-xs text-ink-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:bg-cream hover:shadow-sm active:translate-y-0 active:scale-[0.98]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-center gap-2 border-t border-line p-2.5"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a question…"
              className="flex-1 rounded-lg border border-line bg-card px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-navy/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy text-cream transition-all duration-200 hover:enabled:scale-110 hover:enabled:rotate-6 active:enabled:scale-95 disabled:opacity-40"
              aria-label="Send"
            >
              <SendIcon className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-50 sm:right-6">
        {!open && (
          <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-gold/40" />
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          className="group relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-navy text-gold shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-xl active:scale-95"
          aria-label={open ? "Close chat" : "Open Ask Ibasho chat"}
        >
          <span className="shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <span className={`relative flex transition-transform duration-300 ${open ? "rotate-180" : "rotate-0"}`}>
            {open ? <CloseIcon className="h-5 w-5" /> : <ChatIcon className="h-6 w-6" />}
          </span>
        </button>
      </div>
    </>
  );
}
