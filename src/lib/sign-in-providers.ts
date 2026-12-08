import 'server-only';
import { CLERK_ON } from './clerk-on';

export type SignInProvider = 'oauth_github' | 'oauth_google' | 'oauth_apple';

// The order the buttons show in: GitHub first, it's how the people who build
// on a copy sign in
export const SIGN_IN_PROVIDERS: SignInProvider[] = ['oauth_github', 'oauth_google', 'oauth_apple'];

/** The Clerk Frontend API host a publishable key points at (pk_live_<base64 host$>) */
function frontendApiHost(): string | null {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
  const encoded = key.match(/^pk_(?:test|live)_(.+)$/)?.[1];
  if (!encoded) return null;
  const host = Buffer.from(encoded, 'base64').toString('utf8').replace(/\$$/, '');
  return /^[a-z0-9.-]+$/i.test(host) ? host : null;
}

/**
 * Which of the sign-in buttons work on this copy: the providers turned on in
 * its own Clerk instance (Dashboard → SSO connections). The site's sign-in
 * offers only these, so a copy with GitHub alone shows GitHub alone, rather
 * than buttons that fail. Read from Clerk's public instance settings (the same
 * ones Clerk's script loads in the browser), at most once an hour. If they
 * can't be read, all three show, as they did before.
 */
export async function signInProviders(): Promise<SignInProvider[]> {
  const host = CLERK_ON ? frontendApiHost() : null;
  if (!host) return SIGN_IN_PROVIDERS;
  try {
    const res = await fetch(`https://${host}/v1/environment`, { next: { revalidate: 3600 } });
    if (!res.ok) return SIGN_IN_PROVIDERS;
    const env = (await res.json()) as {
      user_settings?: { social?: Record<string, { enabled?: boolean; authenticatable?: boolean }> };
    };
    const social = env.user_settings?.social;
    if (!social) return SIGN_IN_PROVIDERS;
    return SIGN_IN_PROVIDERS.filter((p) => social[p]?.enabled && social[p]?.authenticatable !== false);
  } catch {
    return SIGN_IN_PROVIDERS;
  }
}
