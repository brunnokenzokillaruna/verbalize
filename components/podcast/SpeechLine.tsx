import Image from 'next/image';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';
import { LyricLine } from '@/components/music/LyricLine';
import { getCharacterVoice } from '@/lib/characterVoices';
import type { PodcastLine } from '@/lib/podcasts/schema';
import type { SupportedLanguage } from '@/types';

/** One line of a conversation with the face of who says it. Tap it to hear it. */
export function SpeechLine({
  line,
  language,
  time,
  showPt,
  showFace = true,
  onPlay,
}: {
  line: PodcastLine;
  language: SupportedLanguage;
  /** Audio time while this line is the current one, or null. */
  time: number | null;
  showPt: boolean;
  /** Off when a single person speaks and is already on screen. */
  showFace?: boolean;
  onPlay: () => void;
}) {
  const portrait = getCharacterVoice(language, line.speaker)?.portrait;
  const lit = time !== null;
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-current={lit ? 'true' : undefined}
      className={`hover:bg-surface short:py-1 flex w-full items-start gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
        lit ? 'bg-surface-raised' : ''
      } ${FOCUS_RING}`}
    >
      {showFace && portrait && (
        <Image
          src={portrait}
          alt={line.speaker}
          width={40}
          height={40}
          className="border-border short:h-8 short:w-8 h-10 w-10 shrink-0 rounded-full border object-cover"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="text-text-primary short:text-[17px] short:leading-tight block text-[19px] leading-snug font-semibold">
          <LyricLine line={line} language={language} time={time} />
        </span>
        {showPt && (
          <span className="text-text-secondary short:text-[14px] short:leading-tight block text-[15px] leading-snug">
            {line.pt}
          </span>
        )}
      </span>
    </button>
  );
}
