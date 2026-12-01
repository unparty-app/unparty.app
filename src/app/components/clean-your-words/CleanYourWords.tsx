'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useTheme } from '../../contexts/ThemeContext';
import InkStage from '../ink/InkStage';
import { InkDot, InkLine, InkWord } from '../ink/primitives';
import InkTally from '../ink/InkTally';
import { penPath, wobble } from '../ink/pen';
import { InkCircle, InkUnderline } from '../depend/ink';
import { useReaderAnswers } from '@/lib/challenge-answers';
import InkTimeline from '../resume/InkTimeline';
import BuildYoursCard from '../build-yours/BuildYoursCard';
import type { WordSource } from '../resume/types';
import { cleanDataset, monthsOf, readingOf, viewOf, type CleanData, type CleanTerm, type CleanView } from '@/lib/word-clean';

/**
 * CleanYourWords (#1788) - the first thing a researcher does with data,
 * done by hand on your own writing. Before anyone trains a model they sit
 * with the data: gather it, set the noise aside, look at how it falls, trace
 * odd values back to where they came from, and only then say what it means.
 *
 * Five beats, each drawn in ink as it scrolls in:
 * GATHER. every piece as a tally, CLEAN. the noise struck through (and any
 * word the reader taps), LOOK. how the rest falls, TRACE. one word back to its
 * pieces, READ. three plain sentences, no score.
 *
 * It starts on this site's published writing (/api/words/clean: counts only).
 * "yours" runs the same steps (src/lib/word-clean.ts) on what the visitor has
 * already written on this site, their answers to its questions, which wait in
 * their tab (src/lib/challenge-answers.ts): nothing to paste, nothing sent.
 */

const LABEL = 'font-google-sans-code text-[10px] uppercase tracking-wide text-[var(--text-muted)]';
const FIELD_SHOWN = 36;
const CURVE_SHOWN = 50;

type Whose = 'site' | 'yours';
type Mode = 'words' | 'phrases';

const number = (n: number) => n.toLocaleString('en-US');
const plural = (n: number, one: string, many: string) => `${number(n)} ${n === 1 ? one : many}`;

