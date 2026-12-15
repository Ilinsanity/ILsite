import { useRef } from "react";
import { jobs, type Job } from "../data/content";
import { ListRow, Panel, SectionTitle, StackedCards } from "./p3ui";
import { useEntrance, useListNav } from "./p3hooks";

function JobCard({ job, className }: { job: Job; className?: string }) {
  return (
    <Panel className={className}>
      <p className="font-rodin text-sm uppercase italic tracking-widest text-p3rpink">{job.period}</p>
      <h2 className="mt-1 font-rodin text-3xl uppercase italic -tracking-wide md:text-4xl">{job.role}</h2>
      <p className="font-rodin uppercase italic text-bg1/60">
        {job.company} <span className="text-p3r1">/</span> {job.location}
      </p>
      <ul className={job.points.length ? "mt-6 space-y-3" : "hidden"}>
        {job.points.map((p) => (
          <li key={p} className="flex gap-3 text-base leading-snug md:text-lg">
            <span className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-p3r1" />
            {p}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Quest-log style: job list on the left, details of the selected one on the right.
function Work({ animateIn = false }: { animateIn?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const play = useEntrance(ref, animateIn);
  const [index, setIndex] = useListNav(jobs.length);

  return (
    <section ref={ref} data-animate={play} className="mx-auto w-full max-w-6xl pb-24">
      <SectionTitle title="Experience" kicker="Requests" />

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-2 pl-5">
          {jobs.map((j, i) => (
            <ListRow
              key={j.company + j.period}
              number={String(i + 1).padStart(2, "0")}
              label={j.company}
              selected={i === index}
              onSelect={() => setIndex(i)}
              right={
                <span
                  className={`-skew-x-12 px-2 py-0.5 text-xs ${
                    j.current ? "bg-p3rpink text-white" : i === index ? "bg-bg1/15 text-bg1" : "bg-white/15 text-white/70"
                  }`}
                >
                  {j.current ? "Active" : "Cleared"}
                </span>
              }
            />
          ))}
        </div>

        <StackedCards items={jobs} index={index} render={(j, cls) => <JobCard job={j} className={cls} />} />
      </div>
    </section>
  );
}

export default Work;
