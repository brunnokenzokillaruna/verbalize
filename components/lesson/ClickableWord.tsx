'use client';

import { useState } from 'react';

export interface WordClickPayload {
  word: string;
  rect: DOMRect;
  isNewVerb?: boolean;
  isNewVocabulary?: boolean;
}

interface ClickableWordProps {
  word: string;
  isNewVocabulary?: boolean;
  isNewVerb?: boolean;
  isPunctuation?: boolean;
  isNarrating?: boolean;
  marked?: boolean;
  onWordClick?: (payload: WordClickPayload) => void;
}

export function ClickableWord({
  word,
  isNewVocabulary = false,
  isNewVerb = false,
  isPunctuation = false,
  isNarrating = false,
  marked = false,
  onWordClick,
}: ClickableWordProps) {
  const [ripple, setRipple] = useState(false);

  if (isPunctuation) {
    return <span style={{ color: 'var(--color-text-primary)' }}>{word}</span>;
  }

  function handleClick(e: React.MouseEvent<HTMLSpanElement>) {
    if (!onWordClick) return;
    const rect = e.currentTarget.getBoundingClientRect();

    // Amber ripple flash on click
    setRipple(true);
    setTimeout(() => setRipple(false), 400);

    onWordClick({ word, rect, isNewVerb, isNewVocabulary });
  }

  if (isNewVocabulary || isNewVerb) {
    const mainColor = isNewVerb ? 'var(--color-verb)' : 'var(--color-vocab)';
    const bgColor = isNewVerb ? 'var(--color-verb-bg)' : 'var(--color-vocab-bg)';
    const rippleBorderColor = isNewVerb ? 'color-mix(in srgb, var(--color-verb) 25%, transparent)' : 'color-mix(in srgb, var(--color-vocab) 25%, transparent)';

    return (
      <span
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleClick(e as never)}
        className="relative inline-block cursor-pointer select-none rounded-[4px] px-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-primary"
        style={{
          color: mainColor,
          borderBottom: `2px solid ${ripple || isNarrating ? mainColor : rippleBorderColor}`,
          fontWeight: 700,
          backgroundColor: isNarrating || marked
            ? 'var(--color-primary-light)'
            : ripple
              ? bgColor
              : 'transparent',
          boxShadow: isNarrating
            ? '0 0 0 2px var(--color-primary-light)'
            : undefined,
          transform: isNarrating ? 'translateY(-1px)' : undefined,
        }}
        aria-label={`Traduzir: ${word}`}
        aria-current={isNarrating ? 'true' : undefined}
      >
        {ripple && (
          <span
            className="absolute inset-0 rounded-[4px]"
            style={{
              backgroundColor: mainColor,
              opacity: 0.1,
              animation: 'fade-in 400ms ease forwards',
              pointerEvents: 'none',
            }}
          />
        )}
        {word}
      </span>
    );
  }

  // Regular word — still clickable, but no highlight
  return (
    <span
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick(e as never)}
      className="inline-block cursor-pointer select-none rounded px-0.5 transition-all duration-150 hover:bg-[var(--color-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-primary"
      style={{
        color: 'var(--color-text-primary)',
        backgroundColor: isNarrating || marked
          ? 'var(--color-primary-light)'
          : 'transparent',
        boxShadow: isNarrating || marked
          ? '0 0 0 2px var(--color-primary-light)'
          : undefined,
        transform: isNarrating ? 'translateY(-1px)' : undefined,
        fontWeight: isNarrating || marked ? 700 : undefined,
      }}
      aria-label={`Traduzir: ${word}`}
      aria-current={isNarrating ? 'true' : undefined}
    >
      {word}
    </span>
  );
}
