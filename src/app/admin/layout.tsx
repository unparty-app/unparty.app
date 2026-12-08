import { requireSignIn } from '@/lib/access'
import AdminShell from './AdminShell'

// Checked on the server, as well as by the proxy: see src/lib/access.ts
export default async function AdminLayout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  await requireSignIn('/admin')
  return <AdminShell modal={modal}>{children}</AdminShell>
}
