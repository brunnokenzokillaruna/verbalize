'use client';

export interface SegmentedOption<T extends string> {
  value: T;
  labelPt: string;
}

export function SegmentedControl<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[15px] font-semibold text-text-primary">{label}</p>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex gap-1 rounded-xl p-1"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
        }}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className="min-h-[40px] flex-1 rounded-lg px-2 py-2 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              style={{
                background: active
                  ? 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)'
                  : 'transparent',
                color: active ? 'var(--color-on-cover)' : 'var(--color-text-secondary)',
              }}
            >
              {option.labelPt}
            </button>
          );
        })}
      </div>
      {hint ? <p className="text-[13px] leading-snug text-text-secondary">{hint}</p> : null}
    </div>
  );
}
