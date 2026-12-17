'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight, Check, X } from 'lucide-react';
import { AudioPlayerButton } from '../../AudioPlayerButton';
import { HighlightedText, stripHighlights } from '../shared';
import { getConjugationAudioText } from '@/utils/conjugationHelper';
import type {
  FormationIrregularsStep,
  FormationLookalikeStep,
  FormationPracticeStep,
  FormationRecipeStep,
  FormationReuseStep,
  FormationTableStep,
  FormationUsageStep,
} from '@/lib/grammarBridgeSteps';
import type { SupportedLanguage } from '@/types';

/**
 * Screens of a formation lesson ("como eu monto esta forma?"). They share one
 * look: a short label, then cards. Highlights always mark the piece the
 * learner has to notice (ending, stem, auxiliary).
 */

const ANCHOR = 'w-full rounded-2xl border-2 border-[var(--color-highlight)] bg-[var(--color-highlight-bg)] px-4 py-3 text-center';
const CARD = 'w-full rounded-2xl border border-border bg-surface px-4 py-3.5';
// No padding: the marked piece must read as part of the same word (travailler|ais).
const MARK = 'text-[var(--color-verb)] font-black underline decoration-2 underline-offset-4';

function StepShell({ label, title, children }: { label: string; title?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 px-1 w-full max-w-lg mx-auto">
      <div className="text-center">
        <span className="grammar-step-label">{label}</span>
        {title && <p className="grammar-body font-bold text-text-primary mt-1.5">{title}</p>}
      </div>
      {children}
    </div>
  );
}

/** Marks `highlight` inside `form` (last occurrence: endings sit at the end). */
function MarkedForm({ form, highlight }: { form: string; highlight?: string }) {
  if (!highlight) return <>{form}</>;
  const at = form.lastIndexOf(highlight);
  if (at < 0) return <>{form}</>;
  return (
    <>
      {form.slice(0, at)}
      <span className={MARK}>{highlight}</span>
      {form.slice(at + highlight.length)}
    </>
  );
}

/** What the last step adds to the stem before it: "travailler-" → "je travaillerais" gives "ais". */
function addedPiece(chain: string[]): string | undefined {
  if (chain.length < 2) return undefined;
  const stem = chain[chain.length - 2].replace(/[-–]+$/, '').trim();
  const last = chain[chain.length - 1];
  const at = stem ? last.lastIndexOf(stem) : -1;
  if (at < 0) return undefined;
  const rest = last.slice(at + stem.length).trim();
  return rest && last.endsWith(rest) ? rest : undefined;
}

// ─── 1. Você já sabe / A ideia ────────────────────────────────────────────────

export function FormationReuseStepView({ step, language }: { step: FormationReuseStep; language: SupportedLanguage }) {
  const { insight, anchorLine, reuse, tenseLabel } = step.data;
  return (
    <StepShell label={reuse.length ? 'Você já sabe' : 'A ideia'} title={tenseLabel}>
      {insight && <p className="grammar-body text-text-primary text-center">{insight}</p>}

      {reuse.length > 0 && (
        <div className="w-full flex flex-col gap-2.5">
          {reuse.map((r, i) => (
            <div key={i} className={CARD}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-text-muted">{r.label}</span>
                <AudioPlayerButton text={stripHighlights(r.target)} language={language} size="sm" />
              </div>
              <p className="grammar-bridge-phrase font-bold text-text-primary mt-1">
                <HighlightedText text={r.target} className={MARK} />
              </p>
              <p className="grammar-secondary">{stripHighlights(r.portuguese)}</p>
              <p className="mt-2 flex items-start gap-1.5 text-sm font-bold text-[var(--color-primary)]">
                <ArrowRight className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
                {r.takeaway}
              </p>
            </div>
          ))}
        </div>
      )}

      {anchorLine && (
        <div className={ANCHOR}>
          <p className="grammar-body font-black text-text-primary">{anchorLine}</p>
        </div>
      )}
    </StepShell>
  );
}

// ─── 2. A receita ─────────────────────────────────────────────────────────────

