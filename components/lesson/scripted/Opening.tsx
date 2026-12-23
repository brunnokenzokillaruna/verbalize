'use client';

import { X } from 'lucide-react';
import { LessonStamp } from '@/components/dashboard/LessonStamp';
import { STAMP_STYLES } from '@/components/dashboard/lessonStampConfig';
import { Tuca } from '@/components/mascot/Tuca';
import type { LessonScript } from '@/lib/lessonScripts/schema';
import { getLessonTypeTheme } from './theme';
import { LessonFrame } from './LessonFrame';
import { FOCUS_RING, NextBar } from './ui';

/** What the learner does in each stage, said as an instruction. */
const STAGE_STEP: Record<LessonScript['stages'][number]['type'], string> = {
  listen: 'Ouça a cena sem ler nada',
  guess: 'Adivinhe o que aconteceu',
  read: 'Leia o diálogo e confira',
  act: 'Entre na cena e fale',
  explore: 'Explore a cena',
  memory: 'Vire as cartas da memória',
  'listen-tap': 'Ache o objeto pelo som',
  describe: 'Descreva o que você vê',
  observe: 'Observe as frases',
  discover: 'Descubra o que se repete',
  rule: 'Confira a regra curta',
  trap: 'Escape das armadilhas',
  create: 'Crie a sua frase',
  action: 'Veja o verbo em ação',
  build: 'Monte as seis formas',
  sprint: 'Corra contra o relógio',
  use: 'Use em frases de verdade',
  hunch: 'Dê o seu palpite',
  origin: 'Descubra o segredo das fórmulas',
  register: 'Veja com quem usar',
  chat: 'Responda às mensagens',
  contrast: 'Afine o ouvido',
  mouth: 'Veja como a boca faz',
  record: 'Grave e compare',
  twister: 'Encare o trava-língua',
  briefing: 'Receba o briefing',
  mission: 'Resolva a conversa',
  outcome: 'Veja o resultado',
  story: 'Leia a história',
  truefalse: 'Verdadeiro ou falso',
  compare: 'Compare com o Brasil',
  opinion: 'Dê a sua opinião',
};

export function Opening({
  script,
  title,
  lessonNumber,
  onExit,
  onStart,
}: {
  script: LessonScript;
  title: string;
  /** Number on the stamp: position of the lesson in its passport page. */
  lessonNumber?: number;
  onExit: () => void;
  onStart: () => void;
}) {
  const { cover } = getLessonTypeTheme(script.tag);
  return (
    <LessonFrame bleed>
      <div className="flex min-h-full flex-col" style={{ backgroundColor: cover }}>
        <header className="text-branco mx-auto flex w-full max-w-lg items-center gap-3 px-4 pt-3 sm:px-6 md:max-w-2xl lg:max-w-4xl">
          <button
            type="button"
            onClick={onExit}
            aria-label="Sair da lição"
            className={`bg-surface text-text-primary grid h-11 w-11 shrink-0 place-items-center rounded-full ${FOCUS_RING}`}
          >
            <X size={20} strokeWidth={2.25} />
          </button>
          <div className="min-w-0">
            <p className="text-[16px] leading-tight font-bold">{STAMP_STYLES[script.tag].label}</p>
            <p className="truncate text-[15px] leading-tight opacity-90">{title}</p>
          </div>
        </header>

        <div className="short:min-h-28 relative mx-auto flex min-h-40 w-full max-w-lg flex-1 items-end justify-center overflow-hidden">
          {/* The stamp this lesson earns, printed in white behind Tuca. */}
          <span
            className="absolute inset-0 grid place-items-center opacity-45 [filter:brightness(0)_invert(1)]"
            aria-hidden
          >
            <LessonStamp
              tag={script.tag}
              status="completed"
              size={300}
              seed={script.lessonId}
              lessonNumber={lessonNumber}
            />
          </span>
          <Tuca expression="animado" motion="acenar" size={176} className="relative" />
        </div>

        <div className="bg-bg short:pb-3 rounded-t-[28px] pb-5">
          <div className="short:pt-4 mx-auto w-full max-w-lg px-5 pt-5 sm:px-6 md:max-w-2xl lg:max-w-4xl">
            <h1 className="font-display text-text-primary text-[26px] leading-tight font-bold sm:text-[28px]">
              {script.question}
            </h1>
            <p className="text-text-secondary short:mt-1 short:leading-snug mt-2 text-[16px]">
              {script.goal}
            </p>
            <ol className="short:mt-2 short:gap-1 mt-3 flex flex-col gap-2">
              {script.stages.map((stage, i) => (
                <li
                  key={stage.type}
                  className="text-text-primary flex items-center gap-3 text-[16px]"
                >
                  <span
                    className="text-branco grid h-7 w-7 shrink-0 place-items-center rounded-full text-[14px] font-bold"
                    style={{ backgroundColor: cover }}
                  >
                    {i + 1}
                  </span>
                  {STAGE_STEP[stage.type]}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <NextBar label={script.startLabel} onClick={onStart} />
      </div>
    </LessonFrame>
  );
}
