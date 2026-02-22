import { createClient } from '@/lib/supabase/server'
import type { IAuditLogRepository, AuditLogFilters } from '@/lib/domain/repositories'
import type { AuditLog } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class AuditLogRepository implements IAuditLogRepository {
  async findAll(filters?: AuditLogFilters): Promise<AuditLog[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('audit_logs').select('*').order('created_at', { ascending: false })

        if (filters?.userId) query = query.eq('user_id', filters.userId)
        if (filters?.action) query = query.eq('action', filters.action)
        if (filters?.entityType) query = query.eq('entity_type', filters.entityType)
        if (filters?.startDate) query = query.gte('created_at', filters.startDate)
        if (filters?.endDate) query = query.lte('created_at', filters.endDate)

        const { data, error } = await query
        if (error) throw error
        return data as AuditLog[]
      },
      () => []
    )
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    return this.findAll({ userId })
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase
          .from('audit_logs')
          .select('*')
          .eq('entity_type', entityType)
          .eq('entity_id', entityId)
          .order('created_at', { ascending: false })

        if (error) throw error
        return data as AuditLog[]
      },
      () => []
    )
  }

  async create(log: Omit<AuditLog, 'id' | 'created_at'>): Promise<AuditLog> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('audit_logs').insert(log).select().single()
    if (error) throw error
    return data as AuditLog
  }
}
