'use client';

import { useId, type ReactNode } from 'react';
import { Lock, Play } from 'lucide-react';
import type { LessonTag } from '@/types';
import {
  STAMP_CURRENT_COLOR,
  STAMP_LOCKED_COLOR,
  STAMP_STYLES,
  STAMP_VARIANTS,
  stampNoiseSeed,
  stampVariantIndex,
  stampRotation,
  type StampShape,
  type StampStatus,
} from '@/components/dashboard/lessonStampConfig';

type LessonStampProps = {
  tag: LessonTag | string;
  status: StampStatus;
  /** Index into STAMP_VARIANTS (see stampVariantIndex). */
  variant?: number;
  size?: number;
  lessonNumber?: number;
  seed?: string;
  className?: string;
};

const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

function resolveTag(tag: string): LessonTag {
  return tag in STAMP_STYLES ? (tag as LessonTag) : 'GRAM';
}

function sealPath(points: number, outer: number, inner: number): string {
  const parts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = 50 + Math.cos(a) * r;
    const y = 50 + Math.sin(a) * r;
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `${parts.join(' ')}z`;
}

/** Outer silhouette of each design, in a 100×100 box. */
function outerPath(shape: StampShape): string {
  switch (shape) {
    case 'ticket':
      return 'M9 22H91a3 3 0 0 1 3 3V44a6 6 0 0 0 0 12V75a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V56a6 6 0 0 0 0-12V25a3 3 0 0 1 3-3z';
    case 'oval':
      return 'M6 50a44 32 0 1 0 88 0a44 32 0 1 0-88 0z';
    case 'ring':
      return 'M6 50a44 44 0 1 0 88 0a44 44 0 1 0-88 0z';
    case 'rect':
      return 'M11 17h78a3 3 0 0 1 3 3v60a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V20a3 3 0 0 1 3-3z';
    case 'pill':
      return 'M30 26h40a24 24 0 0 1 0 48H30a24 24 0 0 1 0-48z';
    case 'seal':
      return sealPath(18, 47, 41);
    case 'hexagon':
      return 'M50 4L89.8 27V73L50 96L10.2 73V27z';
    case 'shield':
      return 'M50 6l38 12v26c0 24-17 40-38 48-21-8-38-24-38-48V18z';
    case 'arch':
      return 'M18 92V44a32 32 0 0 1 64 0v48z';
  }
}

/** Tag icon drawn in a ~28×28 box, placed with its centre at (x, y). */
function StampGlyph({
  tag,
  color,
  x = 50,
  y = 50,
  scale = 1,
}: {
  tag: LessonTag;
  color: string;
  x?: number;
  y?: number;
  scale?: number;
}) {
  const s = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth: scale < 0.9 ? 3.2 : 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let body: ReactNode;
  switch (tag) {
    case 'GRAM':
      body = (
        <>
          <path d="M2 5c5-2.5 10-2.5 12 0v20c-2-2-7-2-12 0z" {...s} />
          <path d="M26 5c-5-2.5-10-2.5-12 0v20c2-2 7-2 12 0z" {...s} />
        </>
      );
      break;
    case 'VOC':
      body = (
        <>
          <rect x="4" y="4" width="20" height="20" rx="2" {...s} />
          <path d="M10 4v20M13 11h8M13 16h6" {...s} />
        </>
      );
      break;
    case 'DIAL':
      body = (
        <path d="M5 4h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-9l-5 6v-6H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" {...s} />
      );
      break;
    case 'MISS':
      body = (
        <>
          <circle cx="14" cy="14" r="10" {...s} />
          <circle cx="14" cy="14" r="4.5" {...s} />
          <circle cx="14" cy="14" r="1.5" fill={color} stroke="none" />
        </>
      );
      break;
    case 'PRON':
      body = (
        <>
          <rect x="10" y="1" width="8" height="13" rx="4" {...s} />
          <path d="M6 12a8 8 0 0 0 16 0M14 20v5M10 25h8" {...s} />
        </>
      );
      break;
    case 'VERB':
      body = (
        <>
          <path d="M9 26l3-18 7-2.5-3 18.5z" {...s} />
          <path d="M12 8l7-2.5 2.5 6-7 2.5z" {...s} />
        </>
      );
      break;
    case 'EXPR':
      body = (
        <path d="M11 7C6 7 3 11 3 15s3 7 7 7M11 7v15M25 7c-5 0-8 4-8 8s3 7 7 7M25 7v15" {...s} />
      );
      break;
    case 'CULT':
      body = (
        <>
          <circle cx="14" cy="14" r="11" {...s} />
          <path d="M3 14h22M14 3c4 5 4 17 0 22-4-5-4-17 0-22z" {...s} />
        </>
      );
      break;
    case 'REVIEW':
      body = (
        <>
          <path d="M8 26V3" {...s} />
          <path d="M8 3h15l-4 6.5 4 6.5H8z" {...s} fill={color} fillOpacity={0.15} />
        </>
      );
      break;
  }

  return <g transform={`translate(${x} ${y}) scale(${scale}) translate(-14 -14)`}>{body}</g>;
}

