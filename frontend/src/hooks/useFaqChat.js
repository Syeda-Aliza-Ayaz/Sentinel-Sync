import { useEffect, useRef, useState } from "react";
import { getCannedResponse } from "../data/mockData.js";

// Shared by the dedicated assistant page and the floating widget — same
// canned-response logic, independent conversation per surface. Phase 5
// swaps getCannedResponse for the real streamed /api/faq/query call.
export function useFaqChat(initialMessages = []) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const ask = (question) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: trimmed }]);
    setDraft("");
    setThinking(true);
    const response = getCannedResponse(trimmed);
    setTimeout(() => {
      setThinking(false);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", ...response }]);
    }, 900);
  };

  return { messages, draft, setDraft, thinking, ask, scrollRef };
}
