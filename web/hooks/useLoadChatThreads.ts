'use client'

import { useEffect } from 'react'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore, type ChatThread } from '@/stores/chatStore'

export function useLoadChatThreads() {
  const token = useAuthStore((s) => s.token)
  const threadsLoaded = useChatStore((s) => s.threadsLoaded)
  const setThreads = useChatStore((s) => s.setThreads)

  useEffect(() => {
    if (!token) return
    if (threadsLoaded) return

    let cancelled = false
    ;(async () => {
      try {
        const res = await api.get('/api/chat/threads', { headers: { ...authHeaders(token) } })
        const items = (res.data?.items || []) as ChatThread[]
        if (!cancelled) setThreads(items)
      } catch {
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token, threadsLoaded, setThreads])
}