/** This site's writing as a cleaned dataset, one fetch per source */
function useSiteData(from: WordSource): { data: CleanData | null; loaded: boolean } {
  const [byFrom, setByFrom] = useState<Partial<Record<WordSource, CleanData | null>>>({});
  useEffect(() => {
    if (from in byFrom) return;
    let cancelled = false;
    fetch(`/api/words/clean?from=${from}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled) setByFrom((current) => ({ ...current, [from]: data?.pieces ? (data as CleanData) : null }));
      })
      .catch(() => {
        if (!cancelled) setByFrom((current) => ({ ...current, [from]: null }));
      });
    return () => {
      cancelled = true;
    };
  }, [from, byFrom]);
  return { data: byFrom[from] ?? null, loaded: from in byFrom };
}

export default function CleanYourWords({ from: initialFrom = 'both', placement }: { from?: WordSource; placement?: string }) {
  const { colorValue } = useTheme();
  const top = useRef<HTMLDivElement>(null);
  const [whose, setWhose] = useState<Whose>('site');
  const [from, setFrom] = useState<WordSource>(initialFrom);
  const [mode, setMode] = useState<Mode>('words');
  const [aside, setAside] = useState<Record<Whose, string[]>>({ site: [], yours: [] });
  const [traced, setTraced] = useState<string | null>(null);
  const answers = useReaderAnswers();
  // Each answer is a piece, named by its question
  const yourPieces = useMemo(
    () => Object.entries(answers).filter(([, text]) => text.trim()).map(([prompt, text]) => ({ title: prompt.toLowerCase(), kind: 'yours' as const, text })),
    [answers]
  );

  const site = useSiteData(from);
  const yours = useMemo(() => cleanDataset(yourPieces), [yourPieces]);
  const data = whose === 'site' ? site.data : yours;
  const asideSet = useMemo(() => new Set(aside[whose]), [aside, whose]);
  const view = useMemo(() => (data ? viewOf(data, mode, asideSet) : null), [data, mode, asideSet]);
  const wordsView = useMemo(() => (data ? viewOf(data, 'words', asideSet) : null), [data, asideSet]);
  // Words the visitor shares with this site light up in the theme color
  const siteTerms = useMemo(() => new Set([...(site.data?.words ?? []), ...(site.data?.phrases ?? [])].map((entry) => entry.term)), [site.data]);

  const empty = !data || data.pieces.length === 0 || data.kept === 0;
  const tracedTerm = view?.terms.find((entry) => entry.term === traced) ?? view?.terms[0] ?? null;

  const toggleAside = (term: string) => {
    setAside((current) => {
      const set = new Set(current[whose]);
      if (set.has(term)) set.delete(term);
      else set.add(term);
      return { ...current, [whose]: [...set] };
    });
    if (term === traced) setTraced(null);
  };
  const tryYours = () => {
    setWhose('yours');
    setTraced(null);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={top} className="my-12 space-y-16 text-left">
      {/* GATHER. */}
      <Beat label="GATHER." line={whose === 'site' ? 'everything this site has published, as one pile.' : 'what you have written on this app so far.'}>
        <div className="flex flex-wrap gap-x-10 gap-y-3">
          <Choice<Whose> label="Whose words" value={whose} options={[['site', 'this site’s'], ['yours', 'yours']]} onChange={(next) => { setWhose(next); setTraced(null); }} />
          {whose === 'site' && <Choice<WordSource> label="Which writing" value={from} options={[['both', 'both'], ['stories', 'stories'], ['articles', 'articles']]} onChange={(next) => { setFrom(next); setTraced(null); }} />}
          <Choice<Mode> label="Count" value={mode} options={[['words', 'words'], ['phrases', 'phrases']]} onChange={(next) => { setMode(next); setTraced(null); }} />
        </div>

        {whose === 'site' && !site.loaded ? (
          <p className={`${LABEL} mt-8`}>thinking…</p>
        ) : (
          <Pile key={`${whose}-${from}`} data={data} whose={whose} mode={mode} view={view} />
        )}
      </Beat>

      {empty ? (
        <Waiting whose={whose} onTryYours={tryYours} />
      ) : (
        <>
          {/* CLEAN. */}
          <Beat label="CLEAN." line="first, the noise comes out. then you decide what else isn’t you.">
            <Clean data={data!} view={view!} mode={mode} aside={asideSet} onToggle={toggleAside} shared={whose === 'yours' ? siteTerms : null} />
          </Beat>

          {/* LOOK. */}
          <Beat label="LOOK." line={mode === 'words' ? 'what’s left, from most used down. tap one to trace it.' : 'the phrases you repeat, most first. tap one to trace it.'}>
            <Look key={`${whose}-${from}-${mode}`} view={view!} mode={mode} traced={tracedTerm?.term ?? null} onTrace={setTraced} />
          </Beat>

          {/* TRACE. */}
          <Beat label="TRACE." line="is it really you, or noise? go back to where it lives.">
            {tracedTerm ? (
              <Trace key={`${whose}-${tracedTerm.term}`} term={tracedTerm} view={view!} whose={whose} pieces={yourPieces} onAside={toggleAside} />
            ) : (
              <p className="font-space-grotesk text-base text-[var(--text-muted)]">nothing left to trace. bring a word back above.</p>
            )}
          </Beat>

          {/* READ. */}
          <Beat label="READ." line="what the cleaned words say. no score: just what’s there.">
            <Read key={`${whose}-${from}-${aside[whose].length}`} view={wordsView!} whose={whose} />
          </Beat>
        </>
      )}

      {whose === 'site' ? (
        !empty && (
          <button type="button" onClick={tryYours} className="group relative inline-block px-1 text-left font-vt323 text-3xl leading-none" style={{ color: colorValue }}>
            now try it on yours ↑
            <InkUnderline color={colorValue} className="pointer-events-none absolute -bottom-2 left-0 h-2 w-full" />
          </button>
        )
      ) : (
        !empty && <BuildYoursCard pitch="this is what your own site would know about you." placement={placement ?? 'clean-your-words'} alignStart />
      )}
    </div>
  );
}

/** One beat: its name, one line, then what it shows */
function Beat({ label, line, children }: { label: string; line: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="font-vt323 text-4xl uppercase leading-none text-[var(--foreground)]">{label}</h3>
      <p className="mt-1 font-space-grotesk text-sm text-[var(--text-muted)] md:text-base">{line}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Written choices, the chosen one circled in ink (the same switch as InkWords) */
function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<[T, string]>; onChange: (value: T) => void }) {
  const { colorValue } = useTheme();
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-5">
      {options.map(([option, name]) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          onClick={() => onChange(option)}
          className="relative px-1 font-vt323 text-xl transition-colors"
          style={{ color: option === value ? 'var(--foreground)' : 'var(--text-muted)' }}
        >
          {option === value && <InkCircle key={option} color={colorValue} className="absolute -inset-x-3 -inset-y-1" />}
          {name}
        </button>
      ))}
    </div>
  );
}

/** GATHER.: one tally a piece, in fives, then what the pile holds */
function Pile({ data, whose, mode, view }: { data: CleanData | null; whose: Whose; mode: Mode; view: CleanView | null }) {
  const { colorValue } = useTheme();
  const pieces = data?.pieces ?? [];
  const stories = pieces.filter((piece) => piece.kind === 'story').length;
  const articles = pieces.filter((piece) => piece.kind === 'article').length;

  const summary = !data || pieces.length === 0
    ? whose === 'site'
      ? 'nothing published here yet.'
      : 'nothing yet. the pile grows as you write.'
    : whose === 'site'
      ? `${[stories && plural(stories, 'story', 'stories'), articles && plural(articles, 'article', 'articles')].filter(Boolean).join(' and ')}. ${plural(data.raw, 'word', 'words')}.`
      : `${plural(pieces.length, 'answer', 'answers')}. ${plural(data.raw, 'word', 'words')}.`;

  return (
    <InkStage className="mt-8">
      {/* An empty pile still shows where the tallies go */}
      <InkTally
        count={pieces.length}
        minimum={5}
        inkOf={(index) => (pieces[index].kind === 'article' ? { color: 'var(--foreground)', opacity: 0.55 } : { color: colorValue, opacity: 1 })}
        label={summary}
      />
      <InkWord beat={10} as="div" className="w-full mt-4 font-vt323 text-2xl leading-tight text-[var(--foreground)] md:text-3xl">
        {summary}
      </InkWord>
      {mode === 'phrases' && view && pieces.length > 0 && (
        <InkWord beat={12} as="div" className={`w-full ${LABEL} mt-2`}>
          {view.terms.length > 0 ? `${plural(view.terms.length, 'phrase', 'phrases')} repeat${view.terms.length === 1 ? 's' : ''}${whose === 'site' ? ' across more than one piece' : ''}.` : 'no phrase repeats yet.'}
        </InkWord>
      )}
    </InkStage>
  );
}

/** A pen line struck through whatever it sits over */
function Strike({ seed, color, beat = 0 }: { seed: number; color: string; beat?: number }) {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-x-[-4%] top-1/2 h-3 w-[108%] -translate-y-1/2 overflow-visible">
      <InkLine d={`M1 ${5 + wobble(seed, 3)} C30 ${4 + wobble(seed + 1, 3)} 70 ${6 + wobble(seed + 2, 3)} 99 ${5 + wobble(seed + 3, 3)}`} beat={beat} length={100} width={1.6} color={color} scaling={false} />
    </svg>
  );
}

/** CLEAN.: what the noise was, struck through, then the words to judge */
function Clean({ data, view, mode, aside, onToggle, shared }: { data: CleanData; view: CleanView; mode: Mode; aside: Set<string>; onToggle: (term: string) => void; shared: Set<string> | null }) {
  const { colorValue } = useTheme();
  const noise = [
    ['common words', data.removed.common],
    ['your name', data.removed.names],
    ['code and links', data.removed.code],
  ].filter(([, n]) => (n as number) > 0) as Array<[string, number]>;
  const terms: CleanTerm[] = (mode === 'words' ? data.words : data.phrases).slice(0, FIELD_SHOWN);
  const max = Math.sqrt(terms[0]?.count ?? 1);
  const min = Math.sqrt(terms[terms.length - 1]?.count ?? 1);
  const [minPx, maxPx] = mode === 'words' ? [16, 48] : [15, 30];
  const setAside = [...aside];

  return (
    <div>
      <InkStage>
        <ul className="space-y-2">
          {noise.map(([name, n], index) => (
            <li key={name} className="flex items-baseline gap-4">
              <span className="relative inline-block whitespace-nowrap font-space-grotesk text-base text-[var(--text-muted)]">
                <InkWord beat={index * 2}>{name}</InkWord>
                <Strike seed={index * 7} color={colorValue} beat={index * 2 + 2} />
              </span>
              <InkWord beat={index * 2 + 3} className="font-vt323 text-xl tabular-nums" style={{ color: colorValue }}>
                −{number(n)}
              </InkWord>
            </li>
          ))}
        </ul>
        <InkWord beat={8} as="div" className="w-full mt-6 font-vt323 text-3xl leading-tight text-[var(--foreground)] md:text-4xl">
          {number(data.raw)} → {number(view.kept)} <span className="text-[var(--text-muted)]">words that carry meaning.</span>
        </InkWord>
      </InkStage>

      <p className="mt-10 font-space-grotesk text-sm text-[var(--text-muted)] md:text-base">
        {mode === 'words' ? 'now your call: tap any word that isn’t you to set it aside.' : 'tap a phrase, or a word in one, that isn’t you.'}
      </p>
      <InkStage key={mode}>
        <ul className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2" aria-label={mode === 'words' ? 'Your most used words' : 'Your most repeated phrases'}>
          {terms.map((entry, index) => {
            const out = aside.has(entry.term) || (mode === 'phrases' && entry.term.split(' ').some((word) => aside.has(word)));
            const weight = max === min ? 1 : (Math.sqrt(entry.count) - min) / (max - min);
            const isShared = shared?.has(entry.term);
            return (
              <li key={entry.term}>
                <InkWord beat={index * 0.15} className="relative">
                  <button
                    type="button"
                    onClick={() => onToggle(entry.term)}
                    aria-pressed={out}
                    aria-label={`${entry.term}, ${entry.count} times${out ? ', set aside' : ''}`}
                    className="relative rounded px-0.5 font-vt323 leading-none outline-none transition-opacity duration-300 focus-visible:ring-2"
                    style={{
                      fontSize: `${Math.round(minPx + weight * (maxPx - minPx))}px`,
                      color: isShared ? colorValue : 'var(--foreground)',
                      opacity: out ? 0.3 : 0.5 + weight * 0.5,
                    }}
                  >
                    {entry.term}
                    {out && <Strike seed={index} color={colorValue} />}
                  </button>
                </InkWord>
              </li>
            );
          })}
        </ul>
      </InkStage>
      {shared && shared.size > 0 && terms.some((entry) => shared.has(entry.term)) && (
        <p className="mt-4 font-space-grotesk text-sm text-[var(--foreground)]">
          <span style={{ color: colorValue }}>in color</span>: what you and this site both keep coming back to.
        </p>
      )}
      {setAside.length > 0 && (
        <p className="mt-6 font-space-grotesk text-sm text-[var(--text-muted)]" role="status">
          you set aside{' '}
          {setAside.map((term, index) => (
            <span key={term}>
              <button type="button" onClick={() => onToggle(term)} className="italic text-[var(--foreground)] underline decoration-dotted underline-offset-4" aria-label={`bring back ${term}`}>
                {term}
              </button>
              {index < setAside.length - 2 ? ', ' : index === setAside.length - 2 ? ' and ' : ''}
            </span>
          ))}
          . tap one to bring it back.
        </p>
      )}
    </div>
  );
}

/** LOOK.: the kept words as a falling curve, the top ten shaded, and their names */
function Look({ view, mode, traced, onTrace }: { view: CleanView; mode: Mode; traced: string | null; onTrace: (term: string) => void }) {
  const { colorValue } = useTheme();
  const shown = view.terms.slice(0, CURVE_SHOWN);
  const W = 640;
  const H = 180;
  const max = shown[0]?.count ?? 1;
  const step = shown.length > 1 ? (W - 20) / (shown.length - 1) : 0;
  const points = shown.map((entry, index) => [10 + index * step, 10 + (1 - entry.count / max) * (H - 30) + wobble(index, 1.6)] as const);
  const ten = Math.min(10, points.length);
  const area = ten > 1 ? `${penPath(points.slice(0, ten))} L${points[ten - 1][0]} ${H - 10} L${points[0][0]} ${H - 10} Z` : '';
  const share = view.kept ? Math.round((view.terms.slice(0, 10).reduce((sum, entry) => sum + entry.count, 0) / view.kept) * 100) : 0;

  if (shown.length === 0) return <p className="font-space-grotesk text-base text-[var(--text-muted)]">{mode === 'words' ? 'no words left. bring some back above.' : 'no phrase repeats yet. write a little more.'}</p>;

  return (
    <InkStage>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label={`${shown.length} most used ${mode}, from ${shown[0].term} down`}>
        {area && <path d={area} fill={colorValue} fillOpacity={0.1} className="ink-fade" />}
        <InkLine d={`M10 ${H - 10} L${W - 10} ${H - 10}`} beat={0} length={W} width={1} color="var(--text-muted)" opacity={0.4} />
        {points.length > 1 && <InkLine d={penPath(points)} beat={1} length={W * 1.2} />}
        <InkDot cx={points[0][0]} cy={points[0][1]} r={5} beat={10} breathe />
      </svg>
      <ol className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        {view.terms.slice(0, 10).map((entry, index) => (
          <li key={entry.term}>
            <InkWord beat={11 + index * 0.4}>
              <button
                type="button"
                onClick={() => onTrace(entry.term)}
                aria-pressed={entry.term === traced}
                className="relative px-1 font-vt323 text-xl leading-none outline-none focus-visible:ring-2"
                style={{ color: entry.term === traced ? 'var(--foreground)' : 'var(--text-muted)' }}
              >
                {entry.term === traced && <InkCircle key={entry.term} color={colorValue} className="absolute -inset-x-2 -inset-y-1" />}
                <span className="mr-1 text-sm" style={{ color: colorValue }}>{index + 1}</span>
                {entry.term}
              </button>
            </InkWord>
          </li>
        ))}
      </ol>
      <InkWord beat={16} as="div" className="w-full mt-6 font-space-grotesk text-base text-[var(--foreground)] md:text-lg">
        {mode === 'words' ? (
          <>your top ten words are <span style={{ color: colorValue }}>{share}%</span> of everything you kept.</>
        ) : (
          <>the ten phrases you use the most, out of {number(view.terms.length)} that repeat.</>
        )}
      </InkWord>
    </InkStage>
  );
}

type TracedPiece = { title: string; href?: string; count: number; snippet: string };

/** Where a term appears in the visitor's answers: one entry an answer, with its first appearance */
function traceText(term: string, pieces: Array<{ title: string; text: string }>): TracedPiece[] {
  const escaped = term.split(' ').map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
  return pieces
    .flatMap(({ title, text }) => {
      const matches = [...text.matchAll(pattern)];
      if (matches.length === 0) return [];
      const at = matches[0].index ?? 0;
      const start = Math.max(0, at - 50);
      const end = Math.min(text.length, at + matches[0][0].length + 50);
      return [{ title, count: matches.length, snippet: `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}` }];
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

/** A snippet with the traced term in the theme color */
function Marked({ snippet, term }: { snippet: string; term: string }) {
  const { colorValue } = useTheme();
  const escaped = term.split(' ').map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  const parts = snippet.split(new RegExp(`(${escaped})`, 'giu'));
  return (
    <>
      {parts.map((part, index) => (index % 2 === 1 ? <span key={index} style={{ color: colorValue }}>{part}</span> : <span key={index}>{part}</span>))}
    </>
  );
}

/** TRACE.: one term back to its pieces, and when it came up */
function Trace({ term, view, whose, pieces, onAside }: { term: CleanTerm; view: CleanView; whose: Whose; pieces: Array<{ title: string; text: string }>; onAside: (term: string) => void }) {
  const { colorValue } = useTheme();
  const [fetched, setFound] = useState<TracedPiece[] | null>(null);
  // Yours are found in this tab, as you type; the site's are looked up
  const found = useMemo(() => (whose === 'yours' ? traceText(term.term, pieces) : fetched), [whose, term.term, pieces, fetched]);
  useEffect(() => {
    if (whose !== 'site') return;
    let cancelled = false;
    fetch(`/api/words/trace?q=${encodeURIComponent(term.term)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled) setFound(data?.pieces ?? []);
      })
      .catch(() => {
        if (!cancelled) setFound([]);
      });
    return () => {
      cancelled = true;
    };
  }, [term.term, whose]);
  const months = whose === 'site' ? monthsOf(term, view.pieces) : [];

  return (
    <div>
      <InkStage>
        <InkWord as="div" className="w-full font-vt323 text-5xl leading-none" style={{ color: colorValue }}>
          {term.term}
        </InkWord>
        <InkWord beat={2} as="div" className="w-full mt-2 font-space-grotesk text-base text-[var(--foreground)]">
          {plural(term.count, 'time', 'times')}, in {plural(term.in.length, 'piece', 'pieces')}.
        </InkWord>
      </InkStage>
      {months.length > 1 && (
        <div className="mt-6">
          <InkTimeline label={`${term.term}, month by month`} months={months} />
        </div>
      )}
      <ul className="mt-6 space-y-4">
        {(found ?? []).map((piece) => (
          <li key={`${piece.title}-${piece.href ?? ''}`} className="border-l-2 pl-4" style={{ borderColor: `${colorValue}60` }}>
            <p className="font-space-grotesk text-sm text-[var(--foreground)]">
              {piece.href ? (
                <Link href={piece.href} className="underline decoration-dotted underline-offset-4">{piece.title}</Link>
              ) : (
                piece.title
              )}
              <span className="text-[var(--text-muted)]"> · {plural(piece.count, 'time', 'times')}</span>
            </p>
            <p className="mt-1 font-space-grotesk text-sm leading-relaxed text-[var(--text-muted)]">
              <Marked snippet={piece.snippet} term={term.term} />
            </p>
          </li>
        ))}
        {found === null && <li className={LABEL}>tracing…</li>}
      </ul>
      <button type="button" onClick={() => onAside(term.term)} className="mt-6 font-space-grotesk text-sm text-[var(--text-muted)] underline decoration-dotted underline-offset-4 hover:text-[var(--foreground)]">
        not you? set “{term.term}” aside
      </button>
    </div>
  );
}

