import type { CSSProperties } from "react";
import { InView } from "@/components/ui/in-view";
import { education, experience } from "@/content/profile";
import { monthsOf, toSpan } from "@/lib/months";

export function EducationSection() {
  return (
    <section id="education" aria-labelledby="education-heading" className="pt-24 md:pt-40 print:py-4">
      <div className="shell">
        <h2 id="education-heading" className="section-title">
          Education
        </h2>
        <DegreeMonths />
        <ul className="mt-12 grid gap-10 md:mt-16 md:grid-cols-2 print:mt-4">
          {education.map((item) => (
            <li key={item.title}>
              <h3 className="text-2xl leading-tight font-medium tracking-tight text-bright">{item.title}</h3>
              <p className="mt-2 text-lg">{item.place}</p>
              <p className="text-dim">{item.period}</p>
              {item.text && <p className="mt-3 text-pretty">{item.text}</p>}
              {item.verify && (
                <a href={item.verify} className="link inline-flex min-h-11 items-center">
                  Verify the certificate
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The degree as a row of months, taller and coloured where there was work alongside it. */
function DegreeMonths() {
  const degree = toSpan(education[0]!.period);
  if (!degree) return null;
  const months = monthsOf(degree, experience.map((role) => toSpan(role.period)));
  // Oldest first, the order they appear along the row.
  const shown = [...new Set(months)].filter((role) => role >= 0);
  const toneOf = (role: number) => (role < 0 ? "var(--g1)" : `var(--g${[3, 2, 4][shown.indexOf(role) % 3]})`);
  const years = months.flatMap((_, i) => ((degree.first + i) % 12 === 0 ? [{ year: (degree.first + i) / 12, at: i }] : []));
  return (
    <InView className="mt-12 md:mt-16 print:hidden">
      <figure>
        <div aria-hidden className="months" style={{ "--count": months.length } as CSSProperties}>
          {months.map((role, i) => (
            <span key={i} className={role < 0 ? "" : "is-work"} style={{ "--i": i, "--tone": toneOf(role) } as CSSProperties} />
          ))}
          {years.map(({ year, at }) => (
            <small key={year} style={{ "--at": at } as CSSProperties}>
              {year}
            </small>
          ))}
        </div>
        <figcaption className="flex flex-wrap gap-x-7 gap-y-2 text-base">
          <Key tone="var(--g1)">{education[0]!.place.split(",")[0]}</Key>
          {shown.map((role) => (
            <Key key={role} tone={toneOf(role)}>
              {experience[role]!.short ?? experience[role]!.company ?? experience[role]!.role}
            </Key>
          ))}
        </figcaption>
      </figure>
    </InView>
  );
}

function Key({ tone, children }: { tone: string; children: string | undefined }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden className="size-2.5 rounded-full" style={{ background: tone }} />
      {children}
    </span>
  );
}
