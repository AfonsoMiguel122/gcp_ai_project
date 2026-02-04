'use client'

import { ClientSidebar } from './ClientSidebar'
import { ClientTopbar } from './ClientTopbar'
import { useLoadChatThreads } from '@/hooks/useLoadChatThreads'

export function ClientShell({ children }: { children: React.ReactNode }) {
  useLoadChatThreads()

  return (
    <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text-primary)]">
      <div className="mx-auto grid min-h-screen max-w-[1400px] grid-cols-[300px_1fr]">
        <ClientSidebar />
        <div className="min-w-0 flex min-h-screen flex-col">
          <ClientTopbar />
          <main className="mx-auto w-full max-w-[1200px] flex-1 overflow-auto px-6 py-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
