'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Loader2, Play, Square, MessageSquare, Eye } from 'lucide-react';
import { ClickableSentence } from './ClickableSentence';
import { HighlightedTranslation } from './HighlightedTranslation';
import { LessonSceneBanner } from './LessonSceneBanner';
import { LessonStageIntro } from './LessonStageIntro';
import {
  getDialogueVoiceAvatarPath,
  type DialogueSpeakerVoice,
} from '@/lib/dialogueVoiceAvatars';
import {
  alignNarratedRangeToText,
  findTranslationHighlightRange,
  resolveNarrationTarget,
  type NarratedTextRange,
} from '@/lib/dialogueNarration';
import type { WordClickPayload } from './ClickableWord';
import type { HookResult, VocabImageResult } from '@/types';

interface LessonHookScreenProps {
  dialogue: string;
  newVocabulary: string[];
  newChunks?: HookResult['newChunks'];
  newVerbs?: string[];
  vocabTranslations?: Record<string, string>;
  dialogueTranslations?: string[];
  isPlaying: boolean;
  isLoadingAudio: boolean;
  playingLineIdx: number;
  narratedRange?: NarratedTextRange | null;
  speakerVoices?: DialogueSpeakerVoice[];
  onAudioButton: () => void;
  onWordClick: (payload: WordClickPayload) => void;
  listenFirstEnabled?: boolean;
  sceneImage?: VocabImageResult | null;
  /** Lesson scenario shown on the scene banner (replaces generic “Diálogo Contextual”). */
  scenarioTitle?: string;
  scenarioSubtitle?: string;
}

const SPEAKER_COLORS = {
  first: 'var(--color-primary)',
  second: 'var(--color-info)',
} as const;

type SpeakerAvatarProps = {
  speakerName: string;
  speakerInitials: string;
  voiceName?: string;
  speakerColor: string;
  isActive: boolean;
};

function SpeakerAvatar({
  speakerName,
  speakerInitials,
  voiceName,
  speakerColor,
  isActive,
}: SpeakerAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imagePath = getDialogueVoiceAvatarPath(voiceName);
  const showImage = imagePath && !imageFailed;

  return (
    <div
      className="relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-b-[3px] bg-surface-raised text-xs font-bold shadow-sm transition-all duration-300"
      style={{
        borderColor: isActive ? speakerColor : 'var(--color-border)',
        boxShadow: isActive ? `0 5px 18px color-mix(in srgb, ${speakerColor} 21%, transparent)` : undefined,
        color: 'var(--color-text-muted)',
        transform: isActive ? 'translateY(-2px) scale(1.04)' : undefined,
      }}
      title={voiceName ? `${speakerName} · voz ${voiceName}` : speakerName}
    >
      {showImage ? (
        <Image
          src={imagePath}
          alt={`Retrato de ${speakerName || 'interlocutor'}`}
          fill
          sizes="48px"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        speakerInitials
      )}
      {isActive && showImage ? (
        <span
          className="pointer-events-none absolute inset-0 ring-2 ring-inset"
          style={{ color: speakerColor }}
          aria-hidden
        />
      ) : null}
    </div>
  );
}

function stripSpeakerPrefix(translation: string, speakerName: string): string {
  if (!speakerName) return translation;
  return translation.replace(new RegExp(`^${speakerName}\\s*:\\s*`, 'i'), '').trim();
}

