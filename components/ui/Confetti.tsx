'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { PIECE_SHAPES, paintPiece, resolvePaints, type Paint, type PieceShape } from './confettiPaint';

/** The gouache of the stamps and of the passport. */
const PAINTS = [
  'var(--color-ocre-400)',
  'var(--color-oliva-500)',
  'var(--color-jeans-500)',
  'var(--paint-orange)',
  'var(--color-jeans-300)',
  'var(--color-oliva-300)',
];

const GRAVITY = 1250; // px/s²
const LIFE = 5200; // ms, the last pieces have faded out by then
const FADE = 700; // ms
const SPRITE = 30; // CSS px each painted piece is drawn in

interface ConfettiProps {
  /** How many pieces are thrown. */
  count?: number;
  /** Milliseconds before the burst starts. */
  delay?: number;
  /** The burst opens from this element. Without it, two handfuls fly in from the sides. */
  from?: RefObject<HTMLElement | null>;
  /** One more paint for the mix, such as the ground of the lesson's stamp. */
  accent?: string;
  /** Adds golden stars and, with `from`, a second handful from the sides. */
  grand?: boolean;
}

type Piece = {
  shape: PieceShape | 'ribbon';
  paint: Paint;
  sprite?: HTMLCanvasElement;
  born: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Air drag: light pieces brake sooner and fall slower. */
  drag: number;
  sway: number;
  swayRate: number;
  phase: number;
  angle: number;
  spin: number;
  flip: number;
  scale: number;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/**
 * Painted confetti: scraps of gouache paper, Tuca's feathers, tiny postage stamps and curled
 * ribbons. They burst out, brake in the air and flutter down once. Draws nothing when reduced
 * motion is on, never takes a tap and removes itself at the end.
 */
export function Confetti({ count = 42, delay = 250, from, accent, grand = false }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(true);
      return;
    }

    let raf = 0;

    const start = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      const pieces = throwPieces(canvas, box, dpr, { count, from: from?.current, accent, grand });

      let elapsed = 0;
      let last = performance.now();
      const frame = (now: number) => {
        // A tab that was in the background goes on from where it stopped.
        const step = Math.min(Math.max(now - last, 0), 100);
        last = now;
        elapsed += step;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        for (const piece of pieces) {
          const age = elapsed - piece.born;
          if (age < 0) {
            alive = true;
            continue;
          }
          move(piece, step / 1000);
          if (piece.y > box.height + 60) continue;
          alive = true;
          draw(ctx, piece, age / 1000, dpr, Math.min(1, Math.max(0, (LIFE - elapsed) / FADE)));
        }
        if (alive && elapsed < LIFE) raf = requestAnimationFrame(frame);
        else setDone(true);
      };
      raf = requestAnimationFrame(frame);
    };

    const timer = window.setTimeout(start, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [count, delay, from, accent, grand]);

  if (done) return null;
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[60] h-full w-full" aria-hidden="true" />;
}

