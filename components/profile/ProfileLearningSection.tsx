'use client';

import type { ReactNode } from 'react';
import { PROFESSIONS, GOALS, INTERESTS } from '@/components/profile/constants';
import type { ImmersionMode } from '@/lib/immersion';

const IMMERSION: { mode: ImmersionMode; label: string; note: string }[] = [
  { mode: 'auto', label: 'Automático', note: 'Começa no nível B2.' },
  { mode: 'always', label: 'Sempre', note: 'Desde já, em todos os níveis.' },
  { mode: 'never', label: 'Nunca', note: 'As instruções ficam em português.' },
];

function Chip({
  selected,
  role = 'radio',
  onClick,
  children,
}: {
  selected: boolean;
  role?: 'radio' | 'checkbox';
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" role={role} aria-checked={selected} onClick={onClick} className="pf-chip">
      {children}
    </button>
  );
}

/** One question: a readable label, a short why, then the answers. */
function Field({ id, label, hint, children }: { id: string; label: string; hint: string; children: ReactNode }) {
  return (
    <div className="pf-field">
      <h3 id={`${id}-label`} className="pf-label">
        {label}
      </h3>
      <p className="pf-note">{hint}</p>
      {children}
    </div>
  );
}

type ProfileLearningSectionProps = {
  name: string;
  professionPill: string;
  customProfession: string;
  goal: string;
  interests: string[];
  onNameChange: (value: string) => void;
  onProfessionPillChange: (value: string) => void;
  onCustomProfessionChange: (value: string) => void;
  onGoalChange: (value: string) => void;
  onToggleInterest: (label: string) => void;
  immersionMode: ImmersionMode;
  onImmersionModeChange: (mode: ImmersionMode) => void;
};

export function ProfileLearningSection({
  name,
  professionPill,
  customProfession,
  goal,
  interests,
  onNameChange,
  onProfessionPillChange,
  onCustomProfessionChange,
  onGoalChange,
  onToggleInterest,
  immersionMode,
  onImmersionModeChange,
}: ProfileLearningSectionProps) {
  return (
    <>
      <section className="pf-block" aria-labelledby="about-heading">
        <h2 id="about-heading" className="pf-title">
          Sobre você
        </h2>
        <p className="pf-note mb-4">As lições usam isto para ficar com a sua cara. Tudo é salvo na hora.</p>

        <Field id="name" label="Como quer ser chamado?" hint="Aparece no seu passaporte.">
          <input
            className="pf-input"
            aria-labelledby="name-label"
            type="text"
            autoComplete="given-name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
          />
        </Field>

        <Field id="profession" label="Com o que você trabalha?" hint="Às vezes um personagem comenta algo da sua área.">
          <div className="pf-chips" role="radiogroup" aria-labelledby="profession-label">
            {PROFESSIONS.map((p) => (
              <Chip
                key={p}
                selected={professionPill === p}
                onClick={() => {
                  onProfessionPillChange(p);
                  if (p !== 'Outro') onCustomProfessionChange('');
                }}
              >
                {p}
              </Chip>
            ))}
          </div>
          {professionPill === 'Outro' && (
            <input
              className="pf-input"
              aria-label="Qual é a sua profissão?"
              placeholder="Qual é a sua profissão?"
              type="text"
              value={customProfession}
              onChange={(e) => onCustomProfessionChange(e.target.value)}
            />
          )}
        </Field>

        <Field id="goal" label="Qual é o seu principal objetivo?" hint="Dá o tom de alguns detalhes, como uma viagem ou uma reunião.">
          <div className="pf-chips" role="radiogroup" aria-labelledby="goal-label">
            {GOALS.map((g) => (
              <Chip key={g} selected={goal === g} onClick={() => onGoalChange(g)}>
                {g}
              </Chip>
            ))}
          </div>
        </Field>

        <Field id="interests" label="Do que você gosta?" hint="Escolha quantos quiser. Os personagens podem citar esses assuntos.">
          <div className="pf-chips" role="group" aria-labelledby="interests-label">
            {INTERESTS.map(({ label, icon: Icon }) => (
              <Chip key={label} role="checkbox" selected={interests.includes(label)} onClick={() => onToggleInterest(label)}>
                <Icon size={17} aria-hidden="true" />
                {label}
              </Chip>
            ))}
          </div>
        </Field>
      </section>

      <section className="pf-block" aria-labelledby="immersion-label">
        <Field
          id="immersion"
          label="Instruções no idioma que você estuda?"
          hint={IMMERSION.find((o) => o.mode === immersionMode)?.note ?? ''}
        >
          <div className="pf-chips" role="radiogroup" aria-labelledby="immersion-label">
            {IMMERSION.map(({ mode, label }) => (
              <Chip key={mode} selected={immersionMode === mode} onClick={() => onImmersionModeChange(mode)}>
                {label}
              </Chip>
            ))}
          </div>
        </Field>
      </section>
    </>
  );
}
