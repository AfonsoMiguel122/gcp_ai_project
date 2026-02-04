'use client'

import { RequireAuth } from '@/components/auth/RequireAuth'
import { ClientShell } from '@/components/layout/ClientShell'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <ClientShell>{children}</ClientShell>
    </RequireAuth>
  )
}
