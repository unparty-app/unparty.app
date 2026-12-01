import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { parseClaudeReport } from '@/app/utils/claudeReportParser';

/**
 * GET /api/words/creativity-report
 *
 * The data behind the creativity score's March 2026 version (CreativityScore,
 * #1788): unparty's Claude conversations as theunpartycrawler reported them
 * (src/app/theunpartycrawler/claude_report.md), parsed. A copy doesn't have
 * the report (the snapshot leaves theunparty* folders out), so it answers
 * 404 and the exhibit shows a still of itself instead.
 */
export async function GET() {
  try {
    const markdown = await fs.readFile(path.join(process.cwd(), 'src/app/theunpartycrawler/claude_report.md'), 'utf-8');
    return NextResponse.json(parseClaudeReport(markdown), {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch {
    return NextResponse.json({ error: 'no crawler report here' }, { status: 404 });
  }
}
