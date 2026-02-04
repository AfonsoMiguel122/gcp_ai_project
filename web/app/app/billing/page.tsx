'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import { getHttpErrorMessage } from '@/lib/httpError'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

const plans = [
  { code: 'starter_month', name: 'Starter', price: '$19/mês' },
  { code: 'pro_month', name: 'Pro', price: '$49/mês' },
  { code: 'enterprise_month', name: 'Enterprise', price: '$129/mês' }
]

export default function BillingPage() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const token = useAuthStore((s) => s.token)
  useEffect(() => {
    hydrate()
  }, [hydrate])

  type Subscription = {
    id: string
    status: 'INACTIVE' | 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED'
    cancelAtPeriodEnd: boolean
    currentPeriodEnd: string | null
    plan?: { name: string; monthlyCredits: number } | null
  }

  const params = useSearchParams()
  const preselect = params.get('plan')

  const [planCode, setPlanCode] = useState(preselect || 'pro_month')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [subscription, setSubscription] = useState<Subscription | null>(null)

  useEffect(() => {
    if (!token) return
    ;(async () => {
      try {
        const res = await api.post(
          '/api/billing/sync',
          {},
          {
            headers: { ...authHeaders(token) }
          }
        )
        setSubscription(res.data?.subscription ?? null)
      } catch {
      }
    })()
  }, [token])

  const planName = subscription?.plan?.name
  const statusLabel =
    subscription?.status === 'ACTIVE'
      ? 'Ativa'
      : subscription?.status === 'TRIALING'
        ? 'Teste'
        : subscription?.status === 'PAST_DUE'
          ? 'Pagamento pendente'
          : subscription?.status === 'CANCELED'
            ? 'Cancelada'
            : 'Inativa'
  const periodEnd = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString('pt-BR')
    : null

  async function startCheckout() {
    setError(null)
    setLoading(true)
    try {
      const res = await api.post(
        '/api/billing/checkout',
        { planCode },
        {
          headers: { ...authHeaders(token) }
        }
      )
      const url = res.data?.url
      if (typeof url === 'string') window.location.href = url
      else setError('Checkout indisponível')
    } catch (e: unknown) {
      setError(getHttpErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  async function openPortal() {
    setError(null)
    setLoading(true)
    try {
      const res = await api.post(
        '/api/billing/portal',
        {},
        {
          headers: { ...authHeaders(token) }
        }
      )
      const url = res.data?.url
      if (typeof url === 'string') window.location.href = url
      else setError('Portal indisponível')
    } catch (e: unknown) {
      setError(getHttpErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold text-[color:var(--text-primary)]">Billing</div>
        <div className="mt-1 text-sm text-[color:var(--muted)]">Assinatura e pagamentos.</div>
      </div>

      <Card className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-[color:var(--muted)]">Status atual</div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <div className="text-sm font-medium text-[color:var(--text-primary)]">{statusLabel}</div>
              {planName ? <Badge>{planName}</Badge> : <Badge>Free</Badge>}
              {subscription?.cancelAtPeriodEnd ? <Badge>Cancela no fim do ciclo</Badge> : null}
            </div>
            {periodEnd ? <div className="mt-2 text-xs text-[color:var(--muted)]">Próxima renovação: {periodEnd}</div> : null}
          </div>
          <Badge>Stripe</Badge>
        </div>
        <div className="mt-4 text-xs text-[color:var(--muted)]">
          Sem webhook: o status é sincronizado automaticamente ao abrir esta página e após o checkout.
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-[color:var(--muted)]">Plano</div>
            <div className="mt-1 text-sm text-[color:var(--text-secondary)]">Selecione um plano e inicie o checkout</div>
          </div>
          <Badge>Stripe</Badge>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-3">
          {plans.map((p) => (
            <button
              key={p.code}
              onClick={() => setPlanCode(p.code)}
              className={`rounded-3xl px-4 py-4 text-left transition ${
                planCode === p.code
                  ? 'bg-[rgba(139,92,246,.10)] shadow-[inset_0_0_0_1px_rgba(139,92,246,.22),0_20px_55px_-44px_rgba(139,92,246,.35)]'
                  : 'bg-[color:var(--surface-elevated)] hover:-translate-y-0.5 shadow-[0_0_0_1px_var(--border),0_18px_46px_-32px_rgba(17,24,39,.16)]'
              }`}
            >
              <div className="text-sm font-medium text-[color:var(--text-primary)]">{p.name}</div>
              <div className="mt-1 text-xs text-[color:var(--muted)]">{p.price}</div>
            </button>
          ))}
        </div>
        {error ? <div className="mt-3 text-sm text-red-200">{error}</div> : null}
        <div className="mt-4 flex flex-col gap-2 md:flex-row">
          <Button onClick={startCheckout} disabled={loading} className="md:w-60">
            {loading ? 'Abrindo…' : 'Ir para checkout'}
          </Button>
          <Button onClick={openPortal} disabled={loading} variant="secondary" className="md:w-60">
            Abrir portal do cliente
          </Button>
        </div>
        <div className="mt-4 text-xs text-[color:var(--muted)]">
          Se o Stripe não estiver configurado, estes botões retornam `STRIPE_NOT_CONFIGURED`.
        </div>
      </Card>
    </div>
  )
}
