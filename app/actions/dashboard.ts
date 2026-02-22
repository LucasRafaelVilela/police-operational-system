'use server'

import { createClient } from '@/lib/supabase/server'
import { getGetDashboardStatsUseCase, getGetCriticalFailuresUseCase } from '@/lib/infrastructure/di-container'
import { getFailureRepository, getStatisticsRepository } from '@/lib/infrastructure/di-container'
import type { DashboardStats, Failure } from '@/lib/domain/types'

export async function getDashboardStats(): Promise<DashboardStats> {
  const useCase = getGetDashboardStatsUseCase()
  return useCase.execute()
}

export async function getCriticalFailures(): Promise<Failure[]> {
  const useCase = getGetCriticalFailuresUseCase()
  return useCase.execute()
}

export async function getRecentFailures(limit: number = 10): Promise<Failure[]> {
  const repo = getFailureRepository()
  const failures = await repo.findAll()
  return failures.slice(0, limit)
}

export async function getFailuresTrendData(days: number = 30) {
  const repo = getStatisticsRepository()
  return repo.getFailuresTrend(days)
}

export async function getConflictsTrendData(days: number = 30) {
  const repo = getStatisticsRepository()
  return repo.getConflictsTrend(days)
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return profile
}
