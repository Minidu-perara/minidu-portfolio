import type { ReactNode } from "react";
import { DotField } from "@/components/ui/dot-field";
import { InView } from "@/components/ui/in-view";
import { RollingNumber } from "@/components/ui/rolling-number";
import { profile } from "@/content/profile";

/** Three facts from the CV, each under a moving picture of what it counts. */
export function Stats() {
  const { months, faster, tests } = profile.stats;
  return (
    <ul className="grid gap-x-12 gap-y-16 md:grid-cols-3 lg:gap-x-20 print:gap-x-6">
      <Stat {...months}>
        <Months count={months.value} />
      </Stat>
      <Stat {...faster}>
        <Pace />
      </Stat>
      <Stat {...tests}>
        <DotField />
      </Stat>
    </ul>
  );
}

type StatProps = { value: number; suffix?: string; unit: string; text: string; children: ReactNode };

function Stat({ value, suffix, unit, text, children }: StatProps) {
  return (
    <li className="@container">
      <InView>
        <div aria-hidden className="aspect-[34/10] print:hidden">
          {children}
        </div>
        <p className="display mt-7 text-bright md:mt-9">
          <span className="text-[min(clamp(5.5rem,3.2rem+5.4vw,9rem),38cqi)] leading-none whitespace-nowrap print:text-[28pt]">
            <RollingNumber value={value} />
            {suffix}
          </span>{" "}
          <span className="block text-[1.625rem] lg:text-[2rem]">{unit}</span>
        </p>
        <p className="mt-2 max-w-[24rem] text-pretty">{text}</p>
      </InView>
    </li>
  );
}

/** One bar per month, with the gradient rolling through them. */
function Months({ count }: { count: number }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 grow gap-1">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="month-rib" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
      <p className="mt-2 flex justify-between text-sm leading-tight text-soft">
        <span>Nov 2024</span>
        <span>May 2025</span>
      </p>
    </div>
  );
}

/** A race over the same stretch of time: at 30% faster, mine finishes as the other reaches 77%. */
function Pace() {
  return (
    <div className="flex h-full flex-col justify-center gap-[14%] text-sm leading-tight">
      <div>
        <p className="mb-2 text-soft">Excel process</p>
        <div className="pace-track">
          <span className="pace-lane w-[76.9%]">
            <span className="pace-run pace-run-slow" />
          </span>
        </div>
      </div>
      <div>
        <p className="mb-2 font-medium text-bright">My module</p>
        <div className="pace-track">
          <span className="pace-lane w-full">
            <span className="pace-run" />
          </span>
        </div>
      </div>
    </div>
  );
}
