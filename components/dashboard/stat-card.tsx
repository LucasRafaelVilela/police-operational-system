import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  variant?: 'default' | 'critical' | 'warning' | 'success'
}

export function StatCard({ title, value, description, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  const variants = {
    default: 'border-slate-200',
    critical: 'border-red-200 bg-red-50/50',
    warning: 'border-amber-200 bg-amber-50/50',
    success: 'border-green-200 bg-green-50/50',
  }

  const iconVariants = {
    default: 'text-slate-600',
    critical: 'text-red-600',
    warning: 'text-amber-600',
    success: 'text-green-600',
  }

  return (
    <Card className={cn('border-2', variants[variant])}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        <Icon className={cn('h-5 w-5', iconVariants[variant])} />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-900">{value}</div>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        {trend && (
          <div className={cn('mt-2 flex items-center text-xs', trend.isPositive ? 'text-green-600' : 'text-red-600')}>
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span className="ml-1">{Math.abs(trend.value)}%</span>
            <span className="ml-1 text-slate-500">vs. último período</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
