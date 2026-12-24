'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import { FOCUS_RING, NextBar } from '@/components/lesson/scripted/ui';
import { Tuca } from '@/components/mascot/Tuca';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useSongPlayer } from '@/hooks/useSongPlayer';
import type { SongLesson } from '@/lib/songs/schema';
import { GapStage } from './GapStage';
import { ListenStage } from './ListenStage';
import { LyricsStage } from './LyricsStage';
import { PrepareStage } from './PrepareStage';
import { SingStage } from './SingStage';
import { SongStamp } from './SongStamp';
import { MUSIC_COVER, MUSIC_INK } from './theme';

const STAGES = [
  { key: 'prepare', label: 'Preparar', step: 'Conheça 5 palavras', Stage: PrepareStage },
  { key: 'listen', label: 'Ouvir', step: 'Ouça a música sem ler nada', Stage: ListenStage },
  { key: 'lyrics', label: 'Letra', step: 'Acompanhe com a letra', Stage: LyricsStage },
  { key: 'gaps', label: 'Completar', step: 'Complete 4 versos', Stage: GapStage },
  { key: 'sing', label: 'Cantar', step: 'Cante o refrão', Stage: SingStage },
] as const;

interface MusicLessonProps {
  song: SongLesson;
  onExit: () => void;
  /** Saves the seal. Rejects when it could not be saved. */
  onFinish: () => Promise<void>;
}

/** An optional stop after a theme: one song, from its key words to singing the chorus. */
export function MusicLesson({ song, onExit, onFinish }: MusicLessonProps) {
  /** -1: opening screen. STAGES.length: the end. */
  const [index, setIndex] = useState(-1);
  const [detail, setDetail] = useState<string | undefined>();
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const player = useSongPlayer(song.audioSrc);
  const { play } = useSoundEffects();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  async function save() {
    setSaving(true);
    setSaveFailed(false);
    try {
      await onFinish();
    } catch (error) {
      console.error('[MusicLesson] Could not save the seal:', error);
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function goNext() {
    player.pause();
    setDetail(undefined);
    setIndex(index + 1);
    if (index === STAGES.length - 1) {
      play('complete');
      void save();
    }
  }

  if (index === -1) return <Opening song={song} onExit={onExit} onStart={goNext} />;

  if (index >= STAGES.length)
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-5 px-5 pb-32 text-center">
        <Tuca expression="animado" motion="comemorar" size={150} />
        <span className="animate-stamp-slam" style={{ color: MUSIC_INK }}>
          <SongStamp size={104} seed={song.id} />
        </span>
        <h1 className="font-display text-text-primary text-[30px] leading-tight font-bold">
          Selo de música no passaporte
        </h1>
        <p className="text-text-secondary text-[17px]">
          Você ouviu, entendeu e cantou <span lang={song.language}>“{song.title}”</span>. Volte
          quando quiser para ouvir de novo.
        </p>
        {saveFailed && (
          <p role="alert" className="text-error text-[16px]">
            O selo não foi salvo. Confira a internet e tente de novo.
          </p>
        )}
        <NextBar
          label={saveFailed ? 'Salvar de novo' : 'Voltar ao passaporte'}
          disabledLabel={saving ? 'Salvando o selo' : null}
          onClick={saveFailed ? () => void save() : onExit}
        />
      </main>
    );

  const { key, Stage } = STAGES[index];
  return (
    <>
      <LessonProgressHeader
        currentStage={key}
        stages={STAGES.map((s) => ({ key: s.key, label: s.label }))}
        accent={MUSIC_INK}
        title={song.title}
        stageDetail={detail}
        onExit={onExit}
      />
      <main className="vz-tactile mx-auto max-w-lg px-4 pt-5 pb-40 sm:px-6 sm:pt-8 md:max-w-2xl lg:max-w-4xl">
        <LessonStepBoundary stepKey={`music-${key}`}>
          <Stage key={key} song={song} player={player} onDetail={setDetail} onNext={goNext} />
        </LessonStepBoundary>
      </main>
    </>
  );
}

function Opening({
  song,
  onExit,
  onStart,
}: {
  song: SongLesson;
  onExit: () => void;
  onStart: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col" style={{ backgroundColor: MUSIC_COVER }}>
      <header className="text-branco mx-auto flex w-full max-w-lg items-center gap-3 px-4 pt-3 sm:px-6 md:max-w-2xl lg:max-w-4xl">
        <button
          type="button"
          onClick={onExit}
          aria-label="Sair da música"
          className={`bg-surface text-text-primary grid h-11 w-11 shrink-0 place-items-center rounded-full ${FOCUS_RING}`}
        >
          <X size={20} strokeWidth={2.25} />
        </button>
        <div>
          <p className="text-[16px] leading-tight font-bold">Música</p>
          <p className="text-[15px] leading-tight opacity-90">Parada opcional, uns 6 minutos</p>
        </div>
      </header>
      <div className="text-branco relative mx-auto flex min-h-52 w-full max-w-lg flex-1 items-end justify-center overflow-hidden">
        <span className="absolute inset-0 grid place-items-center opacity-25" aria-hidden>
          <SongStamp size={300} seed={song.id} />
        </span>
        <Tuca expression="animado" motion="falar" size={176} className="relative" />
      </div>
      <main className="bg-bg rounded-t-[28px] pb-32">
        <div className="mx-auto w-full max-w-lg px-5 pt-6 sm:px-6 md:max-w-2xl lg:max-w-4xl">
          <h1
            lang={song.language}
            className="font-display text-text-primary text-[28px] leading-tight font-bold"
          >
            {song.title}
          </h1>
          <p className="text-text-secondary mt-2 text-[16px]">{song.goal}</p>
          <ol className="mt-4 flex flex-col gap-2.5">
            {STAGES.map((stage, i) => (
              <li key={stage.key} className="text-text-primary flex items-center gap-3 text-[16px]">
                <span
                  className="text-branco grid h-7 w-7 shrink-0 place-items-center rounded-full text-[14px] font-bold"
                  style={{ backgroundColor: MUSIC_COVER }}
                >
                  {i + 1}
                </span>
                {stage.step}
              </li>
            ))}
          </ol>
        </div>
      </main>
      <NextBar label="Começar" onClick={onStart} />
    </div>
  );
}
