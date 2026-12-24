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
    <div className="min-w-0">
      <p className="text-text-primary text-[14px] font-bold">{label}</p>
      <div
        role="radiogroup"
        aria-label={label}
        className="bg-surface-raised mt-1 flex gap-1 rounded-xl p-1"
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
              className={`focus-visible:ring-primary min-h-10 flex-1 cursor-pointer rounded-lg px-1.5 text-[14px] font-bold transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:outline-none ${
                active
                  ? 'bg-ocre-400 text-tinta-900 shadow-[0_2px_0_var(--color-ocre-700)]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {option.labelPt}
            </button>
          );
        })}
      </div>
      {hint && <p className="text-text-secondary mt-1.5 text-[13.5px] leading-snug">{hint}</p>}
    </div>
  );
}
