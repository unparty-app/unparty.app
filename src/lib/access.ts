import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth-stub.server'
import { WAITLIST_ON } from '@/app/constants/organization'

type AccessMetadata = CustomJwtSessionClaims['metadata'] | undefined

/**
 * Who gets into the members area while the owner runs a waitlist: an admin, or
 * someone whose waitlist entry was approved (approveSubmission() in
 * src/lib/waitlist.ts sets the label). The proxy and the /party layout both
 * ask this, so the rule lives in one place.
 */
export function hasMemberAccess(metadata: AccessMetadata): boolean {
  return metadata?.role === 'admin' || metadata?.waitlistStatus === 'approved'
}

/**
 * The same locks the proxy (src/proxy.ts) puts on /admin, /party and
 * /blobupload, checked again where those pages render. The proxy decides by
 * matching the path, so a bug in that matching (GHSA-vqx2-fgx2-5wq9) would let
 * a request through to the page; these checks don't depend on the path.
 * Signed out (or no sign-in connected), they send people to sign in.
 */
export async function requireSignIn(returnTo: string) {
  const { userId, sessionClaims } = await auth()
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent(returnTo)}`)
  return { userId, metadata: sessionClaims?.metadata as AccessMetadata }
}

/** Sign-in, and with the waitlist on, approval too (the proxy's /party gate). */
export async function requireMemberAccess(returnTo: string) {
  const session = await requireSignIn(returnTo)
  if (WAITLIST_ON && !hasMemberAccess(session.metadata)) redirect('/waitlist/pending')
  return session
}
