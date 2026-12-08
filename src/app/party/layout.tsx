import { BrandColorsProvider } from '../contexts/BrandColorsContext';
import { requireMemberAccess } from '@/lib/access';

// Wraps every /party route in one shared BrandColorsProvider fetch (see
// BrandColorsContext.tsx for why this is a Provider and not just calling
// useBrandColors() directly in each page). Sign-in, and approval while the
// waitlist is on, are checked on the server as well as by the proxy: see
// src/lib/access.ts
export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  await requireMemberAccess('/party');
  return <BrandColorsProvider>{children}</BrandColorsProvider>;
}
