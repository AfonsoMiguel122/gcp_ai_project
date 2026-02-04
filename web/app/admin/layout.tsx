import { RequireAdmin } from '@/components/auth/RequireAdmin'
import { SideNav } from '@/components/layout/SideNav'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <div className="min-h-screen">
        <div className="sticky top-0 z-30 border-b border-white/5 bg-black/20 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
            <div className="text-sm font-semibold text-white/90">Admin</div>
            <div className="text-xs text-white/55">Enterprise-grade • Logs • RBAC</div>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col md:flex-row">
          <SideNav mode="admin" />
          <div className="flex-1 px-4 py-6">{children}</div>
        </div>
      </div>
    </RequireAdmin>
  )
}

