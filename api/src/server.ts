import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import rawBody from 'fastify-raw-body'
import { env } from './config/env'
import { addAuthHook } from './plugins/auth'
import { authRoutes } from './routes/auth'
import { aiRoutes } from './routes/ai'
import { billingRoutes } from './routes/billing'
import { adminRoutes } from './routes/admin'
import { publicRoutes } from './routes/public'
import { devRoutes } from './routes/dev'
import { chatRoutes } from './routes/chat'

export function buildServer() {
  const app = Fastify({ logger: true })

  app.setErrorHandler(async (err, req, reply) => {
    const status = (err as any).statusCode
    if (typeof status === 'number') return reply.status(status).send({ error: (err as any).message })
    req.log.error({ err }, 'unhandled_error')
    return reply.status(500).send({ error: 'INTERNAL_ERROR' })
  })

  app.register(cors, {
    origin: env.APP_ORIGIN,
    credentials: true
  })

  app.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute'
  })

  app.register(rawBody, {
    field: 'rawBody',
    global: false,
    encoding: false,
    runFirst: true
  })

  addAuthHook(app)

  app.get('/api/health', async () => ({ ok: true }))

  app.register(publicRoutes)

  app.register(authRoutes)
  app.register(aiRoutes)
  app.register(chatRoutes)
  app.register(billingRoutes)
  app.register(adminRoutes)
  app.register(devRoutes)

  return app
}
