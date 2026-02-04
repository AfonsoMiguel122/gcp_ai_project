'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { z } from 'zod'
import { TopNav } from '@/components/layout/TopNav'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { api } from '@/lib/api'
import { getHttpErrorMessage } from '@/lib/httpError'
import { useAuthStore } from '@/stores/authStore'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

export default function AuthPage() {
  const router = useRouter()
  const search = useSearchParams()
  const plan = search.get('plan')

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const setSession = useAuthStore((s) => s.setSession)
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  async function submit() {
    setError(null)
    setLoading(true)
    try {
      const body = schema.parse({ email, password })
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const res = await api.post(url, body)
      const token = res.data?.token as string
      const user = res.data?.user
      if (!token || !user) throw new Error('INVALID_RESPONSE')
      setSession(token, user)
      if (plan) {
        router.push(`/app/billing?plan=${encodeURIComponent(plan)}`)
      } else {
        router.push('/app')
      }
    } catch (e: unknown) {
      setError(getHttpErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 md:grid-cols-2 md:items-center">
        <div>
          <div className="text-sm font-medium text-white/80">Acessar</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Entre no dashboard premium</h1>
          <p className="mt-3 text-base text-white/70">
            Auth com JWT e RBAC. Billing via Stripe. Playground de texto com histórico e limites.
          </p>
          <div className="mt-6 flex gap-2">
            <Button variant={mode === 'login' ? 'primary' : 'secondary'} onClick={() => setMode('login')}>
              Entrar
            </Button>
            <Button variant={mode === 'register' ? 'primary' : 'secondary'} onClick={() => setMode('register')}>
              Criar conta
            </Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="p-6">
            <div className="text-sm font-medium text-white/90">{mode === 'login' ? 'Login' : 'Cadastro'}</div>
            <div className="mt-5 space-y-3">
              <div>
                <div className="mb-1 text-xs text-white/55">E-mail</div>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com" />
              </div>
              <div>
                <div className="mb-1 text-xs text-white/55">Senha</div>
                <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" type="password" />
              </div>
              {error ? <div className="text-sm text-red-300">{error}</div> : null}
              <Button onClick={submit} disabled={loading} className="w-full">
                {loading ? 'Processando…' : mode === 'login' ? 'Entrar' : 'Criar conta'}
              </Button>
              <div className="text-xs text-white/45">
                Dica: para testar admin, promova um usuário via endpoint admin (com role ADMIN).
              </div>
            </div>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
