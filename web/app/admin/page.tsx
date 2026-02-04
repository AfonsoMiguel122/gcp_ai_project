'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

type Metrics = {
  usersTotal: number
  requests7d: number
  activeSubs: number
}

export default function AdminPage() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const token = useAuthStore((s) => s.token)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const [metrics, setMetrics] = useState<Metrics | null>(null)

  useEffect(() => {
    async function run() {
      const res = await api.get('/api/admin/metrics', { headers: { ...authHeaders(token) } })
      setMetrics(res.data)
    }
    run()
  }, [token])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white/90">Métricas</div>
          <div className="text-xs text-white/55">Visão geral de uso e assinaturas</div>
        </div>
        <Button asChild variant="secondary">
          <Link href="/admin/users">Gerenciar usuários</Link>
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { label: 'Usuários', value: metrics?.usersTotal ?? '—' },
          { label: 'Gerações (7d)', value: metrics?.requests7d ?? '—' },
          { label: 'Assinaturas ativas', value: metrics?.activeSubs ?? '—' }
        ].map((m) => (
          <Card key={m.label} className="p-5">
            <div className="text-xs text-white/55">{m.label}</div>
            <div className="mt-2 text-3xl font-semibold text-white">{m.value}</div>
          </Card>
        ))}
      </div>
    </div>
  )
}
