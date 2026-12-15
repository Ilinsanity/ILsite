import { useState, useRef, useCallback } from "react";
import { animate } from "animejs";
import P3menu from "./components/p3menu.tsx";
import About from "./components/about.tsx";
import Work from "./components/work.tsx";
import Projects from "./components/projects.tsx";

type Page = "about" | "work" | "projects" | "contact";

// Colors for the two leading reveal rings, from outermost to innermost.
const RING_WHITE = "#FFFFFF";
const RING_LIGHT_BLUE = "#5B7FFF"; // a lighter tint of the base #000BB5

// Total time for the whole reveal, and how much later each successive
// ring starts. All three rings are timed to reach full size at the same
// moment, so they read as converging rings that vanish together right
// as the new content finishes revealing.
const REVEAL_DURATION = 1300;
const BLUE_DELAY = 140;
const CONTENT_DELAY = 300;

function Appprev() {
  const [activePage, setActivePage] = useState<Page | null>(null);
  const [transition, setTransition] = useState<{ target: Page | null } | null>(
    null,
  );
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const whiteRingRef = useRef<HTMLDivElement>(null);
  const blueRingRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  // The menu remounts fresh every time it's shown (once as the reveal
  // layer mid-transition, then again as the base layer once committed),
  // so its own mount-based effect can't tell "first ever" from "again".
  // Track it here instead, so the entrance animation only plays once.
  const menuHasAnimatedRef = useRef(false);

  const transitionTo = useCallback(
    (toPage: Page | null, e?: React.MouseEvent) => {
      if (isAnimating.current || !containerRef.current) return;
      if (toPage === activePage) return;
      isAnimating.current = true;

      const rect = containerRef.current.getBoundingClientRect();
      const originX = e ? e.clientX - rect.left : rect.width / 2;
      const originY = e ? e.clientY - rect.top : rect.height / 2;

      // Distance from the origin point to the farthest corner of the
      // container, so the circles fully cover the screen once grown.
      const maxRadius = Math.hypot(
        Math.max(originX, rect.width - originX),
        Math.max(originY, rect.height - originY),
      );

      setOrigin({ x: originX, y: originY });
      setTransition({ target: toPage });

      // Wait for the rings (clipped to a 0px circle) to paint before
      // driving the reveal, so there's no flash of the full page.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (
            !whiteRingRef.current ||
            !blueRingRef.current ||
            !overlayRef.current
          ) {
            isAnimating.current = false;
            return;
          }

          const clipTo = (el: HTMLDivElement, r: number) => {
            el.style.clipPath = `circle(${r}px at ${originX}px ${originY}px)`;
          };

          const whiteState = { r: 0 };
          animate(whiteState, {
            r: maxRadius,
            duration: REVEAL_DURATION,
            ease: "outQuad",
            onUpdate: () => {
              if (whiteRingRef.current) clipTo(whiteRingRef.current, whiteState.r);
            },
          });

          const blueState = { r: 0 };
          animate(blueState, {
            r: maxRadius,
            duration: REVEAL_DURATION - BLUE_DELAY,
            delay: BLUE_DELAY,
            ease: "outQuad",
            onUpdate: () => {
              if (blueRingRef.current) clipTo(blueRingRef.current, blueState.r);
            },
          });

          const contentState = { r: 0 };
          animate(contentState, {
            r: maxRadius,
            duration: REVEAL_DURATION - CONTENT_DELAY,
            delay: CONTENT_DELAY,
            ease: "outQuad",
            onUpdate: () => {
              if (overlayRef.current) clipTo(overlayRef.current, contentState.r);
            },
            onComplete: () => {
              setActivePage(toPage);
              setTransition(null);
              isAnimating.current = false;
            },
          });
        });
      });
    },
    [activePage],
  );

  const renderContent = (page: Page | null) => {
    if (page === null) {
      return (
        <div className="h-full">
          <P3menu
            onNavigate={transitionTo}
            activePage={page}
            playEntranceAnimation={!menuHasAnimatedRef.current}
            onEntranceAnimationStart={() => {
              menuHasAnimatedRef.current = true;
            }}
          />
        </div>
      );
    }

    return (
      <div className="relative h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden p-4 md:p-8">
        <button
          type="button"
          onClick={(e) => transitionTo(null, e)}
          className="absolute top-4 left-4 md:top-6 md:left-6 rounded border border-white/60 px-4 py-2 text-white font-rodin uppercase tracking-wide hover:bg-white hover:text-[#000BB5] transition-colors"
        >
          Return To Menu
        </button>

        <div className="h-full flex items-center justify-center pt-16 md:pt-20">
          {page === "about" && <About />}
          {page === "work" && <Work />}
          {page === "projects" && <Projects />}
          {page === "contact" && (
            <h1 className="text-white font-rodin text-4xl">Contact</h1>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-screen bg-[#000BB5] overflow-hidden">
      <div ref={containerRef} className="relative h-full w-full">
        {/* base layer: whatever is currently active */}
        <div
          className={`absolute inset-0 z-0 ${transition ? "pointer-events-none" : ""}`}
        >
          {renderContent(activePage)}
        </div>

        {/* double-ring reveal: white ring, then a lighter-blue ring, then
            the incoming page itself, each a growing circle from the
            click origin, timed to converge together */}
        {transition && (
          <>
            <div
              ref={whiteRingRef}
              className="absolute inset-0 z-10"
              style={{
                backgroundColor: RING_WHITE,
                clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`,
              }}
            />
            <div
              ref={blueRingRef}
              className="absolute inset-0 z-20"
              style={{
                backgroundColor: RING_LIGHT_BLUE,
                clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`,
              }}
            />
            <div
              ref={overlayRef}
              className="absolute inset-0 z-30 bg-[#000BB5]"
              style={{
                clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`,
              }}
            >
              {renderContent(transition.target)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Appprev;
