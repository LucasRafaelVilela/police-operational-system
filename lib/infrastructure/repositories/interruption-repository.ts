import { createClient } from '@/lib/supabase/server'
import type { IInterruptionRepository, InterruptionFilters } from '@/lib/domain/repositories'
import type { Interruption } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class InterruptionRepository implements IInterruptionRepository {
  async findAll(filters?: InterruptionFilters): Promise<Interruption[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('interruptions').select('*').order('started_at', { ascending: false })

        if (filters?.status) query = query.eq('status', filters.status)
        if (filters?.affectedService) query = query.eq('affected_service', filters.affectedService)
        if (filters?.startDate) query = query.gte('started_at', filters.startDate)
        if (filters?.endDate) query = query.lte('started_at', filters.endDate)

        const { data, error } = await query
        if (error) throw error
        return data as Interruption[]
      },
      () => []
    )
  }

  async findById(id: string): Promise<Interruption | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('interruptions').select('*').eq('id', id).single()
      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }
      return data as Interruption
    })
  }

  async create(interruption: Omit<Interruption, 'id' | 'created_at' | 'updated_at'>): Promise<Interruption> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('interruptions').insert(interruption).select().single()
    if (error) throw error
    return data as Interruption
  }

  async update(id: string, data: Partial<Interruption>): Promise<Interruption> {
    const supabase = await createClient()
    const { data: updated, error } = await supabase.from('interruptions').update(data).eq('id', id).select().single()
    if (error) throw error
    return updated as Interruption
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase.from('interruptions').delete().eq('id', id)
    if (error) throw error
  }

  async findActive(): Promise<Interruption[]> {
    return this.findAll({ status: 'active' })
  }
}
