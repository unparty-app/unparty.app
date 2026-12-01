import { NextResponse, type NextRequest } from 'next/server';
import { getCleanData, WORD_SOURCES, type WordSource } from '@/lib/word-counts';

/**
 * GET /api/words/clean?from=stories|articles|both
 *
 * The site owner's published writing as a cleaned dataset (#1788): each
 * piece's title, link, date and word counts, what cleaning set aside, and the
 * most used words and repeated phrases with the pieces they're in
 * (src/lib/word-clean.ts). Counts only, no text. Public, like /api/words:
 * it's the site's published writing. CleanYourWords draws it.
 */
export async function GET(request: NextRequest) {
  const from = (request.nextUrl.searchParams.get('from') ?? 'both') as WordSource;
  if (!WORD_SOURCES.includes(from)) {
    return NextResponse.json({ error: `from must be one of ${WORD_SOURCES.join(', ')}` }, { status: 400 });
  }
  const data = await getCleanData(from);
  return NextResponse.json(
    { from, ...data },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
  );
}
