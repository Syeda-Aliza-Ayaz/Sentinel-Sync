import { useEffect, useRef, useState } from "react";
import { SparkleIcon, SendIcon, ChevronRightIcon, BellIcon } from "./icons.jsx";
import { ChatBubble, TypingBubble } from "./ChatBubble.jsx";
import { useFaqChat } from "../hooks/useFaqChat.js";
import { initialChat, suggestedQuestions, toastQueue } from "../data/mockData.js";

const TOAST_LEVEL_STYLES = {
  good: "border-l-good",
  warn: "border-l-warn",
  bad: "border-l-bad",
  info: "border-l-steel",
};

function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 sm:right-6 sm:top-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl border-l-4 bg-card/95 p-3.5 shadow-lg ring-1 ring-line backdrop-blur ${
            t.leaving ? "animate-toast-out" : "animate-toast-in"
          } ${TOAST_LEVEL_STYLES[t.level]}`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{t.title}</p>
            <button
              onClick={() => onDismiss(t.id)}
              className="rounded-full text-ink-muted/60 transition-all duration-150 hover:scale-125 hover:text-ink-muted active:scale-90"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
          <p className="mt-1 text-sm text-ink">{t.body}</p>
        </div>
      ))}
    </div>
  );
}

export default function AIAssistant() {
  const { messages, draft, setDraft, thinking, ask, scrollRef } = useFaqChat(initialChat);
  const [toasts, setToasts] = useState([]);
  const [sparkling, setSparkling] = useState(false);
  const toastCursor = useRef(0);

  const twinkle = () => {
    if (sparkling) return;
    setSparkling(true);
    setTimeout(() => setSparkling(false), 500);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 280);
  };

  const pushToast = () => {
    const next = toastQueue[toastCursor.current % toastQueue.length];
    toastCursor.current += 1;
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, ...next }]);
    setTimeout(() => dismissToast(id), 5000);
  };

  useEffect(() => {
    const interval = setInterval(pushToast, 7000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto flex h-[calc(100vh-4.5rem)] max-w-6xl flex-col px-6 py-8">
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-terracotta">FAQ Assistant</p>
        <h1 className="mt-1 font-display text-3xl font-medium text-ink">Ask Ibasho anything about campus rules</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Answers are grounded in the café, lab, library, and conduct guidelines — nothing guessed.
        </p>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[19rem_1fr]">
        <aside className="hidden flex-col gap-5 overflow-y-auto rounded-2xl border border-line bg-card p-5 lg:flex">
          <div className="flex items-center gap-2 text-navy">
            <button
              onClick={twinkle}
              className="rounded-full p-0.5 text-gold transition-transform duration-200 hover:scale-125 active:scale-90"
              aria-label="Sparkle"
            >
              <SparkleIcon className={`h-4 w-4 ${sparkling ? "animate-sparkle-pop" : ""}`} />
            </button>
            <h2 className="font-display text-base font-medium">Try asking</h2>
          </div>
          {suggestedQuestions.map((group) => (
            <div key={group.category}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                {group.category}
              </p>
              <div className="flex flex-col gap-1.5">
                {group.questions.map((q) => (
                  <button
                    key={q}
                    onClick={() => ask(q)}
                    className="group flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm text-ink-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:bg-cream-soft hover:shadow-sm active:translate-y-0 active:scale-[0.98]"
                  >
                    {q}
                    <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-navy" />
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button
            onClick={pushToast}
            className="group mt-auto flex items-center justify-center gap-2 rounded-lg border border-dashed border-line py-2 text-xs font-medium text-ink-muted transition-all duration-200 hover:scale-[1.02] hover:border-gold hover:text-navy active:scale-95"
          >
            <BellIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
            Preview a live alert
          </button>
        </aside>

        <section className="flex min-h-0 flex-col rounded-2xl border border-line bg-cream-soft">
          <div ref={scrollRef} className="scroll-thin flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.map((m) => (
              <ChatBubble key={m.id} message={m} />
            ))}
            {thinking && <TypingBubble />}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-center gap-2 border-t border-line p-3"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about café hours, lab bookings, library rules…"
              className="flex-1 rounded-xl border border-line bg-card px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-navy/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-cream transition-all duration-200 hover:enabled:scale-110 hover:enabled:rotate-6 hover:enabled:shadow-md active:enabled:scale-95 disabled:opacity-40"
              aria-label="Send"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
