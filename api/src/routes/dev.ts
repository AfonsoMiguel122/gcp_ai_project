import { z } from 'zod'
import { prisma } from '../prisma'

const schema = z.object({
  email: z.string().email()
})

export async function devRoutes(app: import('fastify').FastifyInstance) {
  app.get('/api/dev/debug-auth', async (req, reply) => {
    if (process.env.NODE_ENV !== 'development') return reply.status(404).send({ error: 'NOT_FOUND' })
    return reply.send({ authorization: req.headers.authorization ?? null, auth: (req as any).auth ?? null })
  })

  app.post('/api/dev/make-admin', async (req, reply) => {
    if (process.env.NODE_ENV !== 'development') return reply.status(404).send({ error: 'NOT_FOUND' })
    const body = schema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: body.email } })
    if (!user || user.deletedAt) return reply.status(404).send({ error: 'USER_NOT_FOUND' })
    const updated = await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } })
    return reply.send({ user: { id: updated.id, email: updated.email, role: updated.role } })
  })
}
