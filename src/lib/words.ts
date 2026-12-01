/**
 * Words, counted the same way everywhere: the site's own writing on the
 * server (src/lib/word-counts.ts, /api/words) and a visitor's in their
 * browser (YourWords). Pure, so it imports in either.
 */

// Common English function words, so the list shows what the writing is about
export const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'your', 'that', 'this',
  'with', 'have', 'has', 'had', 'was', 'were', 'been', 'being', 'from',
  'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'when', 'where',
  'why', 'how', 'all', 'any', 'each', 'few', 'more', 'most', 'other',
  'some', 'such', 'only', 'own', 'same', 'than', 'too', 'very', 'can',
  'will', 'just', 'should', 'now', 'about', 'into', 'over', 'after',
  'out', 'off', 'above', 'below', 'again', 'once', 'here', 'there',
  'because', 'while', 'against', 'between', 'through', 'during', 'before',
  'itself', 'himself', 'herself', 'ourselves', 'themselves', 'yourself',
  'does', 'did', 'doing', 'these', 'those', 'then', 'also', 'like',
  'get', 'got', 'one', 'two', 'its', "it's", "don't", "i'm", 'our', 'his', 'her',
]);

/** The words worth counting in a text: lowercase, no stopwords, numbers or words under three letters */
export function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .map(word => word.replace(/^'+|'+$/g, ''))
    .filter(word => word.length > 2 && !/^\d+$/.test(word) && !STOPWORDS.has(word));
}

/** Every word in a text as written, lowercased: what there is before any cleaning */
export function rawWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .map(word => word.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

/** Why a word was set aside, or null when it carries meaning */
export function noiseOf(word: string): 'common' | null {
  return word.length < 3 || /^\d+$/.test(word) || STOPWORDS.has(word) ? 'common' : null;
}

// A phrase may open on these (your site, how it works) though they're common
const PHRASE_OPENERS = new Set(['your', 'our', 'you', 'own', 'what', 'how', 'why', 'not', 'more', 'most', 'one', 'two']);

/**
 * The two- and three-word phrases in a text: never across a sentence, never
 * ending on a common word, and opening on a word that carries meaning or one
 * of PHRASE_OPENERS ("your site", "build yours", "what you build")
 */
export function phrasesOf(text: string, skip: Set<string> = new Set()): string[] {
  const phrases: string[] = [];
  for (const sentence of text.toLowerCase().split(/[.!?;:()\n\r"“”]+/)) {
    const words = rawWords(sentence);
    for (let start = 0; start < words.length; start++) {
      const first = words[start];
      if (skip.has(first) || (noiseOf(first) && !PHRASE_OPENERS.has(first))) continue;
      for (const size of [2, 3]) {
        const gram = words.slice(start, start + size);
        if (gram.length < size) break;
        const last = gram[gram.length - 1];
        if (noiseOf(last) || skip.has(last) || gram.some(word => skip.has(word))) continue;
        phrases.push(gram.join(' '));
      }
    }
  }
  return phrases;
}
