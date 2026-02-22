'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCreateFailureUseCase, getUpdateFailureUseCase, getGetFailuresUseCase } from '@/lib/infrastructure/di-container'
import type { CreateFailureDTO, UpdateFailureDTO } from '@/lib/application/dtos'
import type { Failure } from '@/lib/domain/types'

export async function getFailures(filters?: any): Promise<Failure[]> {
  const useCase = getGetFailuresUseCase()
  return useCase.execute(filters)
}

export async function getFailureById(id: string): Promise<Failure | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('failures').select('*').eq('id', id).single()
  
  if (error) return null
  return data as Failure
}

export async function createFailure(dto: CreateFailureDTO) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: 'Unauthorized' }
  }

  const useCase = getCreateFailureUseCase()
  const result = await useCase.execute(dto, user.id)

  if (result.success) {
    revalidatePath('/dashboard/failures')
    revalidatePath('/dashboard')
  }

  return result
}

export async function updateFailure(id: string, dto: UpdateFailureDTO) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: 'Unauthorized' }
  }

  const useCase = getUpdateFailureUseCase()
  const result = await useCase.execute(id, dto, user.id)

  if (result.success) {
    revalidatePath('/dashboard/failures')
    revalidatePath(`/dashboard/failures/${id}`)
    revalidatePath('/dashboard')
  }

  return result
}

export async function deleteFailure(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: 'Unauthorized' }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  
  if (profile?.role !== 'admin') {
    return { success: false, error: 'Only admins can delete failures' }
  }

  const { error } = await supabase.from('failures').delete().eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/dashboard/failures')
  revalidatePath('/dashboard')

  return { success: true }
}
