import { createClient } from '@/lib/supabase/server'
import type { IProfileRepository } from '@/lib/domain/repositories'
import type { Profile } from '@/lib/domain/types'
import { globalResilientExecutor } from '../resilience'

export class ProfileRepository implements IProfileRepository {
  async findById(id: string): Promise<Profile | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single()

      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }
      return data as Profile
    })
  }

  async findByEmail(email: string): Promise<Profile | null> {
    return globalResilientExecutor.execute(async () => {
      const supabase = await createClient()
      const { data, error } = await supabase.from('profiles').select('*').eq('email', email).single()

      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }
      return data as Profile
    })
  }

  async findAll(): Promise<Profile[]> {
    return globalResilientExecutor.execute(
      async () => {
        const supabase = await createClient()
        const { data, error } = await supabase.from('profiles').select('*').order('full_name')

        if (error) throw error
        return data as Profile[]
      },
      () => []
    )
  }

  async update(id: string, data: Partial<Profile>): Promise<Profile> {
    const supabase = await createClient()
    const { data: updated, error } = await supabase.from('profiles').update(data).eq('id', id).select().single()

    if (error) throw error
    return updated as Profile
  }
}
