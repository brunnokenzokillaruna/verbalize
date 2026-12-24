import { Check } from 'lucide-react';
import type { RoleplayScenario } from '@/features/roleplay-chat/types';

/** Who is who in the scene and what to get done in it. */
export function SceneMission({
  scenario,
  completed,
}: {
  scenario: RoleplayScenario;
  /** Indexes of the goals already met, once the scene was reviewed. */
  completed?: number[];
}) {
  return (
    <section className="rp-mission" aria-labelledby="scene-title">
      <h2 id="scene-title" className="rp-title">
        {scenario.titlePt}
      </h2>
      <p className="rp-roles">
        {/* In the theme scene the learner plays themselves */}
        {scenario.id === 'theme' ? (
          'Você conversa com '
        ) : (
          <>
            Você é <b>{scenario.userRolePt}</b> e fala com{' '}
          </>
        )}
        <b>{scenario.characterName}</b>
        {scenario.characterRolePt.startsWith(scenario.characterName)
          ? scenario.characterRolePt.slice(scenario.characterName.length)
          : `, ${scenario.characterRolePt}`}
        .
      </p>
      {scenario.goalsPt.length > 0 ? (
        <ol className="rp-goals" aria-label="Sua missão">
          {scenario.goalsPt.map((goal, i) => {
            const done = completed?.includes(i);
            return (
              <li key={goal} className={done ? 'is-done' : ''}>
                <span className="rp-goal-no">
                  {done ? <Check size={13} strokeWidth={3.2} aria-label="cumprida" /> : i + 1}
                </span>
                <span>{goal}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rp-objective">{scenario.objectivePt}</p>
      )}
    </section>
  );
}
