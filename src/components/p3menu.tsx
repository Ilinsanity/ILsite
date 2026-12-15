import { animate, remove, stagger } from "animejs";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { profile } from "../data/content";
import { Backdrop } from "./p3ui";
import NowPlaying from "./nowplaying";
import { playSfx } from "../sfx";

type Page = "about" | "work" | "projects" | "contact";
type Origin = { clientX: number; clientY: number };

const ITEMS: {
  page: Page;
  label: string;
  help: string;
  color: string;
  transform: string;
  // Widen the highlight triangle for long labels (1 = default).
  wide?: number;
}[] = [
  {
    page: "about",
    label: "About",
    help: "Check your status. Who I am and what I'm good at.",
    color: "text-p3r1",
    transform: "rotate(-4deg) translateX(clamp(20px,3vw,80px))",
  },
  {
    page: "work",
    label: "Experience",
    wide: 1.35,
    help: "Review requests taken on so far.",
    color: "text-p3r2",
    transform: "rotate(7deg) translateX(clamp(-8px,-1.5vw,-20px))",
  },
  {
    page: "projects",
    label: "Projects",
    help: "Browse the items I've built.",
    color: "text-p3r1",
    transform: "rotate(2deg) translateX(clamp(-8px,-1.5vw,-20px))",
  },
  {
    page: "contact",
    label: "Contact",
    help: "Send word. Email and social links.",
    color: "text-p3r2",
    transform: "rotate(-13deg) translateX(clamp(-27px,-3vw,-67px))",
  },
];

// ---------- date / moon HUD ----------

const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const MOON_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
];

