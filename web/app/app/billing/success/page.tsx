'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { getHttpErrorMessage } from '@/lib/httpError'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

type Subscription = {
  status: 'INACTIVE' | 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED'
  plan?: { name: string } | null
}

export default function BillingSuccessPage() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const token = useAuthStore((s) => s.token)
  const params = useSearchParams()
  const sessionId = params.get('session_id')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const canConfirm = useMemo(() => Boolean(token && sessionId), [token, sessionId])

  useEffect(() => {
    if (!canConfirm) {
      setLoading(false)
      return
    }
    ;(async () => {
      setError(null)
      setLoading(true)
      try {
        const res = await api.post(
          '/api/billing/confirm',
          { sessionId },
          {
            headers: { ...authHeaders(token) }
          }
        )
        setSubscription(res.data?.subscription ?? null)
      } catch (e: unknown) {
        setError(getHttpErrorMessage(e))
      } finally {
        setLoading(false)
      }
    })()
  }, [canConfirm, sessionId, token])

  const statusLabel =
    subscription?.status === 'ACTIVE'
      ? 'Assinatura ativa'
      : subscription?.status === 'TRIALING'
        ? 'Teste ativo'
        : subscription?.status === 'PAST_DUE'
          ? 'Pagamento pendente'
          : 'Processando'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[rgba(22,163,74,.12)] shadow-[inset_0_0_0_1px_rgba(22,163,74,.18)]">
              <CheckCircle2 className="h-6 w-6 text-[color:var(--primary)]" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[color:var(--text-primary)]">Pagamento confirmado</div>
              <div className="mt-1 text-xs text-[color:var(--muted)]">Sincronizando status da assinatura com a Stripe…</div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge>{loading ? 'Atualizando…' : statusLabel}</Badge>
                {subscription?.plan?.name ? <Badge>{subscription.plan.name}</Badge> : null}
              </div>

              {error ? <div className="mt-4 text-sm text-red-200">{error}</div> : null}

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button asChild className="sm:w-56">
                  <Link href="/app">
                    Ir para o dashboard <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="sm:w-56">
                  <Link href="/app/billing">Ver billing</Link>
                </Button>
              </div>

              {!sessionId ? <div className="mt-4 text-xs text-[color:var(--muted)]">`session_id` ausente no retorno do checkout.</div> : null}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
