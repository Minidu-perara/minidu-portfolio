import { InView } from "@/components/ui/in-view";

/**
 * Before and after of the loan work, drawn for this site. A simplified
 * picture of the process, not of the bank's screens. The tangle is grey; the
 * one line that replaced it is lit. Once on screen, papers cross the tangle
 * while a single record moves down the line.
 */
export function LoanDrawing() {
  return (
    <figure>
      <InView className="grid gap-10 md:grid-cols-2 md:gap-12">
        <Before />
        <After />
      </InView>
      <figcaption className="mt-8 text-sm text-balance text-dim">A simplified drawing of the process, not the bank’s own screens.</figcaption>
    </figure>
  );
}

const departments = ["Credit", "Legal", "Risk", "Approval"];
/** Who passes papers to whom: department index to officer index. */
const handOffs = [[0, 1], [0, 3], [1, 0], [1, 2], [2, 0], [2, 3], [3, 1], [3, 2]] as const;
const column = (i: number) => 45 + i * 90;
const handOffPath = ([from, to]: readonly [number, number]) => `M${column(from)} 56 C ${column(from)} 130, ${column(to)} 130, ${column(to)} 204`;

function Before() {
  return (
    <div>
      <p className="display text-xl text-bright">Before</p>
      <p className="mt-1.5 max-w-[26rem] text-pretty">Forms and notes passed by hand, typed into spreadsheets, with a separate log for each officer.</p>
      <svg
        viewBox="3 14 354 250"
        role="img"
        aria-label="Credit, legal, risk and approval each pass papers to several of the four loan officers. Each officer keeps a separate spreadsheet, and nothing joins them up."
        className="mt-5 w-full max-w-[27rem]"
      >
        <g className="fill-none stroke-dim/70" strokeWidth="1.5">
          {handOffs.map((handOff, i) => (
            <path key={handOffPath(handOff)} d={handOffPath(handOff)} pathLength={1} className="draw" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </g>
        {handOffs.map((handOff, i) => (
          <rect key={handOffPath(handOff)} x="-5" y="-6.5" width="10" height="13" rx="1.5" className="paper fill-soft" style={{ "--i": (i * 3) % 8, offsetPath: `path("${handOffPath(handOff)}")` } as React.CSSProperties} />
        ))}
        {departments.map((name, i) => (
          <g key={name}>
            <rect x={column(i) - 41} y="16" width="82" height="40" rx="8" className="fill-panel stroke-dim" strokeWidth="1.5" />
            <text x={column(i)} y="41" textAnchor="middle" className="fill-soft text-[17px] sm:text-[15px] font-medium">
              {name}
            </text>
          </g>
        ))}
        {departments.map((name, i) => (
          <g key={name}>
            <rect x={column(i) - 35} y="204" width="70" height="58" rx="2" className="fill-raised stroke-dim" strokeWidth="1.5" />
            <path d={`M${column(i) - 35} 220 h70 M${column(i) - 35} 234 h70 M${column(i) - 35} 248 h70 M${column(i) - 12} 204 v58 M${column(i) + 12} 204 v58`} className="fill-none stroke-dim/50" strokeWidth="1" />
          </g>
        ))}
      </svg>
      <p className="mt-4 text-base leading-normal text-balance">
        Four officers, each with their own log.
        <br />
        No single record of where a loan stands.
      </p>
    </div>
  );
}

const stages = [
  { name: "Approval", y: 36 },
  { name: "Pre-disbursement", y: 146 },
  { name: "Disbursement", y: 256 },
];

/** When the record reaches each stage, as a share of its round. Matches the record keyframes. */
const arrivals = [0, 0.34, 0.8];

function After() {
  return (
    <div>
      <p className="display text-xl text-bright">After</p>
      <p className="mt-1.5 max-w-[26rem] text-pretty">One record moves through the stages, with a check at each step before it can go on.</p>
      <svg
        viewBox="9 14 351 268"
        role="img"
        aria-label="One loan record moves from approval to pre-disbursement to disbursement. It is checked before each move. A returned file goes back a stage and carries its reason."
        className="mt-5 w-full max-w-[27rem]"
      >
        <path d="M90 56 V276" pathLength={1} className="draw draw-slow fill-none stroke-accent" strokeWidth="2.5" />
        {stages.map(({ name, y }, i) => (
          <g key={name} className="stage" style={{ "--i": i } as React.CSSProperties}>
            <rect x="10" y={y - 20} width="160" height="44" rx="8" className="arrival fill-none stroke-accent" strokeWidth="2" style={{ "--arrives": arrivals[i] } as React.CSSProperties} />
            <rect x="10" y={y - 20} width="160" height="44" rx="8" className="fill-accent" />
            <text x="90" y={y + 7} textAnchor="middle" className="fill-ink text-[17px] sm:text-[15px] font-medium">
              {name}
            </text>
          </g>
        ))}
        {[92, 202].map((y, i) => (
          <g key={y} className="stage check" style={{ "--i": i + 0.5 } as React.CSSProperties}>
            <circle cx="90" cy={y} r="13" className="fill-panel stroke-accent" strokeWidth="2" />
            <path d={`M84 ${y} l4 5 l8 -9`} className="fill-none stroke-accent" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="116" y={y + 5} className="fill-bright text-[17px] sm:text-[15px]">
              Checked
            </text>
          </g>
        ))}
        <circle r="6.5" className="record fill-bright stroke-ink" strokeWidth="2" style={{ offsetPath: 'path("M90 52 V236")' }} />
        <path d="M170 258 H214 Q226 258 226 246 V160 Q226 148 214 148 H176" className="fill-none stroke-soft/70" strokeWidth="1.5" strokeDasharray="5 5" />
        <path d="M184 142 l-8 6 l8 6" className="fill-none stroke-soft/70" strokeWidth="1.5" />
        <text className="fill-bright text-[17px] sm:text-[15px]">
          <tspan x="238" y="188">
            A returned file
          </tspan>
          <tspan x="238" y="208">
            carries its
          </tspan>
          <tspan x="238" y="228">
            reason with it
          </tspan>
        </text>
      </svg>
      <p className="mt-4 text-base leading-normal text-balance">Each officer sees only what their access allows.</p>
    </div>
  );
}
