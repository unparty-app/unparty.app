import { NextResponse, type NextRequest } from 'next/server';
import { cleanDoubts, findDoubts } from '@/lib/doubt-references';

/**
 * GET /api/words/trace?q=word or phrase
 *
 * Where one word or phrase appears in the site owner's published writing
 * (#1788): each piece it's in, how often, and a little of what's around its
 * first appearance. The same lookup /founders' doubts use (findDoubts). Public:
 * it searches only published writing.
 */
export async function GET(request: NextRequest) {
  const [term] = cleanDoubts([request.nextUrl.searchParams.get('q') ?? '']);
  if (!term) return NextResponse.json({ error: 'q is required' }, { status: 400 });
  const [found] = await findDoubts([term]);
  return NextResponse.json(
    { term, count: found?.count ?? 0, pieces: (found?.pieces ?? []).slice(0, 6) },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
  );
}
