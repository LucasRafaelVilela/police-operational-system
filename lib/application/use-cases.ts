// Use Cases - Application business logic following CQRS pattern
// Commands (mutations) and Queries (reads) separated

import type {
  IFailureRepository,
  IConflictRepository,
  IInconsistencyRepository,
  IInterruptionRepository,
  INotificationRepository,
  IAuditLogRepository,
  IStatisticsRepository,
} from '@/lib/domain/repositories'
import type {
  CreateFailureDTO,
  UpdateFailureDTO,
  CreateConflictDTO,
  UpdateConflictDTO,
  CreateInconsistencyDTO,
  UpdateInconsistencyDTO,
  CreateInterruptionDTO,
  UpdateInterruptionDTO,
  CreateNotificationDTO,
  CreateAuditLogDTO,
  OperationResult,
} from './dtos'
import type { Failure, Conflict, Inconsistency, Interruption, DashboardStats } from '@/lib/domain/types'

// ============================================
// FAILURE USE CASES
// ============================================

export class CreateFailureUseCase {
  constructor(
    private readonly failureRepo: IFailureRepository,
    private readonly auditRepo: IAuditLogRepository,
    private readonly notificationRepo: INotificationRepository
  ) {}

  async execute(dto: CreateFailureDTO, userId: string): Promise<OperationResult<Failure>> {
    try {
      // Create failure
      const failure = await this.failureRepo.create({
        ...dto,
        status: 'open',
        resolved_at: null,
        resolution_notes: null,
        created_by: userId,
      })

      // Log audit
      await this.auditRepo.create({
        user_id: userId,
        action: 'CREATE',
        entity_type: 'failure',
        entity_id: failure.id,
        new_data: failure,
      })

      // Send notification if critical or high
      if (dto.severity === 'critical' || dto.severity === 'high') {
        await this.notificationRepo.create({
          user_id: dto.assigned_to || userId,
          title: `Nova Falha ${dto.severity === 'critical' ? 'CRÍTICA' : 'de Alta Prioridade'}`,
          message: `${dto.title} - ${dto.affected_system}`,
          type: 'failure',
          priority: dto.severity === 'critical' ? 'urgent' : 'high',
          related_entity_id: failure.id,
          related_entity_type: 'failure',
          read: false,
        })
      }

      return { success: true, data: failure }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class UpdateFailureUseCase {
  constructor(
    private readonly failureRepo: IFailureRepository,
    private readonly auditRepo: IAuditLogRepository
  ) {}

  async execute(id: string, dto: UpdateFailureDTO, userId: string): Promise<OperationResult<Failure>> {
    try {
      const oldFailure = await this.failureRepo.findById(id)
      if (!oldFailure) {
        return { success: false, error: 'Failure not found' }
      }

      const updatedFailure = await this.failureRepo.update(id, dto)

      await this.auditRepo.create({
        user_id: userId,
        action: 'UPDATE',
        entity_type: 'failure',
        entity_id: id,
        old_data: oldFailure,
        new_data: updatedFailure,
      })

      return { success: true, data: updatedFailure }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class GetFailuresUseCase {
  constructor(private readonly failureRepo: IFailureRepository) {}

  async execute(filters?: any): Promise<Failure[]> {
    return this.failureRepo.findAll(filters)
  }
}

export class GetCriticalFailuresUseCase {
  constructor(private readonly failureRepo: IFailureRepository) {}

  async execute(): Promise<Failure[]> {
    return this.failureRepo.findCriticalOpen()
  }
}

// ============================================
// CONFLICT USE CASES
// ============================================

export class CreateConflictUseCase {
  constructor(
    private readonly conflictRepo: IConflictRepository,
    private readonly auditRepo: IAuditLogRepository,
    private readonly notificationRepo: INotificationRepository
  ) {}

  async execute(dto: CreateConflictDTO, userId: string): Promise<OperationResult<Conflict>> {
    try {
      const conflict = await this.conflictRepo.create({
        ...dto,
        status: 'pending',
        resolved_at: null,
        resolution_strategy: null,
        created_by: userId,
      })

      await this.auditRepo.create({
        user_id: userId,
        action: 'CREATE',
        entity_type: 'conflict',
        entity_id: conflict.id,
        new_data: conflict,
      })

      await this.notificationRepo.create({
        user_id: dto.assigned_to || userId,
        title: 'Novo Conflito Detectado',
        message: `${dto.title} - ${dto.source_system} vs ${dto.target_system}`,
        type: 'conflict',
        priority: 'high',
        related_entity_id: conflict.id,
        related_entity_type: 'conflict',
        read: false,
      })

      return { success: true, data: conflict }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class UpdateConflictUseCase {
  constructor(
    private readonly conflictRepo: IConflictRepository,
    private readonly auditRepo: IAuditLogRepository
  ) {}

  async execute(id: string, dto: UpdateConflictDTO, userId: string): Promise<OperationResult<Conflict>> {
    try {
      const oldConflict = await this.conflictRepo.findById(id)
      if (!oldConflict) {
        return { success: false, error: 'Conflict not found' }
      }

      const updatedConflict = await this.conflictRepo.update(id, dto)

      await this.auditRepo.create({
        user_id: userId,
        action: 'UPDATE',
        entity_type: 'conflict',
        entity_id: id,
        old_data: oldConflict,
        new_data: updatedConflict,
      })

      return { success: true, data: updatedConflict }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class GetConflictsUseCase {
  constructor(private readonly conflictRepo: IConflictRepository) {}

  async execute(filters?: any): Promise<Conflict[]> {
    return this.conflictRepo.findAll(filters)
  }
}

// ============================================
// INCONSISTENCY USE CASES
// ============================================

export class CreateInconsistencyUseCase {
  constructor(
    private readonly inconsistencyRepo: IInconsistencyRepository,
    private readonly auditRepo: IAuditLogRepository
  ) {}

  async execute(dto: CreateInconsistencyDTO, userId: string): Promise<OperationResult<Inconsistency>> {
    try {
      const inconsistency = await this.inconsistencyRepo.create({
        ...dto,
        status: 'detected',
        fixed_at: null,
        created_by: userId,
      })

      await this.auditRepo.create({
        user_id: userId,
        action: 'CREATE',
        entity_type: 'inconsistency',
        entity_id: inconsistency.id,
        new_data: inconsistency,
      })

      return { success: true, data: inconsistency }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class UpdateInconsistencyUseCase {
  constructor(
    private readonly inconsistencyRepo: IInconsistencyRepository,
    private readonly auditRepo: IAuditLogRepository
  ) {}

  async execute(id: string, dto: UpdateInconsistencyDTO, userId: string): Promise<OperationResult<Inconsistency>> {
    try {
      const oldInconsistency = await this.inconsistencyRepo.findById(id)
      if (!oldInconsistency) {
        return { success: false, error: 'Inconsistency not found' }
      }

      const updatedInconsistency = await this.inconsistencyRepo.update(id, dto)

      await this.auditRepo.create({
        user_id: userId,
        action: 'UPDATE',
        entity_type: 'inconsistency',
        entity_id: id,
        old_data: oldInconsistency,
        new_data: updatedInconsistency,
      })

      return { success: true, data: updatedInconsistency }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class GetInconsistenciesUseCase {
  constructor(private readonly inconsistencyRepo: IInconsistencyRepository) {}

  async execute(filters?: any): Promise<Inconsistency[]> {
    return this.inconsistencyRepo.findAll(filters)
  }
}

// ============================================
// INTERRUPTION USE CASES
// ============================================

export class CreateInterruptionUseCase {
  constructor(
    private readonly interruptionRepo: IInterruptionRepository,
    private readonly auditRepo: IAuditLogRepository,
    private readonly notificationRepo: INotificationRepository
  ) {}

  async execute(dto: CreateInterruptionDTO, userId: string): Promise<OperationResult<Interruption>> {
    try {
      const interruption = await this.interruptionRepo.create({
        ...dto,
        status: 'active',
        ended_at: null,
        duration_minutes: null,
        root_cause: null,
        prevention_measures: null,
        created_by: userId,
      })

      await this.auditRepo.create({
        user_id: userId,
        action: 'CREATE',
        entity_type: 'interruption',
        entity_id: interruption.id,
        new_data: interruption,
      })

      // Alert all users about service interruption
      await this.notificationRepo.create({
        user_id: userId,
        title: 'INTERRUPÇÃO DE SERVIÇO',
        message: `${dto.title} - ${dto.affected_service}`,
        type: 'interruption',
        priority: 'urgent',
        related_entity_id: interruption.id,
        related_entity_type: 'interruption',
        read: false,
      })

      return { success: true, data: interruption }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class UpdateInterruptionUseCase {
  constructor(
    private readonly interruptionRepo: IInterruptionRepository,
    private readonly auditRepo: IAuditLogRepository
  ) {}

  async execute(id: string, dto: UpdateInterruptionDTO, userId: string): Promise<OperationResult<Interruption>> {
    try {
      const oldInterruption = await this.interruptionRepo.findById(id)
      if (!oldInterruption) {
        return { success: false, error: 'Interruption not found' }
      }

      const updatedInterruption = await this.interruptionRepo.update(id, dto)

      await this.auditRepo.create({
        user_id: userId,
        action: 'UPDATE',
        entity_type: 'interruption',
        entity_id: id,
        old_data: oldInterruption,
        new_data: updatedInterruption,
      })

      return { success: true, data: updatedInterruption }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}

export class GetInterruptionsUseCase {
  constructor(private readonly interruptionRepo: IInterruptionRepository) {}

  async execute(filters?: any): Promise<Interruption[]> {
    return this.interruptionRepo.findAll(filters)
  }
}

// ============================================
// DASHBOARD USE CASES
// ============================================

export class GetDashboardStatsUseCase {
  constructor(private readonly statsRepo: IStatisticsRepository) {}

  async execute(): Promise<DashboardStats> {
    return this.statsRepo.getDashboardStats()
  }
}
