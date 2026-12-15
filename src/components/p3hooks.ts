// Hooks shared by the P3R-style section pages (see p3ui.tsx).
import { animate, stagger } from "animejs";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { playSfx } from "../sfx";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Whether a section should play its entrance. Elements marked .p3-enter
// start hidden (see index.css) only while data-animate="true".
export function useEntrance(ref: RefObject<HTMLElement | null>, animateIn: boolean) {
  const [play] = useState(() => animateIn && !prefersReducedMotion());

  useLayoutEffect(() => {
    const root = ref.current;
    if (!play || !root) return;
    const anims = [
      animate(root.querySelectorAll(".p3-title"), {
        opacity: [0, 1],
        translateX: [-160, 0],
        duration: 450,
        delay: 250,
        ease: "outExpo",
      }),
      animate(root.querySelectorAll(".p3-enter:not(.p3-title)"), {
        opacity: [0, 1],
        translateX: [-60, 0],
        duration: 380,
        delay: stagger(55, { start: 420 }),
        ease: "outQuart",
      }),
      animate(root.querySelectorAll(".p3-seg"), {
        scaleX: [0, 1],
        duration: 160,
        delay: stagger(30, { start: 700 }),
        ease: "outQuad",
      }),
    ];
    return () => anims.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return play;
}

// Up/Down arrow selection over a list, Enter to confirm.
export function useListNav(count: number, onConfirm?: (i: number) => void) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIndex((i) => (i + 1) % count);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIndex((i) => (i - 1 + count) % count);
      } else if (e.key === "Enter" && onConfirm) {
        // Let a focused button handle its own Enter.
        if (document.activeElement instanceof HTMLButtonElement) return;
        onConfirm(index);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, index, onConfirm]);

  // Cursor tick when the selection moves. Comparing with the previous
  // index (not a "first render" flag) also holds up under StrictMode,
  // which runs effects twice on mount in development.
  const prev = useRef(index);
  useEffect(() => {
    if (prev.current !== index) playSfx("select");
    prev.current = index;
  }, [index]);

  return [index, setIndex] as const;
}
