import type { Quote } from "@/content/profile";

export function ClientQuote({ quote, className = "" }: { quote: Quote; className?: string }) {
  return (
    <figure className={className}>
      <blockquote className="text-xl leading-snug font-medium tracking-tight text-pretty text-bright">“{quote.text}”</blockquote>
      <figcaption className="mt-3 text-base text-dim">{quote.credit}</figcaption>
    </figure>
  );
}
