/**
 * Cleaning words the way a researcher cleans data before training anything
 * on it (#1788): gather every piece, set aside what carries no meaning, look
 * at how the rest falls, trace a word back to where it lives, then read it.
 *
 * Pure, so the same steps run on the server over the site's own writing
 * (src/lib/word-counts.ts, /api/words/clean) and in the browser over what a
 * visitor has answered on the site (CleanYourWords), which never leaves their tab.
 */
import { noiseOf, phrasesOf, rawWords } from './words';

/** A piece of writing going in: one story, one article, or one of a visitor's answers */
export interface CleanInput {
  title: string;
  href?: string;
  kind: 'story' | 'article' | 'yours';
  date?: string; // YYYY-MM-DD
  text: string;
  skipped?: number; // Words already left out upstream (code, link rows)
}

export interface CleanPiece {
  title: string;
  href?: string;
  kind: CleanInput['kind'];
  date?: string;
  raw: number; // Every word, as written
  kept: number; // The words that carry meaning
}

/** A word or phrase, how often it appears, and in which pieces: [piece index, count] */
export interface CleanTerm {
  term: string;
  count: number;
  in: Array<[number, number]>;
}

export interface CleanData {
  pieces: CleanPiece[];
  raw: number;
  removed: { common: number; names: number; code: number };
  kept: number;
  unique: number; // Different words among the kept ones
  words: CleanTerm[]; // The most used, most first
  phrases: CleanTerm[]; // Phrases that repeat across more than one piece, most first
}

export const WORDS_KEPT = 300;
export const PHRASES_KEPT = 100;

function terms(perPiece: Array<Map<string, number>>, limit: number, minPieces = 1): CleanTerm[] {
  const all = new Map<string, CleanTerm>();
  perPiece.forEach((counts, index) => {
    for (const [term, count] of counts) {
      const entry = all.get(term) ?? { term, count: 0, in: [] };
      entry.count += count;
      entry.in.push([index, count]);
      all.set(term, entry);
    }
  });
  return [...all.values()]
    .filter((entry) => entry.in.length >= minPieces && entry.count >= 2)
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, limit);
}

const tally = (items: string[]) => {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
};

/**
 * Gather and clean: every piece counted as written, then common words, the
 * byline's names (`names`) and code set aside, and what's left counted.
 */
export function cleanDataset(inputs: CleanInput[], names: Set<string> = new Set()): CleanData {
  const removed = { common: 0, names: 0, code: 0 };
  const pieces: CleanPiece[] = [];
  const wordMaps: Array<Map<string, number>> = [];
  const phraseMaps: Array<Map<string, number>> = [];
  const unique = new Set<string>();

  for (const input of inputs) {
    const all = rawWords(input.text);
    const kept: string[] = [];
    for (const word of all) {
      if (noiseOf(word)) removed.common++;
      else if (names.has(word)) removed.names++;
      else kept.push(word);
    }
    const code = input.skipped ?? 0;
    removed.code += code;
    kept.forEach((word) => unique.add(word));
    pieces.push({ title: input.title, href: input.href, kind: input.kind, date: input.date, raw: all.length + code, kept: kept.length });
    wordMaps.push(tally(kept));
    phraseMaps.push(tally(phrasesOf(input.text, names)));
  }

  return {
    pieces,
    raw: pieces.reduce((sum, piece) => sum + piece.raw, 0),
    removed,
    kept: pieces.reduce((sum, piece) => sum + piece.kept, 0),
    unique: unique.size,
    words: terms(wordMaps, WORDS_KEPT),
    // A phrase in one piece only is that piece repeating itself, not you
    phrases: withoutEchoes(terms(phraseMaps, PHRASES_KEPT * 2, inputs.length > 1 ? 2 : 1)).slice(0, PHRASES_KEPT),
  };
}

/**
 * Phrases without their echoes: "live site" goes when nearly every time it
 * appears is inside "your live site", which says it better
 */
