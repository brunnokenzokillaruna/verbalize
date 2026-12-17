'use client';

import { SectionHeading } from '@/components/ui/SectionHeading';
import type { RoleplayScenario } from '@/features/roleplay-chat/types';

/** The chosen scene's mission: what to achieve, then the steps as a short numbered list. */
export function ScenarioBrief({ scenario }: { scenario: RoleplayScenario }) {
  return (
    <section aria-labelledby="mission-heading" className="flex flex-col gap-3">
      <SectionHeading id="mission-heading" title="Sua missão" description={scenario.objectivePt} />
      {scenario.goalsPt.length > 0 && (
        <ol className="flex flex-col gap-1.5">
          {scenario.goalsPt.map((goal, index) => (
            <li key={goal} className="flex items-start gap-2.5 text-[15px] leading-snug text-text-primary">
              <span
                className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums"
                style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
                aria-hidden
              >
                {index + 1}
              </span>
              {goal}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
