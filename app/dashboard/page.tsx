import { getDashboardStats, getCriticalFailures, getFailuresTrendData } from '@/app/actions/dashboard'
import { StatCard } from '@/components/dashboard/stat-card'
import { FailuresChart } from '@/components/dashboard/failures-chart'
import { SeverityBreakdown } from '@/components/dashboard/severity-breakdown'
import { CriticalFailuresList } from '@/components/dashboard/critical-failures-list'
import { AlertCircle, GitMerge, AlertTriangle, ServerCrash, Clock, TrendingUp } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [stats, criticalFailures, failuresTrend] = await Promise.all([
    getDashboardStats(),
    getCriticalFailures(),
    getFailuresTrendData(30),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard de Operações</h1>
        <p className="text-slate-500">Visão geral do sistema em tempo real</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total de Falhas"
          value={stats.total_failures}
          description={`${stats.critical_failures} críticas`}
          icon={AlertCircle}
          variant={stats.critical_failures > 0 ? 'critical' : 'default'}
        />
        <StatCard
          title="Conflitos de Dados"
          value={stats.total_conflicts}
          description={`${stats.pending_conflicts} pendentes`}
          icon={GitMerge}
          variant={stats.pending_conflicts > 5 ? 'warning' : 'default'}
        />
        <StatCard
          title="Incoerências"
          value={stats.total_inconsistencies}
          description={`${stats.detected_inconsistencies} detectadas`}
          icon={AlertTriangle}
          variant={stats.detected_inconsistencies > 10 ? 'warning' : 'default'}
        />
        <StatCard
          title="Interrupções"
          value={stats.total_interruptions}
          description={`${stats.active_interruptions} ativas`}
          icon={ServerCrash}
          variant={stats.active_interruptions > 0 ? 'critical' : 'success'}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          title="Tempo Médio de Resolução"
          value={`${stats.avg_resolution_time_hours.toFixed(1)}h`}
          description="Média de todas as falhas resolvidas"
          icon={Clock}
          variant="default"
        />
        <StatCard
          title="Taxa de Resolução"
          value="87%"
          description="Falhas resolvidas nos últimos 30 dias"
          icon={TrendingUp}
          variant="success"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <FailuresChart data={failuresTrend} />
        <SeverityBreakdown data={stats.failures_by_severity} />
      </div>

      {/* Critical Failures */}
      <CriticalFailuresList failures={criticalFailures} />
    </div>
  )
}
