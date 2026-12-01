'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import CreativityScoreDisplay from '../CreativityScoreDisplay';
import type { ClaudeReportData } from '../../utils/claudeReportParser';

const LABEL = 'font-google-sans-code text-[10px] uppercase tracking-wide text-[var(--text-muted)]';

// What it looked like, for a copy without the crawler report
export const CREATIVITY_SCORE_STILL = '/clean-your-words/creativity-score-2026.webp';

/**
 * CreativityScore (#1788) - the creativity score as it was in March 2026,
 * kept as an exhibit of how CleanYourWords grew: unparty's Claude
 * conversations from theunpartycrawler's report, graded out of 100
 * (CreativityScoreDisplay, unchanged). The report lives only on unparty.app
 * (/api/words/creativity-report); a copy shows a still of it instead.
 */
export default function CreativityScore() {
  const [state, setState] = useState<{ data: ClaudeReportData | null; loaded: boolean }>({ data: null, loaded: false });
  useEffect(() => {
    let cancelled = false;
    fetch('/api/words/creativity-report')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled) setState({ data: data?.conversations ? (data as ClaudeReportData) : null, loaded: true });
      })
      .catch(() => {
        if (!cancelled) setState({ data: null, loaded: true });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state.loaded) return <p className={`${LABEL} my-8`}>opening the march 2026 version…</p>;
  if (!state.data) {
    return (
      <figure className="my-8">
        <Image src={CREATIVITY_SCORE_STILL} alt="The creativity score in March 2026: a 0 to 100 ring over Claude conversations, scored on topic diversity, engagement depth and discussion breadth" width={1632} height={1182} className="h-auto w-full max-w-3xl rounded-lg" />
        <figcaption className={`${LABEL} mt-3`}>march 2026. it read unparty’s own claude conversations, which stay with unparty.</figcaption>
      </figure>
    );
  }
  return (
    <div className="my-8">
      <CreativityScoreDisplay conversations={state.data.conversations} summaryStats={state.data.summary} />
    </div>
  );
}
