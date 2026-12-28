"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import type { SkillGroup } from "@/content/profile";
import { onScrollFrame } from "@/lib/scroll";

/**
 * Every skill as one run of large words. The group being read takes a colour
 * and the ones already read stay bright. A pointer picks a group out.
 */
export function SkillsWall({ skills }: { skills: SkillGroup[] }) {
  const wallRef = useRef<HTMLDListElement>(null);
  // Everything reads as "done" until a script knows how far the reader is.
  const [reading, setReading] = useState(skills.length);
  const [pointed, setPointed] = useState<number | null>(null);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const groups = [...wall.children];
    return onScrollFrame(() => {
      const line = window.innerHeight * 0.6;
      setReading(groups.filter((group) => group.getBoundingClientRect().bottom < line).length - (wall.getBoundingClientRect().top > line ? 1 : 0));
    });
  }, []);

  const stateOf = (i: number) => {
    if (pointed !== null) return pointed === i ? "now" : "later";
    return i === reading ? "now" : i < reading ? "done" : "later";
  };

  return (
    <dl ref={wallRef} className="skills-wall mt-10 md:mt-16 print:mt-4" onPointerLeave={() => setPointed(null)}>
      {skills.map(({ area, items }, i) => (
        <div key={area} data-state={stateOf(i)} onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(i)}>
          <dt>{area}</dt>
          {/* Holds the label to its first word. */}
          {"\u00a0"}
          {items.map((item, j) => (
            <Fragment key={item}>
              {/* "scikit-learn" stays whole; phrases may wrap. */}
              <dd className={/^\S+-\S+$/.test(item) ? "whitespace-nowrap" : undefined} style={{ "--i": j } as CSSProperties}>
                {item}
              </dd>{" "}
            </Fragment>
          ))}
        </div>
      ))}
    </dl>
  );
}
