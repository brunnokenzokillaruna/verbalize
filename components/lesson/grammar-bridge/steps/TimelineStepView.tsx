'use client';

import { useMemo, useState } from 'react';
import { AudioPlayerButton } from '../../AudioPlayerButton';
import { stripHighlights } from '../shared';
import { formColor } from '../formColors';
import type { TimelineStep } from '@/lib/grammarBridgeSteps';
import type { SupportedLanguage } from '@/types';

interface TimelineStepViewProps {
  step: TimelineStep;
  language: SupportedLanguage;
}

const KIND_LABEL: Record<TimelineStep['data']['events'][number]['kind'], string> = {
  point: 'fato pontual',
  span: 'duração com começo e fim',
  background: 'cenário / em andamento',
};

const VIEW_W = 340;
const AXIS_X0 = 24;
const AXIS_X1 = 316;
const ROW_H = 30;
const TOP = 14;

function xAt(position: number): number {
  return AXIS_X0 + (position / 10) * (AXIS_X1 - AXIS_X0);
}

/**
 * Draws the lesson's mini-story on a time axis: points for one-off facts,
 * closed bars for bounded durations, soft bands for background / habits.
 * Each form keeps one colour, so "which tense is which" is read at a glance.
 */
export function TimelineStepView({ step, language }: TimelineStepViewProps) {
  const { caption, events, formColors } = step.data;
  const [active, setActive] = useState<number | null>(null);

  // Rows keep story order (oldest first) so the drawing reads left-to-right, top-to-bottom.
  const rows = useMemo(
    () => events.map((event, index) => ({ event, index })).sort((a, b) => a.event.start - b.event.start),
    [events],
  );

  const legend = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of events) {
      if (!seen.has(e.form.toLowerCase())) seen.set(e.form.toLowerCase(), e.form);
    }
    return [...seen.values()];
  }, [events]);

  const axisY = TOP + rows.length * ROW_H + 8;
  const height = axisY + 26;

  return (
    <div className="flex flex-col gap-3 w-full max-w-lg mx-auto px-1">
      <div className="text-center">
        <span className="grammar-step-label">Linha do tempo</span>
        {caption && <p className="grammar-secondary mt-2 max-w-sm mx-auto">{caption}</p>}
      </div>

      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5" aria-label="Legenda das cores">
        {legend.map((form) => {
          const c = formColor(form, formColors);
          return (
            <span key={form} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-text-secondary">
              <span
                className="inline-block h-2.5 w-4 rounded-sm border"
                style={{ backgroundColor: c.fill, borderColor: c.stroke }}
              />
              {form}
            </span>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-surface px-2 py-2">
        <svg
          viewBox={`0 0 ${VIEW_W} ${height}`}
          className="w-full h-auto"
          role="img"
          aria-label={caption ?? 'Linha do tempo dos fatos da história'}
        >
          <defs>
            <marker
              id="grammar-timeline-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" fill="var(--color-text-muted)" />
            </marker>
          </defs>

          {rows.map(({ event, index }, row) => {
            const c = formColor(event.form, formColors);
            const y = TOP + row * ROW_H + ROW_H / 2;
            const x0 = xAt(event.start);
            const x1 = xAt(event.end ?? event.start);
            const isActive = active === index;
            const dim = active !== null && !isActive;
            return (
              <g
                key={index}
                opacity={dim ? 0.35 : 1}
                onClick={() => setActive(isActive ? null : index)}
                className="cursor-pointer"
              >
                <line
                  x1={x0}
                  x2={x0}
                  y1={y}
                  y2={axisY}
                  stroke="var(--color-border)"
                  strokeDasharray="2 3"
                />
                {event.kind === 'point' && (
                  <circle cx={x0} cy={y} r={isActive ? 8 : 7} fill={c.stroke} />
                )}
                {event.kind === 'span' && (
                  <g>
                    <rect x={x0} y={y - 5} width={Math.max(x1 - x0, 6)} height={10} rx={2} fill={c.stroke} />
                    <line x1={x0} x2={x0} y1={y - 10} y2={y + 10} stroke={c.stroke} strokeWidth={2} />
                    <line x1={x1} x2={x1} y1={y - 10} y2={y + 10} stroke={c.stroke} strokeWidth={2} />
                  </g>
                )}
                {event.kind === 'background' && (
                  <rect
                    x={x0}
                    y={y - 8}
                    width={Math.max(x1 - x0, 12)}
                    height={16}
                    rx={8}
                    fill={c.fill}
                    stroke={c.stroke}
                    strokeWidth={1.5}
                    strokeDasharray="5 3"
                  />
                )}
                <text
                  x={event.kind === 'point' ? x0 : x0 + 4}
                  y={event.kind === 'point' ? y + 3.5 : y - 12}
                  textAnchor={event.kind === 'point' ? 'middle' : 'start'}
                  fontSize="10"
                  fontWeight="700"
                  fill={event.kind === 'point' ? 'var(--color-on-accent, var(--color-light))' : c.stroke}
                >
                  {index + 1}
                </text>
              </g>
            );
          })}

          <line
            x1={AXIS_X0 - 8}
            x2={AXIS_X1 + 12}
            y1={axisY}
            y2={axisY}
            stroke="var(--color-text-muted)"
            strokeWidth={1.25}
            markerEnd="url(#grammar-timeline-arrow)"
          />
          <text x={AXIS_X0 - 8} y={axisY + 16} fontSize="10" fill="var(--color-text-muted)">
            antes
          </text>
          <text x={AXIS_X1 + 12} y={axisY + 16} fontSize="10" textAnchor="end" fill="var(--color-text-muted)">
            depois
          </text>
        </svg>
      </div>

      <ol className="flex flex-col gap-2">
        {events.map((event, index) => {
          const c = formColor(event.form, formColors);
          const isActive = active === index;
          return (
            <li
              key={index}
              className="flex items-start justify-between gap-2 rounded-xl border bg-surface px-3 py-2.5 transition-shadow"
              style={{
                borderColor: isActive ? c.stroke : 'var(--color-border)',
                borderLeftWidth: 4,
                borderLeftColor: c.stroke,
                boxShadow: isActive ? `0 0 0 1px ${c.stroke}` : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => setActive(isActive ? null : index)}
                aria-pressed={isActive}
                className="min-w-0 flex-1 text-left"
              >
                <p className="text-sm font-bold text-text-primary leading-snug">
                  <span className="mr-1.5 tabular-nums" style={{ color: c.stroke }}>
                    {index + 1}.
                  </span>
                  {stripHighlights(event.target)}
                </p>
                <p className="grammar-secondary mt-0.5">{stripHighlights(event.portuguese)}</p>
                <p className="mt-1 text-[11px] font-semibold" style={{ color: c.stroke }}>
                  {event.form} · {event.note ?? KIND_LABEL[event.kind]}
                </p>
              </button>
              <div className="shrink-0">
                <AudioPlayerButton text={stripHighlights(event.target)} language={language} size="sm" />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
