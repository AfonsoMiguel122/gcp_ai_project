import type { FastifyPluginAsync } from 'fastify'
import { verifyAccessToken, type JwtClaims } from '../lib/jwt'

declare module 'fastify' {
  interface FastifyRequest {
    auth?: JwtClaims
  }
}

export const authPlugin: FastifyPluginAsync = async (app) => {
  app.decorateRequest('auth', undefined)
}

export function addAuthHook(app: import('fastify').FastifyInstance) {
  app.decorateRequest('auth', undefined)
  app.addHook('preHandler', async (req) => {
    const header = req.headers.authorization
    if (!header) return
    const value = Array.isArray(header) ? header[0] : header
    if (!value) return
    const [kind, token] = value.split(' ')
    if (kind !== 'Bearer' || !token) return
    try {
      req.auth = verifyAccessToken(token)
    } catch {
      req.auth = undefined
    }
  })
}

export function requireAuth(req: { auth?: JwtClaims }) {
  if (!req.auth) {
    const err = new Error('UNAUTHORIZED')
    ;(err as any).statusCode = 401
    throw err
  }
}

export function requireAdmin(req: { auth?: JwtClaims }) {
  requireAuth(req)
  if (req.auth?.role !== 'ADMIN') {
    const err = new Error('FORBIDDEN')
    ;(err as any).statusCode = 403
    throw err
  }
}
