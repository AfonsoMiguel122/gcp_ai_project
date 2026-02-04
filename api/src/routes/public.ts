import { prisma } from '../prisma'

export async function publicRoutes(app: import('fastify').FastifyInstance) {
  app.get('/api/public/plans', async () => {
    const plans = await prisma.plan.findMany({
      where: { active: true, deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { priceCents: 'asc' }],
      select: {
        code: true,
        name: true,
        interval: true,
        priceCents: true,
        currency: true,
        monthlyCredits: true,
        recommended: true
      }
    })
    return { items: plans }
  })

  app.get('/api/public/models', async () => {
    const models = await prisma.aiModel.findMany({
      where: { enabled: true, deletedAt: null },
      orderBy: [{ tier: 'asc' }, { name: 'asc' }],
      select: { code: true, name: true, tier: true }
    })
    return { items: models }
  })
}

