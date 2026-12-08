import { redirect } from 'next/navigation';

// One way in: the GitHub and Apple buttons on /sign-in make a new account too,
// so there's no separate sign-up screen. ?redirect_url carries over (SignIn.tsx
// keeps only a same-site path from it)
export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ redirect_url?: string | string[] }> }) {
  const { redirect_url } = await searchParams;
  redirect(typeof redirect_url === 'string' ? `/sign-in?redirect_url=${encodeURIComponent(redirect_url)}` : '/sign-in');
}