function Txt({
  x,
  y,
  size,
  color,
  anchor = 'middle',
  weight = 800,
  spacing = 1.6,
  children,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  spacing?: number;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      stroke="none"
      fontSize={size}
      fontWeight={weight}
      letterSpacing={spacing}
      style={{ fontFamily: FONT }}
    >
      {children}
    </text>
  );
}

/** The full inked design of a completed stamp. */
function StampArt({
  shape,
  tag,
  abbr,
  num,
  color,
  uid,
}: {
  shape: StampShape;
  tag: LessonTag;
  abbr: string;
  num: string;
  color: string;
  uid: string;
}) {
  const outer = outerPath(shape);
  const line = { fill: 'none', stroke: color, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const rim = <path d={outer} {...line} strokeWidth={3.4} />;
  const wash = <path d={outer} fill={color} fillOpacity={0.06} stroke="none" />;
  const no = `Nº ${num}`;
  // Long words (REVIEW) need a smaller size to fit the narrow designs.
  const fit = (base: number) => (abbr.length > 4 ? base * 0.8 : base);

  switch (shape) {
    case 'ticket':
      return (
        <>
          {wash}
          {rim}
          <rect x="14" y="29" width="72" height="42" rx="1.5" {...line} strokeWidth={1.3} strokeDasharray="3 2.2" />
          <Txt x={21} y={43} size={fit(10)} color={color} anchor="start" spacing={2.2}>
            {abbr}
          </Txt>
          <StampGlyph tag={tag} color={color} x={31} y={57} scale={0.62} />
          <Txt x={80} y={65} size={14} color={color} anchor="end" weight={900} spacing={0.6}>
            {num}
          </Txt>
        </>
      );
    case 'oval':
      return (
        <>
          {wash}
          {rim}
          <path d="M12 50a38 26 0 1 0 76 0a38 26 0 1 0-76 0z" {...line} strokeWidth={1.2} />
          <StampGlyph tag={tag} color={color} x={50} y={36} scale={0.55} />
          <Txt x={50} y={58} size={fit(10)} color={color} spacing={2}>
            {abbr}
          </Txt>
          <Txt x={50} y={69} size={8.5} color={color} weight={800} spacing={1}>
            {no}
          </Txt>
        </>
      );
    case 'ring':
      return (
        <>
          {wash}
          {rim}
          <circle cx="50" cy="50" r="39" {...line} strokeWidth={1.2} />
          <circle cx="50" cy="50" r="23" {...line} strokeWidth={1.6} />
          <defs>
            <path id={`${uid}-top`} d="M21 50A29 29 0 0 1 79 50" />
            <path id={`${uid}-bot`} d="M14.5 50A35.5 35.5 0 0 0 85.5 50" />
          </defs>
          <text fill={color} fontSize={fit(9.5)} fontWeight={800} letterSpacing={2.4} style={{ fontFamily: FONT }}>
            <textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">
              {abbr}
            </textPath>
          </text>
          <text fill={color} fontSize={8.5} fontWeight={800} letterSpacing={1.4} style={{ fontFamily: FONT }}>
            <textPath href={`#${uid}-bot`} startOffset="50%" textAnchor="middle">
              {no}
            </textPath>
          </text>
          <StampGlyph tag={tag} color={color} x={50} y={50} scale={0.74} />
        </>
      );
    case 'rect':
      return (
        <>
          {wash}
          {rim}
          <rect x="13.5" y="22.5" width="73" height="55" rx="1.5" {...line} strokeWidth={1} />
          <path d="M13.5 39H86.5" {...line} strokeWidth={1} />
          <Txt x={50} y={34.5} size={fit(10)} color={color} spacing={2.4}>
            {abbr}
          </Txt>
          <StampGlyph tag={tag} color={color} x={30} y={59} scale={0.64} />
          <Txt x={81} y={52} size={5.5} color={color} anchor="end" weight={700} spacing={1}>
            LIÇÃO
          </Txt>
          <Txt x={81} y={70} size={16} color={color} anchor="end" weight={900} spacing={0.4}>
            {num}
          </Txt>
        </>
      );
    case 'pill':
      return (
        <>
          {wash}
          {rim}
          <path d="M30 31h40a19 19 0 0 1 0 38H30a19 19 0 0 1 0-38z" {...line} strokeWidth={1.2} />
          <StampGlyph tag={tag} color={color} x={28} y={50} scale={0.64} />
          <Txt x={60} y={48} size={fit(10)} color={color} spacing={1.6}>
            {abbr}
          </Txt>
          <Txt x={60} y={60} size={8} color={color} weight={700} spacing={0.8}>
            {no}
          </Txt>
        </>
      );
    case 'seal':
      return (
        <>
          {wash}
          {rim}
          <circle cx="50" cy="50" r="35" {...line} strokeWidth={1.2} />
          <StampGlyph tag={tag} color={color} x={50} y={35} scale={0.6} />
          <Txt x={50} y={58} size={fit(10)} color={color} spacing={1.8}>
            {abbr}
          </Txt>
          <Txt x={50} y={70} size={8.5} color={color} weight={800} spacing={1}>
            {no}
          </Txt>
        </>
      );
    case 'hexagon':
      return (
        <>
          {wash}
          {rim}
          <path d={outer} {...line} strokeWidth={1.2} transform="translate(50 50) scale(0.85) translate(-50 -50)" />
          <StampGlyph tag={tag} color={color} x={50} y={31} scale={0.58} />
          <path d="M26 45H74M26 63H74" {...line} strokeWidth={1} />
          <Txt x={50} y={57.5} size={fit(10)} color={color} spacing={2}>
            {abbr}
          </Txt>
          <Txt x={50} y={73} size={8.5} color={color} weight={800} spacing={1}>
            {no}
          </Txt>
        </>
      );
    case 'shield':
      return (
        <>
          {wash}
          {rim}
          <path d={outer} {...line} strokeWidth={1.2} transform="translate(50 48) scale(0.84) translate(-50 -48)" />
          <Txt x={50} y={31} size={fit(9)} color={color} spacing={2}>
            {abbr}
          </Txt>
          <StampGlyph tag={tag} color={color} x={50} y={50} scale={0.64} />
          <Txt x={50} y={72} size={8.5} color={color} weight={800} spacing={1}>
            {no}
          </Txt>
        </>
      );
    case 'arch':
      return (
        <>
          {wash}
          {rim}
          <path d="M24 86V45a26 26 0 0 1 52 0v41z" {...line} strokeWidth={1.2} />
          <StampGlyph tag={tag} color={color} x={50} y={36} scale={0.6} />
          <path d="M24 50H76" {...line} strokeWidth={1} strokeDasharray="2 2" />
          <Txt x={50} y={63} size={fit(9.5)} color={color} spacing={1.6}>
            {abbr}
          </Txt>
          <Txt x={50} y={78} size={11} color={color} weight={900} spacing={0.6}>
            {num}
          </Txt>
        </>
      );
  }
}

export function LessonStamp({
  tag,
  status,
  variant,
  size = 80,
  lessonNumber,
  seed = String(tag),
  className = '',
}: LessonStampProps) {
  const rawId = useId();
  const uid = `stamp${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const resolved = resolveTag(String(tag));
  const meta = STAMP_STYLES[resolved];
  const v = variant ?? stampVariantIndex(resolved);
  const design = STAMP_VARIANTS[((v % STAMP_VARIANTS.length) + STAMP_VARIANTS.length) % STAMP_VARIANTS.length];
  const rotation = status === 'completed' ? stampRotation(seed) : 0;
  const noise = stampNoiseSeed(seed);
  const num = String(lessonNumber != null && lessonNumber > 0 ? lessonNumber : 1).padStart(2, '0');
  const outer = outerPath(design.shape);

  return (
    <span
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size, transform: `rotate(${rotation}deg)` }}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="overflow-visible">
        {status === 'completed' ? (
          <>
            <defs>
              {/* Worn rubber-stamp ink: wobbly edges plus small un-inked specks. */}
              <filter id={`${uid}-ink`} x="-8%" y="-8%" width="116%" height="116%">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={noise} result="wobble" />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="wobble"
                  scale="1.4"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="rough"
                />
                <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed={noise + 11} result="grain" />
                <feColorMatrix
                  in="grain"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.35"
                  result="specks"
                />
                <feComposite in="rough" in2="specks" operator="in" />
              </filter>
            </defs>
            <g filter={`url(#${uid}-ink)`} opacity={0.92}>
              <StampArt
                shape={design.shape}
                tag={resolved}
                abbr={meta.abbr}
                num={num}
                color={design.color}
                uid={uid}
              />
            </g>
          </>
        ) : (
          <>
            {status === 'current' ? (
              // Reserved spot for the next stamp: dashed gold outline of its shape.
              <>
                <path d={outer} fill={STAMP_CURRENT_COLOR} fillOpacity={0.08} />
                <path
                  d={outer}
                  fill="none"
                  stroke={STAMP_CURRENT_COLOR}
                  strokeWidth={2.8}
                  strokeDasharray="6.5 4.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {/* Soft halo that follows the stamp's own shape. */}
                <path
                  d={outer}
                  fill="none"
                  stroke={STAMP_CURRENT_COLOR}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                  className="stamp-current-halo"
                />
              </>
            ) : (
              // Blank passport space: just a light outline.
              <path
                d={outer}
                fill="none"
                stroke={STAMP_LOCKED_COLOR}
                strokeWidth={1.8}
                strokeLinejoin="round"
                opacity={0.45}
              />
            )}
          </>
        )}
      </svg>

      {status === 'locked' && (
        <Lock
          size={Math.round(size * 0.24)}
          strokeWidth={2.2}
          className="absolute"
          style={{ color: STAMP_LOCKED_COLOR, opacity: 0.7 }}
        />
      )}

      {status === 'current' && (
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-on-accent"
          style={{
            width: Math.round(size * 0.4),
            height: Math.round(size * 0.4),
            backgroundColor: 'var(--color-gold-dark)',
            boxShadow: '0 2px 0 color-mix(in srgb, var(--color-gold-dark) 55%, black), 0 4px 10px -2px color-mix(in srgb, var(--color-gold-dark) 45%, transparent)',
          }}
        >
          <Play size={Math.round(size * 0.18)} strokeWidth={0} fill="currentColor" style={{ marginLeft: Math.round(size * 0.02) }} />
        </span>
      )}
    </span>
  );
}
