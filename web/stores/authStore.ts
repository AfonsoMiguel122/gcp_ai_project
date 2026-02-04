import { create } from 'zustand'

export type AuthUser = {
  id: string
  email: string
  role: 'USER' | 'ADMIN'
}

type AuthState = {
  token: string | null
  user: AuthUser | null
  hydrated: boolean
  setSession: (token: string, user: AuthUser) => void
  clear: () => void
  hydrate: () => void
}

const STORAGE_KEY = 'genai_saas_session_v1'

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  hydrated: false,
  setSession: (token, user) => {
    const payload = JSON.stringify({ token, user })
    try {
      localStorage.setItem(STORAGE_KEY, payload)
    } catch {}
    set({ token, user })
  },
  clear: () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
    set({ token: null, user: null })
  },
  hydrate: () => {
    if (get().hydrated) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return set({ hydrated: true })
      const parsed = JSON.parse(raw) as { token?: string; user?: AuthUser }
      if (parsed?.token && parsed?.user) {
        set({ token: parsed.token, user: parsed.user, hydrated: true })
      } else {
        set({ hydrated: true })
      }
    } catch {
      set({ hydrated: true })
    }
  }
}))

