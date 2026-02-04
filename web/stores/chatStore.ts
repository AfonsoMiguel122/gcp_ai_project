import { create } from 'zustand'

export type ChatThread = {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
}

export type ChatMessage = {
  id: string
  threadId: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  pending?: boolean
}

type ChatState = {
  threads: ChatThread[]
  threadsLoaded: boolean
  activeThreadId: string | null
  messagesByThread: Record<string, ChatMessage[]>
  streaming: boolean

  setThreads: (items: ChatThread[]) => void
  upsertThread: (thread: ChatThread) => void
  removeThread: (threadId: string) => void
  setActiveThreadId: (id: string | null) => void
  setMessages: (threadId: string, items: ChatMessage[]) => void
  appendMessages: (threadId: string, items: ChatMessage[]) => void
  removeMessages: (threadId: string) => void
  clearAllChats: () => void
  replacePendingIds: (threadId: string, userMessageId: string, assistantMessageId: string) => void
  appendAssistantDelta: (threadId: string, messageId: string, delta: string) => void
  setStreaming: (v: boolean) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  threads: [],
  threadsLoaded: false,
  activeThreadId: null,
  messagesByThread: {},
  streaming: false,

  setThreads: (items) => set({ threads: items, threadsLoaded: true }),

  upsertThread: (thread) =>
    set((s) => {
      const idx = s.threads.findIndex((t) => t.id === thread.id)
      const next = [...s.threads]
      if (idx >= 0) next[idx] = thread
      else next.unshift(thread)
      next.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      return { threads: next }
    }),

  removeThread: (threadId) =>
    set((s) => ({
      threads: s.threads.filter((t) => t.id !== threadId),
      activeThreadId: s.activeThreadId === threadId ? null : s.activeThreadId
    })),

  setActiveThreadId: (id) => set({ activeThreadId: id }),

  setMessages: (threadId, items) => set((s) => ({ messagesByThread: { ...s.messagesByThread, [threadId]: items } })),

  appendMessages: (threadId, items) =>
    set((s) => ({
      messagesByThread: {
        ...s.messagesByThread,
        [threadId]: [...(s.messagesByThread[threadId] || []), ...items]
      }
    })),

  removeMessages: (threadId) =>
    set((s) => {
      const next = { ...s.messagesByThread }
      delete next[threadId]
      return { messagesByThread: next }
    }),

  clearAllChats: () =>
    set({
      threads: [],
      messagesByThread: {},
      activeThreadId: null
    }),

  replacePendingIds: (threadId, userMessageId, assistantMessageId) => {
    const list = get().messagesByThread[threadId] || []
    const pending = list.filter((m) => m.pending)
    if (pending.length < 2) return
    const userPending = pending[pending.length - 2]
    const assistantPending = pending[pending.length - 1]
    set((s) => ({
      messagesByThread: {
        ...s.messagesByThread,
        [threadId]: s.messagesByThread[threadId].map((m) =>
          m.id === userPending.id
            ? { ...m, id: userMessageId, pending: false }
            : m.id === assistantPending.id
              ? { ...m, id: assistantMessageId, pending: false }
              : m
        )
      }
    }))
  },

  appendAssistantDelta: (threadId, messageId, delta) =>
    set((s) => ({
      messagesByThread: {
        ...s.messagesByThread,
        [threadId]: (s.messagesByThread[threadId] || []).map((m) => (m.id === messageId ? { ...m, content: m.content + delta } : m))
      }
    })),

  setStreaming: (v) => set({ streaming: v })
}))