function withoutEchoes(phrases: CleanTerm[]): CleanTerm[] {
  const longer = phrases.filter((entry) => entry.term.split(' ').length === 3);
  return phrases.filter((entry) => {
    if (entry.term.split(' ').length === 3) return true;
    return !longer.some((three) => ` ${three.term} `.includes(` ${entry.term} `) && three.count >= entry.count * 0.8);
  });
}

/** The data after the reader set some words aside: what every step after CLEAN. reads */
export interface CleanView {
  pieces: CleanPiece[];
  kept: number;
  unique: number;
  terms: CleanTerm[]; // The words or the phrases, whichever is being looked at
}

export function viewOf(data: CleanData, mode: 'words' | 'phrases', aside: Set<string>): CleanView {
  const pieces = data.pieces.map((piece) => ({ ...piece }));
  let kept = data.kept;
  let unique = data.unique;
  // A word set aside leaves every count it was in
  for (const word of data.words) {
    if (!aside.has(word.term)) continue;
    kept -= word.count;
    unique -= 1;
    for (const [index, count] of word.in) pieces[index].kept -= count;
  }
  const list = mode === 'words' ? data.words : data.phrases;
  // A phrase goes with any word in it that was set aside
  const terms = list.filter((entry) => !aside.has(entry.term) && !(mode === 'phrases' && entry.term.split(' ').some((word) => aside.has(word))));
  return { pieces, kept: Math.max(0, kept), unique: Math.max(0, unique), terms };
}

/** How much of everything the top `n` carry, 0–1 */
export function topShare(view: CleanView, n = 10): number {
  if (view.kept === 0) return 0;
  return view.terms.slice(0, n).reduce((sum, entry) => sum + entry.count, 0) / view.kept;
}

/** A term's appearances month by month, for InkTimeline (pieces without a date are left out) */
export function monthsOf(term: CleanTerm, pieces: CleanPiece[]): Array<{ month: string; count: number; total: number }> {
  const byMonth = new Map<string, number>();
  for (const [index, count] of term.in) {
    const month = pieces[index]?.date?.slice(0, 7);
    if (month && /^\d{4}-\d{2}$/.test(month)) byMonth.set(month, (byMonth.get(month) ?? 0) + count);
  }
  let total = 0;
  return [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count, total: (total += count) }));
}

const number = (n: number) => n.toLocaleString('en-US');

export interface Reading {
  range: string;
  depth: { line: string; deepest?: CleanPiece };
  balance: string;
}

/** The three readings of the words view (viewOf with 'words'), in plain words: no score */
export function readingOf(view: CleanView): Reading | null {
  if (view.kept === 0 || view.pieces.length === 0) return null;
  const every = Math.max(1, Math.round(view.kept / Math.max(1, view.unique)));
  const range =
    every <= 1
      ? `you reach for ${number(view.unique)} different words, and almost never the same one twice.`
      : `you reach for ${number(view.unique)} different words: a new one about every ${every} words.`;

  const deepest = view.pieces.reduce((best, piece) => (piece.raw > best.raw ? piece : best), view.pieces[0]);
  const average = Math.round(view.pieces.reduce((sum, piece) => sum + piece.raw, 0) / view.pieces.length);
  const depth =
    view.pieces.length === 1
      ? { line: `this runs ${number(deepest.raw)} words.` }
      : { line: `you write about ${number(average)} words a piece. the deepest runs ${number(deepest.raw)}:`, deepest };

  const share = topShare(view);
  const lead = view.terms.slice(0, 3).map((entry) => entry.term);
  const named = lead.length < 2 ? lead[0] ?? '' : `${lead.slice(0, -1).join(', ')} and ${lead[lead.length - 1]}`;
  const percent = Math.round(share * 100);
  const balance =
    share >= 0.2
      ? `a handful of words carry you: ${named} lead, and the top ten are ${percent}% of everything you kept.`
      : share >= 0.1
        ? `a few words lead (${named}), and plenty follow: the top ten are ${percent}% of what you kept.`
        : `your words share the load: the top ten are only ${percent}% of what you kept.`;

  return { range, depth, balance };
}
