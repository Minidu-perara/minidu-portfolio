"use client";

import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { FiCheck, FiClock, FiCornerUpLeft, FiMinus, FiUser, FiX } from "react-icons/fi";
import { demoCaption } from "@/content/profile";
import { RULES, approve, formatRupees, initialGate, proposals, propose, reject, undo, type Check, type GateState, type ProposalId, type Status } from "@/lib/gate";

const statusLook: Record<Status, { word: string; Icon: IconType; tone: string }> = {
  applied: { word: "Applied", Icon: FiCheck, tone: "text-passed" },
  approved: { word: "Approved", Icon: FiCheck, tone: "text-passed" },
  blocked: { word: "Blocked", Icon: FiX, tone: "text-blocked" },
  rejected: { word: "Rejected", Icon: FiX, tone: "text-blocked" },
  waiting: { word: "Waiting for a person", Icon: FiClock, tone: "text-waiting" },
  undone: { word: "Undone", Icon: FiCornerUpLeft, tone: "text-bright" },
};

const checkLook: Record<Check["result"], { word: string; Icon: IconType; tone: string }> = {
  pass: { word: "Yes", Icon: FiCheck, tone: "text-passed" },
  fail: { word: "No", Icon: FiX, tone: "text-blocked" },
  person: { word: "Ask a person", Icon: FiUser, tone: "text-waiting" },
};

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/**
 * The site's signature: an agent proposes a payment, plain rules decide.
 * The rules live in lib/gate.ts; this only draws the state they return.
 */
