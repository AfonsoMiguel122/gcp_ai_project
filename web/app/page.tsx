'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Check, ChevronRight, Shield, Zap, Sparkles } from 'lucide-react'
import { AnimatedBackground } from '@/components/effects/AnimatedBackground'
import { TopNav } from '@/components/layout/TopNav'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { HowItWorks } from '@/components/marketing/HowItWorks'
import { ModelsSection } from '@/components/marketing/ModelsSection'
import { Testimonials } from '@/components/marketing/Testimonials'
import { Faq } from '@/components/marketing/Faq'

const logos = ['Arcadia', 'Nimbus', 'Kinetix', 'Northwind', 'Astral', 'Helios']

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="relative">
        <section className="relative overflow-hidden">
          <AnimatedBackground />
          <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 md:pb-28 md:pt-20">
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/6 px-3 py-1 text-xs text-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  UI futurista, premium e feita para empresas
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.05 }}
                  className="mt-5 text-4xl font-semibold tracking-tight text-white md:text-5xl"
                >
                  Texto de alta qualidade.
                  <span className="block bg-[linear-gradient(90deg,var(--primary),var(--primary-2))] bg-clip-text text-transparent">
                    Controle, billing e governança.
                  </span>
                </motion.h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                  Um playground de IA generativa de texto com histórico, limites por plano e painel admin — projetado para parecer
                  um produto caro e confiável.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg">
                    <Link href="/auth">
                      Começar agora <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="lg">
                    <Link href="/pricing">Ver preços</Link>
                  </Button>
                </div>
                <div className="mt-8 flex flex-wrap gap-2 text-sm text-white/60">
                  {['RBAC', 'Stripe', 'Histórico', 'Rate limit', 'Logs'].map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
              >
                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-white/90">Playground</div>
                      <div className="text-xs text-white/55">Geração de texto com qualidade premium</div>
                    </div>
                    <Badge className="bg-[linear-gradient(135deg,var(--primary),var(--primary-2))] text-white shadow-none">
                      Live demo
                    </Badge>
                  </div>
                  <div className="mt-4 rounded-xl bg-black/30 p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,.06)]">
                    <div className="text-xs text-white/55">Prompt</div>
                    <div className="mt-2 text-sm text-white/80">
                      Escreva um e-mail de follow-up profissional para um lead que não respondeu em 7 dias.
                    </div>
                    <div className="mt-4 text-xs text-white/55">Resposta</div>
                    <div className="mt-2 space-y-2 text-sm text-white/80">
                      <div className="h-3 w-5/6 rounded bg-white/10" />
                      <div className="h-3 w-4/6 rounded bg-white/10" />
                      <div className="h-3 w-3/6 rounded bg-white/10" />
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-white/55">
                      <Zap className="h-4 w-4 text-white/60" />
                      Streaming-ready • Logs • Créditos
                    </div>
                  </div>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="text-sm font-medium text-white/80">Usado por times sérios</div>
              <div className="text-xs text-white/55">Logos ilustrativos para composição de marketing</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {logos.map((l) => (
                <Badge key={l} className="bg-white/5 text-white/65">
                  {l}
                </Badge>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: 'Velocidade com consistência',
                desc: 'Templates, parâmetros e histórico para repetir o que funciona.'
              },
              {
                icon: Shield,
                title: 'Governança e RBAC',
                desc: 'Separação clara entre usuário e admin, com auditoria e rate limit.'
              },
              {
                icon: Check,
                title: 'Billing Stripe',
                desc: 'Checkout, portal do cliente e webhooks idempotentes.'
              }
            ].map((f) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <Card className="p-5 transition hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,.10),0_40px_80px_-60px_rgba(124,92,255,.35)]">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/6 shadow-[inset_0_0_0_1px_rgba(255,255,255,.10)]">
                      <f.icon className="h-4 w-4 text-white/80" />
                    </div>
                    <div className="text-sm font-semibold text-white/90">{f.title}</div>
                  </div>
                  <div className="mt-3 text-sm leading-relaxed text-white/65">{f.desc}</div>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="mt-8">
            <Button asChild variant="secondary">
              <Link href="/pricing">Ver planos</Link>
            </Button>
          </div>
        </section>

        <HowItWorks />
        <ModelsSection />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
