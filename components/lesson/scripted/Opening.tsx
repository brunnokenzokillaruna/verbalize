'use client';

import { X } from 'lucide-react';
import { LessonStamp } from '@/components/dashboard/LessonStamp';
import { STAMP_STYLES } from '@/components/dashboard/lessonStampConfig';
import { Tuca } from '@/components/mascot/Tuca';
import type { LessonScript } from '@/lib/lessonScripts/schema';
import { getLessonTypeTheme } from './theme';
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
    <div className="flex min-h-dvh flex-col" style={{ backgroundColor: cover }}>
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

      <div className="relative mx-auto flex min-h-52 w-full max-w-lg flex-1 items-end justify-center overflow-hidden">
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

      <div className="bg-bg rounded-t-[28px] pb-32">
        <div className="mx-auto w-full max-w-lg px-5 pt-6 sm:px-6 md:max-w-2xl lg:max-w-4xl">
          <h1 className="font-display text-text-primary text-[28px] leading-tight font-bold">
            {script.question}
          </h1>
          <p className="text-text-secondary mt-2 text-[16px]">{script.goal}</p>
          <ol className="mt-4 flex flex-col gap-2.5">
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
  );
}
