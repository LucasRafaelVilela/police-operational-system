'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  AlertCircle,
  GitMerge,
  AlertTriangle,
  ServerCrash,
  Bell,
  FileText,
  Shield,
  Users,
} from 'lucide-react'
import type { UserRole } from '@/lib/domain/types'

interface DashboardNavProps {
  userRole: UserRole
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'operator', 'analyst', 'viewer'] },
  { href: '/dashboard/failures', label: 'Falhas', icon: AlertCircle, roles: ['admin', 'operator', 'analyst', 'viewer'] },
  { href: '/dashboard/conflicts', label: 'Conflitos', icon: GitMerge, roles: ['admin', 'operator', 'analyst', 'viewer'] },
  {
    href: '/dashboard/inconsistencies',
    label: 'Incoerências',
    icon: AlertTriangle,
    roles: ['admin', 'operator', 'analyst', 'viewer'],
  },
  {
    href: '/dashboard/interruptions',
    label: 'Interrupções',
    icon: ServerCrash,
    roles: ['admin', 'operator', 'analyst', 'viewer'],
  },
  { href: '/dashboard/notifications', label: 'Notificações', icon: Bell, roles: ['admin', 'operator', 'analyst', 'viewer'] },
  { href: '/dashboard/audit', label: 'Auditoria', icon: FileText, roles: ['admin'] },
  { href: '/dashboard/users', label: 'Usuários', icon: Users, roles: ['admin'] },
]

export function DashboardNav({ userRole }: DashboardNavProps) {
  const pathname = usePathname()

  const filteredItems = navItems.filter((item) => item.roles.includes(userRole))

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-slate-900">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800">
          <Shield className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-white">Sistema Policial</h1>
          <p className="text-xs text-slate-400">Detecção de Falhas</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {filteredItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg bg-slate-800 p-3">
          <p className="text-xs font-medium text-white">Perfil de Acesso</p>
          <p className="mt-1 text-xs text-slate-400 capitalize">{userRole}</p>
        </div>
      </div>
    </aside>
  )
}
