// Shared Persona 3 Reload-style building blocks for the section pages:
// slanted layered titles, skewed list rows with a white selection bar,
// angled white info panels, water/bubble backdrop and key hints.
import { useEffect, useRef, type ReactNode } from "react";
import { setMuted, useMuted } from "../sfx";

export function SectionTitle({ title, kicker }: { title: string; kicker: string }) {
  return (
    <div className="p3-title p3-enter relative inline-block select-none -rotate-3 origin-left">
      <p className="font-rodin italic uppercase text-p3rpink tracking-[0.3em] text-xs md:text-sm pl-2">
        {kicker}
      </p>
      <div className="relative font-rodin italic uppercase -tracking-widest leading-[0.9] text-[clamp(3.5rem,10vw,8rem)]">
        <span aria-hidden="true" className="absolute left-[0.06em] top-[0.06em] text-[#2a46ff]">
          {title}
        </span>
        <h1 className="relative text-p3r1">{title}</h1>
      </div>
      <div className="mt-2 h-2 w-[110%] -skew-x-[30deg] bg-white" />
      <div className="mt-1 ml-6 h-1 w-[70%] -skew-x-[30deg] bg-p3r1/60" />
    </div>
  );
}

export function ListRow({
  number,
  label,
  right,
  selected,
  onSelect,
  onActivate,
}: {
  number?: string;
  label: ReactNode;
  right?: ReactNode;
  selected: boolean;
  onSelect: () => void;
  onActivate?: () => void;
}) {
  return (
    <button
      type="button"
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={() => (onActivate ? onActivate() : onSelect())}
      aria-current={selected}
      className="p3-enter relative block w-full cursor-pointer text-left outline-none"
    >
      <span
        className={`absolute inset-y-0 left-0 right-0 origin-left -skew-x-[20deg] bg-white transition-[scale] duration-150 ease-out ${
          selected ? "scale-x-100" : "scale-x-0"
        }`}
      />
      <span
        className={`absolute -left-5 top-1/2 h-6 w-4 -translate-y-1/2 bg-p3rpink transition-opacity ${
          selected ? "opacity-100" : "opacity-0"
        }`}
        style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)" }}
      />
      <span
        className={`relative flex items-center gap-4 px-5 py-2.5 font-rodin italic uppercase transition-colors ${
          selected ? "text-bg1" : "text-p3r2"
        }`}
      >
        {number && (
          <span className={`text-sm ${selected ? "text-p3rpink" : "text-white/50"}`}>{number}</span>
        )}
        <span className="min-w-0 flex-1 truncate text-[clamp(1.1rem,2.2vw,1.75rem)] -tracking-wide">
          {label}
        </span>
        {right}
      </span>
    </button>
  );
}

const PANEL_CLIP = "polygon(0 3%, 100% 0, 98.5% 100%, 1.5% 97%)";

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-p3rpink"
        style={{ clipPath: PANEL_CLIP }}
      />
      <div className="relative bg-white px-7 py-8 text-bg1 md:px-10" style={{ clipPath: PANEL_CLIP }}>
        {children}
      </div>
    </div>
  );
}

