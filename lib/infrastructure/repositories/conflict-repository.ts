import { createClient } from '@/lib/supabase/server'
import type { IConflictRepository, ConflictFilters } from '@/lib/domain/repositories'
import type { Conflict } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class ConflictRepository implements IConflictRepository {
  async findAll(filters?: ConflictFilters): Promise<Conflict[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('conflicts').select('*').order('created_at', { ascending: false })

        if (filters?.type) query = query.eq('conflict_type', filters.type)
        if (filters?.status) query = query.eq('status', filters.status)
        if (filters?.assignedTo) query = query.eq('assigned_to', filters.assignedTo)
        if (filters?.sourceSystem) query = query.eq('source_system', filters.sourceSystem)
        if (filters?.startDate) query = query.gte('detected_at', filters.startDate)
        if (filters?.endDate) query = query.lte('detected_at', filters.endDate)

        const { data, error } = await query
        if (error) throw error
        return data as Conflict[]
      },
      () => []
    )
  }

  async findById(id: string): Promise<Conflict | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('conflicts').select('*').eq('id', id).single()
      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }
      return data as Conflict
    })
  }

  async create(conflict: Omit<Conflict, 'id' | 'created_at' | 'updated_at'>): Promise<Conflict> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('conflicts').insert(conflict).select().single()
    if (error) throw error
    return data as Conflict
  }

  async update(id: string, data: Partial<Conflict>): Promise<Conflict> {
    const supabase = await createClient()
    const { data: updated, error } = await supabase.from('conflicts').update(data).eq('id', id).select().single()
    if (error) throw error
    return updated as Conflict
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase.from('conflicts').delete().eq('id', id)
    if (error) throw error
  }

  async findByType(type: Conflict['conflict_type']): Promise<Conflict[]> {
    return this.findAll({ type })
  }

  async findPending(): Promise<Conflict[]> {
    return this.findAll({ status: 'pending' })
  }
}
