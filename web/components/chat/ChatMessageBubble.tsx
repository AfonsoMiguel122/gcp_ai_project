'use client'

import { Sparkles, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { CodeBlock } from './CodeBlock'
import type { ChatMessage } from '@/stores/chatStore'

export function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  const parseContent = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
    const parts: Array<{ type: 'text' | 'code'; content: string; language?: string }> = []
    let lastIndex = 0
    let match

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Adiciona texto antes do bloco de código
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.slice(lastIndex, match.index)
        })
      }
      // Adiciona bloco de código
      parts.push({
        type: 'code',
        content: match[2].trim(),
        language: match[1] || 'javascript'
      })
      lastIndex = match.index + match[0].length
    }

    // Adiciona texto restante
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex)
      })
    }

    return parts
  }

  return (
    <div className={cn('border-b border-[color:var(--border)]', isUser ? 'bg-transparent' : 'bg-[color:var(--surface-elevated-2)]')}>
      <div className="mx-auto flex max-w-[900px] gap-4 px-6 py-6">
        <div
          className={cn(
            'grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-[inset_0_0_0_1px_var(--border)]',
            isUser
              ? 'bg-[color:var(--surface-elevated)] text-[color:var(--text-secondary)]'
              : 'bg-[linear-gradient(135deg,var(--primary),var(--primary-2))] text-white shadow-[0_14px_34px_-24px_var(--primary-glow)]'
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1 text-sm leading-relaxed text-[color:var(--text-secondary)]">
          {message.content ? (
            <div>
              {parseContent(message.content).map((part, idx) =>
                part.type === 'code' ? (
                  <CodeBlock key={idx} code={part.content} language={part.language} />
                ) : (
                  <div key={idx} className="whitespace-pre-wrap">
                    {part.content}
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/15" />
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/15" />
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/15" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