export function FormationRecipeStepView({ step, language }: { step: FormationRecipeStep; language: SupportedLanguage }) {
  const { steps, examples } = step.data;
  const [shown, setShown] = useState(0);
  const example = examples[shown];

  return (
    <StepShell label="A receita" title="Funciona com qualquer verbo do tema">
      <ol className="w-full flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-black text-on-accent">
              {i + 1}
            </span>
            <span className="grammar-body text-text-primary">{s}</span>
          </li>
        ))}
      </ol>

      {example && (
        <div className={`${CARD} flex flex-col items-center gap-1.5`}>
          {examples.length > 1 && (
            <div className="flex gap-1.5 mb-1" role="tablist" aria-label="Verbos de exemplo">
              {examples.map((e, i) => (
                <button
                  key={e.infinitive}
                  type="button"
                  role="tab"
                  aria-selected={i === shown}
                  onClick={() => setShown(i)}
                  className={`rounded-full px-3 py-1 text-xs font-bold border min-h-[32px] ${
                    i === shown
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]'
                      : 'border-border text-text-muted'
                  }`}
                >
                  {e.infinitive}
                </button>
              ))}
            </div>
          )}
          {example.chain.map((link, i) => {
            const last = i === example.chain.length - 1;
            return (
              <div key={`${example.infinitive}-${i}`} className="flex flex-col items-center">
                <span
                  className={`grammar-bridge-phrase ${last ? 'font-black text-text-primary' : 'font-semibold text-text-secondary'}`}
                >
                  {last ? <MarkedForm form={link} highlight={addedPiece(example.chain)} /> : link}
                </span>
                {!last && <ArrowDown className="h-4 w-4 text-text-muted" aria-hidden />}
              </div>
            );
          })}
          <div className="flex items-center gap-2 mt-1">
            <span className="grammar-secondary">{example.portuguese}</span>
            <AudioPlayerButton text={example.chain[example.chain.length - 1]} language={language} size="sm" />
          </div>
        </div>
      )}
    </StepShell>
  );
}

// ─── 3. A tabela ──────────────────────────────────────────────────────────────

export function FormationTableStepView({ step, language }: { step: FormationTableStep; language: SupportedLanguage }) {
  const { infinitive, rows, note, tenseLabel } = step.data;
  return (
    <StepShell label="A tabela" title={infinitive ? `${infinitive} no ${tenseLabel}` : tenseLabel}>
      <div className="w-full rounded-2xl border border-border bg-surface divide-y divide-border/60 overflow-hidden">
        {rows.map((r) => (
          <div key={r.pronoun} className="flex items-center gap-3 px-4 py-2.5">
            <span className="w-20 shrink-0 text-xs font-bold uppercase text-text-muted">{r.pronoun}</span>
            <span className="flex-1 grammar-body font-bold text-text-primary">
              <MarkedForm form={r.form} highlight={r.highlight} />
            </span>
            <AudioPlayerButton
              text={getConjugationAudioText(r.pronoun.split('/')[0].trim(), r.form, language)}
              language={language}
              size="sm"
            />
          </div>
        ))}
      </div>
      {note && <p className="grammar-secondary text-center">{note}</p>}
    </StepShell>
  );
}

// ─── 4. Parecido, mas diferente ───────────────────────────────────────────────

