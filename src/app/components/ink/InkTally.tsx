'use client';

import type { ReactNode } from 'react';
import { InkMark } from './primitives';
import { wobble } from './pen';

const GAP = 9;
const GROUP = GAP * 4 + 18;
const ROW = 46;

interface InkTallyProps {
  /** How many marks */
  count: number;
  /** At least this many marks, the missing ones faint: where the tallies go */
  minimum?: number;
  /** Each mark's ink; a missing one (beyond count) draws faint and muted */
  inkOf?: (index: number) => { color?: string; opacity?: number };
  /** The widest the marks run, in the SVG's own units */
  width?: number;
  /** Beats between marks drawing in; by default the whole set draws in about 8 */
  stagger?: number;
  label: string;
  className?: string;
}

/**
 * InkTally - a count in tally marks, four down and one across, by hand. Goes
 * inside an InkStage, like every ink primitive. CleanYourWords' GATHER.
 * counts pieces with it; Delete Your Doubts counts doubts as they're written
 */
export default function InkTally({ count, minimum = 0, inkOf, width = 640, stagger, label, className = 'block h-auto w-full max-w-xl overflow-visible' }: InkTallyProps) {
  const total = Math.max(count, minimum);
  const perRow = Math.max(1, Math.floor(width / GROUP));
  const rows = Math.max(1, Math.ceil(Math.ceil(total / 5) / perRow));
  const step = stagger ?? Math.min(0.06, 8 / Math.max(1, total));

  const marks: ReactNode[] = [];
  for (let index = 0; index < total; index++) {
    const group = Math.floor(index / 5);
    const x0 = (group % perRow) * GROUP + 4;
    const y0 = Math.floor(group / perRow) * ROW + 6;
    const inGroup = index % 5;
    const ink = index < count ? (inkOf?.(index) ?? {}) : { color: 'var(--text-muted)', opacity: 0.25 };
    const d =
      inGroup < 4
        ? `M${x0 + inGroup * GAP + wobble(index, 1.2)} ${y0} l${wobble(index + 3, 1.6)} ${30 + wobble(index + 5, 3)}`
        : `M${x0 - 4} ${y0 + 24 + wobble(index, 2)} L${x0 + GAP * 3 + 5} ${y0 + 6 + wobble(index + 1, 2)}`;
    marks.push(<InkMark key={index} d={d} beat={index * step} color={ink.color} opacity={ink.opacity} width={inGroup < 4 ? 1.8 : 1.5} />);
  }

  return (
    <svg viewBox={`0 0 ${width} ${rows * ROW}`} className={className} role="img" aria-label={label}>
      {marks}
    </svg>
  );
}
