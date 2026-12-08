import SignIn from '../../components/SignIn';
import { signInProviders } from '@/lib/sign-in-providers';

// Left-aligned like the rest of the site. The buttons are the providers this
// copy's Clerk has turned on, read on the server so they arrive with the page
export default async function SignInPage() {
  const providers = await signInProviders();
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center py-16">
      <SignIn providers={providers} />
    </main>
  );
}
