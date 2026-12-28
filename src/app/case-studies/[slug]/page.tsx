import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlowDrawing } from "@/components/drawings/flow-drawing";
import { LoanDrawing } from "@/components/drawings/loan-drawing";
import { LifeOsBoard } from "@/components/home/life-os-board";
import { SiteFooter } from "@/components/site-footer";
import { caseStudies, profile, type CaseStudySection } from "@/content/profile";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) return {};
  const path = `/case-studies/${study.slug}`;
  return {
    title: study.seo.title,
    description: study.seo.description,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, siteName: profile.name, title: study.seo.title, description: study.seo.description },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) notFound();

  return (
    <>
      <main id="main" className="flex-1 pt-24 pb-16 md:pt-28 print:py-0">
        <div className="shell">
          <Link href={study.back.href} className="link inline-flex min-h-11 items-center print:hidden">
            {study.back.label}
          </Link>
          <article className="mt-6 md:mt-10">
            <header>
              <h1 className="display max-w-[12em] text-[clamp(2.5rem,1.2rem+5vw,6rem)] text-bright">{study.title}</h1>
              <p className="mt-4 text-lg text-balance">{study.meta}</p>
              <p className="mt-1 text-dim">{study.stack.join(", ")}</p>
            </header>

            {study.drawing === "life-os" && (
              <div className="mt-10 md:mt-14">
                <LifeOsBoard />
              </div>
            )}
            {study.drawing && study.drawing !== "life-os" && (
              <div className="panel mt-10 p-5 sm:p-8 md:mt-14 lg:p-12">
                {study.drawing === "loan" ? <LoanDrawing /> : <FlowDrawing drawing={study.drawing} />}
              </div>
            )}

            <div className="mt-10 md:mt-16">
              {study.sections.map((section) => (
                <StudySection key={section.heading} section={section} />
              ))}
            </div>

            <p className="mt-10 border-t border-line pt-8 print:hidden">
              <a href={`mailto:${profile.email}`} className="button">
                Email me
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/** Same grid as the home page: heading on the left, reading column beside it. */
function StudySection({ section }: { section: CaseStudySection }) {
  const id = section.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section aria-labelledby={id} className="grid gap-x-10 gap-y-3 border-t border-line py-8 lg:grid-cols-12 lg:py-12">
      <h2 id={id} className="display text-[1.75rem] text-bright lg:col-span-4">
        {section.heading}
      </h2>
      <div className="max-w-[42rem] space-y-4 text-lg leading-relaxed lg:col-span-8">
        {section.paragraphs?.map((paragraph) => (
          <p key={paragraph} className="text-pretty">
            {paragraph}
          </p>
        ))}
        {section.bullets && (
          <ul className="list-disc space-y-2 pl-5 marker:text-dim">
            {section.bullets.map((bullet) => (
              <li key={bullet} className="pl-1 text-pretty">
                {bullet}
              </li>
            ))}
          </ul>
        )}
        {section.steps && (
          <ol className="list-decimal space-y-2 pl-6 marker:font-medium marker:text-bright">
            {section.steps.map((step) => (
              <li key={step} className="pl-1 text-pretty">
                {step}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
