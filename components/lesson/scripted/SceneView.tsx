'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import type { ScriptScene } from '@/lib/lessonScripts/schema';
import { FOCUS_RING } from './ui';

type SceneObject = ScriptScene['objects'][number];

interface SceneViewProps {
  scene: ScriptScene;
  /** Without it the scene is only a picture. */
  onPick?: (object: SceneObject) => void;
  /** Objects that show their word on the picture. */
  labelled?: string[];
  /** Objects already discovered: their dot gets a check. */
  found?: string[];
  /** Marks every object with a dot, so the learner sees where to tap. */
  dots?: boolean;
  /** Object shown as wrong for a moment. */
  wrong?: string | null;
  color: string;
  language: string;
}

/** A long word next to the edge of the scene grows inwards, so it is never cut. */
const labelSide = (x: number) =>
  x < 25 ? 'left-0' : x > 75 ? 'right-0' : 'left-1/2 -translate-x-1/2';

/** The painted scene: background, characters and the objects laid on top, each one tappable. */
export function SceneView({
  scene,
  onPick,
  labelled = [],
  found = [],
  dots,
  wrong,
  color,
  language,
}: SceneViewProps) {
  // Many small objects: a smaller dot at the foot, so it does not hide what they show.
  const crowded = scene.objects.length > 10;
  return (
    <div
      className="relative overflow-hidden rounded-3xl"
      style={{ aspectRatio: '1200 / 896', width: 'min(100cqw, 100cqh * 1200 / 896)' }}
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
            className={`absolute rounded-xl ${showLabel ? 'z-10' : ''} ${wrong === o.word ? 'animate-shake outline-error outline-4' : ''} ${FOCUS_RING}`}
            style={box}
          >
            {picture}
            {dots && !showLabel && (
              <span
                className={`border-branco absolute left-1/2 grid -translate-x-1/2 place-items-center rounded-full shadow-md ${
                  crowded
                    ? 'bottom-[5%] h-[18px] w-[18px] border-2'
                    : 'top-1/2 h-7 w-7 -translate-y-1/2 border-[3px]'
                }`}
                style={{
                  backgroundColor: found.includes(o.word) ? 'var(--type-cover-green)' : color,
                }}
                aria-hidden
              >
                {found.includes(o.word) ? (
                  <Check size={crowded ? 10 : 14} strokeWidth={4} className="text-branco" />
                ) : (
                  <span className={`bg-branco rounded-full ${crowded ? 'h-1 w-1' : 'h-2 w-2'}`} />
                )}
              </span>
            )}
            {showLabel && (
              <span
                lang={language}
                className={`animate-pop text-branco pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[14px] font-bold whitespace-nowrap shadow-md sm:text-[16px] ${labelSide(o.x)}`}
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

/** Scene and what goes with it: stacked on phones, side by side on computers. The scene gives up height first. */
export function SceneLayout({ scene, children }: { scene: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
      <div className="[container-type:size] grid max-h-[min(75vw,31rem)] min-h-36 flex-1 justify-items-center lg:max-h-none lg:content-center">
        {scene}
      </div>
      <div className="flex min-w-0 shrink-0 flex-col gap-3 lg:justify-center">{children}</div>
    </div>
  );
}
