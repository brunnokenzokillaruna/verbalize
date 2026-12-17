'use client';

import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PROFESSIONS, GOALS, INTERESTS } from '@/components/profile/constants';
import type { ImmersionMode } from '@/lib/immersion';

function SelectPill({
  label,
  selected,
  onClick,
  role = 'radio',
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  role?: 'radio' | 'checkbox';
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full min-h-10 px-4 py-2 text-[13px] sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      style={{
        backgroundColor: selected ? 'var(--color-primary)' : 'var(--color-surface)',
        borderColor: selected ? 'var(--color-primary)' : 'var(--color-border-strong)',
        color: selected ? 'var(--color-gold-light)' : 'var(--color-text-secondary)',
        boxShadow: selected ? '0 2px 0 var(--color-primary-dark)' : '0 2px 0 var(--color-border)',
      }}
    >
      {selected && <Check size={13} strokeWidth={3} aria-hidden="true" />}
      {label}
    </button>
  );
}

/** One question of the form: a readable label, a short why, then the answers. */
function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <h3 id={`${id}-label`} className="text-[15px] font-bold text-text-primary">
          {label}
        </h3>
        {hint && <p className="mt-0.5 text-[13px] leading-snug text-text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 flex flex-col gap-6">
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
    <div className="flex flex-col gap-7 animate-slide-up-spring">
      <section className="flex flex-col gap-3" aria-labelledby="about-heading">
        <SectionHeading
          id="about-heading"
          title="Sobre você"
          description="Usamos isso para deixar as cenas das lições mais próximas da sua vida."
        />
        <Card>
          <Field id="name" label="Como quer ser chamado?" hint="Aparece no seu passaporte.">
            <Input
              aria-label="Nome"
              type="text"
              autoComplete="given-name"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
            />
          </Field>

          <Field
            id="profession"
            label="Com o que você trabalha?"
            hint="Às vezes um personagem comenta algo da sua área."
          >
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="profession-label">
              {PROFESSIONS.map((p) => (
                <SelectPill
                  key={p}
                  label={p}
                  selected={professionPill === p}
                  onClick={() => {
                    onProfessionPillChange(p);
                    if (p !== 'Outro') onCustomProfessionChange('');
                  }}
                />
              ))}
            </div>
            {professionPill === 'Outro' && (
              <Input
                aria-label="Qual é a sua profissão?"
                placeholder="Qual é a sua profissão?"
                type="text"
                value={customProfession}
                onChange={(e) => onCustomProfessionChange(e.target.value)}
                autoFocus
              />
            )}
          </Field>

          <Field
            id="goal"
            label="Qual é o seu principal objetivo?"
            hint="Dá o tom de alguns detalhes, como uma viagem ou uma reunião."
          >
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="goal-label">
              {GOALS.map((g) => (
                <SelectPill key={g} label={g} selected={goal === g} onClick={() => onGoalChange(g)} />
              ))}
            </div>
          </Field>
        </Card>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="lessons-heading">
        <SectionHeading
          id="lessons-heading"
          title="Suas lições"
          description="Ajustes de conteúdo e de idioma das instruções."
        />
        <Card>
          <Field
            id="interests"
            label="Do que você gosta?"
            hint={
              interests.length > 0
                ? `${interests.length} ${interests.length === 1 ? 'escolhido' : 'escolhidos'}. Os personagens podem citar esses assuntos.`
                : 'Escolha quantos quiser. Os personagens podem citar esses assuntos.'
            }
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INTERESTS.map(({ label, icon: Icon }) => {
                const selected = interests.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => onToggleInterest(label)}
                    className="relative flex flex-col items-start gap-2 rounded-xl p-3 text-left transition-all active:scale-[0.98] cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    style={{
                      backgroundColor: selected ? 'var(--color-primary-light)' : 'var(--color-bg)',
                      borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                      boxShadow: selected ? '0 2px 0 var(--color-primary-dark)' : 'none',
                    }}
                  >
                    <span style={{ color: selected ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-bold leading-tight text-text-primary">{label}</span>
                    {selected && (
                      <span
                        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                        aria-hidden="true"
                      >
                        <Check size={11} color="var(--color-light)" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field
            id="immersion"
            label="Instruções no idioma que você estuda"
            hint="Os enunciados dos exercícios podem vir no idioma-alvo para treinar a leitura."
          >
            <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby="immersion-label">
              {(
                [
                  ['auto', 'Automático', 'Começa a partir do nível B2'],
                  ['always', 'Sempre', 'Desde já, em todos os níveis'],
                  ['never', 'Nunca', 'Instruções sempre em português'],
                ] as const
              ).map(([mode, title, sub]) => {
                const selected = immersionMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onImmersionModeChange(mode)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all active:scale-[0.99] cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    style={{
                      backgroundColor: selected ? 'var(--color-primary-light)' : 'var(--color-bg)',
                      borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                    }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                      style={{ borderColor: selected ? 'var(--color-primary)' : 'var(--color-border-strong)' }}
                      aria-hidden="true"
                    >
                      {selected && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-text-primary">{title}</span>
                      <span className="block text-[13px] text-text-muted">{sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Field>
        </Card>
      </section>
    </div>
  );
}
