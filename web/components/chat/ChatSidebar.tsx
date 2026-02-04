'use client'

import { Plus, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/Button'
import type { ChatThread } from '@/stores/chatStore'

function timeAgo(iso: string): string {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora'
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} h`
  const days = Math.floor(hours / 24)
  return `${days} d`
}

export function ChatSidebar({
  threads,
  activeThreadId,
  onSelect,
  onNew
}: {
  threads: ChatThread[]
  activeThreadId: string | null
  onSelect: (id: string) => void
  onNew: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-[color:var(--text-primary)]">GenAI Text</div>
          <div className="rounded-lg bg-[color:var(--surface-elevated-2)] px-2 py-1 text-[11px] text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)]">
            Beta
          </div>
        </div>
        <Button onClick={onNew} className="w-full">
          <Plus className="h-4 w-4" />
          Nova conversa
        </Button>
        <div className="flex items-center gap-2 rounded-xl bg-[color:var(--surface-elevated-2)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--border)]">
          <Search className="h-4 w-4 text-[color:var(--muted)]" />
          <input
            className="w-full bg-transparent text-sm text-[color:var(--text-secondary)] outline-none placeholder:text-[color:var(--muted)]"
            placeholder="Buscar (em breve)"
            disabled
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto px-2 pb-3">
        {threads.length ? (
          <div className="space-y-1">
            {threads.map((t) => {
              const active = t.id === activeThreadId
              return (
                <button
                  key={t.id}
                  onClick={() => onSelect(t.id)}
                  className={cn(
                    'relative w-full rounded-xl px-3 py-3 text-left transition',
                    active
                      ? 'bg-[color:var(--surface-elevated-2)] text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)]'
                      : 'text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-elevated-2)]'
                  )}
                >
                  {active ? <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-[color:var(--primary)]" /> : null}
                  <div className="truncate text-sm font-medium">{t.title || 'Nova conversa'}</div>
                  <div className="mt-1 text-xs text-[color:var(--muted)]">{timeAgo(t.updatedAt)}</div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="px-3 py-2 text-sm text-[color:var(--muted)]">Sem conversas ainda.</div>
        )}
      </div>
    </div>
  )
}
