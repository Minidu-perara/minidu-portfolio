/**
 * The rules behind the demo on the home page: an agent proposes a payment,
 * plain code decides. Everything here is pure, so every state the page can
 * show is covered by gate.test.ts. The supplier, invoices and amounts are
 * made up.
 */

export type ProposalId = "pay-204" | "pay-204-again" | "pay-211";
export type Status = "applied" | "blocked" | "waiting" | "approved" | "rejected" | "undone";
export type Decider = "The rules" | "You";

/** One rule's answer. "person" means the rule hands the decision over. */
export type Check = { rule: (typeof RULES)[number]; result: "pass" | "fail" | "person" };

export type HistoryLine = { id: number; what: string; status: Status; by: Decider; when: string };

export type Outcome = {
  /** Changes with every decision, so the page can replay its one animation. */
  id: number;
  status: Status;
  title: string;
  reason: string;
  checks: Check[];
  undoable: boolean;
};

type InvoiceNumber = 204 | 211;

export type GateState = {
  balance: number;
  paid: readonly InvoiceNumber[];
  /** Proposals held for a person. */
  waiting: readonly InvoiceNumber[];
  /** The last payment made here, while it can still be undone. */
  lastPaid: InvoiceNumber | null;
  outcome: Outcome | null;
  /** Newest first. */
  history: readonly HistoryLine[];
};

export const LIMIT = 50_000;
/** Checked in this order; the page always lists all three. */
export const RULES = ["Invoice is still open", "Amount matches the invoice", "Under the Rs 50,000 limit"] as const;
const INVOICES: Record<InvoiceNumber, number> = { 204: 18_500, 211: 145_000 };

export const formatRupees = (amount: number) => `Rs ${amount.toLocaleString("en-US")}`;

export const proposals: { id: ProposalId; label: string }[] = [
  { id: "pay-204", label: `Pay ${formatRupees(INVOICES[204])} for invoice 204` },
  { id: "pay-204-again", label: "Pay invoice 204 again" },
  { id: "pay-211", label: `Pay ${formatRupees(INVOICES[211])} for invoice 211` },
];

const payment = (invoice: InvoiceNumber) => `${formatRupees(INVOICES[invoice])} for invoice ${invoice}`;

export const initialGate: GateState = {
  balance: INVOICES[204] + INVOICES[211],
  paid: [],
  waiting: [],
  lastPaid: null,
  outcome: null,
  history: [{ id: 1, what: "Paid Rs 12,400 for invoice 198", status: "applied", by: "The rules", when: "Yesterday, 16:40" }],
};

const without = (list: readonly InvoiceNumber[], invoice: InvoiceNumber) => list.filter((item) => item !== invoice);

function record(state: GateState, line: Omit<HistoryLine, "id">): GateState {
  return { ...state, history: [{ id: state.history.length + 1, ...line }, ...state.history] };
}

function decide(state: GateState, outcome: Omit<Outcome, "id">): GateState {
  return { ...state, outcome: { id: (state.outcome?.id ?? 0) + 1, ...outcome } };
}

function markPaid(state: GateState, invoice: InvoiceNumber): GateState {
  return {
    ...state,
    balance: state.balance - INVOICES[invoice],
    paid: [...state.paid, invoice],
    waiting: without(state.waiting, invoice),
    lastPaid: invoice,
  };
}

/**
 * "Pay invoice 204 again" only makes sense if 204 has been paid. If the
 * visitor starts there, the payment is already in the history; if they
 * undid it, it goes through again first.
 */
function ensureFirstPayment(state: GateState, now: string): GateState {
  if (state.paid.includes(204)) return state;
  const untouched = !state.history.some((line) => line.what.includes("invoice 204"));
  return record(markPaid(state, 204), {
    what: `Paid ${payment(204)}`,
    status: "applied",
    by: "The rules",
    when: untouched ? "Yesterday, 16:52" : now,
  });
}

export function propose(before: GateState, id: ProposalId, now: string): GateState {
  const state = id === "pay-204-again" ? ensureFirstPayment(before, now) : before;
  const invoice: InvoiceNumber = id === "pay-211" ? 211 : 204;
  const amount = INVOICES[invoice];

  if (state.paid.includes(invoice)) {
    return decide(
      record({ ...state, lastPaid: null }, { what: `Pay invoice ${invoice} again`, status: "blocked", by: "The rules", when: now }),
      {
        status: "blocked",
        title: "Blocked",
        reason: `Invoice ${invoice} is already paid. Nothing changed.`,
        checks: [{ rule: RULES[0], result: "fail" }],
        undoable: false,
      },
    );
  }

  const checks: Check[] = [
    { rule: RULES[0], result: "pass" },
    { rule: RULES[1], result: "pass" },
  ];

  if (amount > LIMIT) {
    const queued = state.waiting.includes(invoice)
      ? state
      : record({ ...state, waiting: [...state.waiting, invoice] }, { what: `Pay ${payment(invoice)}`, status: "waiting", by: "The rules", when: now });
    return decide(
      { ...queued, lastPaid: null },
      {
        status: "waiting",
        title: "Waiting for a person",
        reason: `Over the ${formatRupees(LIMIT)} limit, so a person decides. That’s you.`,
        checks: [...checks, { rule: RULES[2], result: "person" }],
        undoable: false,
      },
    );
  }

  return decide(
    record(markPaid(state, invoice), { what: `Paid ${payment(invoice)}`, status: "applied", by: "The rules", when: now }),
    {
      status: "applied",
      title: "Applied",
      reason: `Paid ${payment(invoice)}.`,
      checks: [...checks, { rule: RULES[2], result: "pass" }],
      undoable: true,
    },
  );
}

export function approve(state: GateState, now: string): GateState {
  const invoice = state.outcome?.status === "waiting" ? state.waiting[0] : undefined;
  if (!invoice) return state;
  return decide(record(markPaid(state, invoice), { what: `Paid ${payment(invoice)}`, status: "approved", by: "You", when: now }), {
    status: "approved",
    title: "Approved",
    reason: `Paid ${payment(invoice)}, because you approved it.`,
    checks: state.outcome?.checks ?? [],
    undoable: true,
  });
}

export function reject(state: GateState, now: string): GateState {
  const invoice = state.outcome?.status === "waiting" ? state.waiting[0] : undefined;
  if (!invoice) return state;
  return decide(
    record({ ...state, waiting: without(state.waiting, invoice) }, { what: `Pay ${payment(invoice)}`, status: "rejected", by: "You", when: now }),
    { status: "rejected", title: "Rejected", reason: "You rejected it. Nothing changed.", checks: state.outcome?.checks ?? [], undoable: false },
  );
}

export function undo(state: GateState, now: string): GateState {
  const invoice = state.lastPaid;
  if (!invoice) return state;
  return decide(
    record(
      { ...state, balance: state.balance + INVOICES[invoice], paid: without(state.paid, invoice), lastPaid: null },
      { what: `Undid ${payment(invoice)}`, status: "undone", by: "You", when: now },
    ),
    { status: "undone", title: "Undone", reason: `Invoice ${invoice} is open again and the balance is back.`, checks: [], undoable: false },
  );
}
