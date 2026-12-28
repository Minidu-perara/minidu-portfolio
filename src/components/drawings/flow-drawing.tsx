import type { CaseStudyDrawing } from "@/content/profile";

type Step = { name: string; detail: string };
type Flow = { label: string; steps: Step[] };
type FlowName = Exclude<CaseStudyDrawing, "loan" | "life-os">;

const flows: Record<FlowName, Flow> = {
  wearable: {
    label: "How a reading reaches the caregiver",
    steps: [
      { name: "Wearable", detail: "Heart rate, motion, steps and falls" },
      { name: "Data pipeline", detail: "MQTT, with fall and anomaly detection" },
      { name: "Dashboard", detail: "What the caregiver sees" },
    ],
  },
  waste: {
    label: "How a bin reports",
    steps: [
      { name: "Two sensor nodes", detail: "Each changes how often it reports as its bin fills" },
      { name: "Edge gateway", detail: "A laptop, over MQTT" },
      { name: "Live dashboard", detail: "Shows the readings" },
    ],
  },
};

/** A simple left-to-right drawing on wide screens, top-to-bottom on phones. */
export function FlowDrawing({ drawing }: { drawing: FlowName }) {
  const { label, steps } = flows[drawing];
  return (
    <figure>
      <figcaption className="font-medium text-bright">{label}</figcaption>
      <ol className="mt-5 grid gap-y-8 md:grid-cols-3 md:gap-x-10">
        {steps.map((step, i) => (
          <li key={step.detail} className="relative">
            <div className={`rounded-[12px] border px-4 py-3 md:h-full ${i === steps.length - 1 ? "border-accent bg-accent text-ink print:bg-transparent print:text-bright" : "border-soft/35 bg-raised"}`}>
              <p className={`font-medium ${i === steps.length - 1 ? "" : "text-bright"}`}>{step.name}</p>
              <p className="mt-0.5 text-base leading-snug text-pretty">{step.detail}</p>
            </div>
            {i < steps.length - 1 && <Connector />}
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** The line to the next box: down on phones, across on wide screens. */
function Connector() {
  return (
    <>
      <svg aria-hidden viewBox="0 0 12 32" className="absolute top-full left-6 h-8 w-3 md:hidden">
        <path d="M6 0 V30 M1.5 24 L6 30 L10.5 24" className="fill-none stroke-accent" strokeWidth="1.5" />
      </svg>
      <svg aria-hidden viewBox="0 0 40 12" className="absolute top-1/2 left-full hidden h-3 w-10 -translate-y-1/2 md:block">
        <path d="M0 6 H38 M32 1.5 L38 6 L32 10.5" className="fill-none stroke-accent" strokeWidth="1.5" />
      </svg>
    </>
  );
}
