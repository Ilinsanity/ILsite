import { useCallback, useRef } from "react";
import { projects, type Project } from "../data/content";
import { ListRow, Panel, SectionTitle, StackedCards, Tag } from "./p3ui";
import { useEntrance, useListNav } from "./p3hooks";

function ProjectCard({ project, n, className }: { project: Project; n: number; className?: string }) {
  return (
    <Panel className={className}>
      <p className="font-rodin text-sm uppercase italic tracking-widest text-p3rpink">
        Project {String(n).padStart(2, "0")}
        {project.date && <span className="text-bg1/50"> / {project.date}</span>}
      </p>
      <h2 className="mt-1 font-rodin text-3xl uppercase italic -tracking-wide md:text-4xl">{project.name}</h2>
      <p className="mt-4 text-lg leading-relaxed">{project.summary}</p>
      {project.points.length > 0 && (
        <ul className="mt-4 space-y-2">
          {project.points.map((p) => (
            <li key={p} className="flex gap-3 leading-snug">
              <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-p3r1" />
              {p}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {project.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
      {project.links.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-4">
          {project.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-rodin uppercase italic text-bg1 underline decoration-p3rpink decoration-4 underline-offset-4 hover:text-p3rpink"
            >
              {l.label} →
            </a>
          ))}
        </div>
      )}
    </Panel>
  );
}

// Item-list style: project list, selected project's card flips in beside it.
function Projects({ animateIn = false }: { animateIn?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const play = useEntrance(ref, animateIn);
  const open = useCallback((i: number) => {
    const link = projects[i].links[0];
    if (link) window.open(link.href, "_blank", "noopener");
  }, []);
  const [index, setIndex] = useListNav(projects.length, open);

  return (
    <section ref={ref} data-animate={play} className="mx-auto w-full max-w-6xl pb-24">
      <SectionTitle title="Projects" kicker="Items" />

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-2 pl-5">
          {projects.map((p, i) => (
            <ListRow
              key={p.name}
              label={p.name}
              selected={i === index}
              onSelect={() => setIndex(i)}
              right={<span className="text-sm opacity-70">×{p.tags.length}</span>}
            />
          ))}
        </div>

        <StackedCards
          items={projects}
          index={index}
          render={(p, cls) => <ProjectCard project={p} n={projects.indexOf(p) + 1} className={cls} />}
        />
      </div>
    </section>
  );
}

export default Projects;
