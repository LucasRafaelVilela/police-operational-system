// DTOs (Data Transfer Objects) - Application Layer
// Input/Output contracts for use cases

import type {
  FailureSeverity,
  FailureStatus,
  ConflictType,
  ConflictStatus,
  InconsistencyType,
  InconsistencyStatus,
  InterruptionStatus,
  NotificationType,
  NotificationPriority,
} from '@/lib/domain/types'

// Failure DTOs
export interface CreateFailureDTO {
  title: string
  description: string
  severity: FailureSeverity
  detected_at: string
  affected_system: string
  affected_records: number
  error_code?: string
  stack_trace?: string
  assigned_to?: string
}

export interface UpdateFailureDTO {
  title?: string
  description?: string
  severity?: FailureSeverity
  status?: FailureStatus
  resolved_at?: string
  resolution_notes?: string
  assigned_to?: string
}

// Conflict DTOs
export interface CreateConflictDTO {
  title: string
  description: string
  conflict_type: ConflictType
  detected_at: string
  source_system: string
  target_system: string
  conflicting_data: Record<string, any>
  assigned_to?: string
}

export interface UpdateConflictDTO {
  title?: string
  description?: string
  status?: ConflictStatus
  resolved_at?: string
  resolution_strategy?: string
  assigned_to?: string
}

// Inconsistency DTOs
export interface CreateInconsistencyDTO {
  title: string
  description: string
  inconsistency_type: InconsistencyType
  detected_at: string
  process_name: string
  expected_value?: string
  actual_value?: string
  deviation_percentage?: number
  impact_assessment?: string
  assigned_to?: string
}

export interface UpdateInconsistencyDTO {
  title?: string
  description?: string
  status?: InconsistencyStatus
  fixed_at?: string
  impact_assessment?: string
  assigned_to?: string
}

// Interruption DTOs
export interface CreateInterruptionDTO {
  title: string
  description: string
  started_at: string
  affected_service: string
  affected_users_count: number
}

export interface UpdateInterruptionDTO {
  title?: string
  description?: string
  status?: InterruptionStatus
  ended_at?: string
  duration_minutes?: number
  root_cause?: string
  prevention_measures?: string
}

// Notification DTOs
export interface CreateNotificationDTO {
  user_id: string
  title: string
  message: string
  type: NotificationType
  priority: NotificationPriority
  related_entity_id?: string
  related_entity_type?: string
}

// Audit Log DTOs
export interface CreateAuditLogDTO {
  user_id: string
  action: string
  entity_type: string
  entity_id: string
  old_data?: Record<string, any>
  new_data?: Record<string, any>
  ip_address?: string
  user_agent?: string
}

// Response DTOs
export interface OperationResult<T> {
  success: boolean
  data?: T
  error?: string
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// Query DTOs
export interface QueryOptions {
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
