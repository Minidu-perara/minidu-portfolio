import type { ReactNode } from "react";
import { SayHi } from "@/components/home/say-hi";
import { profile } from "@/content/profile";

/** The page closes on the gradient it opened with. */
export function ContactSection({ background }: { background: ReactNode }) {
  const { contact, email, resume } = profile;
  return (
    <section id="contact" aria-labelledby="contact-heading" className="mt-16 md:mt-24 print:mt-0">
      <div className="shell relative z-10 pt-16 md:pt-28 print:pt-0">
        <h2 id="contact-heading" className="display max-w-[10em] text-[clamp(2.75rem,1.2rem+6.6vw,7.5rem)] leading-[0.98] text-bright">
          {contact.heading}
        </h2>
        <div className="mt-8 grid items-end gap-x-10 gap-y-7 md:mt-12 lg:grid-cols-[1fr_auto]">
          <p className="max-w-[32rem] text-lg text-pretty sm:text-xl sm:leading-normal">{contact.text}</p>
          <div className="lg:text-right">
            <div className="actions lg:justify-end print:hidden">
              <a href={`mailto:${email}`} className="button">
                Email me
              </a>
              <a href={resume.href} download={resume.downloadName} className="button button-quiet">
                Download CV
              </a>
            </div>
            <a href={`mailto:${email}`} className="link mt-3 inline-flex min-h-11 items-center break-all">
              {email}
            </a>
          </div>
        </div>
      </div>
      <SayHi background={background} />
    </section>
  );
}
