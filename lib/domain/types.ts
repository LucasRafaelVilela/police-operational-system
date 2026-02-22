// Domain Types - Core Business Entities
// Following DDD principles with strong typing

export type UserRole = 'admin' | 'operator' | 'analyst' | 'viewer'

export type FailureSeverity = 'critical' | 'high' | 'medium' | 'low'
export type FailureStatus = 'open' | 'in_progress' | 'resolved' | 'closed'

export type ConflictType = 'duplicate' | 'inconsistent' | 'missing' | 'invalid'
export type ConflictStatus = 'pending' | 'investigating' | 'resolved'

export type InconsistencyType = 'process' | 'data' | 'workflow' | 'system'
export type InconsistencyStatus = 'detected' | 'analyzing' | 'fixed' | 'ignored'

export type InterruptionStatus = 'active' | 'resolved' | 'scheduled'

export type NotificationType = 'failure' | 'conflict' | 'inconsistency' | 'interruption' | 'system'
export type NotificationPriority = 'urgent' | 'high' | 'normal' | 'low'

// Profile Entity
export interface Profile {
  id: string
  full_name: string | null
  badge_number: string | null
  department: string | null
  role: UserRole
  phone: string | null
  email: string
  created_at: string
  updated_at: string
}

// Failure Entity
export interface Failure {
  id: string
  title: string
  description: string
  severity: FailureSeverity
  status: FailureStatus
  detected_at: string
  resolved_at: string | null
  affected_system: string
  affected_records: number
  error_code: string | null
  stack_trace: string | null
  resolution_notes: string | null
  assigned_to: string | null
  created_by: string
  created_at: string
  updated_at: string
}

// Conflict Entity
export interface Conflict {
  id: string
  title: string
  description: string
  conflict_type: ConflictType
  status: ConflictStatus
  detected_at: string
  resolved_at: string | null
  source_system: string
  target_system: string
  conflicting_data: Record<string, any>
  resolution_strategy: string | null
  assigned_to: string | null
  created_by: string
  created_at: string
  updated_at: string
}

// Inconsistency Entity
export interface Inconsistency {
  id: string
  title: string
  description: string
  inconsistency_type: InconsistencyType
  status: InconsistencyStatus
  detected_at: string
  fixed_at: string | null
  process_name: string
  expected_value: string | null
  actual_value: string | null
  deviation_percentage: number | null
  impact_assessment: string | null
  assigned_to: string | null
  created_by: string
  created_at: string
  updated_at: string
}

// Interruption Entity
export interface Interruption {
  id: string
  title: string
  description: string
  status: InterruptionStatus
  started_at: string
  ended_at: string | null
  duration_minutes: number | null
  affected_service: string
  affected_users_count: number
  root_cause: string | null
  prevention_measures: string | null
  created_by: string
  created_at: string
  updated_at: string
}

// Notification Entity
export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: NotificationType
  priority: NotificationPriority
  related_entity_id: string | null
  related_entity_type: string | null
  read: boolean
  read_at: string | null
  created_at: string
}

// Audit Log Entity
export interface AuditLog {
  id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string
  old_data: Record<string, any> | null
  new_data: Record<string, any> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

// Dashboard Statistics
export interface DashboardStats {
  total_failures: number
  critical_failures: number
  total_conflicts: number
  pending_conflicts: number
  total_inconsistencies: number
  detected_inconsistencies: number
  total_interruptions: number
  active_interruptions: number
  avg_resolution_time_hours: number
  failures_by_severity: Record<FailureSeverity, number>
  failures_by_status: Record<FailureStatus, number>
}
