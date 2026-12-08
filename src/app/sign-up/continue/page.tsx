"use client";

import ContinueSignUp from '../../components/ContinueSignUp';
import SignInOff from '../../components/SignInOff';
import { CLERK_ON } from '@/lib/clerk-on';

// Where /sso-callback sends a new account that still needs something
// (continueSignUpUrl). Left-aligned like /sign-in
export default function ContinueSignUpPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center py-16">
      {CLERK_ON ? <ContinueSignUp /> : <SignInOff />}
    </main>
  );
}
