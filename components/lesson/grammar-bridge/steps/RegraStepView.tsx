'use client';

import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { AudioPlayerButton } from '../../AudioPlayerButton';
import { GrammarFlagAvatar, stripHighlights, TargetPhrase } from '../shared';
import { BridgeIcon } from '../BridgeIcon';
import { ExamplePhoto } from '../ExamplePhoto';
import { resolveRegraContent } from '@/lib/grammarBridge/regraContent';
import type { RegraStep } from '@/lib/grammarBridgeSteps';
import type { LessonTag, SupportedLanguage } from '@/types';
import type { WordClickPayload } from '../../ClickableWord';

interface RegraStepViewProps {
  step: RegraStep;
  language: SupportedLanguage;
  tag?: LessonTag;
  verbInfinitive?: string;
  hideApplyList?: boolean;
  newVocabulary?: string[];
  newVerbs?: string[];
  onWordClick?: (payload: WordClickPayload) => void;
}

function PhrasePair({
  portuguese,
  target,
  language,
  newVocabulary,
  newVerbs,
  onWordClick,
}: {
  portuguese: string;
  target: string;
  language: SupportedLanguage;
  newVocabulary: string[];
  newVerbs: string[];
  onWordClick?: (payload: WordClickPayload) => void;
}) {
  return (
    <div className="border-border flex flex-col overflow-hidden rounded-2xl border shadow-sm">
      <ExamplePhoto portuguese={portuguese} language={language} />
      <div className="bg-surface-raised/30 p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <GrammarFlagAvatar variant="pt-br" className="h-7 w-7 sm:h-8 sm:w-8" />
          <span className="text-text-muted text-xs font-bold tracking-wide uppercase">
            Português
          </span>
        </div>
        <TargetPhrase
          text={portuguese}
          language={language}
          className="grammar-bridge-phrase text-text-primary text-center leading-relaxed font-bold"
          highlightClassName="text-primary font-bold not-italic bg-primary/10 px-1 py-0.5 rounded"
        />
      </div>
      <div className="text-text-muted border-border/40 flex items-center justify-center border-y py-1.5">
        <ArrowRight size={14} className="rotate-90" />
      </div>
      <div
        className="p-4"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-primary-light) 35%, transparent)',
        }}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GrammarFlagAvatar
              variant="target"
              language={language}
              className="h-7 w-7 sm:h-8 sm:w-8"
            />
            <span className="text-primary text-xs font-bold tracking-wide uppercase">
              {language === 'fr' ? 'Francês' : 'Inglês'}
            </span>
          </div>
          <AudioPlayerButton text={stripHighlights(target)} language={language} size="sm" />
        </div>
        <TargetPhrase
          text={target}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
          className="grammar-bridge-phrase text-text-primary text-center leading-relaxed font-bold"
          highlightClassName="bg-primary text-on-accent px-1.5 py-0.5 rounded font-bold"
        />
      </div>
    </div>
  );
}

function Appear({
  order,
  children,
  className = '',
}: {
  order: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`motion-safe:animate-slide-up-spring ${className}`}
      style={{ animationDelay: `${order * 140}ms` }}
    >
      {children}
    </div>
  );
}

function UsageChip({ text }: { text: string }) {
  return (
    <span className="border-primary/15 bg-primary/10 text-primary inline-flex items-center gap-1.5 self-start rounded-full border py-0.5 pr-3 pl-0.5 text-[11px] font-bold tracking-wide uppercase">
      <BridgeIcon kind="faisca" size="xs" />
      {text}
    </span>
  );
}

function CultureCard({ note }: { note: string }) {
  return (
    <div className="border-verb/15 bg-verb-bg/60 flex items-start gap-3 rounded-xl border p-3.5">
      <BridgeIcon kind="mundo" size="sm" />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="grammar-step-label text-verb">Toque cultural</span>
        <p className="grammar-secondary text-text-primary">{note}</p>
      </div>
    </div>
  );
}

