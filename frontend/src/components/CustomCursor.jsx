import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR = "a, button, [role='button'], .cursor-target";
const TEXT_SELECTOR = "input, textarea, [contenteditable='true']";

// Desktop-only flourish: swaps the native arrow for a dot + trailing ring
// that grows over anything clickable. Disabled entirely on touch devices
// (`pointer: fine` fails there) so it never gets in the way on mobile.
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [onText, setOnText] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    setEnabled(mq.matches);
    const handler = (e) => setEnabled(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add("has-custom-cursor");

    const move = (e) => {
      setVisible(true);
      const pos = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      if (dotRef.current) dotRef.current.style.transform = pos;
      if (ringRef.current) ringRef.current.style.transform = pos;
      setHovering(Boolean(e.target.closest?.(INTERACTIVE_SELECTOR)));
      setOnText(Boolean(e.target.closest?.(TEXT_SELECTOR)));
    };
    const hide = () => setVisible(false);
    const show = () => setVisible(true);

    document.addEventListener("mousemove", move);
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseenter", show);
    return () => {
      document.body.classList.remove("has-custom-cursor");
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseenter", show);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hidden = onText || !visible;

  return (
    <>
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-[100] rounded-full border-2 border-gold mix-blend-difference ${
          hidden ? "opacity-0" : "opacity-100"
        } ${hovering ? "h-14 w-14 bg-gold/10" : "h-8 w-8"}`}
        style={{ transition: "transform 150ms ease-out, width 200ms ease-out, height 200ms ease-out, opacity 200ms ease-out" }}
      />
      <div
        ref={dotRef}
        className={`pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-gold mix-blend-difference ${
          hidden ? "opacity-0" : "opacity-100"
        }`}
        style={{ transition: "opacity 200ms ease-out" }}
      />
    </>
  );
}
