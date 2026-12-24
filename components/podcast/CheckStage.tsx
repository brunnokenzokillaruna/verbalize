'use client';

import { useEffect, useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { ChoiceQuestion } from '@/components/lesson/scripted/ChoiceQuestion';
import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { NextBar, QUIET_BUTTON, StageTitle, TucaSays } from '@/components/lesson/scripted/ui';
import { lineEnd, lineStart } from '@/lib/songs/schema';
import type { PodcastStageProps } from './types';

const PRAISE = ['Na mosca!', 'Boa!', 'Você pegou tudo!'];

/** Three questions. Each one can replay the moment of the conversation that answers it. */
export function CheckStage({ podcast, player, onDetail, onNext }: PodcastStageProps) {
  const { checks, lines } = podcast;
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);
  const check = checks[index];
  const line = lines.find((l) => l.id === check.lineId)!;
  const last = index === checks.length - 1;

  useEffect(
    () => onDetail(`Pergunta ${index + 1} de ${checks.length}`),
    [index, checks.length, onDetail],
  );

  function goOn() {
    player.pause();
    if (last) return onNext();
    setIndex(index + 1);
    setMissed(false);
    setSolved(false);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub="Ficou na dúvida? Ouça de novo o trecho que tem a resposta.">
        {check.text}
      </StageTitle>
      <button
        type="button"
        disabled={player.isLoading}
        onClick={() => player.playRange(lineStart(line), lineEnd(line))}
        className={`${QUIET_BUTTON} inline-flex items-center gap-2 self-start`}
      >
        {player.isLoading ? (
          <Loader2 size={18} className="animate-spin" aria-hidden />
        ) : (
          <Volume2 size={18} aria-hidden />
        )}
        Ouvir o trecho
      </button>
      <ChoiceQuestion
        key={index}
        options={check.options}
        answer={check.options.indexOf(check.answer)}
        solved={solved}
        onRight={() => setSolved(true)}
        onWrong={() => setMissed(true)}
      />
      {player.failed ? (
        <TucaSays expression="quase">
          O áudio não carregou. Confira a internet e toque de novo.
        </TucaSays>
      ) : solved ? (
        <TucaSays expression="animado">
          {PRAISE[index]} {check.why}
        </TucaSays>
      ) : (
        missed && <TucaSays expression="quase">Essa engana! Ouça o trecho e tente outra.</TucaSays>
      )}
      <NextBar
        label={last ? 'Decidir o final' : 'Próxima pergunta'}
        disabledLabel={solved ? null : 'Escolha a resposta'}
        onClick={goOn}
      />
    </div>
  );
}