function ApplyList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="grammar-step-label">Como aplicar</span>
      <ol className="flex list-none flex-col gap-2">
        {items.map((item, idx) => (
          <li key={idx} className="text-text-secondary flex gap-3 text-sm leading-relaxed">
            <span className="bg-primary/10 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black">
              {idx + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * "A regra" shows everything at once, in reading order, with a short staggered
 * entrance instead of buttons the learner has to tap to see the explanation.
 */
export function RegraStepView({
  step,
  language,
  tag,
  verbInfinitive,
  hideApplyList = false,
  newVocabulary = [],
  newVerbs = [],
  onWordClick,
}: RegraStepViewProps) {
  const { insight, analogy, usageContext, culturalNote, bridge, explanationItems } = step.data;
  const { insightText, analogyText, differenceText, differenceIsSame, visibleItems, cultureFirst } =
    resolveRegraContent({
      tag,
      verbInfinitive,
      insight,
      analogy,
      usageContext,
      culturalNote,
      difference: bridge?.difference,
      explanationItems,
      hideApplyList,
    });
  const targetName = language === 'fr' ? 'francês' : 'inglês';

  const blocks: ReactNode[] = [];

  if (cultureFirst && (culturalNote || usageContext)) {
    blocks.push(
      <div key="culture-first" className="flex flex-col gap-2">
        {usageContext && <UsageChip text={usageContext} />}
        {culturalNote && <CultureCard note={culturalNote} />}
      </div>,
    );
  }

  if (insightText) {
    blocks.push(
      <div
        key="insight"
        className="border-primary/15 flex items-start gap-3 rounded-2xl border p-4"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-primary-light) 55%, transparent)',
        }}
      >
        <BridgeIcon kind="ideia" size="md" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="grammar-step-label text-primary">A sacada</span>
          <p className="grammar-secondary text-text-primary leading-snug font-semibold">
            {insightText}
          </p>
          {!cultureFirst && usageContext && <UsageChip text={usageContext} />}
        </div>
      </div>,
    );
  } else if (!cultureFirst && usageContext) {
    blocks.push(<UsageChip key="usage" text={usageContext} />);
  }

  if (differenceText) {
    blocks.push(
      <div
        key="difference"
        className="border-border/50 bg-surface-raised/20 flex items-start gap-3 rounded-xl border px-4 py-3"
      >
        <div
          aria-hidden
          className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 ${
            differenceIsSame ? 'bg-primary/10' : 'bg-warning-bg'
          }`}
        >
          <GrammarFlagAvatar variant="pt-br" className="h-6 w-6" />
          <span
            className={`text-base leading-none font-black ${
              differenceIsSame ? 'text-primary' : 'text-warning'
            }`}
          >
            {differenceIsSame ? '=' : '≠'}
          </span>
          <GrammarFlagAvatar variant="target" language={language} className="h-6 w-6" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="grammar-step-label">
            {differenceIsSame ? 'Igual ao português' : `Português × ${targetName}`}
          </span>
          <p className="grammar-secondary text-text-primary leading-relaxed">{differenceText}</p>
        </div>
      </div>,
    );
  }

  if (analogyText) {
    blocks.push(
      <div key="analogy" className="flex items-start gap-2.5 px-1">
        <BridgeIcon kind="faisca" size="xs" className="mt-0.5" />
        <p className="grammar-secondary text-text-secondary leading-relaxed">
          <span className="text-text-primary font-bold">Pensa assim: </span>
          {analogyText}
        </p>
      </div>,
    );
  }

  if (visibleItems.length > 0) blocks.push(<ApplyList key="items" items={visibleItems} />);
  if (!cultureFirst && culturalNote) blocks.push(<CultureCard key="culture" note={culturalNote} />);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3.5 px-1 sm:gap-4">
      {bridge && (
        <PhrasePair
          portuguese={bridge.portuguese}
          target={bridge.target}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      )}
      {blocks.map((block, i) => (
        <Appear key={i} order={bridge ? i + 1 : i}>
          {block}
        </Appear>
      ))}
    </div>
  );
}
