'use client';

import { useInView } from '../../hooks/useInView';
import { BuildLettering } from './BuildYours';
import { PHRASES } from './phrases';

/**
 * A title written by hand in "build yours"'s script, held until it scrolls
 * into view, then written stroke by stroke. Ink is currentColor, so it takes
 * the row's color and hover. A title with no lettering (phrases.ts) shows as
 * set text, so callers can pass any title. `delayMs` staggers a list.
 */
export default function HandTitle({ title, delayMs = 250, className = 'h-6 w-auto md:h-7' }: { title: string; delayMs?: number; className?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const lettering = PHRASES[title.trim().toLowerCase()];
  if (!lettering) return <>{title}</>;
  return (
    <span ref={ref} className="build-yours inline-block align-middle" data-paused={!inView || undefined}>
      <BuildLettering ink="currentColor" lettering={lettering} delayMs={delayMs} strokeWidth={2.6} className={className} />
      <span className="sr-only">{title}</span>
    </span>
  );
}
