import { GateDemo } from "@/components/home/gate-demo";
import { Stats } from "@/components/home/stats";
import { profile } from "@/content/profile";

/** What I do in one sentence, the facts behind it, then the working demo. */
export function Intro() {
  const { pitch, pitchHighlight } = profile;
  return (
    <section aria-label="What I do" className="py-20 md:py-36 print:py-4">
      <div className="shell">
        <Statement text={pitch} highlight={pitchHighlight} />
        <div className="mt-20 md:mt-36 print:mt-6">
          <Stats />
        </div>
        <div className="mt-24 md:mt-40 print:hidden">
          <GateDemo />
        </div>
      </div>
    </section>
  );
}

/** Words rise into place as the sentence scrolls in, where the browser can do it without a script. */
function Statement({ text, highlight }: { text: string; highlight: string }) {
  const [before, after] = text.split(highlight) as [string, string];
  const words = [
    ...before.trim().split(" ").map((word) => ({ word, lit: false })),
    ...highlight.split(" ").map((word) => ({ word, lit: true })),
    ...after.replace(/^,\s*/, "").split(" ").map((word) => ({ word, lit: false })),
  ];
  const lastLit = words.findLastIndex(({ lit }) => lit);
  return (
    <p className="statement display max-w-[19em] text-[clamp(2rem,1.2rem+3.4vw,4.25rem)] leading-[1.08] text-bright">
      {words.map(({ word, lit }, i) => (
        <span key={i}>
          <span className="word">
            <span className={lit ? "text-accent" : undefined} style={{ "--i": i } as React.CSSProperties}>
              {word}
              {i === lastLit && after.startsWith(",") && ","}
            </span>
          </span>{" "}
        </span>
      ))}
    </p>
  );
}
