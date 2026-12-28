"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DotPicture } from "@/components/ui/dot-picture";
import type { Project } from "@/content/profile";
import { onScrollFrame } from "@/lib/scroll";

/**
 * On wide screens one dot picture stays beside the list and redraws itself for
 * the project being read, or pointed at. On phones each project has its own.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [reading, setReading] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const active = pointed ?? reading;

  useEffect(() => {
    const rows = [...(listRef.current?.children ?? [])];
    return onScrollFrame(() => {
      const middle = window.innerHeight * 0.52;
      const gaps = rows.map((row) => {
        const box = row.getBoundingClientRect();
        return Math.abs(box.top + box.height / 2 - middle);
      });
      setReading(gaps.indexOf(Math.min(...gaps)));
    });
  }, []);

  return (
    <div className="mt-4 grid gap-x-16 lg:mt-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] xl:gap-x-24 print:mt-4 print:block">
      <div className="project-picture max-lg:hidden print:hidden">
        <DotPicture picture={projects[active]!.picture} className="w-full" />
      </div>
      <ul ref={listRef} className="lg:py-[max(3rem,9svh)] print:py-0">
        {projects.map((project, i) => (
          <li
            key={project.href}
            data-active={i === active}
            onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(i)}
            onPointerLeave={() => setPointed(null)}
            onFocus={() => setPointed(i)}
            onBlur={() => setPointed(null)}
            className="project-row relative flex flex-col justify-center py-10 sm:max-lg:flex-row sm:max-lg:items-center sm:max-lg:justify-start sm:max-lg:gap-12 lg:min-h-[max(17rem,37svh)] print:min-h-0 print:py-3"
          >
            <DotPicture picture={project.picture} className="w-[min(100%,15.5rem)] shrink-0 self-center max-sm:mb-7 lg:hidden print:hidden" />
            <div>
              <h3 className="text-[clamp(1.875rem,1.4rem+1.7vw,3rem)] leading-[1.05] font-medium tracking-[-0.035em] text-balance text-bright print:text-[13pt]">
                {/* The link covers the whole row, so the row is one big target. */}
                <Link href={project.href} className="project-link after:absolute after:inset-0">
                  {project.title}
                </Link>
              </h3>
              <p className="mt-3 text-dim">{project.role}</p>
              <p className="mt-4 max-w-[36rem] text-lg leading-relaxed text-pretty print:text-[length:inherit]">{project.summary}</p>
              <p className="mt-3 text-dim">{project.stack.join(", ")}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
