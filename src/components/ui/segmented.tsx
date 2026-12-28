"use client";

import { useLayoutEffect, useRef, useState } from "react";

type SegmentedProps = { items: readonly string[]; value: number; onChange: (index: number) => void; label: string };

export function Segmented({ items, value, onChange, label }: SegmentedProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumb, setThumb] = useState({ x: 0, width: 0 });
  useLayoutEffect(() => {
    const button = buttons.current[value];
    if (button) setThumb({ x: button.offsetLeft, width: button.offsetWidth });
  }, [value]);
  return (
    <div role="group" aria-label={label} className="relative inline-grid auto-cols-fr grid-flow-col rounded-full border border-line p-1">
      <span aria-hidden className="absolute inset-y-1 left-0 rounded-full bg-bright/12 transition-[translate,width] duration-300 ease-settle motion-reduce:transition-none" style={{ width: thumb.width, translate: `${thumb.x}px` }} />
      {items.map((item, i) => (
        <button
          key={item}
          ref={(element) => {
            buttons.current[i] = element;
          }}
          type="button"
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className="relative min-h-9 rounded-full px-4 text-[0.9375rem] font-medium text-soft transition-colors hover:text-bright aria-pressed:text-bright pointer-coarse:min-h-11"
        >
          {item}
        </button>
      ))}
    </div>
  );
}