export function FormationLookalikeStepView({ step, language }: { step: FormationLookalikeStep; language: SupportedLanguage }) {
  const { title, pairs, tip } = step.data;
  return (
    <StepShell label="Parecido, mas diferente" title={title}>
      <div className="w-full flex flex-col gap-3">
        {pairs.map((p, i) => (
          <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[p.left, p.right].map((side, j) => (
              <div
                key={j}
                className={`rounded-xl border-2 px-3.5 py-2.5 ${
                  j === 0
                    ? 'border-border bg-surface'
                    : 'border-[var(--color-verb)]/60 bg-[var(--color-verb-bg)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider ${
                      j === 0 ? 'text-text-muted' : 'text-[var(--color-verb)]'
                    }`}
                  >
                    {side.label}
                  </span>
                  <AudioPlayerButton text={stripHighlights(side.target)} language={language} size="sm" />
                </div>
                <p className="grammar-body font-bold text-text-primary mt-0.5">
                  <HighlightedText text={side.target} className={MARK} />
                </p>
                <p className="grammar-secondary">{stripHighlights(side.portuguese)}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={ANCHOR}>
        <p className="grammar-body font-bold text-text-primary">{tip}</p>
      </div>
    </StepShell>
  );
}

// ─── 5. Irregulares ───────────────────────────────────────────────────────────

export function FormationIrregularsStepView({ step, language }: { step: FormationIrregularsStep; language: SupportedLanguage }) {
  const { verbs } = step.data;
  const [open, setOpen] = useState<Set<number>>(new Set());
  return (
    <StepShell label="Irregulares que valem a pena" title="Toque para ver a forma">
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2">
        {verbs.map((v, i) => {
          const shown = open.has(i);
          return (
            <button
              key={v.infinitive}
              type="button"
              aria-expanded={shown}
              onClick={() => setOpen((prev) => new Set(prev).add(i))}
              className="flex flex-col items-start gap-0.5 rounded-xl border border-border bg-surface px-3 py-2.5 text-left min-h-[72px]"
            >
              <span className="text-xs font-bold text-text-muted">{v.infinitive}</span>
              {shown ? (
                <>
                  {v.stem && <span className="text-[11px] font-black text-[var(--color-verb)]">{v.stem}</span>}
                  <span className="text-sm font-black text-text-primary">{v.form}</span>
                  {v.portuguese && <span className="text-[11px] text-text-secondary">{v.portuguese}</span>}
                </>
              ) : (
                <span className="text-sm font-bold tracking-widest text-text-muted">···</span>
              )}
            </button>
          );
        })}
      </div>
      {open.size > 0 && (
        <AudioPlayerButton
          text={verbs.filter((_, i) => open.has(i)).map((v) => v.form).join(', ')}
          language={language}
          size="sm"
        />
      )}
    </StepShell>
  );
}

// ─── 6. Monte você ────────────────────────────────────────────────────────────

export function FormationPracticeStepView({
  step,
  onPlaySound,
}: {
  step: FormationPracticeStep;
  onPlaySound?: (type: 'correct' | 'incorrect') => void;
}) {
  const { questions } = step.data;
  const [answers, setAnswers] = useState<Record<number, number>>({});

  return (
    <StepShell label="Monte você" title="Escolha a forma certa">
      <div className="w-full flex flex-col gap-3">
        {questions.map((q, qi) => {
          const picked = answers[qi];
          const done = picked !== undefined;
          return (
            <div key={qi} className={CARD}>
              <p className="grammar-body font-bold text-text-primary text-center">{q.prompt}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {q.options.map((opt, oi) => {
                  const right = oi === q.correctIndex;
                  const style = !done
                    ? 'border-border bg-surface text-text-primary'
                    : right
                      ? 'border-[var(--color-success)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
                      : oi === picked
                        ? 'border-[var(--color-error)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
                        : 'border-border text-text-muted';
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [qi]: oi }));
                        onPlaySound?.(right ? 'correct' : 'incorrect');
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-2 text-sm font-bold min-h-[44px] ${style}`}
                    >
                      {done && right && <Check className="h-4 w-4" aria-hidden />}
                      {done && !right && oi === picked && <X className="h-4 w-4" aria-hidden />}
                      {opt}
                    </button>
                  );
                })}
              </div>
              {done && q.explanation && <p className="grammar-secondary text-center mt-2">{q.explanation}</p>}
            </div>
          );
        })}
      </div>
    </StepShell>
  );
}

// ─── 7. Para que serve / Quando usar ──────────────────────────────────────────

export function FormationUsageStepView({ step, language }: { step: FormationUsageStep; language: SupportedLanguage }) {
  const { uses, preview, tenseLabel } = step.data;
  return (
    <StepShell
      label={preview ? 'Para que serve' : 'Quando usar'}
      title={preview ? `Uma amostra do ${tenseLabel} na vida real` : undefined}
    >
      <div className="w-full flex flex-col gap-2.5">
        {uses.map((u, i) => (
          <div key={i} className={CARD}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[var(--color-primary)]">{u.label}</span>
              <AudioPlayerButton text={stripHighlights(u.target)} language={language} size="sm" />
            </div>
            {u.when && <p className="text-xs font-semibold text-text-muted mt-0.5">{u.when}</p>}
            <p className="grammar-body font-bold text-text-primary mt-1">
              <HighlightedText text={u.target} className={MARK} />
            </p>
            <p className="grammar-secondary">{stripHighlights(u.portuguese)}</p>
          </div>
        ))}
      </div>
      {preview && (
        <p className="text-xs text-center text-text-muted">Os usos com calma vêm numa próxima lição.</p>
      )}
    </StepShell>
  );
}
