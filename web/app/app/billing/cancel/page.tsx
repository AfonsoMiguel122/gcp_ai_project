'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { XCircle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function BillingCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-red-500/10 shadow-[inset_0_0_0_1px_rgba(239,68,68,.18)]">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[color:var(--text-primary)]">Checkout cancelado</div>
              <div className="mt-1 text-xs text-[color:var(--muted)]">Nada foi cobrado. Você pode tentar novamente quando quiser.</div>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Button asChild className="sm:w-56">
                  <Link href="/app/billing">Voltar ao billing</Link>
                </Button>
                <Button asChild variant="secondary" className="sm:w-56">
                  <Link href="/pricing">Ver preços</Link>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
