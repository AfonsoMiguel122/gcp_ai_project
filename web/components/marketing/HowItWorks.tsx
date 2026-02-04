import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'

const steps = [
  {
    n: '01',
    title: 'Escreva o objetivo',
    desc: 'Prompt claro + parâmetros (tom, idioma e tamanho).'
  },
  {
    n: '02',
    title: 'Gere e refine',
    desc: 'Resultado pronto para copiar, iterar e padronizar.'
  },
  {
    n: '03',
    title: 'Governança e escala',
    desc: 'Histórico, créditos por plano, RBAC e auditoria.'
  }
]

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-2xl">
        <div className="text-sm font-medium text-white/80">Como funciona</div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Do prompt ao produto, sem fricção</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/65">
          Um fluxo direto, com microinterações e feedback visual — projetado para parecer premium.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
          >
            <Card className="p-5">
              <div className="text-xs font-medium text-white/40">{s.n}</div>
              <div className="mt-2 text-sm font-semibold text-white/90">{s.title}</div>
              <div className="mt-2 text-sm text-white/65">{s.desc}</div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

