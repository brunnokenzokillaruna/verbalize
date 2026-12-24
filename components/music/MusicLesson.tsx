'use client';

import { StopLesson } from '@/components/stops/StopLesson';
import { useSongPlayer } from '@/hooks/useSongPlayer';
import type { PassportScene } from '@/lib/passportScenes';
import type { SongLesson } from '@/lib/songs/schema';
import { GapStage } from './GapStage';
import { ListenStage } from './ListenStage';
import { LyricsStage } from './LyricsStage';
import { PrepareStage } from './PrepareStage';
import { SingStage } from './SingStage';

const STAGES = [
  { key: 'prepare', label: 'Preparar', step: 'Conheça 5 palavras', Stage: PrepareStage },
  { key: 'listen', label: 'Ouvir', step: 'Ouça a música sem ler nada', Stage: ListenStage },
  { key: 'lyrics', label: 'Letra', step: 'Acompanhe com a letra', Stage: LyricsStage },
  { key: 'gaps', label: 'Completar', step: 'Complete 4 versos', Stage: GapStage },
  { key: 'sing', label: 'Cantar', step: 'Cante o refrão', Stage: SingStage },
] as const;

interface MusicLessonProps {
  song: SongLesson;
  /** The painting of the theme. */
  scene: PassportScene;
  onExit: () => void;
  /** Saves the stamp. Rejects when it could not be saved. */
  onFinish: () => Promise<void>;
}

/** An optional stop after a theme: one song, from its key words to singing the chorus. */
export function MusicLesson({ song, scene, onExit, onFinish }: MusicLessonProps) {
  const player = useSongPlayer(song.audioSrc);
  return (
    <StopLesson
      id={song.id}
      kind="music"
      scene={scene}
      heading="Música"
      note="Parada opcional, uns 6 minutos"
      exitLabel="Sair da música"
      title={song.title}
      goal={song.goal}
      language={song.language}
      stages={STAGES.map(({ Stage, ...stage }) => ({
        ...stage,
        render: (controls) => <Stage song={song} player={player} {...controls} />,
      }))}
      doneTitle="Selo de música no passaporte"
      doneText={
        <>
          Que show! Você ouviu, entendeu e cantou <span lang={song.language}>“{song.title}”</span>. Quer
          bis? É só voltar.
        </>
      }
      onStageChange={player.reset}
      onExit={onExit}
      onFinish={onFinish}
    />
  );
}
