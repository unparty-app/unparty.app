"use client";

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useSignUp } from '@/lib/auth-stub.client';
import { useTheme } from '../contexts/ThemeContext';
import { SITE_TITLE, WAITLIST_ON } from '../constants/organization';
import HandDrawnArrow from './HandDrawnArrow';
import { takeSignInDestination } from './SignIn';

// What this form can ask for. Anything else a Clerk instance requires (a
// password, a phone number) can't be finished here, and says so
const ASKS = ['username', 'legal_accepted'];

const field = 'w-full rounded-lg border bg-transparent px-3 py-2 font-space-grotesk text-base text-[var(--foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--theme-color)] md:text-sm';

/**
 * The last step of a new account, in the site's own look: after GitHub or
 * Apple, Clerk sends someone here (/sso-callback's continueSignUpUrl) when the
 * account still needs something, usually a username and agreeing to the terms.
 * Then on to where they started, or the waitlist form while the owner runs one.
 */
export default function ContinueSignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { colorValue } = useTheme();

  const [username, setUsername] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');

  const destination = () => (WAITLIST_ON ? '/waitlist/apply' : takeSignInDestination() ?? '/party');

  // Already signed in (finished, or came back to this page): move on, once
  const moved = useRef(false);
  useEffect(() => {
    if (!isLoaded || !isSignedIn || moved.current) return;
    moved.current = true;
    router.replace(destination());
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded || isSignedIn) return null;

  const missing = signUp?.status === 'missing_requirements' ? signUp.missingFields : [];
  const needsUsername = missing.includes('username');
  const needsTerms = missing.includes('legal_accepted');
  const cantFinishHere = missing.some((f) => !ASKS.includes(f));
  const busy = fetchStatus === 'fetching';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!signUp) return;
    if (needsTerms && !accepted) {
      setError('Agree to the terms to make your account.');
      return;
    }
    setError('');
    // Clerk's own messages (a username already taken) arrive through `errors`
    // on the next render, so only a failure without one needs a line here
    const { error: updateError } = await signUp.update({
      ...(needsUsername ? { username: username.trim() } : {}),
      ...(needsTerms ? { legalAccepted: true } : {}),
    });
    if (updateError) return;
    const { error: finalizeError } = await signUp.finalize({ navigate: () => router.replace(destination()) });
    if (finalizeError) setError("That didn't go through. Try again.");
  };

  const usernameError = errors.fields.username?.longMessage ?? errors.fields.username?.message;
  const otherError = errors.fields.legalAccepted?.longMessage ?? errors.global?.[0]?.longMessage ?? errors.global?.[0]?.message;
  const shownError = error || otherError;

  // Nothing to finish: opened directly, or the sign-up timed out
  if (!signUp?.id || missing.length === 0 || cantFinishHere) {
    return (
      <div className="w-full max-w-md text-left">
        <h1 className="font-vt323 text-5xl leading-none text-[var(--foreground)]">nothing to finish.</h1>
        <p className="mt-3 font-space-grotesk text-sm text-[var(--text-muted)]">
          {cantFinishHere ? 'this account needs something this page can’t ask for. ' : ''}
          start again from{' '}
          <Link href="/sign-in" className="underline decoration-dotted underline-offset-4 hover:text-[var(--foreground)]" style={{ color: colorValue }}>
            sign in
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md text-left">
      <h1 className="font-vt323 text-5xl leading-none text-[var(--foreground)]">almost in.</h1>
      <p className="mt-3 font-space-grotesk text-sm text-[var(--text-muted)]">one more step for your account on {SITE_TITLE}.</p>

      {shownError && (
        <p role="alert" className="mt-4 font-space-grotesk text-sm text-red-600 dark:text-red-400">{shownError}</p>
      )}

      <div className="mt-8 space-y-6 border-t pt-6" style={{ borderColor: `${colorValue}20` }}>
        {needsUsername && (
          <label className="block">
            <span className="mb-2 block font-google-sans-code text-[10px] uppercase tracking-wide text-[var(--text-muted)]">username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={usernameError ? true : undefined}
              className={field}
              style={{ borderColor: `${colorValue}66` }}
            />
            {usernameError && (
              <span role="alert" className="mt-2 block font-space-grotesk text-sm text-red-600 dark:text-red-400">{usernameError}</span>
            )}
          </label>
        )}

        {needsTerms && (
          <label className="flex min-h-11 items-start gap-3 font-space-grotesk text-sm text-[var(--foreground)]">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 size-4 shrink-0" style={{ accentColor: colorValue }} />
            <span>
              I agree to the{' '}
              <Link href="/terms" target="_blank" className="underline decoration-dotted underline-offset-4" style={{ color: colorValue }}>terms</Link>
              {' '}and the{' '}
              <Link href="/privacy" target="_blank" className="underline decoration-dotted underline-offset-4" style={{ color: colorValue }}>privacy policy</Link>.
            </span>
          </label>
        )}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="group mt-8 flex min-h-14 w-full items-center gap-3 border-y py-3 text-left text-[var(--foreground)] transition-colors hover:bg-[var(--background-highlight)] disabled:cursor-wait disabled:opacity-60"
        style={{ borderColor: `${colorValue}20` }}
      >
        <span className="flex-1 font-space-grotesk text-sm">Make my account</span>
        {busy ? (
          <span aria-label="Saving" className="mr-1 size-4 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: colorValue, borderTopColor: 'transparent' }} />
        ) : (
          <HandDrawnArrow className="mr-1 h-4 w-7 transition-transform group-hover:translate-x-1" color={colorValue} />
        )}
      </button>
    </form>
  );
}
