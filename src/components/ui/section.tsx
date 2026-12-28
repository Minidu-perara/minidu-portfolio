import type { ReactNode } from "react";

type SectionProps = { id: string; title: string; children: ReactNode };

/** The page's plain sections: a large heading on the left, content in the wider column. */
export function Section({ id, title, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="pt-24 md:pt-40 print:py-4">
      <div className="shell grid gap-x-10 gap-y-8 lg:grid-cols-12">
        <h2 id={headingId} className="display text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] text-bright lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          {title}
        </h2>
        <div className="lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}
