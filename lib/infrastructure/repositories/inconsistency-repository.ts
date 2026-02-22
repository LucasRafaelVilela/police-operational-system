import { createClient } from '@/lib/supabase/server'
import type { IInconsistencyRepository, InconsistencyFilters } from '@/lib/domain/repositories'
import type { Inconsistency } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class InconsistencyRepository implements IInconsistencyRepository {
  async findAll(filters?: InconsistencyFilters): Promise<Inconsistency[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('inconsistencies').select('*').order('created_at', { ascending: false })

        if (filters?.type) query = query.eq('inconsistency_type', filters.type)
        if (filters?.status) query = query.eq('status', filters.status)
        if (filters?.assignedTo) query = query.eq('assigned_to', filters.assignedTo)
        if (filters?.processName) query = query.eq('process_name', filters.processName)
        if (filters?.startDate) query = query.gte('detected_at', filters.startDate)
        if (filters?.endDate) query = query.lte('detected_at', filters.endDate)

        const { data, error } = await query
        if (error) throw error
        return data as Inconsistency[]
      },
      () => []
    )
  }

  async findById(id: string): Promise<Inconsistency | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('inconsistencies').select('*').eq('id', id).single()
      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }
      return data as Inconsistency
    })
  }

  async create(inconsistency: Omit<Inconsistency, 'id' | 'created_at' | 'updated_at'>): Promise<Inconsistency> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('inconsistencies').insert(inconsistency).select().single()
    if (error) throw error
    return data as Inconsistency
  }

  async update(id: string, data: Partial<Inconsistency>): Promise<Inconsistency> {
    const supabase = await createClient()
    const { data: updated, error } = await supabase.from('inconsistencies').update(data).eq('id', id).select().single()
    if (error) throw error
    return updated as Inconsistency
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase.from('inconsistencies').delete().eq('id', id)
    if (error) throw error
  }

  async findByType(type: Inconsistency['inconsistency_type']): Promise<Inconsistency[]> {
    return this.findAll({ type })
  }

  async findDetected(): Promise<Inconsistency[]> {
    return this.findAll({ status: 'detected' })
  }
}
