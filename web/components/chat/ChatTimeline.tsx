'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { ChatMessage } from '@/stores/chatStore'
import { ChatMessageBubble } from './ChatMessageBubble'

export function ChatTimeline({ messages, streaming }: { messages: ChatMessage[]; streaming: boolean }) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const [stickToBottom, setStickToBottom] = useState(true)

  useEffect(() => {
    if (!stickToBottom) return
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, streaming, stickToBottom])

  return (
    <div className="relative flex-1">
      <div
        ref={scrollerRef}
        onScroll={(e) => {
          const el = e.currentTarget
          const gap = el.scrollHeight - el.scrollTop - el.clientHeight
          setStickToBottom(gap < 120)
        }}
        className="h-full overflow-auto"
      >
        {messages.length ? (
          <div className="flex flex-col">
            {messages.map((m) => (
              <ChatMessageBubble key={m.id} message={m} />
            ))}
            <div ref={bottomRef} />
          </div>
        ) : (
          <div className="mx-auto flex h-full max-w-[900px] flex-col items-center justify-center px-6 text-center">
            <div className="text-lg font-semibold text-[color:var(--text-primary)]">Comece uma conversa</div>
            <div className="mt-2 text-sm text-[color:var(--muted)]">Digite sua mensagem abaixo. Eu respondo em streaming e salvo no histórico.</div>
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {!stickToBottom ? (
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center">
          <div className="pointer-events-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStickToBottom(true)
                bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
              }}
            >
              <ArrowDown className="h-4 w-4" />
              Ir para o fim
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
