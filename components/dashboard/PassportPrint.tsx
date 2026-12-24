/** The security printing of the passport: guilloche rosette and punched number. */

function rosettePath(radius: number, wave: number, petals: number, phase: number): string {
  const points: string[] = [];
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = radius + wave * Math.sin(petals * a + phase);
    points.push(`${(200 + Math.cos(a) * r).toFixed(1)} ${(200 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${points.join('L')}z`;
}

const ROSETTE = [
  ...[0, 1, 2, 3, 4, 5].map((i) => rosettePath(150, 34, 12, (i * Math.PI) / 3)),
  ...[0, 1, 2, 3].map((i) => rosettePath(82, 22, 8, (i * Math.PI) / 2)),
].join('');

export function GuillocheRosette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" className={className}>
      <path d={ROSETTE} />
    </svg>
  );
}

/** 3×5 dot patterns, row by row, for the characters a passport number uses. */
const DOTS: Record<string, string> = {
  '0': '111101101101111',
  '1': '010110010010111',
  '2': '111001111100111',
  '3': '111001111001111',
  '4': '101101111001001',
  '5': '111100111001111',
  '6': '111100111101111',
  '7': '111001001010010',
  '8': '111101111101111',
  '9': '111101111001111',
  F: '111100110100100',
  R: '110101110101101',
  E: '111100110100111',
  N: '101111111101101',
};

/** The passport number as rows of tiny holes, like the ones punched through every page. */
export function PunchedNumber({ value, className }: { value: string; className?: string }) {
  const holes = [...value].flatMap((char, c) =>
    [...(DOTS[char] ?? '')].flatMap((on, i) =>
      on === '1' ? [{ x: c * 16 + (i % 3) * 4 + 2, y: Math.floor(i / 3) * 4 + 2 }] : [],
    ),
  );
  return (
    <svg
      viewBox={`0 0 ${value.length * 16 - 4} 21`}
      height={21}
      width={value.length * 16 - 4}
      aria-hidden="true"
      className={className}
    >
      {holes.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.45" />
      ))}
    </svg>
  );
}

/** A number of their own for each learner, stable between visits. Not an id: it is only printed. */
export function passportNumber(seed: string, language: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return `${language.toUpperCase()}${String((h >>> 0) % 1_000_000).padStart(6, '0')}`;
}
