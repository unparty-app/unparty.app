import { requireSignIn } from '@/lib/access'

// Checked on the server, as well as by the proxy: see src/lib/access.ts
export default async function BlobUploadLayout({ children }: { children: React.ReactNode }) {
  await requireSignIn('/blobupload')
  return <>{children}</>
}
