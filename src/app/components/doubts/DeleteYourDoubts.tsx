'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/auth-stub.client';
import { useTheme } from '../../contexts/ThemeContext';
import { inkOn } from '../build-yours/BuildYours';
import { RING_PATH } from '../brand-colors/handDrawn';
import InkStage from '../ink/InkStage';
import InkTally from '../ink/InkTally';
import { InkWord } from '../ink/primitives';
import { scatter } from '../ink/pen';

/** The times to choose from, in seconds; the last is where it starts */
const TIMES = [60, 90, 120];
const LABEL = 'font-google-sans-code text-[10px] uppercase tracking-wide text-[var(--text-muted)]';
const QUIET_LINK = 'font-google-sans-code text-xs uppercase tracking-wider text-[var(--text-muted)] underline decoration-dotted underline-offset-4 hover:text-[var(--foreground)]';

type Stage = 'start' | 'write' | 'delete' | 'done';
type Save = 'idle' | 'saving' | 'saved' | 'error';
type Doubt = { text: string; deleted: boolean };

/** One doubt however it's cased: the same rule the server keeps them by (cleanDoubts) */
const sameDoubt = (text: string) => text.toLowerCase();

// The cloud's sizes: a doubt typed once sits at BASE_PX, the most repeated at MAX_PX
const BASE_PX = 30;
const MAX_PX = 48;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * DeleteYourDoubts - the unppp exercise (iOS SeeMe) on the web: pick a time,
 * write every doubt down, then delete them one by one.
 *
 * The timer is the brand rings' hand-drawn ring, unwinding as the time runs.
 * While they write, only tally marks grow (InkTally): each Enter counts, but
 * the words stay out of sight so nobody rereads them mid-flow. When the time
 * is up the doubts appear for the first time, as a cloud, and deleting one
 * draws a pen stroke through it (globals.css .doubt-struck).
 *
 * When they're all gone, the founder (an admin) can keep them as their
 * doubts, added to any already kept: private (Clerk privateMetadata,
 * /api/admin/doubts), shown only to them on /founders with every place each
 * one turns up in their writing. Anyone else: nothing is saved, nothing is
 * sent. The journal doesn't talk back.
 */
