import { z } from 'zod'
import { prisma } from '../prisma'
import { requireAdmin } from '../plugins/auth'

const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN'])
})

export async function adminRoutes(app: import('fastify').FastifyInstance) {
  app.get('/api/admin/users', async (req, reply) => {
    requireAdmin(req)
    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: { id: true, email: true, role: true, createdAt: true }
    })
    return reply.send({ items: users })
  })

  app.patch('/api/admin/users/:id/role', async (req, reply) => {
    requireAdmin(req)
    const params = z.object({ id: z.string().min(1) }).parse(req.params)
    const body = updateRoleSchema.parse(req.body)
    const user = await prisma.user.update({ where: { id: params.id }, data: { role: body.role } })
    return reply.send({ user: { id: user.id, email: user.email, role: user.role } })
  })

  app.get('/api/admin/metrics', async (req, reply) => {
    requireAdmin(req)
    const usersTotal = await prisma.user.count({ where: { deletedAt: null } })
    const requests7d = await prisma.aiRequest.count({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
    })
    const activeSubs = await prisma.subscription.count({ where: { status: 'ACTIVE', deletedAt: null } })
    return reply.send({ usersTotal, requests7d, activeSubs })
  })

  app.get('/api/admin/logs', async (req, reply) => {
    requireAdmin(req)
    const items = await prisma.adminLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 })
    return reply.send({ items })
  })
}

