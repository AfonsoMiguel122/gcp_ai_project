'use client'

import { useMemo } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronDown, Ellipsis, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useChatStore, type ChatMessage } from '@/stores/chatStore'

const EMPTY_MESSAGES: ChatMessage[] = []

function exportText(messages: Array<{ role: string; content: string }>) {
  return messages
    .filter((m) => m.content.trim())
    .map((m) => `${m.role.toUpperCase()}\n${m.content.trim()}\n`)
    .join('\n')
}

export function ClientTopbar() {
  const pathname = usePathname()
  const isChat = pathname.startsWith('/app/chat')

  const activeThreadId = useChatStore((s) => s.activeThreadId)
  const messages = useChatStore((s) => (activeThreadId ? s.messagesByThread[activeThreadId] : undefined)) ?? EMPTY_MESSAGES

  const canExport = isChat && Boolean(activeThreadId) && messages.length > 0
  const exportFilename = useMemo(() => {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `chat-${y}-${m}-${day}.txt`
  }, [])

  return (
    <div className="sticky top-0 z-30 border-b border-[color:var(--border)] bg-[color:var(--surface-glass)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <button className="inline-flex items-center gap-2 rounded-xl bg-[color:var(--surface-elevated)] px-3 py-2 text-sm font-medium text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)]">
          Cortex
          <ChevronDown className="h-4 w-4 text-[color:var(--muted)]" />
        </button>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" className="h-10 w-10 px-0">
            <Ellipsis className="h-4 w-4" />
          </Button>
          {isChat ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={!canExport}
              onClick={() => {
                try {
                  const text = exportText(messages)
                  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = exportFilename
                  a.click()
                  URL.revokeObjectURL(url)
                } catch {
                }
              }}
            >
              <Share2 className="h-4 w-4" />
              Export chat
            </Button>
          ) : null}
          <Button size="sm" className="h-10">
            Upgrade
          </Button>
        </div>
      </div>
    </div>
  )
}