export default function DeleteYourDoubts() {
  const { colorValue } = useTheme();
  const { user } = useUser();
  const isFounder = user?.publicMetadata?.role === 'admin';
  const [stage, setStage] = useState<Stage>('start');
  const [total, setTotal] = useState(TIMES[TIMES.length - 1]);
  const [left, setLeft] = useState(total);
  const [draft, setDraft] = useState('');
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [save, setSave] = useState<Save>('idle');
  const inputRef = useRef<HTMLInputElement>(null);

  // The time running
  useEffect(() => {
    if (stage !== 'write') return;
    const timer = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [stage]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the time running out moves the exercise on: a step driven by the timer
    if (stage === 'write' && left === 0) setStage('delete');
  }, [stage, left]);
  // All deleted: done
  useEffect(() => {
    if (stage === 'delete' && doubts.length > 0 && doubts.every((d) => d.deleted)) {
      const timer = window.setTimeout(() => setStage('done'), 900);
      return () => window.clearTimeout(timer);
    }
  }, [stage, doubts]);

  const start = () => {
    setDoubts([]);
    setDraft('');
    setLeft(total);
    setSave('idle');
    setStage('write');
    window.setTimeout(() => inputRef.current?.focus(), 50);
  };
  const add = () => {
    const text = draft.trim().replace(/\s+/g, ' ');
    if (text) setDoubts((list) => [...list, { text, deleted: false }]);
    setDraft('');
  };
  // A doubt typed more than once is one word in the cloud: one tap strikes every time it was typed
  const strike = (key: string) => setDoubts((list) => list.map((d) => (sameDoubt(d.text) === key ? { ...d, deleted: true } : d)));
  const keep = async () => {
    setSave('saving');
    try {
      const res = await fetch('/api/admin/doubts', { method: 'POST', body: JSON.stringify({ add: doubts.map((d) => d.text) }) });
      setSave(res.ok ? 'saved' : 'error');
    } catch {
      setSave('error');
    }
  };

  const ink = inkOn(colorValue);
  const pill = 'rounded-full px-6 py-2.5 font-google-sans-code text-xs uppercase tracking-wider transition-transform duration-200 hover:-translate-y-px disabled:opacity-60 motion-reduce:transition-none';
  const count = `${doubts.length} ${doubts.length === 1 ? 'doubt' : 'doubts'}`;
  // The done line counts each doubt once, however often it was typed
  const distinct = new Set(doubts.map((d) => sameDoubt(d.text))).size;
  const deletedCount = `${distinct} ${distinct === 1 ? 'doubt' : 'doubts'}`;

  return (
    <div className="flex flex-col items-start gap-6 text-left">
      {stage === 'start' && (
        <>
          <p className="max-w-md font-space-grotesk text-sm uppercase leading-relaxed text-[var(--text-muted)]">
            delete your doubts.
          </p>
          <div role="radiogroup" aria-label="How long to write" className="flex flex-wrap gap-2">
            {TIMES.map((seconds) => (
              <button
                key={seconds}
                type="button"
                role="radio"
                aria-checked={total === seconds}
                onClick={() => setTotal(seconds)}
                className="rounded-full border px-4 py-2 font-vt323 text-lg leading-none transition-colors"
                style={total === seconds ? { backgroundColor: colorValue, borderColor: colorValue, color: ink } : { borderColor: colorValue, color: 'var(--foreground)' }}
              >
                {clock(seconds)}
              </button>
            ))}
          </div>
          <button type="button" onClick={start} className={pill} style={{ backgroundColor: colorValue, color: ink }}>
            start
          </button>
        </>
      )}

      {stage === 'write' && (
        <>
          <div className="flex items-center gap-5">
            {/* The ring unwinds as the time runs */}
            <svg viewBox="0 0 64 64" className="size-20 shrink-0" role="timer" aria-label={`${clock(left)} left`}>
              <path d={RING_PATH} fill="none" stroke="var(--background-highlight)" strokeWidth={2} strokeLinecap="round" />
              <path
                d={RING_PATH}
                pathLength={1}
                fill="none"
                stroke={colorValue}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeDasharray={1}
                strokeDashoffset={1 - left / total}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
              <text x="32" y="37" textAnchor="middle" className="font-vt323" fontSize="15" fill="var(--foreground)">{clock(left)}</text>
            </svg>
            {/* One mark a doubt: each Enter counts, the words stay out of sight */}
            <InkStage>
              <div aria-live="polite">
                <InkTally count={doubts.length} minimum={5} width={216} stagger={0} label={count} className="block h-auto w-40 overflow-visible" />
              </div>
            </InkStage>
          </div>
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            maxLength={80}
            placeholder="a doubt, then enter"
            aria-label="A doubt"
            className="w-full max-w-md rounded-full border bg-transparent px-4 py-2.5 font-space-grotesk text-sm text-[var(--foreground)] placeholder:text-[var(--text-muted)] focus:outline-none"
            style={{ borderColor: colorValue }}
          />
          {(doubts.length > 0 || draft.trim()) && (
            <button type="button" onClick={() => { add(); setStage('delete'); }} className={QUIET_LINK}>
              done writing
            </button>
          )}
        </>
      )}

      {stage === 'delete' && (
        <>
          <p className={LABEL}>{doubts.length === 0 ? 'nothing to delete' : 'now delete them. tap each one'}</p>
          <DoubtCloud doubts={doubts} onStrike={strike} />
          {doubts.length === 0 ? (
            <button type="button" onClick={() => setStage('start')} className={QUIET_LINK}>again</button>
          ) : (
            <button type="button" onClick={() => setDoubts((list) => list.map((d) => ({ ...d, deleted: true })))} className={QUIET_LINK}>
              delete them all
            </button>
          )}
        </>
      )}

      {stage === 'done' && (
        <>
          <p className="font-vt323 text-4xl leading-none text-[var(--foreground)]">{deletedCount}, deleted.</p>
          {isFounder ? (
            save === 'saved' ? (
              <p className="max-w-md font-space-grotesk text-sm text-[var(--text-muted)]">
                kept, they&apos;re on{' '}
                <Link href="/founders#words" className="underline decoration-dotted underline-offset-4 hover:text-[var(--foreground)]">your founders page</Link>
                . use it to find where your doubts show up in your writing.
              </p>
            ) : (
              <>
                <p className="max-w-md font-space-grotesk text-sm text-[var(--text-muted)]">
                  keep them as your doubts to look out for when one turns up in your writing.
                </p>
                <button type="button" onClick={keep} disabled={save === 'saving'} className={pill} style={{ backgroundColor: colorValue, color: ink }}>
                  {save === 'saving' ? 'keeping…' : 'keep my doubts'}
                </button>
                {save === 'error' && <p className={LABEL}>that didn&apos;t save. try again.</p>}
              </>
            )
          ) : (
            <p className="max-w-md font-space-grotesk text-sm text-[var(--text-muted)]">gone. nothing was saved and nothing was sent.</p>
          )}
          <button type="button" onClick={() => setStage('start')} className={QUIET_LINK}>again</button>
        </>
      )}
    </div>
  );
}

