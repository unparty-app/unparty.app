import { NextResponse } from 'next/server';
import { signInProviders } from '@/lib/sign-in-providers';

// Which sign-in buttons work on this copy, for a sign-in opened in a modal
// (/sign-in itself gets them on the server). Public: it's the same list Clerk's
// own script reads in the browser
export async function GET() {
  return NextResponse.json({ providers: await signInProviders() });
}
