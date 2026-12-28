import Link from "next/link";
import { LoanDrawing } from "@/components/drawings/loan-drawing";
import { LifeOsBoard } from "@/components/home/life-os-board";
import { ParallaxScrolling } from "@/components/ui/parallax-scrolling";
import { selectedWork } from "@/content/profile";

type Work = (typeof selectedWork)[keyof typeof selectedWork];

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-heading" className="overflow-x-clip pt-10 md:pt-16 print:pt-4">
      {/* The title drifts sideways behind the first piece of work. */}
      <ParallaxScrolling start="top bottom" end="bottom top">
        <h2 id="work-heading" data-parallax-x="-16" className="work-title display text-bright">
          Selected work
        </h2>
      </ParallaxScrolling>
      <div className="shell relative">
        <div className="panel p-5 sm:p-8 lg:p-12">
          <WorkIntro work={selectedWork.loan} />
          <div className="mt-8 border-t border-line pt-8 md:mt-12 md:pt-12">
            <LoanDrawing />
          </div>
        </div>

        <div id="life-os" className="pt-24 md:pt-40 print:pt-6">
          <WorkIntro work={selectedWork.lifeOs} />
          <div className="mt-8 md:mt-14">
            <LifeOsBoard />
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkIntro({ work }: { work: Work }) {
  return (
    <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h3 className="display max-w-[13em] text-[clamp(2rem,1.3rem+2.8vw,3.75rem)] text-bright">{work.title}</h3>
        <p className="mt-4 text-balance">{work.label}</p>
      </div>
      <div className="lg:col-span-5">
        <p className="text-lg text-pretty">{work.summary}</p>
        <p className="mt-3 text-base text-dim">{work.stack.join(", ")}</p>
        <Link href={work.link.href} className="button button-quiet mt-5">
          {work.link.label}
        </Link>
      </div>
    </div>
  );
}
