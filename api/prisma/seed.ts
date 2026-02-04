import dotenv from 'dotenv'
import { PrismaClient, type AIModelTier, type PlanInterval } from '@prisma/client'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const prisma = new PrismaClient()

function normalizeStripePriceId(value: string | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (!trimmed.startsWith('price_')) return null
  return trimmed
}

async function main() {
  const plans: Array<{
    code: string
    name: string
    interval: PlanInterval
    priceCents: number
    currency: string
    monthlyCredits: number
    recommended?: boolean
    stripePriceId?: string | null
    sortOrder: number
  }> = [
    {
      code: 'starter_month',
      name: 'Starter',
      interval: 'MONTH',
      priceCents: 1900,
      currency: 'usd',
      monthlyCredits: 500,
      stripePriceId: normalizeStripePriceId(process.env.STRIPE_PRICE_STARTER_MONTH),
      sortOrder: 10
    },
    {
      code: 'pro_month',
      name: 'Pro',
      interval: 'MONTH',
      priceCents: 4900,
      currency: 'usd',
      monthlyCredits: 2000,
      recommended: true,
      stripePriceId: normalizeStripePriceId(process.env.STRIPE_PRICE_PRO_MONTH),
      sortOrder: 20
    },
    {
      code: 'enterprise_month',
      name: 'Enterprise',
      interval: 'MONTH',
      priceCents: 12900,
      currency: 'usd',
      monthlyCredits: 8000,
      stripePriceId: normalizeStripePriceId(process.env.STRIPE_PRICE_ENTERPRISE_MONTH),
      sortOrder: 30
    }
  ]

  for (const p of plans) {
    await prisma.plan.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        interval: p.interval,
        priceCents: p.priceCents,
        currency: p.currency,
        monthlyCredits: p.monthlyCredits,
        stripePriceId: p.stripePriceId ?? undefined,
        recommended: p.recommended ?? false,
        sortOrder: p.sortOrder,
        active: true
      },
      create: {
        code: p.code,
        name: p.name,
        interval: p.interval,
        priceCents: p.priceCents,
        currency: p.currency,
        monthlyCredits: p.monthlyCredits,
        stripePriceId: p.stripePriceId ?? undefined,
        recommended: p.recommended ?? false,
        sortOrder: p.sortOrder,
        active: true
      }
    })
  }

  const models: Array<{ code: string; name: string; tier: AIModelTier; enabled?: boolean }> = [
    { code: 'fast', name: 'Fast', tier: 'FAST', enabled: true },
    { code: 'accurate', name: 'Accurate', tier: 'ACCURATE', enabled: true },
    { code: 'premium', name: 'Premium', tier: 'PREMIUM', enabled: true }
  ]

  for (const m of models) {
    await prisma.aiModel.upsert({
      where: { code: m.code },
      update: { name: m.name, tier: m.tier, enabled: m.enabled ?? true },
      create: { code: m.code, name: m.name, tier: m.tier, enabled: m.enabled ?? true }
    })
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect()
  })
