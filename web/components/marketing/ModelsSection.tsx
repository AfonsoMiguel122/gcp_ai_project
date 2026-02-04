import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

const models = [
  { name: 'Fast', badge: 'Fast', desc: 'Baixa latência para rascunhos e variações rápidas.' },
  { name: 'Accurate', badge: 'Accurate', desc: 'Melhor consistência para textos estruturados e técnicos.' },
  { name: 'Premium', badge: 'Premium', desc: 'Qualidade máxima, ideal para peças finais e tom de marca.' }
]

export function ModelsSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="text-sm font-medium text-white/80">Modelos</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Escolha o perfil certo</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            Badges claros (Fast / Accurate / Premium) para ajudar times a decidir sem fricção.
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/auth">Experimentar</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {models.map((m, i) => (
          <motion.div
            key={m.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
          >
            <Card className="group p-5 transition hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,.10),0_40px_80px_-60px_rgba(124,92,255,.35)]">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-white/90">{m.name}</div>
                <Badge className="bg-white/7 text-white/75 group-hover:bg-white/10">{m.badge}</Badge>
              </div>
              <div className="mt-3 text-sm text-white/65">{m.desc}</div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