function throwPieces(
  canvas: HTMLCanvasElement,
  box: DOMRect,
  dpr: number,
  { count, from, accent, grand }: { count: number; from?: HTMLElement | null; accent?: string; grand: boolean },
): Piece[] {
  const paints = resolvePaints(canvas, accent ? [...PAINTS, accent, accent] : PAINTS);
  const [gold] = paints;
  const sprites = new Map<string, HTMLCanvasElement>();
  const spriteOf = (shape: PieceShape, paint: Paint) => {
    const key = `${shape}|${paint.base}`;
    let sprite = sprites.get(key);
    if (!sprite) {
      sprite = paintPiece(shape, paint, SPRITE, dpr * 1.6);
      sprites.set(key, sprite);
    }
    return sprite;
  };

  // The throw follows the size of the screen, so a phone and a desk are both filled.
  const reach = Math.min(1.25, Math.max(0.8, box.height / 800));
  const wide = Math.min(1.9, Math.max(0.75, box.width / 700));

  const make = (i: number, x: number, y: number, vx: number, vy: number, born: number): Piece => {
    const ribbon = i % 8 === 3;
    const shape = ribbon ? 'ribbon' : grand && i % 6 === 0 ? 'star' : pick(PIECE_SHAPES);
    const paint = shape === 'star' ? gold : pick(paints);
    return {
      shape,
      paint,
      sprite: shape === 'ribbon' ? undefined : spriteOf(shape, paint),
      born,
      x,
      y,
      vx,
      vy,
      drag: shape === 'feather' ? between(5.6, 7) : between(3.6, 5.4),
      sway: shape === 'feather' ? between(38, 62) : between(14, 40),
      swayRate: between(2, 3.6),
      phase: between(0, Math.PI * 2),
      angle: between(0, Math.PI * 2),
      spin: between(-3.2, 3.2),
      flip: shape === 'feather' || shape === 'star' ? between(1.2, 2.4) : between(3, 7),
      scale: between(0.75, 1.15) * (shape === 'feather' ? 1.35 : 1) * (box.width >= 700 ? 1.2 : 1),
    };
  };

  const pieces: Piece[] = [];
  const fromSides = (amount: number, born: number) => {
    for (let i = 0; i < amount; i++) {
      const left = i % 2 === 0;
      const power = between(0.45, 1) * reach;
      pieces.push(
        make(
          i,
          left ? -20 : box.width + 20,
          box.height * between(0.55, 0.68),
          (left ? 1 : -1) * between(500, 1900) * wide * power,
          -between(1500, 2700) * power,
          born + between(0, 180),
        ),
      );
    }
  };

  if (!from) {
    fromSides(count, 0);
    return pieces;
  }

  const origin = from.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - box.left;
  const y = origin.top + origin.height / 2 - box.top;
  const burst = grand ? Math.round(count * 0.65) : count;
  for (let i = 0; i < burst; i++) {
    // A fan that opens upwards, with a few pieces thrown almost flat.
    const angle = -Math.PI / 2 + between(-1.35, 1.35);
    const power = between(700, 2500) * reach;
    pieces.push(
      make(
        i,
        x + between(-0.4, 0.4) * origin.width,
        y + between(-0.4, 0.4) * origin.height,
        Math.cos(angle) * power * wide,
        Math.sin(angle) * power,
        between(0, 70),
      ),
    );
  }
  if (grand) fromSides(count - burst, 420);
  return pieces;
}

function move(piece: Piece, dt: number) {
  const brake = Math.exp(-piece.drag * dt);
  piece.vx *= brake;
  piece.vy = piece.vy * brake + (GRAVITY / piece.drag) * (1 - brake);
  piece.x += piece.vx * dt;
  piece.y += piece.vy * dt;
  piece.angle += piece.spin * dt;
}

function draw(ctx: CanvasRenderingContext2D, piece: Piece, age: number, dpr: number, alpha: number) {
  // The sway grows in as the throw loses strength.
  const x = piece.x + Math.sin(age * piece.swayRate + piece.phase) * piece.sway * Math.min(1, age / 0.9);
  ctx.globalAlpha = alpha * Math.min(1, age / 0.06);

  if (piece.shape === 'ribbon') {
    drawRibbon(ctx, piece, x, age, dpr);
    return;
  }
  if (!piece.sprite) return;

  const feather = piece.shape === 'feather';
  // Feathers rock from side to side; paper tumbles.
  const angle = feather ? Math.sin(age * piece.swayRate + piece.phase + 1.2) * 0.9 + 0.4 : piece.angle;
  const turn = Math.cos(age * piece.flip + piece.phase);
  const flat = feather ? 0.82 + turn * 0.18 : Math.sign(turn || 1) * Math.max(0.12, Math.abs(turn));
  const cos = Math.cos(angle) * piece.scale * dpr;
  const sin = Math.sin(angle) * piece.scale * dpr;
  ctx.setTransform(cos, sin, -sin * flat, cos * flat, x * dpr, piece.y * dpr);
  ctx.drawImage(piece.sprite, -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
}

/** A curled strip of paper: the front and the back show in turns along the wave. */
function drawRibbon(ctx: CanvasRenderingContext2D, piece: Piece, x: number, age: number, dpr: number) {
  const lean = Math.sin(age * 1.4 + piece.phase) * 0.5;
  const cos = Math.cos(lean) * piece.scale * dpr;
  const sin = Math.sin(lean) * piece.scale * dpr;
  ctx.setTransform(cos, sin, -sin, cos, x * dpr, piece.y * dpr);
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const wave = (t: number) => Math.sin(t * 9 + age * 5 + piece.phase);
  const STEPS = 22;
  for (const front of [false, true]) {
    ctx.strokeStyle = front ? piece.paint.base : piece.paint.dark;
    ctx.beginPath();
    for (let i = 0; i < STEPS; i++) {
      const a = i / STEPS;
      const b = (i + 1) / STEPS;
      if (Math.cos(((a + b) / 2) * 9 + age * 5 + piece.phase) > 0 !== front) continue;
      ctx.moveTo(wave(a) * 7, (a - 0.5) * 46);
      ctx.lineTo(wave(b) * 7, (b - 0.5) * 46);
    }
    ctx.stroke();
  }
}
