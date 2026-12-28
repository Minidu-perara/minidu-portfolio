import Image from "next/image";
import type { ReactNode } from "react";
import { Opening } from "@/components/home/opening";
import { ParallaxScrolling } from "@/components/ui/parallax-scrolling";
import { profile } from "@/content/profile";

/** Three layers at three speeds: the gradient, the name, then the portrait in front of it. */
export function Hero({ background }: { background: ReactNode }) {
  const [first, last] = profile.name.split(" ");
  return (
    <section id="top" aria-label="Introduction" className="hero relative">
      <ParallaxScrolling className="relative flex min-h-[max(100svh,36rem)] flex-col justify-end overflow-clip print:min-h-0">
        <div data-parallax-y="60" className="absolute inset-0 print:hidden">
          {background}
        </div>
        <div data-parallax-y="34" className="absolute inset-0 print:static">
          <p className="hero-name display">
            <span>{first}</span> <span>{last}</span>
          </p>
        </div>
        <div data-parallax-y="10" className="absolute inset-0 print:hidden">
          <Image src={profile.cutout.src} alt={profile.cutout.alt} preload sizes="(min-width: 64rem) min(66vh, 44vw), 93vw" className="hero-portrait" />
        </div>
        <div className="hero-fade print:hidden" />

        <div className="shell relative grid max-w-none items-end gap-x-10 gap-y-4 pb-6 sm:pb-8 lg:grid-cols-[1fr_auto] lg:pb-10">
          <h1 className="display max-w-[11em] text-[clamp(2.125rem,1.5rem+2.4vw,3.5rem)] text-balance max-lg:[@media(height<42rem)]:text-[1.75rem] text-bright">{profile.headline}</h1>
          <div className="lg:text-right">
            <p className="text-bright">{profile.title}</p>
            <p>{profile.location}</p>
            <div className="actions mt-5 lg:justify-end print:hidden">
              <a href={`mailto:${profile.email}`} className="button">
                Email me
              </a>
              <a href={profile.resume.href} download={profile.resume.downloadName} className="button button-quiet">
                Download CV
              </a>
            </div>
          </div>
        </div>
        <Opening />
      </ParallaxScrolling>
    </section>
  );
}
