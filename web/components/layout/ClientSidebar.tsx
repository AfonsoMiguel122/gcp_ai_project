'use client'

import { useMemo } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Clock, FolderOpen, Library, Plus, Search, Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chatStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

function titleFromEmail(email: string | null | undefined): string {
  if (!email) return 'Sua conta'
  const base = email.split('@')[0] || ''
  const words = base
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
  if (!words.length) return 'Sua conta'
  return words.map((w) => w.slice(0, 1).toUpperCase() + w.slice(1)).join(' ')
}

function groupLabel(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const b = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.floor((a - b) / 86400000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days <= 7) return '7 days'
  return 'Older'
}

export function ClientSidebar() {
  const router = useRouter()
  const pathname = usePathname()

  const user = useAuthStore((s) => s.user)
  const threads = useChatStore((s) => s.threads)
  const activeThreadId = useChatStore((s) => s.activeThreadId)
  const setActiveThreadId = useChatStore((s) => s.setActiveThreadId)

  const navItems: NavItem[] = useMemo(
    () => [
      { href: '/app', label: 'Explore', icon: Sparkles },
      { href: '/app/history', label: 'Library', icon: Library },
      { href: '/app/files', label: 'Files', icon: FolderOpen },
      { href: '/app/chat', label: 'History', icon: Clock }
    ],
    []
  )

  const grouped = useMemo(() => {
    const list = threads
      .filter((t) => t.updatedAt)
      .slice()
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      .slice(0, 12)

    const map = new Map<string, typeof list>()
    for (const t of list) {
      const key = groupLabel(t.updatedAt)
      const existing = map.get(key) || []
      existing.push(t)
      map.set(key, existing)
    }
    const order = ['Today', 'Yesterday', '7 days', 'Older']
    return order
      .map((k) => ({ label: k, items: map.get(k) || [] }))
      .filter((g) => g.items.length)
  }, [threads])

  return (
    <aside onClick={handleClickOutside} className="flex h-full w-[300px] flex-col border-r border-[color:var(--border)] bg-[color:var(--surface-elevated)]">
      <div className="flex items-center gap-2 px-4 pt-5">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--primary),var(--primary-2))] shadow-[0_16px_40px_-26px_var(--primary-glow)]">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div className="text-sm font-semibold text-[color:var(--text-primary)]">Cortex</div>
      </div>

      <div className="px-4 pt-4">
        <Button
          className="w-full"
          onClick={() => {
            setActiveThreadId(null)
            router.push('/app')
          }}
        >
          <Plus className="h-4 w-4" />
          New chat
        </Button>
      </div>

      <div className="px-4 pt-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted)]" />
          <Input className="h-10 pl-9" placeholder="Search" />
        </div>
      </div>

      <div className="mt-3 px-2">
        {navItems.map((it) => {
          const active = pathname === it.href
          const Icon = it.icon
          return (
            <button
              key={it.href}
              className={cn(
                'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm transition',
                active
                  ? 'bg-[color:var(--surface-elevated-2)] text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)]'
                  : 'text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-elevated-2)]'
              )}
              onClick={() => {
                router.push(it.href)
              }}
            >
              <Icon className="h-4 w-4" />
              <span>{it.label}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex-1 overflow-auto px-4 pb-4">
        <div className="h-px bg-[color:var(--border)]" />
        <div className="space-y-4 pt-3">
          {grouped.map((g) => (
            <div key={g.label}>
              <div className="text-[11px] font-medium uppercase tracking-wide text-[color:var(--muted)]">{g.label}</div>
              <div className="mt-2 space-y-1">
                {g.items.map((t) => {
                  const isActive = t.id === activeThreadId && pathname.startsWith('/app/chat')
                  return (
                    <button
                      key={t.id}
                      className={cn(
                        'w-full rounded-xl px-3 py-2 text-left text-sm transition',
                        isActive
                          ? 'bg-[color:var(--surface-elevated-2)] text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)]'
                          : 'text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-elevated-2)]'
                      )}
                      onClick={() => {
                        setActiveThreadId(t.id)
                        router.push('/app/chat')
                      }}
                    >
                      <div className="truncate">{t.title || 'New chat'}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[color:var(--border)] bg-[color:var(--surface-glass)] p-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-[color:var(--surface-elevated-2)] shadow-[inset_0_0_0_1px_var(--border)]" />
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[color:var(--text-primary)]">{titleFromEmail(user?.email)}</div>
            <div className="truncate text-xs text-[color:var(--muted)]">{user?.email || '—'}</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
