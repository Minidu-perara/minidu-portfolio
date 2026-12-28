const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Months since year 0, so two dates can be compared and subtracted. */
function toMonth(text: string): number | null {
  const [, name, year] = /^([A-Z][a-z]{2}) (\d{4})/.exec(text.trim()) ?? [];
  const month = NAMES.indexOf(name ?? "");
  return month < 0 ? null : Number(year) * 12 + month;
}

export type Span = { first: number; last: number };

/** Reads "Nov 2024 to May 2025" or "Mar 2026 to present". The last month is included; "present" runs on. */
export function toSpan(period: string): Span | null {
  const [from = "", to = ""] = period.split(" to ");
  const first = toMonth(from);
  const last = to.startsWith("present") ? Infinity : toMonth(to);
  return first === null || last === null || last < first ? null : { first, last };
}

/**
 * One entry per month of `whole`: the index of the latest of `parts` under way
 * that month, or -1 for none.
 */
export function monthsOf(whole: Span, parts: (Span | null)[]): number[] {
  return Array.from({ length: whole.last - whole.first + 1 }, (_, i) => {
    const month = whole.first + i;
    let latest = -1;
    parts.forEach((part, index) => {
      if (part && month >= part.first && month <= part.last && part.first > (parts[latest]?.first ?? -1)) latest = index;
    });
    return latest;
  });
}
