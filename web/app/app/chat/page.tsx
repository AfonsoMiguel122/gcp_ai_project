'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { getHttpErrorMessage } from '@/lib/httpError'
import { parseSseStream } from '@/lib/sse'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore, type ChatMessage, type ChatThread } from '@/stores/chatStore'
import { ChatTimeline } from '@/components/chat/ChatTimeline'
import { ChatComposer } from '@/components/chat/ChatComposer'

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
const ATTACH_STORAGE_PREFIX = 'cortex.attach.'

function normalizeRole(v: unknown): 'user' | 'assistant' {
  return v === 'assistant' ? 'assistant' : 'user'
}

function safeTitleFromContent(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, ' ')
  return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed || 'New chat'
}

export default function ChatPage() {
  const router = useRouter()
  const search = useSearchParams()
  const prefill = search.get('prompt')
  const attachId = search.get('attach')

  const token = useAuthStore((s) => s.token)

  const threads = useChatStore((s) => s.threads)
  const threadsLoaded = useChatStore((s) => s.threadsLoaded)
  const activeThreadId = useChatStore((s) => s.activeThreadId)
  const messagesByThread = useChatStore((s) => s.messagesByThread)
  const streaming = useChatStore((s) => s.streaming)
  const setThreads = useChatStore((s) => s.setThreads)
  const upsertThread = useChatStore((s) => s.upsertThread)
  const removeThread = useChatStore((s) => s.removeThread)
  const setActiveThreadId = useChatStore((s) => s.setActiveThreadId)
  const setMessages = useChatStore((s) => s.setMessages)
  const removeMessages = useChatStore((s) => s.removeMessages)
  const appendMessages = useChatStore((s) => s.appendMessages)
  const replacePendingIds = useChatStore((s) => s.replacePendingIds)
  const appendAssistantDelta = useChatStore((s) => s.appendAssistantDelta)
  const setStreaming = useChatStore((s) => s.setStreaming)

  const [composer, setComposer] = useState('')
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const sentPrefillRef = useRef(false)
  const selectedDefaultRef = useRef(false)

  const activeMessages = useMemo(() => (activeThreadId ? messagesByThread[activeThreadId] || [] : []), [activeThreadId, messagesByThread])

  useEffect(() => {
    if (!token) return
    if (!threadsLoaded) return
    if (selectedDefaultRef.current) return
    if (prefill) return
    if (activeThreadId) return
    if (!threads[0]?.id) return

    selectedDefaultRef.current = true
    setActiveThreadId(threads[0].id)
  }, [token, threadsLoaded, threads, activeThreadId, prefill, setActiveThreadId])

  useEffect(() => {
    if (!token || !activeThreadId) return
    if (messagesByThread[activeThreadId]?.length) return

    ;(async () => {
      try {
        const res = await api.get(`/api/chat/threads/${activeThreadId}/messages`, { headers: { ...authHeaders(token) } })
        const rawItems = (res.data?.items || []) as Array<{
          id: string
          threadId: string
          role: string
          content: string
          createdAt: string
        }>
        const items: ChatMessage[] = rawItems.map((m) => ({
          id: m.id,
          threadId: m.threadId,
          role: normalizeRole(m.role),
          content: m.content,
          createdAt: m.createdAt
        }))
        setMessages(activeThreadId, items)
      } catch (e: unknown) {
        setError(getHttpErrorMessage(e))
      }
    })()
  }, [token, activeThreadId, messagesByThread, setMessages])

  function stopStreaming() {
    abortRef.current?.abort()
    abortRef.current = null
    setStreaming(false)
  }

  const refreshThreads = useCallback(async () => {
    if (!token) return
    try {
      const refreshed = await api.get('/api/chat/threads', { headers: { ...authHeaders(token) } })
      setThreads((refreshed.data?.items || []) as ChatThread[])
    } catch {
    }
  }, [token, setThreads])

  const send = useCallback(async (forceContent?: string) => {
    if (!token) return
    const content = (forceContent ?? composer).trim()
    if (!content || streaming) return

    setError(null)
    setComposer('')
    setStreaming(true)

    const now = new Date().toISOString()
    const userTempId = `local-user-${Date.now()}`
    const assistantTempId = `local-assistant-${Date.now()}`

    const existingThreadId = activeThreadId
    const localThreadId = existingThreadId || `local-thread-${Date.now()}`

    if (!existingThreadId) {
      upsertThread({ id: localThreadId, title: safeTitleFromContent(content), createdAt: now, updatedAt: now })
      setActiveThreadId(localThreadId)
      setMessages(localThreadId, [])
    }

    appendMessages(localThreadId, [
      { id: userTempId, threadId: localThreadId, role: 'user', content, createdAt: now, pending: true },
      { id: assistantTempId, threadId: localThreadId, role: 'assistant', content: '', createdAt: now, pending: true }
    ])

    const controller = new AbortController()
    abortRef.current = controller

    let effectiveThreadId = localThreadId
    let assistantMessageId = assistantTempId
    let migrated = false

    try {
      const res = await fetch(`${apiBaseUrl}/api/chat/messages:stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders(token) as Record<string, string>)
        },
        body: JSON.stringify({ threadId: existingThreadId || undefined, content }),
        signal: controller.signal
      })

      if (!res.ok || !res.body) throw new Error('STREAM_FAILED')

      for await (const ev of parseSseStream(res.body)) {
        if (ev.event === 'thread') {
          const data = JSON.parse(ev.data)
          const id = data?.threadId as string
          const title = (data?.title as string) || safeTitleFromContent(content)
          if (id && id !== effectiveThreadId) {
            const snapshot = useChatStore.getState().messagesByThread[effectiveThreadId] || []
            setMessages(
              id,
              snapshot.map((m) => ({ ...m, threadId: id }))
            )
            removeMessages(effectiveThreadId)
            removeThread(effectiveThreadId)
            setActiveThreadId(id)
            upsertThread({ id, title, createdAt: now, updatedAt: now })
            effectiveThreadId = id
            migrated = true
          } else if (id) {
            upsertThread({ id, title, createdAt: now, updatedAt: now })
          }
        }

        if (ev.event === 'message') {
          const data = JSON.parse(ev.data)
          const userMessageId = data?.userMessageId as string
          const serverAssistantId = data?.assistantMessageId as string
          if (effectiveThreadId && userMessageId && serverAssistantId) {
            assistantMessageId = serverAssistantId
            replacePendingIds(effectiveThreadId, userMessageId, serverAssistantId)
          }
        }

        if (ev.event === 'delta') {
          const data = JSON.parse(ev.data)
          const text = data?.text
          if (effectiveThreadId && typeof text === 'string' && text) {
            appendAssistantDelta(effectiveThreadId, assistantMessageId, text)
          }
        }

        if (ev.event === 'error') {
          const data = JSON.parse(ev.data)
          setError(data?.message || 'Erro no streaming')
        }

        if (ev.event === 'done') {
          break
        }
      }
    } catch (e: unknown) {
      if (!(e instanceof Error && e.name === 'AbortError')) setError(getHttpErrorMessage(e))
    } finally {
      setStreaming(false)
      abortRef.current = null
      if (migrated) await refreshThreads()
    }
  }, [token, composer, streaming, activeThreadId, setStreaming, appendMessages, replacePendingIds, appendAssistantDelta, setMessages, removeMessages, removeThread, setActiveThreadId, upsertThread, refreshThreads])

  // Handler for deep research (non-streaming) using /api/ai/generate
  const deepSend = useCallback(async ({ prompt, file }: { prompt: string; file?: File | null }) => {
    if (!token) return
    const content = prompt.trim()
    if (!content || streaming) return

    setError(null)
    setComposer('')
    setStreaming(true)

    const now = new Date().toISOString()
    const userTempId = `local-user-${Date.now()}`
    const assistantTempId = `local-assistant-${Date.now()}`

    const existingThreadId = activeThreadId
    const localThreadId = existingThreadId || `local-thread-${Date.now()}`

    if (!existingThreadId) {
      upsertThread({ id: localThreadId, title: safeTitleFromContent(content), createdAt: now, updatedAt: now })
      setActiveThreadId(localThreadId)
      setMessages(localThreadId, [])
    }

    appendMessages(localThreadId, [
      { id: userTempId, threadId: localThreadId, role: 'user', content, createdAt: now, pending: true },
      { id: assistantTempId, threadId: localThreadId, role: 'assistant', content: '', createdAt: now, pending: true }
    ])

    try {
      // Prepare payload; if a file is attached, encode as base64 and include filename
      const augmented = content
      let fileName: string | undefined
      let fileBase64: string | undefined
      if (file) {
        fileName = file.name
        try {
          const buf = await file.arrayBuffer()
          // base64 encode
          let binary = ''
          const bytes = new Uint8Array(buf)
          const len = bytes.byteLength
          for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i])
          fileBase64 = btoa(binary)
        } catch {}
      }

      const payload: { prompt: string; fileName?: string; fileBase64?: string } = { prompt: augmented }
      if (fileName) payload.fileName = fileName
      if (fileBase64) payload.fileBase64 = fileBase64

      const res = await fetch(`${apiBaseUrl}/api/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeaders(token) as Record<string, string>)
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        throw new Error('AI_REQUEST_FAILED')
      }
      const json = await res.json()
      const output = (json?.outputText as string) || ''

      // Replace assistant pending message with the result
      appendAssistantDelta(localThreadId, assistantTempId, output)
      // mark as not pending by replacing ids (simple approach: replace pending id)
      replacePendingIds(localThreadId, assistantTempId, assistantTempId)
    } catch (e: unknown) {
      setError(getHttpErrorMessage(e))
    } finally {
      setStreaming(false)
    }
  }, [token, streaming, activeThreadId, upsertThread, setActiveThreadId, setMessages, appendMessages, appendAssistantDelta, replacePendingIds, setStreaming])

  useEffect(() => {
    if (!token) return
    if (!prefill) return
    if (sentPrefillRef.current) return

    sentPrefillRef.current = true

    let effectivePrefill = prefill
    if (attachId) {
      try {
        const raw = sessionStorage.getItem(`${ATTACH_STORAGE_PREFIX}${attachId}`)
        if (raw) {
          const parsed = JSON.parse(raw) as { name?: string; type?: string; size?: number; text?: string }
          const name = parsed?.name || 'arquivo'
          const text = typeof parsed?.text === 'string' ? parsed.text : ''
          const header = `\n\n[Arquivo anexado: ${name}]\n`
          const body = text ? `\n${text}\n` : `\n(Arquivo binário ou sem conteúdo legível.)\n`
          effectivePrefill = `${prefill}${header}${body}`
        }
        sessionStorage.removeItem(`${ATTACH_STORAGE_PREFIX}${attachId}`)
      } catch {
      }
    }

    router.replace('/app/chat')
    void send(effectivePrefill)
  }, [token, prefill, attachId, router, send])

  return (
    <div className="h-full">
      {error ? (
        <div className="mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200 shadow-[inset_0_0_0_1px_rgba(239,68,68,.18)]">
          {error}
        </div>
      ) : null}

      <div className="flex h-full min-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-3xl bg-[color:var(--surface-elevated)] shadow-[0_0_0_1px_var(--border),0_24px_70px_-46px_rgba(0,0,0,.45)]">
        <div className="flex-1 overflow-hidden">
          <ChatTimeline messages={activeMessages} streaming={streaming} />
        </div>
        <div className="border-t border-[color:var(--border)] px-6 py-5">
          <ChatComposer
            value={composer}
            onChange={setComposer}
            onSend={() => void send()}
            onDeepSend={({ prompt, file }) => void deepSend({ prompt, file })}
            onStop={stopStreaming}
            disabled={!composer.trim() || streaming}
            streaming={streaming}
          />
        </div>
      </div>
    </div>
  )
}
