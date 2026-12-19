'use client';

import { BridgeIcon } from '../BridgeIcon';
import type { CulturaStep } from '@/lib/grammarBridgeSteps';

export function CulturaStepView({ step }: { step: CulturaStep }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-2 text-center max-w-md mx-auto">
      <BridgeIcon kind="mundo" size="lg" />
      <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[var(--color-success)]">
        Toque Cultural
      </span>
      <p className="text-sm font-semibold leading-relaxed text-[var(--color-text-primary)]">
        {step.data.culturalNote}
      </p>
    </div>
  );
}
