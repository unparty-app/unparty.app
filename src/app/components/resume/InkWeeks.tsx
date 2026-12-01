'use client';

import { useId, useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import InkStage, { beatDelay, useInked } from '../ink/InkStage';
import { InkLine, InkMark, InkWord } from '../ink/primitives';
import { penPath, wobble } from '../ink/pen';
import type { PlanWeek, WeekStatus } from './types';

interface InkWeeksProps {
  label: string; // What the chart shows, for screen readers
  weeks: PlanWeek[];
  from?: string; // The plan's first day, under its first week ("JUL 25")
  to?: string; // Its last, under its last week
  open?: number; // The week shown first, from 0
}

const W = 640;
const H = 128;
const PAD_X = 30;
const ROW = 32; // Where the weeks sit
const NUMBER = 66; // Where each week's number sits, under its mark
const FLOOR = 124; // Where what happened instead hangs down to
const SMALLEST = 8;
const LARGEST = 18;

const FILL: Record<WeekStatus, number> = { done: 1, mostly: 0.75, partial: 0.5, skipped: 0 };
const SAID: Record<WeekStatus, string> = { done: 'done', mostly: 'mostly done', partial: 'partial', skipped: 'skipped' };
const LABEL = 'font-google-sans-code text-[10px] uppercase tracking-wide text-[var(--text-muted)]';

/**
 * A plan's weeks drawn in ink (components/ink), against what happened. The
 * weeks sit along one pen line, each a circle as big as the days it planned
 * and filled as far as its plan landed: full for done, half for partial,
 * empty for skipped. What happened that the plan never named hangs below its
 * week, named by `short` where there's room. Tap a week to read it: what it planned, what shipped, what came
 * instead.
 *
 * The weeks are the article's to say.
 */
export default function InkWeeks({ label, weeks, from, to, open = 0 }: InkWeeksProps) {
  const { colorValue } = useTheme();
  const [chosen, setChosen] = useState(Math.min(Math.max(open, 0), Math.max(weeks.length - 1, 0)));
  if (weeks.length === 0) return null;

  const most = Math.max(1, ...weeks.map((week) => week.days ?? 0));
  const step = weeks.length > 1 ? (W - PAD_X * 2) / (weeks.length - 1) : 0;
  const x = (index: number) => (weeks.length > 1 ? PAD_X + index * step : W / 2);
  const radius = (week: PlanWeek) => (week.days ? SMALLEST + (week.days / most) * (LARGEST - SMALLEST) : SMALLEST);
  const spine = penPath(weeks.map((_, index) => [x(index), ROW + wobble(index, 1.6)] as const));
  const week = weeks[chosen];
  const percent = (index: number) => `${(x(index) / W) * 100}%`;

  return (
    <InkStage>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label={label}>
          <InkLine d={spine} length={W * 1.4} opacity={0.35} />
          {weeks.map((item, index) => (
            <WeekMark key={index} cx={x(index)} cy={ROW} r={radius(item)} fill={FILL[item.status]} beat={3 + index * 1.2} chosen={index === chosen} color={colorValue} />
          ))}
          {weeks.map((item, index) =>
            (item.instead ?? []).slice(0, 3).map((_, mark) => {
              const top = NUMBER + 14;
              const offset = (mark - ((item.instead?.length ?? 1) - 1) / 2) * 7;
              return (
                <InkMark
                  key={`${index}-${mark}`}
                  d={`M${x(index) + offset} ${top} l${wobble(index + mark * 5) * 0.8} ${FLOOR - top}`}
                  beat={12 + index * 0.8 + mark * 0.4}
                  color={colorValue}
                  opacity={index === chosen ? 0.9 : 0.45}
                />
              );
            })
          )}
        </svg>

        {/* The week numbers, under their marks */}
        {weeks.map((item, index) => (
          <InkWord
            key={`n${index}`}
            beat={16}
            className="absolute -translate-x-1/2 -translate-y-1/2 font-vt323 text-lg leading-none"
            style={{ left: percent(index), top: `${(NUMBER / H) * 100}%`, color: index === chosen ? colorValue : 'var(--text-muted)' }}
          >
            {item.label}
          </InkWord>
        ))}

        {/* Each week is a button over its mark */}
        {weeks.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setChosen(index)}
            aria-pressed={index === chosen}
            aria-label={`week ${item.label}: ${SAID[item.status]}`}
            className="absolute top-0 h-full -translate-x-1/2 rounded-full focus-visible:outline focus-visible:outline-2"
            style={{ left: percent(index), width: `${Math.max((step / W) * 100, 8)}%`, outlineColor: colorValue }}
          />
        ))}
      </div>

      {/* What came instead, named under its marks where there's room */}
      <div className="relative hidden h-5 sm:block">
        {weeks.map((item, index) =>
          item.short ? (
            <InkWord
              key={index}
              beat={18}
              className="absolute max-w-[7rem] -translate-x-1/2 truncate font-google-sans-code text-[10px] lowercase tracking-wide"
              style={{ left: percent(index), color: index === chosen ? colorValue : 'var(--text-muted)' }}
            >
              {item.short}
            </InkWord>
          ) : null
        )}
      </div>
      {(from || to) && (
        <div className="mt-1 flex justify-between font-vt323 text-sm" style={{ color: 'var(--text-muted)' }}>
          <InkWord beat={18}>{from}</InkWord>
          <InkWord beat={18}>{to}</InkWord>
        </div>
      )}

      {/* The chosen week, in words */}
      <div key={chosen} className="mt-6 border-t pt-4" style={{ borderColor: `${colorValue}40` }} aria-live="polite">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-vt323 text-2xl leading-none" style={{ color: colorValue }}>
            WEEK {week.label}.
          </span>
          {week.dates && <span className={LABEL}>{week.dates}</span>}
          <span className="font-vt323 text-lg leading-none text-[var(--foreground)]">{SAID[week.status]}</span>
        </p>
        <dl className="mt-3 space-y-2 font-space-grotesk text-xs leading-relaxed text-[var(--foreground)] md:text-sm">
          <Row term="planned.">
            {week.planned}
            {week.days ? <span className="text-[var(--text-muted)]"> ({week.days} days)</span> : null}
          </Row>
          {week.shipped && <Row term="shipped.">{week.shipped}</Row>}
          {week.instead?.length ? <Row term="instead.">{week.instead.join(' · ')}</Row> : null}
        </dl>
      </div>

      <p className={`${LABEL} mt-4`}>full: done · half: partial · empty: skipped · bigger: more days planned · tap a week</p>
    </InkStage>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
      <dt className={`${LABEL} pt-0.5`}>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * One week: a pen ring as big as its plan, filled from the bottom as far as
 * it landed. The chosen week gets a second, looser ring.
 */