export function GateDemo() {
  const [state, setState] = useState(initialGate);
  const [chosen, setChosen] = useState<ProposalId | null>(null);
  const decisionRef = useRef<HTMLDivElement>(null);
  const { outcome } = state;

  // On a phone the result can land below the screen, so bring it up to where the tap was.
  const resultId = outcome?.id;
  useEffect(() => {
    if (resultId === undefined || !window.matchMedia("(pointer: coarse)").matches) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    decisionRef.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [resultId]);

  const choose = (id: ProposalId) => {
    setChosen(id);
    setState((current) => propose(current, id, clock()));
  };

  // The button that was pressed goes away with the decision it answered, so
  // keyboard focus moves to the decision instead of being dropped.
  const answer = (step: (current: GateState, now: string) => GateState) => {
    setState((current) => step(current, clock()));
    decisionRef.current?.focus({ preventScroll: true });
  };

  const startAgain = () => {
    setChosen(null);
    answer(() => initialGate);
  };

  const resultOf = (rule: string) => outcome?.checks.find((check) => check.rule === rule)?.result;

  return (
    <figure className="panel w-full p-4 text-[0.9375rem] leading-snug sm:p-6 lg:p-10 lg:text-base print:hidden">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-3.5">
        <div>
          <h2 className="display text-xl text-bright">Lanka Paper</h2>
          <p className="text-soft">Supplier account</p>
        </div>
        <dl className="text-right">
          <dt className="whitespace-nowrap text-soft">Balance we owe</dt>
          <dd className="text-xl font-bold whitespace-nowrap text-bright">{formatRupees(state.balance)}</dd>
        </dl>
      </div>

      <div className="lg:mt-3 lg:grid lg:grid-cols-2 lg:gap-x-10">
        <div>
          <p id="gate-prompt" className="mt-3.5 font-semibold text-balance text-bright">
            An AI agent wants to make a payment. Pick one:
          </p>
          <ul aria-labelledby="gate-prompt" className="mt-2 grid gap-1.5">
            {proposals.map(({ id, label }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => choose(id)}
                  data-chosen={chosen === id}
                  className="flex min-h-11 w-full items-center rounded-[10px] border border-line px-3.5 py-2 text-left font-medium text-bright transition-colors hover:border-accent hover:bg-raised active:bg-raised data-[chosen=true]:border-accent data-[chosen=true]:bg-raised"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div ref={decisionRef} tabIndex={-1} role="group" aria-label="What the rules decide" className="mt-3 min-h-[13.75rem] scroll-mt-20 scroll-mb-4 rounded-[12px] bg-raised p-3.5 sm:min-h-[14.25rem]">
          <p className="font-semibold text-bright">The rules check:</p>
          <ul key={`checks-${outcome?.id ?? 0}`} className="mt-1">
            {RULES.map((rule, i) => {
              const result = resultOf(rule);
              const look = result ? checkLook[result] : null;
              const Icon = look?.Icon ?? FiMinus;
              return (
                <li key={rule} className="flex items-center justify-between gap-3 py-0.5">
                  <span>{rule}</span>
                  <span className={`flex shrink-0 items-center gap-1.5 font-semibold whitespace-nowrap ${look ? `gate-check ${look.tone}` : "text-soft"}`} style={{ "--i": i } as React.CSSProperties}>
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {look ? look.word : <span className="sr-only">Not checked</span>}
                  </span>
                </li>
              );
            })}
          </ul>

          {outcome ? (
            <div key={outcome.id} className="mt-2.5 border-t border-line pt-3">
              <div className="flex min-h-11 flex-wrap items-center gap-2">
                <Stamp status={outcome.status} />
                <div className="gate-receipt flex gap-2 sm:ml-auto">
                  {outcome.undoable && (
                    <button type="button" onClick={() => answer(undo)} className="button button-quiet px-3 max-sm:text-[0.9375rem] sm:px-3.5">
                      Undo
                    </button>
                  )}
                  {outcome.status === "waiting" && (
                    <>
                      <button type="button" onClick={() => answer(approve)} className="button px-3 max-sm:text-[0.9375rem] sm:px-3.5">
                        Approve
                      </button>
                      <button type="button" onClick={() => answer(reject)} className="button button-quiet px-3 max-sm:text-[0.9375rem] sm:px-3.5">
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p className="mt-2 text-bright">{outcome.reason}</p>
            </div>
          ) : (
            <p className="mt-2.5 border-t border-line pt-3 text-soft">Yes to all three and it is paid. If not, it is blocked or sent to a person.</p>
          )}
        </div>
      </div>

      {/* The id parity keeps two identical results in a row from being skipped. */}
      <p role="status" className="sr-only">
        {outcome && `${outcome.title}. ${outcome.reason} Balance we owe: ${formatRupees(state.balance)}.${outcome.id % 2 ? "" : " "}`}
      </p>

      <div className="mt-3.5 flex min-h-11 items-center justify-between gap-4">
        <h3 id="gate-history" className="font-semibold text-bright">
          History
        </h3>
        {outcome && (
          <button type="button" onClick={startAgain} className="link min-h-11 px-1">
            Start again
          </button>
        )}
      </div>
      {/* Grows with the page instead of scrolling inside it: an inner scroller catches the wheel of everyone passing by. */}
      <ol aria-labelledby="gate-history" className="border-t border-line sm:min-h-[7.25rem]">
        {state.history.map((line, i) => {
          const { word, Icon, tone } = statusLook[line.status];
          return (
            <li key={line.id} className={`grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-2 ${i === 0 && outcome ? "gate-receipt" : ""}`}>
              <span className="font-medium text-bright max-sm:col-span-2">{line.what}</span>
              <span className="text-right text-soft max-sm:hidden">{line.when}</span>
              <span className={`flex items-center gap-1.5 font-semibold ${tone}`}>
                <Icon aria-hidden className="size-4 shrink-0" />
                {word}
              </span>
              <span className="text-right text-soft">
                {line.by}
                <span className="sm:hidden">, {line.when}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <figcaption className="mt-3.5 text-sm text-soft">{demoCaption}</figcaption>
    </figure>
  );
}

function Stamp({ status }: { status: Status }) {
  const { Icon, tone } = statusLook[status];
  const word = status === "waiting" ? "Waiting" : statusLook[status].word;
  return (
    <p className={`gate-stamp display inline-flex items-center gap-2 rounded-[8px] border-2 border-current px-2.5 py-1 text-base ${tone}`}>
      <Icon aria-hidden className="size-4 shrink-0" strokeWidth={3} />
      {word}
    </p>
  );
}