// Shows the card for the selected item, with every other item's card
// rendered invisibly in the same grid cell. The column is then always as
// tall as the tallest card, so switching items never changes the
// section's height (which would re-centre it and move the list beside it).
export function StackedCards<T>({
  items,
  index,
  render,
}: {
  items: T[];
  index: number;
  render: (item: T, className?: string) => ReactNode;
}) {
  // Stacked layout (below lg): the card sits below the list, so bring it
  // into view when the selection changes (not on mount).
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(index);
  useEffect(() => {
    if (prev.current === index) return;
    prev.current = index;
    const el = ref.current;
    if (!el || !window.matchMedia("(max-width: 1023px)").matches) return;
    // Only when the card's top is off-screen or near the bottom edge.
    if (el.getBoundingClientRect().top > window.innerHeight * 0.6) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [index]);

  return (
    <div ref={ref} className="p3-enter grid scroll-mt-16">
      {items.map((item, i) =>
        i === index ? null : (
          <div key={i} aria-hidden="true" className="invisible [grid-area:1/1]">
            {render(item)}
          </div>
        ),
      )}
      <div key={`active-${index}`} className="self-start [grid-area:1/1]">
        {render(items[index], "p3-flip")}
      </div>
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block -skew-x-12 bg-bg1 px-3 py-1 font-rodin text-xs uppercase italic text-p3r3">
      {children}
    </span>
  );
}

const BUBBLES = [
  { left: "8%", size: 10, dur: 14, delay: 0 },
  { left: "22%", size: 18, dur: 19, delay: 4 },
  { left: "37%", size: 8, dur: 12, delay: 7 },
  { left: "55%", size: 24, dur: 22, delay: 2 },
  { left: "68%", size: 12, dur: 16, delay: 9 },
  { left: "81%", size: 30, dur: 25, delay: 5 },
  { left: "92%", size: 9, dur: 13, delay: 11 },
];

// Deep-blue "sea" backdrop: light shafts from the top right, diagonal
// cyan bands and slowly rising bubbles.
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,#2a4bff_0%,transparent_55%)]" />
      <div
        className="absolute right-0 top-0 h-full w-[70%] bg-p3r1/[0.07]"
        style={{ clipPath: "polygon(45% 0, 100% 0, 100% 100%, 0 100%)" }}
      />
      <div
        className="absolute right-0 top-0 h-full w-[45%] bg-p3r3/[0.08]"
        style={{ clipPath: "polygon(60% 0, 100% 0, 100% 100%, 15% 100%)" }}
      />
      <div className="absolute -left-20 bottom-[12%] h-3 w-[60%] -rotate-6 bg-white/10" />
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="p3-bubble absolute bottom-[-40px] rounded-full border border-white/40 bg-white/5"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDuration: `${b.dur}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function Key({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-w-7 items-center justify-center rounded-sm bg-white px-1.5 py-0.5 text-xs not-italic text-bg1">
      {children}
    </span>
  );
}

// Control hints, bottom right, like the in-game button prompts.
export function KeyHints({ onBack, showNav }: { onBack: (e: React.MouseEvent) => void; showNav: boolean }) {
  return (
    // Phones: a solid Back button top right, clear of the content you read
    // at the bottom of the screen. Larger screens: key hints bottom right.
    <div className="absolute right-16 top-3 z-40 flex items-center gap-5 font-rodin text-sm uppercase italic text-white sm:bottom-4 sm:right-4 sm:top-auto md:bottom-6 md:right-8">
      {showNav && (
        <span className="hidden items-center gap-2 md:flex">
          <Key>↑↓</Key> Select
        </span>
      )}
      <button
        type="button"
        onClick={onBack}
        className="group flex cursor-pointer items-center gap-2 -skew-x-12 bg-bg1 px-4 py-2 shadow-[3px_3px_0_#fd77d9] outline-none ring-white transition-colors hover:bg-white hover:text-bg1 focus-visible:ring-2 sm:bg-bg1/80 sm:px-3 sm:py-1.5 sm:shadow-none"
      >
        <span className="sm:hidden">◀</span>
        <span className="hidden sm:inline-flex">
          <Key>Esc</Key>
        </span>
        Back
      </button>
    </div>
  );
}

// Site-wide sound on/off, top right on every screen. Starts muted.
export function SoundToggle() {
  const muted = useMuted();
  return (
    <button
      type="button"
      onClick={(e) => {
        setMuted(!muted);
        // Mouse click: drop focus so Enter goes back to the menu instead
        // of toggling sound again. (detail is 0 for keyboard activation.)
        if (e.detail > 0) e.currentTarget.blur();
      }}
      aria-pressed={!muted}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      title={muted ? "Sound off" : "Sound on"}
      className="fixed right-3 top-3 z-50 flex h-10 w-11 cursor-pointer items-center justify-center -skew-x-12 bg-bg1 text-white shadow-[3px_3px_0_#fd77d9] outline-none ring-white transition-colors hover:bg-white hover:text-bg1 focus-visible:ring-2 md:right-6 md:top-6"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 skew-x-12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        {muted ? (
          <path d="M17 9l5 6M22 9l-5 6" />
        ) : (
          <path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13" />
        )}
      </svg>
    </button>
  );
}