function WeekMark({ cx, cy, r, fill, beat, chosen, color }: { cx: number; cy: number; r: number; fill: number; beat: number; chosen: boolean; color: string }) {
  const clip = useId();
  const inked = useInked();
  if (!inked) return null;
  const ring = (radius: number, seed: number) =>
    `M${cx - radius} ${cy + wobble(seed, 1)} a${radius} ${radius} 0 1 0 ${radius * 2} 0 a${radius} ${radius} 0 1 0 ${-radius * 2} 0`;
  return (
    <g>
      {/* What the week's mark covers, so the spine doesn't run through it */}
      <circle cx={cx} cy={cy} r={r} fill="var(--background)" />
      {fill > 0 && (
        <>
          <clipPath id={clip}>
            <rect x={cx - r} y={cy + r - r * 2 * fill} width={r * 2} height={r * 2 * fill} />
          </clipPath>
          <circle cx={cx} cy={cy} r={r} fill={color} clipPath={`url(#${clip})`} className="ink-fade" style={beatDelay(beat + 2)} />
        </>
      )}
      <InkLine d={ring(r, cx)} beat={beat} length={r * 7} width={2} color={color} />
      {chosen && <InkLine d={ring(r + 6, cx + 1)} beat={0} length={(r + 6) * 7} width={1.4} color={color} opacity={0.5} />}
    </g>
  );
}
