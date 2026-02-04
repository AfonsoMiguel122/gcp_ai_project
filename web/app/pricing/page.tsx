import Link from 'next/link'
import { TopNav } from '@/components/layout/TopNav'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

const plans = [
  {
    code: 'starter_month',
    name: 'Starter',
    price: '$19',
    desc: 'Para começar com consistência e qualidade.',
    credits: '500 créditos/mês',
    bullets: ['Histórico + filtros', 'Modelos Fast/Accurate', 'Rate limit padrão'],
    recommended: false
  },
  {
    code: 'pro_month',
    name: 'Pro',
    price: '$49',
    desc: 'O melhor custo-benefício para times.',
    credits: '2000 créditos/mês',
    bullets: ['Tudo do Starter', 'Modelo Premium', 'Maior throughput'],
    recommended: true
  },
  {
    code: 'enterprise_month',
    name: 'Enterprise',
    price: '$129',
    desc: 'Para operação com governança e escala.',
    credits: '8000 créditos/mês',
    bullets: ['Tudo do Pro', 'Auditoria avançada', 'Suporte prioritário'],
    recommended: false
  }
]

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-white">Planos e preços</h1>
          <p className="mt-3 text-base text-white/70">
            Assinatura recorrente via Stripe com upgrade/downgrade e portal do cliente.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <Card
              key={p.code}
              className={`relative p-6 ${
                p.recommended
                  ? 'shadow-[0_0_0_1px_rgba(255,255,255,.12),0_60px_140px_-90px_rgba(124,92,255,.70)]'
                  : ''
              }`}
            >
              {p.recommended ? (
                <div className="absolute right-4 top-4">
                  <Badge className="bg-[linear-gradient(135deg,var(--primary),var(--primary-2))] text-white shadow-none">
                    Recomendado
                  </Badge>
                </div>
              ) : null}
              <div className="text-sm font-medium text-white/90">{p.name}</div>
              <div className="mt-2 text-4xl font-semibold text-white">
                {p.price}
                <span className="text-sm font-medium text-white/55">/mês</span>
              </div>
              <div className="mt-2 text-sm text-white/65">{p.desc}</div>
              <div className="mt-4 text-sm text-white/70">{p.credits}</div>

              <ul className="mt-5 space-y-2 text-sm text-white/70">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[color:var(--primary)]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Button asChild className="w-full" variant={p.recommended ? 'primary' : 'secondary'}>
                  <Link href={`/auth?plan=${encodeURIComponent(p.code)}`}>Assinar</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/65">
          <div className="font-medium text-white/80">Como funciona a cobrança</div>
          <div className="mt-2">
            Você inicia o checkout, o Stripe cria/atualiza a assinatura e o app reflete o status via webhook. Você pode cancelar
            quando quiser no portal do cliente.
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

