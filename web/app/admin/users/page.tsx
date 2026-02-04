'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

type AdminUserItem = {
  id: string
  email: string
  role: 'USER' | 'ADMIN'
}

export default function AdminUsersPage() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const token = useAuthStore((s) => s.token)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  const [items, setItems] = useState<AdminUserItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/users', { headers: { ...authHeaders(token) } })
      setItems(res.data?.items || [])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  async function setRole(id: string, role: 'USER' | 'ADMIN') {
    await api.patch(
      `/api/admin/users/${id}/role`,
      { role },
      {
        headers: { ...authHeaders(token) }
      }
    )
    await load()
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-white/90">Usuários</div>
      <Card className="overflow-hidden">
        <div className="grid grid-cols-12 gap-2 border-b border-white/5 bg-white/5 px-4 py-3 text-xs text-white/55">
          <div className="col-span-6">E-mail</div>
          <div className="col-span-3">Role</div>
          <div className="col-span-3 text-right">Ações</div>
        </div>
        {loading ? (
          <div className="p-4">
            <div className="h-16 animate-pulse rounded-xl bg-white/5" />
          </div>
        ) : (
          <div>
            {items.map((u) => (
              <div key={u.id} className="grid grid-cols-12 gap-2 px-4 py-3 text-sm text-white/80">
                <div className="col-span-6 truncate">{u.email}</div>
                <div className="col-span-3 text-white/70">{u.role}</div>
                <div className="col-span-3 flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setRole(u.id, u.role === 'ADMIN' ? 'USER' : 'ADMIN')}>
                    {u.role === 'ADMIN' ? 'Revogar admin' : 'Tornar admin'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
