import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'

const testimonials = [
  {
    quote: '“A sensação é de ferramenta enterprise: rápida, previsível e com governança.”',
    name: 'Head de Growth',
    company: 'SaaS B2B'
  },
  {
    quote: '“Os limites por plano e o histórico reduzem o caos de prompts soltos no time.”',
    name: 'PM',
    company: 'Produto'
  }
]

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-2xl">
        <div className="text-sm font-medium text-white/80">Prova social</div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Feito para empresas sérias</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/65">
          Depoimentos ilustrativos para compor uma landing premium.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.quote}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
          >
            <Card className="p-6">
              <div className="text-sm leading-relaxed text-white/80">{t.quote}</div>
              <div className="mt-4 text-xs text-white/55">
                <span className="text-white/80">{t.name}</span> • {t.company}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

