import type { ReactNode } from "react";
import { PortraitLines } from "@/components/drawings/portrait-lines";
import { InView } from "@/components/ui/in-view";
import { profile } from "@/content/profile";

/** The drawing from the opening, back in front of the glow and talking. The bubble is a link that starts an email. */
export function SayHi({ background }: { background: ReactNode }) {
  return (
    <div className="relative -mt-[8svh] h-[max(72svh,26rem)] print:hidden">
      <div aria-hidden className="contact-gradient absolute inset-0">
        {background}
      </div>
      <InView className="absolute inset-0 overflow-clip">
        <div className="say-hi">
          <PortraitLines className="block size-full" viewBox="-75 70 925 930" />
          <a href={`mailto:${profile.email}`} className="bubble">
            <svg viewBox="0 0 400 250" aria-hidden fill="none" className="absolute inset-0 size-full">
              <path
                d="M64 20C150 9 262 7 336 18C378 25 393 58 389 104C386 152 370 180 328 189C337 212 356 231 385 245C340 243 299 226 275 195C200 203 120 202 62 192C23 184 9 150 12 104C14 58 25 26 64 20Z"
                pathLength={1}
                className="bubble-line"
              />
            </svg>
            <span className="bubble-text display">
              <span>{profile.contact.hello}</span>
            </span>
            <span className="sr-only"> Opens an email to me.</span>
          </a>
        </div>
      </InView>
    </div>
  );
}
