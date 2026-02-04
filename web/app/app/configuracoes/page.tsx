'use client'

import { useMemo, useState } from 'react'
import { Mail, Shield, User } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/stores/authStore'

export default function SettingsPage() {
  const authUser = useAuthStore((s) => s.user)
  const [name, setName] = useState('')

  const fallbackName = useMemo(() => {
    const email = authUser?.email || ''
    const base = (email.split('@')[0] || '').replace(/[._-]+/g, ' ').trim()
    return base ? base.slice(0, 1).toUpperCase() + base.slice(1) : 'Sua conta'
  }, [authUser?.email])

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold text-[color:var(--text-primary)]">Configurações</div>
        <div className="mt-1 text-sm text-[color:var(--muted)]">Perfil e preferências básicas.</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[rgba(139,92,246,.12)] text-[color:var(--primary)]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[color:var(--text-primary)]">Perfil</div>
              <div className="text-sm text-[color:var(--muted)]">Atualize seu nome de exibição.</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-1 text-xs text-[color:var(--muted)]">Nome</div>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={fallbackName} />
            <div className="mt-3">
              <Button>Salvar</Button>
            </div>
          </div>
        </Card>

        <Card className="rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[rgba(96,165,250,.14)] text-[color:var(--primary-2)]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[color:var(--text-primary)]">Segurança</div>
              <div className="text-sm text-[color:var(--muted)]">Gerencie acesso e credenciais.</div>
            </div>
          </div>

          <div className="mt-5 rounded-3xl bg-[color:var(--surface-elevated-2)] p-4 shadow-[inset_0_0_0_1px_var(--border)]">
            <div className="flex items-center gap-2 text-sm text-[color:var(--text-secondary)]">
              <Mail className="h-4 w-4 text-[color:var(--muted)]" />
              <span className="truncate">{authUser?.email || '—'}</span>
            </div>
          </div>

          <div className="mt-4 text-sm text-[color:var(--muted)]">
            Alterar senha/e-mail é feito pelo fluxo de autenticação.
          </div>
        </Card>
      </div>
    </div>
  )
}