// 0 = new moon, 0.5 = full moon.
function moonPhase(date: Date) {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000;
  return (((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH) / SYNODIC_MONTH;
}

function timeOfDay(hour: number) {
  if (hour === 0) return "Dark Hour";
  if (hour < 6) return "Late Night";
  if (hour < 9) return "Early Morning";
  if (hour < 12) return "Morning";
  if (hour < 13) return "Lunchtime";
  if (hour < 16) return "Afternoon";
  if (hour < 18) return "After School";
  return "Evening";
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Moon({ phase, size = 34 }: { phase: number; size?: number }) {
  // A shadow disc slides across a lit disc: centred at new moon, fully
  // off to one side at full moon. Waxing lights the right side first.
  const offset = phase < 0.5 ? -phase * 2 * size : (1 - (phase - 0.5) * 2) * size;
  return (
    <span
      className="relative inline-block overflow-hidden rounded-full bg-[#fff6c8] shadow-[0_0_14px_rgba(255,246,200,0.6)]"
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-0 rounded-full bg-[#0a1580]"
        style={{ transform: `translateX(${offset}px)` }}
      />
    </span>
  );
}

function DateHud() {
  const now = useNow();
  const phase = moonPhase(now);
  const moonName = MOON_NAMES[Math.round(phase * 8) % 8];
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" });
  const tod = timeOfDay(now.getHours());

  return (
    <div className="menu-hud absolute left-5 top-5 z-10 select-none font-rodin italic uppercase md:left-10 md:top-8">
      <div className="flex items-end gap-3 -rotate-3 origin-left">
        <span className="text-[clamp(2.5rem,6vw,4.5rem)] leading-none -tracking-wider text-white">
          {now.getMonth() + 1}/{now.getDate()}
        </span>
        <span className="mb-1 -skew-x-12 bg-p3r1 px-2 text-lg text-bg1 md:text-xl">{weekday}</span>
      </div>
      <div className="mt-2 flex items-center gap-3 pl-1">
        <Moon phase={phase} />
        <div className="leading-tight">
          <p className={`text-lg md:text-xl ${tod === "Dark Hour" ? "text-[#7dff7a]" : "text-p3r2"}`}>{tod}</p>
          <p className="text-xs tracking-widest text-white/60">{moonName}</p>
        </div>
      </div>
      <NowPlaying />
    </div>
  );
}

// ---------- menu ----------

function P3Menu({
  onNavigate,
  activePage,
  playEntranceAnimation,
  onEntranceAnimationStart,
}: {
  onNavigate: (page: Page, origin?: Origin) => void;
  activePage: Page | null;
  // Whether the menu-items-sliding-in animation should run on this mount.
  // Defaults to true so the menu still animates if a caller doesn't pass it.
  playEntranceAnimation?: boolean;
  // Called right before the entrance animation is kicked off, so a parent
  // can remember it's already played and skip it on future mounts.
  onEntranceAnimationStart?: () => void;
}) {
  // Like the game, a selection sticks once made (by mouse or keyboard).
  const [selected, setSelected] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Pop the selected item, settle the others.
  useEffect(() => {
    buttonRefs.current.forEach((el, i) => {
      if (!el) return;
      remove(el);
      animate(el, i === selected
        ? { scale: [1, 1.3], duration: 100, ease: "outIn(1.68)" }
        : { scale: 1, duration: 200, ease: "in(3)" });
    });
    if (selected !== null) playSfx("select");
  }, [selected]);

  const open = useCallback(
    (i: number, origin?: Origin) => {
      if (!origin) {
        const r = buttonRefs.current[i]?.getBoundingClientRect();
        if (r) origin = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      }
      onNavigate(ITEMS[i].page, origin);
    },
    [onNavigate],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (s === null ? 0 : (s + 1) % ITEMS.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => (s === null ? ITEMS.length - 1 : (s - 1 + ITEMS.length) % ITEMS.length));
      } else if (e.key === "Enter" && selected !== null) {
        if (document.activeElement instanceof HTMLButtonElement) return;
        open(selected);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, open]);

  // Layout effect: start hidden before the first paint, no flash.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const anims: ReturnType<typeof animate>[] = [];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ((playEntranceAnimation ?? true) && !reduced) {
      onEntranceAnimationStart?.();
      // One shared motion for everything: fade in while sliding sideways
      // (left-side elements from the left, right-side from the right),
      // same duration and easing, staggered top to bottom.
      const enter = {
        opacity: [0, 1],
        duration: 600,
        ease: "outExpo",
      } as const;
      anims.push(
        animate(root.querySelectorAll(".menu-hud"), {
          ...enter,
          translateX: [-120, 0],
          delay: 150,
        }),
        animate(root.querySelectorAll(".menubutt"), {
          ...enter,
          translateX: [-120, 0],
          delay: stagger(90, { start: 250 }),
        }),
        animate(root.querySelectorAll(".menu-side, .menu-hints"), {
          ...enter,
          translateX: [120, 0],
          delay: stagger(120, { start: 350 }),
        }),
      );
    }

    //
    // TRIANGLE SYNC ANIMATION
    //
    anims.push(
      animate(root.querySelectorAll(".pink-tri-scale, .mask-tri-sync"), {
        clipPath: [
          "polygon(95% 0%, 80% 40%, 0% 32%)",
          "polygon(98.93% 0%, 81.73% 40.28%, 0% 32.64%)",
          "polygon(95% 0%, 80% 40%, 0% 32%)",
        ],
        duration: 200,
        ease: "inOutSine",
        loopDelay: 800,
        loop: true,
      }),
    );

    return () => anims.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isLit = (i: number) => selected === i || activePage === ITEMS[i].page;

  const triBox = (i: number) =>
    `absolute inset-0 pointer-events-none z-0 w-[clamp(250px,40vw,500px)] h-[clamp(175px,28vw,350px)] transition-opacity duration-200 ${isLit(i) ? "opacity-100" : "opacity-0"}`;

  const redText = (i: number) =>
    `absolute inset-0 text-[#FF0000] pointer-events-none z-20 italic font-rodin uppercase text-[clamp(2.5rem,5vw,6rem)] -tracking-widest w-[clamp(250px,40vw,500px)] h-[clamp(175px,28vw,350px)] pt-[clamp(17.5px,2.8vw,35px)] pl-[clamp(25px,4vw,50px)] transition-opacity duration-200 ${isLit(i) ? "opacity-100" : "opacity-0"}`;

  // Scale the triangle's width, and the red text's left inset (10% of
  // that width), together so the red text still lines up with the label.
  const widen = (i: number): React.CSSProperties => {
    const k = ITEMS[i].wide ?? 1;
    return k === 1
      ? {}
      : {
          width: `calc(clamp(250px,40vw,500px) * ${k})`,
          paddingLeft: `calc(clamp(25px,4vw,50px) * ${k})`,
        };
  };

  const triStyle1 = {
    clipPath: "polygon(95% 0%, 80% 40%, 0% 32%)",
    transform: "translate(-10%, -11%)",
  } as React.CSSProperties;

  const triStyle2 = {
    clipPath: "polygon(92% 1%, 76% 40%, 10% 32%)",
    transform: "translate(-10%, -11%)",
  } as React.CSSProperties;

  const btnBase =
    "mitems italic relative block transition-colors duration-200 font-rodin uppercase text-[clamp(2.5rem,5vw,6rem)] -tracking-widest cursor-pointer bg-transparent border-none p-0 text-left outline-none";

  return (
    <div
      ref={rootRef}
      className="p3menu bg-[#000BB5] w-full h-full flex items-center justify-center px-3 sm:px-6 md:px-10 lg:px-20 relative overflow-hidden"
    >
      <Backdrop />
      <DateHud />

      {/* Portrait in a glass shard, where the game shows the protagonist */}
      <div
        aria-hidden="true"
        className="menu-side pointer-events-none absolute right-0 top-1/2 hidden h-[84vh] w-[40vw] max-w-[640px] -translate-y-1/2 lg:block"
      >
        {/* layered frames behind the shard, like the About portrait */}
        <div
          className="absolute inset-0 translate-x-4 translate-y-4 bg-p3rpink"
          style={{ clipPath: "polygon(28% 0, 100% 5%, 100% 100%, 0 90%)" }}
        />
        <div
          className="absolute inset-0 -translate-x-3 -translate-y-3 bg-p3r1"
          style={{ clipPath: "polygon(28% 0, 100% 5%, 100% 100%, 0 90%)" }}
        />
        <div className="absolute inset-0 bg-white" style={{ clipPath: "polygon(28% 0, 100% 5%, 100% 100%, 0 90%)" }}>
          <div className="absolute inset-[6px]" style={{ clipPath: "polygon(28% 0, 100% 5%, 100% 100%, 0 90%)" }}>
            <img src={profile.portrait} alt="" className="h-full w-full object-cover" />
            {/* light blue tint at the top, darker at the bottom so the name reads */}
            <div className="absolute inset-0 bg-gradient-to-b from-p3r1/20 via-transparent to-bg1/85" />
            <div className="absolute -left-1/4 top-0 h-full w-1/4 rotate-12 bg-white/20 blur-sm" />
          </div>
        </div>
        <div className="absolute bottom-[9%] left-[14%] right-[6%] -rotate-3">
          <p className="inline-block -skew-x-12 bg-p3rpink px-3 py-0.5 font-rodin text-sm uppercase italic tracking-widest text-white">
            {profile.role}
          </p>
          <p className="mt-1 whitespace-nowrap font-skip text-[clamp(2.5rem,4.2vw,4.25rem)] leading-none text-white drop-shadow-[0_4px_0_#000BB5]">
            {profile.name}
          </p>
        </div>
      </div>

      {/* MENU */}
      <div className="flex flex-col items-start absolute z-10 mt-28 sm:mt-0" role="menu">
        {ITEMS.map((item, i) => (
          <div key={item.page} className="relative inline-block">
            <button
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              type="button"
              role="menuitem"
              className={`${btnBase} ${isLit(i) ? "text-black" : item.color}`}
              style={{ transform: item.transform }}
              onClick={(e) => open(i, e)}
              onMouseEnter={() => setSelected(i)}
              onFocus={() => setSelected(i)}
            >
              <div className={`${triBox(i)} bg-p3rpink pink-tri-scale`} style={{ ...triStyle1, ...widen(i) }} />
              <div className={`${triBox(i)} bg-white`} style={{ ...triStyle2, ...widen(i) }} />

              <span className="relative z-10 menubutt inline-block">{item.label}</span>

              <span aria-hidden="true" className={`mask-tri-sync ${redText(i)}`} style={{ ...triStyle1, ...widen(i) }}>
                {item.label}
              </span>
              <span aria-hidden="true" className={redText(i)} style={{ ...triStyle2, ...widen(i) }}>
                {item.label}
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Help line for the selected item */}
      <div className="absolute bottom-0 left-0 right-0 z-10 flex items-end justify-between gap-4 p-4 md:p-6">
        <div
          className={`max-w-[70%] -skew-x-12 bg-white px-5 py-2 transition-opacity duration-200 ${
            selected === null ? "opacity-0" : "opacity-100"
          }`}
        >
          <p key={selected} className="menu-help skew-x-12 font-rodin italic text-bg1 md:text-lg">
            {selected !== null && ITEMS[selected].help}
          </p>
        </div>
        <div className="menu-hints hidden items-center gap-4 font-rodin text-sm uppercase italic text-white sm:flex">
          <span className="flex items-center gap-2">
            <kbd className="rounded-sm bg-white px-1.5 py-0.5 text-xs not-italic text-bg1">↑↓</kbd> Select
          </span>
          <span className="flex items-center gap-2">
            <kbd className="rounded-sm bg-white px-1.5 py-0.5 text-xs not-italic text-bg1">Enter</kbd> Open
          </span>
        </div>
      </div>
    </div>
  );
}

export default P3Menu;
