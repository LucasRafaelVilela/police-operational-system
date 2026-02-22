import { createClient } from '@/lib/supabase/server'
import type { INotificationRepository } from '@/lib/domain/repositories'
import type { Notification } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class NotificationRepository implements INotificationRepository {
  async findByUserId(userId: string, unreadOnly?: boolean): Promise<Notification[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        let query = supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false })

        if (unreadOnly) {
          query = query.eq('read', false)
        }

        const { data, error } = await query
        if (error) throw error
        return data as Notification[]
      },
      () => []
    )
  }

  async create(notification: Omit<Notification, 'id' | 'created_at'>): Promise<Notification> {
    const supabase = await createClient()
    const { data, error } = await supabase.from('notifications').insert(notification).select().single()
    if (error) throw error
    return data as Notification
  }

  async markAsRead(id: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase.from('notifications').update({ read: true, read_at: new Date().toISOString() }).eq('id', id)
    if (error) throw error
  }

  async markAllAsRead(userId: string): Promise<void> {
    const supabase = await createClient()
    const { error } = await supabase
      .from('notifications')
      .update({ read: true, read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('read', false)
    if (error) throw error
  }

  async deleteOld(daysOld: number): Promise<void> {
    const supabase = await createClient()
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)

    const { error } = await supabase.from('notifications').delete().lt('created_at', cutoffDate.toISOString())
    if (error) throw error
  }
}
