// Repository Interfaces - Abstract data access following Repository Pattern
// These are contracts that infrastructure layer must implement

import type {
  Failure,
  Conflict,
  Inconsistency,
  Interruption,
  Notification,
  AuditLog,
  Profile,
  DashboardStats,
} from './types'

export interface IFailureRepository {
  findAll(filters?: FailureFilters): Promise<Failure[]>
  findById(id: string): Promise<Failure | null>
  create(failure: Omit<Failure, 'id' | 'created_at' | 'updated_at'>): Promise<Failure>
  update(id: string, data: Partial<Failure>): Promise<Failure>
  delete(id: string): Promise<void>
  findBySeverity(severity: Failure['severity']): Promise<Failure[]>
  findByStatus(status: Failure['status']): Promise<Failure[]>
  findCriticalOpen(): Promise<Failure[]>
}

export interface IConflictRepository {
  findAll(filters?: ConflictFilters): Promise<Conflict[]>
  findById(id: string): Promise<Conflict | null>
  create(conflict: Omit<Conflict, 'id' | 'created_at' | 'updated_at'>): Promise<Conflict>
  update(id: string, data: Partial<Conflict>): Promise<Conflict>
  delete(id: string): Promise<void>
  findByType(type: Conflict['conflict_type']): Promise<Conflict[]>
  findPending(): Promise<Conflict[]>
}

export interface IInconsistencyRepository {
  findAll(filters?: InconsistencyFilters): Promise<Inconsistency[]>
  findById(id: string): Promise<Inconsistency | null>
  create(inconsistency: Omit<Inconsistency, 'id' | 'created_at' | 'updated_at'>): Promise<Inconsistency>
  update(id: string, data: Partial<Inconsistency>): Promise<Inconsistency>
  delete(id: string): Promise<void>
  findByType(type: Inconsistency['inconsistency_type']): Promise<Inconsistency[]>
  findDetected(): Promise<Inconsistency[]>
}

export interface IInterruptionRepository {
  findAll(filters?: InterruptionFilters): Promise<Interruption[]>
  findById(id: string): Promise<Interruption | null>
  create(interruption: Omit<Interruption, 'id' | 'created_at' | 'updated_at'>): Promise<Interruption>
  update(id: string, data: Partial<Interruption>): Promise<Interruption>
  delete(id: string): Promise<void>
  findActive(): Promise<Interruption[]>
}

export interface INotificationRepository {
  findByUserId(userId: string, unreadOnly?: boolean): Promise<Notification[]>
  create(notification: Omit<Notification, 'id' | 'created_at'>): Promise<Notification>
  markAsRead(id: string): Promise<void>
  markAllAsRead(userId: string): Promise<void>
  deleteOld(daysOld: number): Promise<void>
}

export interface IAuditLogRepository {
  findAll(filters?: AuditLogFilters): Promise<AuditLog[]>
  findByUserId(userId: string): Promise<AuditLog[]>
  findByEntity(entityType: string, entityId: string): Promise<AuditLog[]>
  create(log: Omit<AuditLog, 'id' | 'created_at'>): Promise<AuditLog>
}

export interface IProfileRepository {
  findById(id: string): Promise<Profile | null>
  findByEmail(email: string): Promise<Profile | null>
  findAll(): Promise<Profile[]>
  update(id: string, data: Partial<Profile>): Promise<Profile>
}

export interface IStatisticsRepository {
  getDashboardStats(): Promise<DashboardStats>
  getFailuresTrend(days: number): Promise<TrendData[]>
  getConflictsTrend(days: number): Promise<TrendData[]>
}

// Filter Types
export interface FailureFilters {
  severity?: Failure['severity']
  status?: Failure['status']
  startDate?: string
  endDate?: string
  assignedTo?: string
  affectedSystem?: string
}

export interface ConflictFilters {
  type?: Conflict['conflict_type']
  status?: Conflict['status']
  startDate?: string
  endDate?: string
  assignedTo?: string
  sourceSystem?: string
}

export interface InconsistencyFilters {
  type?: Inconsistency['inconsistency_type']
  status?: Inconsistency['status']
  startDate?: string
  endDate?: string
  assignedTo?: string
  processName?: string
}

export interface InterruptionFilters {
  status?: Interruption['status']
  startDate?: string
  endDate?: string
  affectedService?: string
}

export interface AuditLogFilters {
  userId?: string
  action?: string
  entityType?: string
  startDate?: string
  endDate?: string
}

export interface TrendData {
  date: string
  count: number
}
