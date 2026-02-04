import { z } from 'zod'
import { prisma } from '../prisma'
import { hashPassword, verifyPassword } from '../lib/password'
import { signAccessToken } from '../lib/jwt'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

function jti() {
  return `jti_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
}

export async function authRoutes(app: import('fastify').FastifyInstance) {
  app.post('/api/auth/register', async (req, reply) => {
    const body = registerSchema.parse(req.body)
    const existing = await prisma.user.findUnique({ where: { email: body.email } })
    if (existing && !existing.deletedAt) {
      return reply.status(409).send({ error: 'EMAIL_IN_USE' })
    }
    const passwordHash = await hashPassword(body.password)
    const user = await prisma.user.upsert({
      where: { email: body.email },
      update: { passwordHash, deletedAt: null },
      create: { email: body.email, passwordHash }
    })
    const token = signAccessToken({ sub: user.id, role: user.role, jti: jti() })
    return reply.send({
      token,
      user: { id: user.id, email: user.email, role: user.role }
    })
  })

  app.post('/api/auth/login', async (req, reply) => {
    const body = loginSchema.parse(req.body)
    const user = await prisma.user.findUnique({ where: { email: body.email } })
    if (!user || user.deletedAt) return reply.status(401).send({ error: 'INVALID_CREDENTIALS' })
    const ok = await verifyPassword(body.password, user.passwordHash)
    if (!ok) return reply.status(401).send({ error: 'INVALID_CREDENTIALS' })
    const token = signAccessToken({ sub: user.id, role: user.role, jti: jti() })
    return reply.send({ token, user: { id: user.id, email: user.email, role: user.role } })
  })

  app.get('/api/auth/me', async (req, reply) => {
    if (!req.auth) return reply.status(401).send({ error: 'UNAUTHORIZED' })
    const user = await prisma.user.findUnique({ where: { id: req.auth.sub } })
    if (!user || user.deletedAt) return reply.status(401).send({ error: 'UNAUTHORIZED' })
    return reply.send({ user: { id: user.id, email: user.email, role: user.role } })
  })
}