export function LessonHookScreen({
  dialogue,
  newVocabulary,
  newChunks = [],
  newVerbs,
  vocabTranslations = {},
  dialogueTranslations,
  isPlaying,
  isLoadingAudio,
  playingLineIdx,
  narratedRange = null,
  speakerVoices = [],
  onAudioButton,
  onWordClick,
  listenFirstEnabled = false,
  sceneImage = null,
  scenarioTitle,
  scenarioSubtitle,
}: LessonHookScreenProps) {
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [textRevealed, setTextRevealed] = useState(!listenFirstEnabled);
  const [hasListenedOnce, setHasListenedOnce] = useState(false);
  const bannerTitle = scenarioTitle?.trim() || 'Diálogo';
  const bannerSubtitle =
    scenarioSubtitle?.trim() && scenarioSubtitle.trim() !== bannerTitle
      ? scenarioSubtitle.trim()
      : undefined;

  useEffect(() => {
    if (isPlaying) setHasListenedOnce(true);
    if (listenFirstEnabled && hasListenedOnce && !isPlaying) {
      setTextRevealed(true);
    }
  }, [isPlaying, hasListenedOnce, listenFirstEnabled]);

  function handleAudioClick() {
    setHasListenedOnce(true);
    onAudioButton();
  }

  const hideText = listenFirstEnabled && !textRevealed;

  useEffect(() => {
    if (playingLineIdx < 0) return;

    const lineEl = lineRefs.current[playingLineIdx];
    if (!lineEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lineEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'instant' : 'smooth',
      block: 'center',
      inline: 'nearest',
    });
  }, [playingLineIdx]);

  const lines = dialogue.split('\n').filter((l) => l.trim());
  const voiceBySpeaker = new Map(
    speakerVoices.map(({ speaker, voiceName }) => [speaker, voiceName]),
  );

  const audioLabel = isPlaying
    ? 'Parar o áudio'
    : isLoadingAudio
      ? 'Carregando o áudio…'
      : hasListenedOnce
        ? 'Ouvir de novo'
        : 'Ouvir o diálogo';

  return (
    <div className="flex flex-col gap-5 sm:gap-6 animate-slide-up-spring">
      <LessonStageIntro
        Icon={MessageSquare}
        eyebrow="Diálogo"
        title={hideText ? 'Primeiro, só ouça' : 'Ouça a conversa'}
        instruction={
          hideText
            ? 'Ouça a conversa inteira sem ler. O texto aparece depois.'
            : 'Acompanhe o texto e toque em qualquer palavra para ver a tradução.'
        }
      />

      {!hideText && ((newVocabulary?.length ?? 0) > 0 || (newVerbs?.length ?? 0) > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold" aria-label="Legenda das cores">
          {(newVocabulary?.length ?? 0) > 0 && (
            <span
              className="rounded-lg px-2 py-0.5"
              style={{ color: 'var(--color-vocab)', backgroundColor: 'var(--color-vocab-bg)' }}
            >
              Palavra nova
            </span>
          )}
          {(newVerbs?.length ?? 0) > 0 && (
            <span
              className="rounded-lg px-2 py-0.5"
              style={{ color: 'var(--color-verb)', backgroundColor: 'var(--color-verb-bg)' }}
            >
              Verbo novo
            </span>
          )}
        </div>
      )}

      {sceneImage?.imageUrl && (
        <LessonSceneBanner sceneImage={sceneImage} title={bannerTitle} subtitle={bannerSubtitle} />
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleAudioClick}
          disabled={isLoadingAudio}
          aria-pressed={isPlaying}
          className={[
            'flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-[15px] font-bold',
            'transition-all duration-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-2',
            isLoadingAudio
              ? 'cursor-wait border border-border bg-surface text-text-muted'
              : isPlaying
                ? 'cursor-pointer bg-primary text-on-accent border-b-4 border-primary-dark active:translate-y-[2px] active:border-b-2'
                : 'cursor-pointer border border-primary/30 border-b-4 bg-primary-light text-primary hover:bg-primary/10 active:translate-y-[2px] active:border-b-2',
          ].join(' ')}
        >
          {isLoadingAudio ? (
            <Loader2 size={18} className="animate-spin" />
          ) : isPlaying ? (
            <Square size={16} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
          <span>{audioLabel}</span>
        </button>

        {listenFirstEnabled && !textRevealed && (
          <button
            type="button"
            onClick={() => setTextRevealed(true)}
            className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-semibold text-text-secondary hover:text-text-primary"
          >
            <Eye size={16} />
            Mostrar o texto agora
          </button>
        )}
      </div>

      {hideText ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-10 text-center">
          <p className="text-[15px] text-text-secondary">
            Ouça com atenção: é um ótimo treino de compreensão.
          </p>
        </div>
      ) : (
        <div className="relative flex flex-col gap-3 sm:gap-4">
          {lines.map((line, i) => {
            const match = line.match(/^([^:]+):\s*(.+)/);
            const speakerName = match?.[1]?.trim() ?? '';
            const text = match?.[2]?.trim() ?? line;
            const isSecondSpeaker = i % 2 !== 0;
            const isActive = playingLineIdx === i;
            const speakerInitials = speakerName.substring(0, 1).toUpperCase();
            const speakerColor = isSecondSpeaker ? SPEAKER_COLORS.second : SPEAKER_COLORS.first;
            const speakerKey = speakerName || (i % 2 === 0 ? 'Speaker1' : 'Speaker2');
            const voiceName = voiceBySpeaker.get(speakerKey);
            const rawTranslation = dialogueTranslations?.[i]?.trim();
            const translation = rawTranslation
              ? stripSpeakerPrefix(rawTranslation, speakerName)
              : '';
            const lineNarration =
              isActive && narratedRange?.lineIndex === i
                ? alignNarratedRangeToText(text, narratedRange)
                : null;
            const activeNarrationTarget = lineNarration
              ? resolveNarrationTarget(
                  text,
                  lineNarration,
                  vocabTranslations,
                  newChunks,
                )
              : null;
            const highlightedRange = activeNarrationTarget ?? lineNarration;
            const translationRange =
              activeNarrationTarget && translation
                ? findTranslationHighlightRange(
                    translation,
                    activeNarrationTarget.translation,
                  )
                : null;

            return (
              <div
                key={i}
                ref={(node) => {
                  lineRefs.current[i] = node;
                }}
                className={`flex w-full scroll-mt-24 ${
                  isSecondSpeaker ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`flex items-start gap-2.5 w-full max-w-[22rem] sm:max-w-[30rem] ${
                    isSecondSpeaker ? 'flex-row-reverse ml-auto' : 'mr-auto'
                  }`}
                >
                  <SpeakerAvatar
                    speakerName={speakerName}
                    speakerInitials={speakerInitials}
                    voiceName={voiceName}
                    speakerColor={speakerColor}
                    isActive={isActive}
                  />

                  <div
                    className={[
                      'min-w-0 flex-1 rounded-2xl border px-4 py-3 transition-all duration-300',
                      isSecondSpeaker ? 'rounded-tr-md' : 'rounded-tl-md',
                      isActive ? 'shadow-md' : 'shadow-sm',
                    ].join(' ')}
                    style={{
                      backgroundColor: isSecondSpeaker
                        ? `color-mix(in srgb, ${speakerColor} 7%, var(--color-surface))`
                        : 'var(--color-surface)',
                      borderColor: isActive
                        ? speakerColor
                        : `color-mix(in srgb, ${speakerColor} 18%, var(--color-border))`,
                      boxShadow: isActive
                        ? `0 0 0 3px color-mix(in srgb, ${speakerColor} 16%, transparent)`
                        : undefined,
                    }}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className="text-[13px] font-bold"
                        style={{ color: speakerColor }}
                      >
                        {speakerName}
                      </span>
                      {isActive && (
                        <span className="flex h-2.5 items-end gap-0.5" aria-hidden>
                          <span
                            className="h-full w-0.5 animate-bounce [animation-duration:0.6s]"
                            style={{ backgroundColor: speakerColor }}
                          />
                          <span
                            className="h-2/3 w-0.5 animate-bounce [animation-duration:0.8s]"
                            style={{ backgroundColor: speakerColor }}
                          />
                          <span
                            className="h-1/2 w-0.5 animate-bounce [animation-duration:1.0s]"
                            style={{ backgroundColor: speakerColor }}
                          />
                        </span>
                      )}
                    </div>

                    <ClickableSentence
                      text={text}
                      newVocabulary={[...new Set(newVocabulary)]}
                      newVerbs={newVerbs ? [...new Set(newVerbs)] : []}
                      onWordClick={onWordClick}
                      narratedRange={highlightedRange}
                      className={`dialogue-french text-left leading-[1.65] ${isActive ? 'font-bold' : ''}`}
                    />

                    {translation && (
                      <>
                        <div
                          className="my-3 h-px"
                          style={{ backgroundColor: 'var(--color-border)' }}
                          aria-hidden
                        />
                        <HighlightedTranslation
                          text={translation}
                          range={translationRange}
                          className="dialogue-translation text-left"
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
