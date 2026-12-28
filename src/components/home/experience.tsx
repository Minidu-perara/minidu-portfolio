import Image from "next/image";
import type { CSSProperties } from "react";
import { InView } from "@/components/ui/in-view";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { experience, type Quote } from "@/content/profile";

/** The roles down a line, newest first. The gradient runs along it as you read. */
export function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="pt-24 md:pt-40 print:py-4">
      <div className="shell">
        <h2 id="experience-heading" className="section-title">
          Experience
        </h2>
        <ScrollProgress className="timeline mt-12 md:mt-20">
          <ol className="grid gap-y-16 md:gap-y-28 print:gap-y-6">
            {experience.map((role) => (
              <li key={`${role.role}-${role.period}`} data-step className="timeline-step grid gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="lg:sticky lg:top-28 lg:self-start">
                  <h3 className="text-[clamp(1.75rem,1.4rem+1.3vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.03em] text-balance text-bright">{role.role}</h3>
                  {role.company && <p className="mt-3 text-xl text-bright">{role.company}</p>}
                  <p className="mt-2 text-dim">{[role.place, role.period].filter(Boolean).join(". ")}</p>
                </div>
                <div>
                  <ul className="max-w-[42rem] list-disc space-y-3 pl-4.5 text-lg leading-relaxed marker:text-dim">
                    {role.points.map((point) => (
                      <li key={point} className="pl-0.5 text-pretty">
                        {point}
                      </li>
                    ))}
                  </ul>
                  {role.quote && <SpokenQuote quote={role.quote} />}
                  {role.photo && (
                    <InView className="mt-10 md:mt-14 print:hidden">
                      <Image
                        src={role.photo.src}
                        alt={role.photo.alt}
                        placeholder="blur"
                        sizes="(min-width: 1312px) 42rem, (min-width: 1024px) 54vw, 88vw"
                        className="dot-reveal w-full rounded-[14px]"
                      />
                    </InView>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </ScrollProgress>
      </div>
    </section>
  );
}

/** A client's words, brightening one by one as they are scrolled past. */
function SpokenQuote({ quote }: { quote: Quote }) {
  const words = `“${quote.text}”`.split(" ");
  return (
    <ScrollProgress from={0.86} to={0.58} className="mt-10 md:mt-16 print:mt-4">
      <figure>
        <blockquote
          className="spoken text-[clamp(1.625rem,1.15rem+1.9vw,2.75rem)] leading-[1.16] font-medium tracking-[-0.03em] text-pretty print:text-[13pt]"
          style={{ "--n": words.length } as CSSProperties}
        >
          {words.map((word, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </blockquote>
        <figcaption className="mt-5 text-dim">{quote.credit}</figcaption>
      </figure>
    </ScrollProgress>
  );
}
