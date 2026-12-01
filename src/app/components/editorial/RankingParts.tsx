'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useUser } from '@/lib/auth-stub.client';
import { useTheme } from '../../contexts/ThemeContext';
import { InkUnderline } from '../depend/ink';
import { BuildYoursPill } from '../BuyPill';
import { ANSWER_SLOTS, MAX_ANSWER_LENGTH } from '@/lib/answer-slots';
import { readReaderAnswers, setReaderAnswer, useReaderAnswers } from '@/lib/challenge-answers';

export const RANKING_LABEL = 'font-google-sans-code text-[10px] uppercase tracking-wide md:text-xs';
export const RANKING_PROMPT = 'font-space-grotesk text-lg font-medium leading-snug text-[var(--foreground)] md:text-xl';

// The problem: the challenge's first question, the same answer wherever it's asked
export const PROBLEM = ANSWER_SLOTS[0];

/** Whether this is the site's owner, whose words the site's already are */
export function useIsOwner(): boolean {
  const { user } = useUser();
  return user?.publicMetadata?.role === 'admin';
}

/** The reader's problem as they've written it so far, in this tab */
export function useReaderProblem(): string {
  return useReaderAnswers()[PROBLEM.prompt] ?? '';
}

/**
 * Where an idea starts: the problem, in the reader's own words, on the same pen
 * line as a challenge's answers, under a heading that asks it. It waits in the tab with their other answers,
 * so whatever asks it (a word ranking, the worksheet's first step) shows the
 * same words, and it goes with their worksheet as the problem their idea solves.
 */
export function ProblemBox() {
  const { colorValue } = useTheme();
  const value = useReaderProblem();
  return (
    <label className="group/answer relative block">
      <textarea
        value={value}
        onChange={(e) => setReaderAnswer(PROBLEM.prompt, e.target.value)}
        maxLength={MAX_ANSWER_LENGTH}
        rows={2}
        aria-label={PROBLEM.prompt}
        // The heading above it asks the question
        placeholder="say it in a sentence or two."
        className="mt-2 block min-h-12 w-full resize-none bg-transparent pb-2 font-space-grotesk text-base leading-relaxed text-[var(--foreground)] outline-none placeholder:text-[var(--text-muted)] [field-sizing:content]"
      />
      <InkUnderline color={colorValue} className="pointer-events-none absolute -bottom-1 left-0 h-2.5 w-44 opacity-50 transition-opacity duration-200 group-focus-within/answer:opacity-100" />
    </label>
  );
}

const PILL =
  'inline-flex h-10 items-center rounded-full border px-4 font-google-sans-code text-xs transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100';

/**
 * The problem first, then the words (#1310). A reader starts with one thing on
 * the page: what is your problem? Only once they say "this is my problem" do
 * the words appear, with theirs already in ink among the site's, so the field
 * reads as the start of their idea, not as somebody else's site. Their problem
 * stays above it, one tap from changing.
 *
 * Someone who already wrote it (another article, the worksheet) goes straight
 * to the words. The owner's words are the site's, so they skip the problem,
 * and get sent to write when there are none yet.
 */
export function ProblemFirst({ cloudIsEmpty = false, children }: { cloudIsEmpty?: boolean; children: React.ReactNode }) {
  const { colorValue } = useTheme();
  const isOwner = useIsOwner();
  const problem = useReaderProblem().trim();
  // Decided once the tab's answers can be read (after hydration), so typing never flips it
  const [defining, setDefining] = useState<boolean | null>(null);
  useEffect(() => {
    setDefining(!(readReaderAnswers()[PROBLEM.prompt] ?? '').trim());
  }, []);

  if (isOwner) {
    return (
      <>
        {cloudIsEmpty && (
          <p className="mb-6 font-space-grotesk text-sm" style={{ color: 'var(--text-muted)' }}>
            no words here yet. they come from what you publish, so{' '}
            <Link href="/admin/stories" className="underline underline-offset-4" style={{ color: colorValue }}>write your first story</Link>.
          </p>
        )}
        {children}
      </>
    );
  }
  if (defining === null) return null;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {defining ? (
        <motion.div key="problem" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          <h3 className={RANKING_PROMPT}>what is your problem?</h3>
          <div className="mt-4">
            <ProblemBox />
          </div>
          <button type="button" onClick={() => setDefining(false)} disabled={!problem} className={`${PILL} mt-6`} style={{ borderColor: colorValue, color: colorValue }}>
            {problem ? 'this is my problem.' : 'write it to go on.'}
          </button>
        </motion.div>
      ) : (
        <motion.div key="words" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          {problem && (
            <div className="mb-8">
              <p className={RANKING_LABEL} style={{ color: colorValue }}>your problem.</p>
              <p className="mt-1 font-space-grotesk text-base leading-relaxed text-[var(--foreground)]">{problem}</p>
              <button type="button" onClick={() => setDefining(true)} className="mt-2 font-google-sans-code text-xs underline underline-offset-4" style={{ color: 'var(--text-muted)' }}>
                change it
              </button>
            </div>
          )}
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * The end of a ranking: the site's one ask writes itself on and its bulb
 * lights, the same way "build yours" does everywhere (BuildYoursPill). Not for
 * the owner, who already has.
 */
export function RankingDone() {
  const isOwner = useIsOwner();
  if (isOwner) return null;
  return (
    <div className="mt-6">
      <BuildYoursPill />
    </div>
  );
}
