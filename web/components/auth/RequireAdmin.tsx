'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/authStore'

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const hydrate = useAuthStore((s) => s.hydrate)
  const hydrated = useAuthStore((s) => s.hydrated)
  const token = useAuthStore((s) => s.token)
  const role = useAuthStore((s) => s.user?.role)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!hydrated) return
    if (!token) return router.replace('/auth')
    if (role !== 'ADMIN') return router.replace('/app')
  }, [hydrated, token, role, router])

  if (!hydrated) return <div className="min-h-[60vh] animate-pulse" />
  if (!token || role !== 'ADMIN') return null
  return <>{children}</>
}

