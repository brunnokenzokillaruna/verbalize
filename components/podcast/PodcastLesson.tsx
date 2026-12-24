'use client';

import { StopLesson } from '@/components/stops/StopLesson';
import { useSongPlayer } from '@/hooks/useSongPlayer';
import type { PassportScene } from '@/lib/passportScenes';
import type { PodcastLesson as Podcast } from '@/lib/podcasts/schema';
import { CheckStage } from './CheckStage';
import { ChoiceStage } from './ChoiceStage';
import { ListenStage } from './ListenStage';
import { TranscriptStage } from './TranscriptStage';
import { WordsStage } from './WordsStage';

const STAGES = [
  { key: 'words', label: 'Preparar', step: 'Conheça as palavras', Stage: WordsStage },
  { key: 'listen', label: 'Ouvir', step: 'Ouça sem ler nada', Stage: ListenStage },
  { key: 'transcript', label: 'Texto', step: 'Acompanhe com o texto', Stage: TranscriptStage },
  { key: 'check', label: 'Entender', step: 'Responda 3 perguntas', Stage: CheckStage },
  { key: 'choice', label: 'Decidir', step: 'Escolha como a cena termina', Stage: ChoiceStage },
] as const;

interface PodcastLessonProps {
  podcast: Podcast;
  /** The painting of the theme. */
  scene: PassportScene;
  onExit: () => void;
  /** Saves the stamp. Rejects when it could not be saved. */
  onFinish: () => Promise<void>;
}

/** An optional stop after a theme: one conversation, from its key words to deciding the ending. */
export function PodcastLesson({ podcast, scene, onExit, onFinish }: PodcastLessonProps) {
  const player = useSongPlayer(podcast.audioSrc);
  const scenePlayer = useSongPlayer(podcast.choice.audioSrc);
  return (
    <StopLesson
      id={podcast.id}
      kind="podcast"
      scene={scene}
      heading="Podcast Allô, Paris ?"
      note="Parada opcional, uns 7 minutos"
      exitLabel="Sair do podcast"
      title={podcast.title}
      goal={podcast.goal}
      language={podcast.language}
      stages={STAGES.map(({ Stage, ...stage }) => ({
        ...stage,
        render: (controls) => (
          <Stage podcast={podcast} player={player} scenePlayer={scenePlayer} {...controls} />
        ),
      }))}
      doneTitle="Selo de podcast no passaporte"
      doneText={
        <>
          Você seguiu uma conversa inteira e ainda decidiu o final de{' '}
          <span lang={podcast.language}>“{podcast.title}”</span>. Que orgulho! Volte quando quiser
          ouvir de novo.
        </>
      }
      onStageChange={() => {
        player.reset();
        scenePlayer.reset();
      }}
      onExit={onExit}
      onFinish={onFinish}
    />
  );
}
