'use client'

import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

type HistoryItem = {
  id: string
  prompt: string
  outputText: string
  createdAt: string
}

export default function HistoryPage() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const token = useAuthStore((s) => s.token)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    async function run() {
      setLoading(true)
      try {
        const res = await api.get('/api/ai/history', { headers: { ...authHeaders(token) } })
        setItems(res.data?.items || [])
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [token])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((it) => `${it.prompt}\n${it.outputText}`.toLowerCase().includes(q))
  }, [items, query])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-lg font-semibold text-[color:var(--text-primary)]">Library</div>
          <div className="mt-1 text-sm text-[color:var(--muted)]">Suas gerações recentes e itens salvos.</div>
        </div>
        <div className="relative w-full max-w-[420px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted)]" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} className="h-10 pl-9" placeholder="Search" />
        </div>
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="h-28 animate-pulse rounded-3xl bg-[color:var(--surface-elevated)] shadow-[0_0_0_1px_var(--border)]" />
        ) : filtered.length ? (
          filtered.map((it) => (
            <Card key={it.id} className="rounded-3xl p-5">
              <div className="text-xs text-[color:var(--muted)]">{new Date(it.createdAt).toLocaleString()}</div>
              <div className="mt-2 text-sm font-medium text-[color:var(--text-primary)]">{it.prompt}</div>
              <div className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm text-[color:var(--text-secondary)]">{it.outputText}</div>
            </Card>
          ))
        ) : (
          <Card className="rounded-3xl p-6 text-sm text-[color:var(--muted)]">Nenhuma geração ainda.</Card>
        )}
      </div>
    </div>
  )
}
