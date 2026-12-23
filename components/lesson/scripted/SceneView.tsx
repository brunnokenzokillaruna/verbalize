'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import type { ScriptScene } from '@/lib/lessonScripts/schema';
import { FOCUS_RING } from './ui';

type SceneObject = ScriptScene['objects'][number];

interface SceneViewProps {
  scene: ScriptScene;
  /** Without it the scene is only a picture. */
  onPick?: (object: SceneObject) => void;
  /** Objects that show their word on the picture. */
  labelled?: string[];
  /** Marks every object with a dot, so the learner sees where to tap. */
  dots?: boolean;
  /** Object shown as wrong for a moment. */
  wrong?: string | null;
  color: string;
  language: string;
}

/** The painted scene: background, characters and the objects laid on top, each one tappable. */
export function SceneView({
  scene,
  onPick,
  labelled = [],
  dots,
  wrong,
  color,
  language,
}: SceneViewProps) {
  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl"
      style={{ aspectRatio: '1200 / 896' }}
      role={onPick ? 'group' : 'img'}
      aria-label={scene.alt}
    >
      <Image
        src={scene.background}
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 720px, 100vw"
        className="object-cover"
      />
      {scene.figures.map((f) => (
        <div
          key={f.image}
          className="absolute overflow-hidden"
          style={{
            left: `${f.x - f.width / 2}%`,
            top: `${f.top}%`,
            width: `${f.width}%`,
            height: `${f.clipBottom - f.top}%`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- cropped by the table edge, sized by its own ratio */}
          <img src={f.image} alt="" className="block w-full" />
        </div>
      ))}
      {scene.objects.map((o) => {
        const box = {
          left: `${o.x - o.width / 2}%`,
          top: `${o.y - o.height}%`,
          width: `${o.width}%`,
          height: `${o.height}%`,
        };
        const picture = !o.inBackground && (
          <Image
            src={o.image}
            alt=""
            fill
            sizes="220px"
            className="object-contain object-bottom [filter:drop-shadow(0_4px_3px_rgb(60_30_10/0.4))]"
          />
        );
        const showLabel = labelled.includes(o.word);
        if (!onPick) {
          return (
            <span key={o.word} className="absolute" style={box}>
              {picture}
            </span>
          );
        }
        return (
          <button
            key={o.word}
            type="button"
            onClick={() => onPick(o)}
            aria-label={showLabel ? `${o.word}: ${o.pt}` : o.pt}
            className={`absolute rounded-xl ${wrong === o.word ? 'animate-shake outline-error outline-4' : ''} ${FOCUS_RING}`}
            style={box}
          >
            {picture}
            {dots && !showLabel && (
              <span
                className="border-branco absolute top-1/2 left-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] shadow-md"
                style={{ backgroundColor: color }}
                aria-hidden
              >
                <span className="bg-branco h-2 w-2 rounded-full" />
              </span>
            )}
            {showLabel && (
              <span
                lang={language}
                className="animate-pop text-branco absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[14px] font-bold whitespace-nowrap shadow-md sm:text-[16px]"
                style={{ backgroundColor: color }}
              >
                {o.word}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Scene and what goes with it: stacked on phones, side by side on computers so both stay in view. */
export function SceneLayout({ scene, children }: { scene: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
      {scene}
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  );
}
