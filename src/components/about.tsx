import { useRef } from "react";
import { profile } from "../data/content";
import { Panel, SectionTitle, Tag } from "./p3ui";
import { useEntrance } from "./p3hooks";

const MAX_RANK = 6;

// "Status" screen: portrait, name and level, social-stat bars, bio.
function About({ animateIn = false }: { animateIn?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const play = useEntrance(ref, animateIn);

  return (
    <section ref={ref} data-animate={play} className="mx-auto w-full max-w-6xl pb-24">
      <SectionTitle title="Status" kicker="About" />

      <div className="mt-12 grid items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        {/* Portrait in layered, tilted frames */}
        <div className="p3-enter relative mx-auto aspect-square w-[min(80vw,340px)] rotate-3">
          <div className="absolute inset-0 translate-x-4 translate-y-4 bg-p3rpink" style={{ clipPath: "polygon(6% 0, 100% 4%, 94% 100%, 0 95%)" }} />
          <div className="absolute inset-0 -translate-x-3 -translate-y-3 bg-p3r1" style={{ clipPath: "polygon(6% 0, 100% 4%, 94% 100%, 0 95%)" }} />
          <img
            src={profile.portrait}
            alt={profile.name}
            className="relative h-full w-full bg-white object-cover p-2"
            style={{ clipPath: "polygon(6% 0, 100% 4%, 94% 100%, 0 95%)" }}
          />
        </div>

        <div>
          <div className="p3-enter flex items-end gap-4">
            <p className="font-rodin italic uppercase text-p3r2">
              Lv <span className="text-5xl text-white md:text-6xl">{profile.level}</span>
            </p>
            <div className="mb-2 h-1 flex-1 -skew-x-[30deg] bg-p3r1/50" />
          </div>
          <h2 className="p3-enter mt-1 font-skip text-[clamp(2.5rem,6vw,4.5rem)] leading-tight text-white">
            {profile.name}
          </h2>
          <p className="p3-enter -mt-1 font-rodin italic uppercase tracking-widest text-p3rpink">
            {profile.role}
          </p>

          <div className="mt-8 space-y-4">
            {profile.stats.map((s) => (
              <div key={s.label} className="p3-enter flex items-center gap-4">
                <span className="w-28 shrink-0 font-rodin italic uppercase text-p3r2 md:w-36 md:text-lg">{s.label}</span>
                <div className="flex gap-1.5">
                  {Array.from({ length: MAX_RANK }, (_, i) => (
                    // Skew lives on the wrapper: the entrance animation
                    // writes an inline transform on .p3-seg.
                    <span key={i} className="block h-4 w-5 -skew-x-[25deg] md:w-8">
                      <span className={`p3-seg block h-full w-full origin-left ${i < s.rank ? "bg-p3r1" : "bg-white/15"}`} />
                    </span>
                  ))}
                </div>
                <span className="hidden font-rodin italic uppercase text-white sm:inline">{s.rankName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Panel className="p3-enter mt-14">
        <p className="mb-2 font-rodin text-sm uppercase italic tracking-widest text-p3rpink">Profile</p>
        <p className="text-lg leading-relaxed md:text-xl">{profile.bio}</p>
        <div className="mt-6 space-y-3">
          {Object.entries(profile.skills).map(([group, items]) => (
            <div key={group} className="flex flex-wrap items-center gap-2">
              <span className="w-28 font-rodin text-sm uppercase italic text-bg1/60">{group}</span>
              {items.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
}

export default About;
