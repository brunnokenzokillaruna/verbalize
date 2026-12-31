/** The hand-painted pieces thrown by `Confetti`, drawn once each and then reused every frame. */

/** `scrap` is listed twice: plain paper is most of the handful. */
export const PIECE_SHAPES = ['scrap', 'scrap', 'dot', 'feather', 'stamp'] as const;
export type PieceShape = (typeof PIECE_SHAPES)[number] | 'star';

export type Paint = { base: string; light: string; dark: string; paper: string };

/** Canvas cannot read CSS variables, so the browser resolves each paint on the element first. */
export function resolvePaints(host: HTMLElement, colors: string[]): Paint[] {
  const before = host.style.color;
  const resolve = (color: string) => {
    host.style.color = color;
    return getComputedStyle(host).color;
  };
  const paints = colors.map((color) => ({
    base: resolve(color),
    light: resolve(`color-mix(in srgb, ${color} 62%, var(--color-creme-50))`),
    dark: resolve(`color-mix(in srgb, ${color} 74%, var(--color-tinta-900))`),
    paper: resolve('var(--color-creme-50)'),
  }));
  host.style.color = before;
  return paints;
}

const jitter = (amount: number) => (Math.random() - 0.5) * 2 * amount;

export function paintPiece(shape: PieceShape, paint: Paint, size: number, ratio: number): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = Math.ceil(size * ratio);
  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;
  ctx.scale(sprite.width / 30, sprite.height / 30); // every shape is drawn on a 30 x 30 grid
  ctx.translate(15, 15);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (shape === 'stamp') {
    ctx.fillStyle = paint.paper;
    ctx.fillRect(-9, -10.5, 18, 21);
    // Perforated edge
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= 6; i++) {
      for (const [x, y] of [[-9 + i * 3, -10.5], [-9 + i * 3, 10.5], [-9, -10.5 + i * 3.5], [9, -10.5 + i * 3.5]]) {
        ctx.beginPath();
        ctx.arc(x, y, 0.95, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    const art = new Path2D();
    art.rect(-6.2, -7.6, 12.4, 15.2);
    gouache(ctx, art, paint);
    ctx.fillStyle = paint.paper;
    ctx.fill(starPath(4.2));
    return sprite;
  }

  if (shape === 'feather') {
    // Long and bowed, with two splits in the vane: a plain oval reads as a leaf at this size.
    const vane = new Path2D(
      'M3.5 -14C6.6 -9 5.6 -3.4 4 -0.6L1.6 -0.4L3.4 1.2C2.4 4 1.2 6.4 -0.6 8.4C-2.6 6.6 -3.4 4.4 -3.4 2.6L-1.2 1.6L-3.6 0.4C-3.8 -5 -1.4 -11 3.5 -14Z',
    );
    gouache(ctx, vane, paint);
    ctx.strokeStyle = paint.light;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2.8, -11.5);
    ctx.quadraticCurveTo(-0.6, -2, -1.2, 14);
    ctx.stroke();
    return sprite;
  }

  gouache(ctx, shape === 'star' ? starPath(12) : shape === 'dot' ? dotPath() : scrapPath(), paint);
  return sprite;
}

/** Flat paint with dry brush strokes over it, lighter at the top and darker at the bottom. */
function gouache(ctx: CanvasRenderingContext2D, path: Path2D, paint: Paint) {
  ctx.save();
  ctx.fillStyle = paint.base;
  ctx.fill(path);
  ctx.clip(path);
  ctx.rotate(-0.35);
  for (let i = 0; i < 13; i++) {
    const y = -13 + i * 2.1 + jitter(0.8);
    ctx.strokeStyle = i < 6 ? paint.light : paint.dark;
    ctx.globalAlpha = 0.2 + Math.random() * 0.4;
    ctx.lineWidth = 0.6 + Math.random() * 1.2;
    ctx.beginPath();
    ctx.moveTo(-15 + Math.random() * 12, y);
    ctx.quadraticCurveTo(0, y + jitter(1.6), 15 - Math.random() * 12, y + jitter(1));
    ctx.stroke();
  }
  ctx.restore();
}

/** A strip cut by hand: no two sides are parallel. */
function scrapPath(): Path2D {
  const path = new Path2D();
  path.moveTo(-5 + jitter(1), -9 + jitter(1.2));
  path.lineTo(5 + jitter(1), -8.5 + jitter(1.2));
  path.lineTo(5.4 + jitter(0.6), jitter(2));
  path.lineTo(4.6 + jitter(1), 9 + jitter(1.2));
  path.lineTo(-5 + jitter(1), 8.5 + jitter(1.2));
  path.closePath();
  return path;
}

function dotPath(): Path2D {
  const path = new Path2D();
  path.ellipse(0, 0, 6.6 + jitter(0.5), 6 + jitter(0.5), jitter(1), 0, Math.PI * 2);
  return path;
}

function starPath(radius: number): Path2D {
  const path = new Path2D();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? radius : radius * 0.5;
    path.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  path.closePath();
  return path;
}
