import jwt from 'jsonwebtoken'
import { env } from '../config/env'

export type JwtClaims = {
  sub: string
  role: 'USER' | 'ADMIN'
  jti: string
}

export function signAccessToken(claims: JwtClaims): string {
  return jwt.sign(claims, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any })
}

export function verifyAccessToken(token: string): JwtClaims {
  return jwt.verify(token, env.JWT_SECRET) as JwtClaims
}
