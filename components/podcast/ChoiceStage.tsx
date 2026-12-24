'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Loader2, Pause, Phone, Play, RotateCcw } from 'lucide-react';
import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import {
  FOCUS_RING,
  NextBar,
  OptionButton,
  QUIET_BUTTON,
  StageTitle,
  TucaSays,
} from '@/components/lesson/scripted/ui';
import { MUSIC_COVER } from '@/components/music/theme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { getCharacterVoice } from '@/lib/characterVoices';
import type { PodcastEnding, PodcastLine } from '@/lib/podcasts/schema';
import { lineEnd, lineStart } from '@/lib/songs/schema';
import { SpeechLine } from './SpeechLine';
import type { PodcastStageProps } from './types';

const stretch = (lines: PodcastLine[]): [number, number] => [
  lineStart(lines[0]),
  lineEnd(lines[lines.length - 1]),
];

const WORDS = {
  phone: {
    waiting: 'está ligando',
    talking: 'na linha',
    done: 'desligou',
    start: 'Atender',
    first: 'Atenda a ligação',
  },
  here: {
    waiting: 'quer falar',
    talking: 'falando',
    done: 'terminou',
    start: 'Ouvir',
    first: 'Ouça a cena',
  },
};

/** The learner takes the call and decides. Every answer has its own ending; one is the right one. */
export function ChoiceStage({ podcast, scenePlayer: player, onDetail, onNext }: PodcastStageProps) {
  const { choice, language } = podcast;
  const words = choice.onPhone ? WORDS.phone : WORDS.here;
  const { play } = useSoundEffects();
  const [answered, setAnswered] = useState(false);
  const [showText, setShowText] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const [ending, setEnding] = useState<PodcastEnding | null>(null);
  const portrait = getCharacterVoice(language, choice.caller)?.portrait;
  /** Short answers, such as signs, share one row. */
  const sideBySide = choice.endings.every((e) => e.text.length <= 10);
  const endingImage = ending?.image ?? podcast.image;
  const [callStart, callEnd] = stretch(choice.lines);

  // The options wait for the end of the call: the clue is in what is said, not in the options.
  const [heard, setHeard] = useState(false);
  useEffect(() => {
    if (answered && player.time >= callEnd) setHeard(true);
  }, [answered, player.time, callEnd]);

  useEffect(() => onDetail(ending ? 'Final' : 'A sua vez'), [ending, onDetail]);

  function takeCall() {
    setAnswered(true);
    player.playRange(callStart, callEnd);
  }

  function choose(option: PodcastEnding) {
    play(option.right ? 'correct' : 'incorrect');
    setTried((now) => [...now, option.text]);
    setEnding(option);
    player.playRange(...stretch(option.lines));
  }

  function callAgain() {
    player.pause();
    setEnding(null);
  }

  const failed = player.failed && (
    <TucaSays expression="quase">
      O áudio não carregou. Confira a internet e toque de novo, ou leia o texto.
    </TucaSays>
  );

  if (ending)
    return (
      <div key={ending.text} className={STAGE}>
        <h1 className="font-display text-text-primary short:text-[21px] text-[23px] leading-tight font-bold">
          <span lang={language}>{ending.text}</span>
          {ending.pt !== ending.text.replace(/\s/g, ' ') && (
            <span className="text-text-secondary font-body block text-[16px] font-normal">
              {ending.pt}
            </span>
          )}
        </h1>
        <div className="border-border relative min-h-24 w-full flex-1 overflow-hidden rounded-3xl border">
          <Image
            src={endingImage.src}
            alt={endingImage.alt}
            fill
            sizes="(min-width: 1024px) 848px, 100vw"
            className="object-cover object-[50%_30%]"
          />
        </div>
        <Lines lines={ending.lines} language={language} player={player} showPt />
        <TucaSays expression={ending.right ? 'animado' : 'quase'}>
          {ending.right
            ? 'Você entendeu a pista e salvou o dia! Toque nas falas para ouvir de novo.'
            : 'Escapou! Mas rendeu uma boa risada. Ouça de novo e procure a pista.'}
        </TucaSays>
        {failed}
        <NextBar
          label={ending.right ? 'Terminar' : 'Tentar outro final'}
          onClick={ending.right ? onNext : callAgain}
        />
      </div>
    );

  return (
    <div className={STAGE}>
      {/* With the text and the answers on screen, a small phone has no room left for Tuca. */}
      <StageTitle sub={showText && heard && !player.failed ? undefined : choice.prompt}>
        A sua vez
      </StageTitle>
      <section
        className="text-branco flex items-center gap-4 rounded-3xl px-4 py-3.5"
        style={{ backgroundColor: MUSIC_COVER }}
        aria-label={`Ouvir ${choice.caller}`}
      >
        {portrait && (
          <Image
            src={portrait}
            alt=""
            width={64}
            height={64}
            className={`border-branco/50 short:h-12 short:w-12 h-16 w-16 shrink-0 rounded-full border-2 object-cover ${answered ? '' : 'animate-pulse'}`}
          />
        )}
        <p className="min-w-0 flex-1 text-[15px]">
          <strong className="font-display block text-[20px] leading-tight">{choice.caller}</strong>
          {!answered ? words.waiting : player.isPlaying ? words.talking : words.done}
        </p>
        <button
          type="button"
          disabled={player.isLoading}
          onClick={() => (player.isPlaying ? player.pause() : takeCall())}
          className={`bg-branco inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-4 text-[16px] font-bold active:translate-y-px ${FOCUS_RING}`}
          style={{ color: MUSIC_COVER }}
        >
          {player.isLoading ? (
            <Loader2 size={20} className="animate-spin" aria-hidden />
          ) : player.isPlaying ? (
            <Pause size={20} aria-hidden />
          ) : answered ? (
            <RotateCcw size={19} aria-hidden />
          ) : choice.onPhone ? (
            <Phone size={20} aria-hidden />
          ) : (
            <Play size={20} fill="currentColor" aria-hidden />
          )}
          {player.isPlaying ? 'Pausar' : answered ? 'De novo' : words.start}
        </button>
      </section>

      {!showText && (
        <div
          className={`border-border relative min-h-24 w-full flex-1 overflow-hidden rounded-3xl border ${heard ? 'short:hidden' : ''}`}
        >
          <Image
            src={podcast.image.src}
            alt={podcast.image.alt}
            fill
            sizes="(min-width: 1024px) 848px, 100vw"
            className="object-cover object-[50%_20%]"
          />
        </div>
      )}

      {answered &&
        (showText ? (
          <Lines lines={choice.lines} language={language} player={player} />
        ) : (
          <button
            type="button"
            onClick={() => setShowText(true)}
            className={`${QUIET_BUTTON} self-center`}
          >
            Ver o texto
          </button>
        ))}

      {(heard || player.failed) && (
        <div
          className={`animate-rise short:gap-1.5 grid gap-2.5 ${sideBySide ? 'grid-cols-3' : ''}`}
          role="group"
          aria-label="Finais"
        >
          {choice.endings.map((option) => (
            <OptionButton
              key={option.text}
              lang={language}
              className={sideBySide ? '!px-1' : 'short:!min-h-12 short:!py-1.5 text-[18px]'}
              state={tried.includes(option.text) ? 'wrong' : 'idle'}
              disabled={tried.includes(option.text)}
              onClick={() => choose(option)}
            >
              {option.text}
            </OptionButton>
          ))}
        </div>
      )}
      {failed}
      <NextBar
        label="Escolher"
        disabledLabel={!answered ? words.first : !heard ? 'Ouça até o fim' : 'Escolha um final'}
        onClick={() => {}}
      />
    </div>
  );
}

function Lines({
  lines,
  language,
  player,
  showPt = false,
}: {
  lines: PodcastLine[];
  language: PodcastStageProps['podcast']['language'];
  player: PodcastStageProps['player'];
  showPt?: boolean;
}) {
  const { time, isPlaying } = player;
  const active = lines.findLast((line) => time >= lineStart(line));
  const oneVoice = lines.every((line) => line.speaker === lines[0].speaker);
  return (
    <ol className="short:gap-0 flex flex-col gap-1">
      {lines.map((line) => (
        <li key={line.id}>
          <SpeechLine
            line={line}
            language={language}
            time={isPlaying && line === active ? time : null}
            showPt={showPt}
            showFace={showPt || !oneVoice}
            onPlay={() => player.playRange(lineStart(line), lineEnd(line))}
          />
        </li>
      ))}
    </ol>
  );
}
