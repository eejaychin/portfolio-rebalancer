"use client";

import { useState } from "react";

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  before?: string;
  after?: string;
  id?: string;
};

// A number box that lets you clear it or type "12." without jumping around.
// It keeps the raw text while you type, and passes on the number it reads.
export function NumberInput({ label, value, onChange, before, after, id }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <span className="number">
      {before && <span aria-hidden="true">{before}</span>}
      <input
        id={id}
        aria-label={label}
        inputMode="decimal"
        value={draft ?? value.toLocaleString("en-US", { maximumFractionDigits: 2 })}
        onFocus={(event) => {
          setDraft(value === 0 ? "" : String(value));
          event.target.select();
        }}
        onChange={(event) => {
          const text = event.target.value.replace(/[^0-9.]/g, "");
          setDraft(text);
          const parsed = Number(text);
          if (Number.isFinite(parsed)) onChange(parsed);
        }}
        onBlur={() => setDraft(null)}
      />
      {after && <span aria-hidden="true">{after}</span>}
    </span>
  );
}