/**
 * The doubts, seen for the first time: a cloud, each one a tap from its pen
 * stroke. A doubt typed more than once is one word, bigger the more often it
 * came back (the way DoubtsCloud sizes by how often one turns up in writing)
 */
function DoubtCloud({ doubts, onStrike }: { doubts: Doubt[]; onStrike: (key: string) => void }) {
  const { colorValue } = useTheme();
  const field = useMemo(() => {
    const groups = new Map<string, { key: string; text: string; times: number; deleted: boolean }>();
    for (const doubt of doubts) {
      const key = sameDoubt(doubt.text);
      const group = groups.get(key);
      if (group) {
        group.times += 1;
        group.deleted = group.deleted && doubt.deleted;
      } else {
        groups.set(key, { key, text: doubt.text, times: 1, deleted: doubt.deleted });
      }
    }
    const list = [...groups.values()];
    const most = Math.max(1, ...list.map((g) => g.times));
    return list
      .map((g) => ({ ...g, size: most === 1 ? BASE_PX : Math.round(BASE_PX + ((Math.sqrt(g.times) - 1) / (Math.sqrt(most) - 1)) * (MAX_PX - BASE_PX)) }))
      // A steady place for each, so it reads as a cloud, not the order they were written
      .sort((a, b) => scatter(a.key) - scatter(b.key));
  }, [doubts]);
  if (doubts.length === 0) return null;
  return (
    <InkStage className="w-full max-w-2xl">
      <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-3" aria-label="Your doubts">
        {field.map((doubt, rank) => (
          <li key={doubt.key}>
            <InkWord beat={rank * 0.35}>
              <button
                type="button"
                onClick={() => onStrike(doubt.key)}
                disabled={doubt.deleted}
                aria-label={`${doubt.deleted ? '' : 'Delete: '}${doubt.text}${doubt.times > 1 ? `, ${doubt.times} times` : ''}${doubt.deleted ? ', deleted' : ''}`}
                className={`doubt relative text-left font-vt323 leading-tight transition-opacity duration-500 ${doubt.deleted ? 'doubt-struck cursor-default opacity-40' : 'cursor-pointer text-[var(--foreground)] hover:opacity-80'}`}
                style={{ ['--strike' as string]: colorValue, fontSize: `${doubt.size}px` }}
              >
                {doubt.text}
              </button>
            </InkWord>
          </li>
        ))}
      </ul>
    </InkStage>
  );
}
