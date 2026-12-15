import { useCallback, useRef } from "react";
import { contacts } from "../data/content";
import { ListRow, Panel, SectionTitle, StackedCards } from "./p3ui";
import { useEntrance, useListNav } from "./p3hooks";

const openContact = (href: string) => {
  if (href.startsWith("mailto:")) window.location.href = href;
  else window.open(href, "_blank", "noopener");
};

// System-menu style: pick a channel, Enter or click opens it.
function Contact({ animateIn = false }: { animateIn?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const play = useEntrance(ref, animateIn);
  const confirm = useCallback((i: number) => openContact(contacts[i].href), []);
  const [index, setIndex] = useListNav(contacts.length, confirm);

  return (
    <section ref={ref} data-animate={play} className="mx-auto w-full max-w-6xl pb-24">
      <SectionTitle title="Contact" kicker="System" />

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-2 pl-5">
          {contacts.map((item, i) => (
            <ListRow
              key={item.label}
              label={item.label}
              selected={i === index}
              onSelect={() => setIndex(i)}
              onActivate={() => openContact(item.href)}
            />
          ))}
        </div>

        <StackedCards
          items={contacts}
          index={index}
          render={(item, cls) => (
            <Panel className={cls}>
              <p className="font-rodin text-sm uppercase italic tracking-widest text-p3rpink">{item.label}</p>
              <p className="mt-2 break-all font-rodin text-2xl italic md:text-3xl">{item.value}</p>
              <p className="mt-6 font-rodin text-sm uppercase italic text-bg1/60">Press Enter or click to open</p>
            </Panel>
          )}
        />
      </div>
    </section>
  );
}

export default Contact;
