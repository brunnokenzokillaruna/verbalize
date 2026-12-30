import type { ReactNode } from 'react';

/** A row of choices, one pressed at a time (styles in passportBookCss.ts). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { key: T; label: string; icon?: ReactNode; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="vb-seg" role="group" aria-label={label}>
      {options.map(({ key, label: text, icon, count }) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          aria-label={icon ? text : undefined}
          title={icon ? text : undefined}
          onClick={() => onChange(key)}
        >
          {icon ?? text}
          {count !== undefined && <span className="vb-seg-count">{count}</span>}
        </button>
      ))}
    </div>
  );
}
