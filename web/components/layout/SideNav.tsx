'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, History, CreditCard, Shield, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/authStore'

type IconType = React.ComponentType<{ className?: string }>

function NavItem({ href, icon: Icon, label }: { href: string; icon: IconType; label: string }) {
  const pathname = usePathname()
  const active = pathname === href
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition',
        active
          ? 'bg-white/8 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.10)]'
          : 'text-white/70 hover:bg-white/5 hover:text-white'
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </Link>
  )
}

export function SideNav({ mode }: { mode: 'user' | 'admin' }) {
  const role = useAuthStore((s) => s.user?.role)
  return (
    <aside className="w-full border-b border-white/5 bg-black/10 px-4 py-4 md:h-[calc(100vh-4rem)] md:w-64 md:border-b-0 md:border-r md:px-4">
      <div className="flex flex-col gap-2">
        {mode === 'user' ? (
          <>
            <NavItem href="/app" icon={LayoutDashboard} label="Overview" />
            <NavItem href="/app/chat" icon={MessageSquare} label="Chat" />
            <NavItem href="/app/history" icon={History} label="Histórico" />
            <NavItem href="/app/billing" icon={CreditCard} label="Billing" />
            {role === 'ADMIN' ? <NavItem href="/admin" icon={Shield} label="Admin" /> : null}
          </>
        ) : (
          <>
            <NavItem href="/admin" icon={Shield} label="Métricas" />
            <NavItem href="/admin/users" icon={LayoutDashboard} label="Usuários" />
          </>
        )}
      </div>
    </aside>
  )
}