/** READ.: three sentences, each beside a small mark of what it measures */
function Read({ view, whose }: { view: CleanView; whose: Whose }) {
  const { colorValue } = useTheme();
  const reading = readingOf(view);
  if (!reading) return null;
  const share = Math.min(1, view.kept ? view.terms.slice(0, 10).reduce((sum, entry) => sum + entry.count, 0) / view.kept : 0);
  // The beam tips further the more a few words carry
  const tilt = 2 + share * 40;
  const rows: Array<[string, ReactNode, ReactNode]> = [
    ['range', <path key="r" d="M18 34 L4 8 M18 34 L11 5 M18 34 L18 3 M18 34 L25 5 M18 34 L32 8" />, reading.range],
    ['depth', <path key="d" d="M18 3 L18 34 M12 10 L24 10 M14 18 L22 18 M16 26 L20 26" />, (
      <>
        {reading.depth.line}{' '}
        {reading.depth.deepest &&
          (reading.depth.deepest.href ? (
            <Link href={reading.depth.deepest.href} className="underline decoration-dotted underline-offset-4" style={{ color: colorValue }}>{reading.depth.deepest.title}</Link>
          ) : (
            <span style={{ color: colorValue }}>{reading.depth.deepest.title}</span>
          ))}
        {reading.depth.deepest && !/[.!?]$/.test(reading.depth.deepest.title) && '.'}
      </>
    )],
    ['balance', <path key="b" d={`M3 ${20 - tilt / 4} L33 ${20 + tilt / 4} M18 20 L13 34 L23 34 L18 20`} />, reading.balance],
  ];
  return (
    <InkStage>
      <ul className="space-y-6">
        {rows.map(([name, glyph, line], index) => (
          <li key={name} className="flex items-start gap-4">
            <svg viewBox="0 0 36 36" className="mt-1 size-9 shrink-0 overflow-visible" aria-hidden fill="none" stroke={colorValue} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <g className="ink-fade" style={{ ['--ink-delay' as string]: `${index * 270}ms` }}>{glyph}</g>
            </svg>
            <div>
              <InkWord beat={index * 3} as="div" className={`w-full ${LABEL}`}>{name}.</InkWord>
              <InkWord beat={index * 3 + 1} as="div" className="w-full mt-1 font-space-grotesk text-base leading-relaxed text-[var(--foreground)] md:text-lg">
                {line}
              </InkWord>
            </div>
          </li>
        ))}
      </ul>
      {whose === 'site' && (
        <InkWord beat={10} as="div" className="w-full mt-8 font-space-grotesk text-sm text-[var(--text-muted)]">
          set more words aside and this changes. 
        </InkWord>
      )}
    </InkStage>
  );
}

/** Nothing to clean yet: the invitation, not an error */
function Waiting({ whose, onTryYours }: { whose: Whose; onTryYours: () => void }) {
  const { colorValue } = useTheme();
  return (
    <p className="font-space-grotesk text-base leading-relaxed text-[var(--foreground)] md:text-lg">
      {whose === 'site' ? (
        <>
          there’s nothing to clean here yet. write more.{' '}
          <button type="button" onClick={onTryYours} className="underline decoration-dotted underline-offset-4" style={{ color: colorValue }}>
            or try it on yours
          </button>
          .
        </>
      ) : (
        'you haven’t written anything here yet. answer one of this site’s questions and your words show up here, cleaned the same way.'
      )}
    </p>
  );
}
