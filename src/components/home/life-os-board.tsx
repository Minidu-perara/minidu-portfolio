import type { ReactNode } from "react";
import { LifeOsPath } from "@/components/home/life-os-path";
import { DayChart } from "@/components/ui/day-chart";
import { InView } from "@/components/ui/in-view";
import { StrandChart } from "@/components/ui/strand-chart";
import { lifeOsSample } from "@/content/profile";

/** Life OS at a glance: the route a change takes, then two charts of invented numbers. */
export function LifeOsBoard() {
  const { note, day, areas } = lifeOsSample;
  return (
    <div className="space-y-20 md:space-y-32">
      <Part title="How a change reaches my data">
        <LifeOsPath />
      </Part>
      <Part title={day.title} note={note} className="print:hidden">
        <DayChart above={day.applied} below={day.turnedAway} labels={day.labels} description={day.description} />
      </Part>
      <Part title={areas.title} note={note} className="print:hidden">
        <InView>
          <StrandChart label="Period" periods={areas.periods} items={areas.items} caption={areas.caption} />
        </InView>
      </Part>
    </div>
  );
}

function Part({ title, note, className, children }: { title: string; note?: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className={`print:break-inside-avoid ${className ?? ""}`}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line pt-5 md:mb-8 print:break-after-avoid">
        <p className="text-xl font-medium tracking-tight text-bright md:text-2xl">{title}</p>
        {note && <p>{note}</p>}
      </div>
      {children}
    </div>
  );
}
