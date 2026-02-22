// Failure Repository Implementation with Supabase
// Implements IFailureRepository interface

import { createClient } from '@/lib/supabase/server'
import type { IFailureRepository, FailureFilters } from '@/lib/domain/repositories'
import type { Failure } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class FailureRepository implements IFailureRepository {
  async findAll(filters?: FailureFilters): Promise<Failure[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('failures').select('*').order('created_at', { ascending: false })

        if (filters?.severity) {
          query = query.eq('severity', filters.severity)
        }
        if (filters?.status) {
          query = query.eq('status', filters.status)
        }
        if (filters?.assignedTo) {
          query = query.eq('assigned_to', filters.assignedTo)
        }
        if (filters?.affectedSystem) {
          query = query.eq('affected_system', filters.affectedSystem)
        }
        if (filters?.startDate) {
          query = query.gte('detected_at', filters.startDate)
        }
        if (filters?.endDate) {
          query = query.lte('detected_at', filters.endDate)
        }

        const { data, error } = await query

        if (error) throw error
        return data as Failure[]
      },
      () => [] // Fallback: empty array
    )
  }

  async findById(id: string): Promise<Failure | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('failures').select('*').eq('id', id).single()

      if (error) {
        if (error.code === 'PGRST116') return null // Not found
        throw error
      }
      return data as Failure
    })
  }

  async create(failure: Omit<Failure, 'id' | 'created_at' | 'updated_at'>): Promise<Failure> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('failures').insert(failure).select().single()

    if (error) throw error
    return data as Failure
  }

  async update(id: string, data: Partial<Failure>): Promise<Failure> {
    const supabase = await createClient()
    const { data: updated, error } = await supabase
      .from('failures')
      .update(data)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return updated as Failure
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase.from('failures').delete().eq('id', id)

    if (error) throw error
  }

  async findBySeverity(severity: Failure['severity']): Promise<Failure[]> {
    return this.findAll({ severity })
  }

  async findByStatus(status: Failure['status']): Promise<Failure[]> {
    return this.findAll({ status })
  }

  async findCriticalOpen(): Promise<Failure[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase
          .from('failures')
          .select('*')
          .eq('severity', 'critical')
          .in('status', ['open', 'in_progress'])
          .order('detected_at', { ascending: false })

        if (error) throw error
        return data as Failure[]
      },
      () => [] // Fallback
    )
  }
}
