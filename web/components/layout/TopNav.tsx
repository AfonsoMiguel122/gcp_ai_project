"use client"

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Sparkles, ChevronRight, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/authStore'

export function TopNav() {
  const pathname = usePathname()
  const { scrollY } = useScroll()
  const blurPx = useTransform(scrollY, [0, 40], [10, 18])
  const backdrop = useTransform(blurPx, (v) => `blur(${v}px)`)
  const bg = useTransform(scrollY, [0, 40], ['rgba(12,18,36,0.22)', 'rgba(12,18,36,0.58)'])
  const border = useTransform(scrollY, [0, 40], ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.14)'])

  const token = useAuthStore((s) => s.token)
  const hydrate = useAuthStore((s) => s.hydrate)
  const clear = useAuthStore((s) => s.clear)

  React.useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-4 pt-4 pb-20">
      <motion.div
        style={{ backdropFilter: backdrop as unknown as string, WebkitBackdropFilter: backdrop as unknown as string, backgroundColor: bg as unknown as string, borderColor: border as unknown as string }}
        className="mx-auto max-w-6xl rounded-2xl border shadow-[0_0_0_1px_rgba(255,255,255,.06),0_22px_60px_-40px_rgba(0,0,0,.85),0_18px_50px_-30px_rgba(124,92,255,.25)]"
      >
        <div className="flex h-16 items-center justify-between px-4">
        <Link href="/" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,.10)]">
            <Sparkles className="h-4 w-4 text-white/80" />
          </span>
          <span className="text-sm font-semibold tracking-wide text-white/90">GenAI Text</span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/pricing"
            className={cn(
              'rounded-xl px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white',
              pathname === '/pricing' && 'bg-white/6 text-white'
            )}
          >
            Preços
          </Link>
          <Link
            href="/"
            className={cn(
              'rounded-xl px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white',
              pathname === '/' && 'bg-white/6 text-white'
            )}
          >
            Produto
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {token ? (
            <>
              <Button asChild variant="secondary" size="sm">
                <Link href="/app">
                  Dashboard <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clear()
                }}
                aria-label="Sair"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth">Entrar</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth">Começar</Link>
              </Button>
            </>
          )}
        </div>
        </div>
      </motion.div>
    </div>
  )
}
