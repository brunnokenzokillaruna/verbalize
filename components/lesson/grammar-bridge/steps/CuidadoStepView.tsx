'use client';

import { BridgeIcon } from '../BridgeIcon';
import { stripHighlights } from '../shared';
import { AudioPlayerButton } from '../../AudioPlayerButton';
import { looksLikeBrokenPortuguese } from '@/lib/grammarBridge/textClamp';
import type { CuidadoStep } from '@/lib/grammarBridgeSteps';
import type { SupportedLanguage } from '@/types';

/** A target-language sentence with a button to hear it. */
function SpokenLine({
  text,
  language,
  className,
}: {
  text: string;
  language: SupportedLanguage;
  className: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <p className={`${className} min-w-0 flex-1`}>&ldquo;{text}&rdquo;</p>
      <div className="shrink-0">
        <AudioPlayerButton text={stripHighlights(text)} language={language} size="sm" />
      </div>
    </div>
  );
}

export function CuidadoStepView({
  step,
  language,
  hideSurvivalTip = false,
}: {
  step: CuidadoStep;
  language: SupportedLanguage;
  hideSurvivalTip?: boolean;
}) {
  const { trap, survivalTip } = step.data;
  const trapSubtitle = trap.subtitle ?? 'Evite a tradução direta do português';
  const showTip = Boolean(survivalTip) && !hideSurvivalTip;
  const thought = looksLikeBrokenPortuguese(trap.wrongPortuguese) ? '' : trap.wrongPortuguese;

  return (
    <div className="flex flex-col items-center justify-center gap-4 sm:gap-5 px-1 w-full max-w-lg mx-auto">
      <div className="flex items-center gap-3 w-full">
        <BridgeIcon kind="radar" size="md" />
        <div className="flex flex-col min-w-0">
          <span className="grammar-step-label" style={{ color: 'var(--color-gold-dark)' }}>
            Radar de Erro
          </span>
          <span className="grammar-secondary text-text-muted">{trapSubtitle}</span>
        </div>
      </div>

      {thought ? (
        <div className="p-4 rounded-xl border border-error/15 bg-error/5 flex flex-col gap-1.5 w-full">
          <span className="text-xs font-bold text-error uppercase tracking-wide">Como a gente pensa</span>
          <p className="grammar-body font-bold text-text-secondary">&ldquo;{thought}&rdquo;</p>
          {trap.wrong && (
            <>
              <span className="text-xs font-bold text-error/80 uppercase tracking-wide mt-2">O que acaba saindo</span>
              <SpokenLine text={trap.wrong} language={language} className="grammar-body font-bold text-text-secondary" />
            </>
          )}
        </div>
      ) : (
        trap.wrong && (
          <div className="p-4 rounded-xl border border-error/15 bg-error/5 flex flex-col gap-1.5 w-full">
            <span className="text-xs font-bold text-error uppercase tracking-wide">O que acaba saindo</span>
            <SpokenLine text={trap.wrong} language={language} className="grammar-body font-bold text-text-secondary" />
          </div>
        )
      )}

      {(trap.right || trap.explanation || showTip) && (
        <div className="flex flex-col gap-3 w-full">
          {trap.right && (
            <div
              className="p-4 rounded-xl border border-success/15 bg-success/5 flex flex-col gap-1.5 motion-safe:animate-slide-up-spring"
              style={{ animationDelay: '180ms' }}
            >
              <span className="flex items-center gap-2 text-xs font-bold text-success uppercase tracking-wide">
                <BridgeIcon kind="certo" size="xs" />
                Como o nativo fala
              </span>
              <SpokenLine text={trap.right} language={language} className="grammar-body font-bold text-text-primary" />
              {trap.rightPortuguese && <p className="grammar-secondary text-text-muted">{trap.rightPortuguese}</p>}
            </div>
          )}
          {trap.explanation && (
            <div
              className="w-full p-4 rounded-xl border border-warning/15 bg-warning/5 flex items-start gap-3 motion-safe:animate-slide-up-spring"
              style={{ animationDelay: '360ms' }}
            >
              <BridgeIcon kind="ideia" size="sm" />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="grammar-step-label" style={{ color: 'var(--color-gold-dark)' }}>
                  Por quê?
                </span>
                <p className="grammar-secondary font-medium text-text-primary leading-relaxed text-left">
                  {trap.explanation}
                </p>
              </div>
            </div>
          )}
          {showTip && (
            <div
              className="w-full p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-start gap-3 motion-safe:animate-slide-up-spring"
              style={{ animationDelay: '540ms' }}
            >
              <BridgeIcon kind="escudo" size="sm" />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="grammar-step-label text-primary">Dica de Sobrevivência</span>
                <p className="grammar-body font-semibold text-text-primary">{survivalTip}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
