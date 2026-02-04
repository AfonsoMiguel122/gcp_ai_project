'use client'

import * as Accordion from '@radix-ui/react-accordion'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

const items = [
  {
    q: 'Como funciona a cobrança?',
    a: 'Você escolhe um plano, paga via Stripe e o acesso/limites são aplicados automaticamente via webhook.'
  },
  {
    q: 'Posso cancelar quando quiser?',
    a: 'Sim. O portal do Stripe permite cancelar ou alterar o plano com transparência.'
  },
  {
    q: 'Quais dados ficam registrados?',
    a: 'O app registra histórico e uso (tokens/créditos) para governança. Em produção, você pode ajustar retenção e anonimização.'
  }
]

export function Faq() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-2xl">
        <div className="text-sm font-medium text-white/80">FAQ</div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Perguntas frequentes</h2>
      </div>

      <div className="mt-8 max-w-3xl">
        <Accordion.Root type="single" collapsible className="space-y-2">
          {items.map((it) => (
            <Accordion.Item
              key={it.q}
              value={it.q}
              className="rounded-2xl bg-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"
            >
              <Accordion.Header>
                <Accordion.Trigger
                  className={cn(
                    'group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-white/85'
                  )}
                >
                  <span>{it.q}</span>
                  <ChevronDown className="h-4 w-4 text-white/50 transition group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content asChild>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.25 }}
                  className="px-5 pb-4 text-sm text-white/65"
                >
                  {it.a}
                </motion.div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  )
}

