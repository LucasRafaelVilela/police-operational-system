import { createClient } from '@/lib/supabase/server'
import type { IStatisticsRepository, TrendData } from '@/lib/domain/repositories'
import type { DashboardStats } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class StatisticsRepository implements IStatisticsRepository {
  async getDashboardStats(): Promise<DashboardStats> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase.rpc('get_dashboard_stats')

        if (error) throw error
        return data as DashboardStats
      },
      () => ({
        total_failures: 0,
        critical_failures: 0,
        total_conflicts: 0,
        pending_conflicts: 0,
        total_inconsistencies: 0,
        detected_inconsistencies: 0,
        total_interruptions: 0,
        active_interruptions: 0,
        avg_resolution_time_hours: 0,
        failures_by_severity: { critical: 0, high: 0, medium: 0, low: 0 },
        failures_by_status: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
      })
    )
  }

  async getFailuresTrend(days: number): Promise<TrendData[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase.rpc('get_failures_trend', { days_count: days })

        if (error) throw error
        return data as TrendData[]
      },
      () => []
    )
  }

  async getConflictsTrend(days: number): Promise<TrendData[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase.rpc('get_conflicts_trend', { days_count: days })

        if (error) throw error
        return data as TrendData[]
      },
      () => []
    )
  }
}
