// Dependency Injection Container - Factory Pattern
// Centralized creation and management of dependencies

import { FailureRepository } from './repositories/failure-repository'
import { ConflictRepository } from './repositories/conflict-repository'
import { InconsistencyRepository } from './repositories/inconsistency-repository'
import { InterruptionRepository } from './repositories/interruption-repository'
import { NotificationRepository } from './repositories/notification-repository'
import { AuditLogRepository } from './repositories/audit-log-repository'
import { StatisticsRepository } from './repositories/statistics-repository'
import { ProfileRepository } from './repositories/profile-repository'

import {
  CreateFailureUseCase,
  UpdateFailureUseCase,
  GetFailuresUseCase,
  GetCriticalFailuresUseCase,
  CreateConflictUseCase,
  UpdateConflictUseCase,
  GetConflictsUseCase,
  CreateInconsistencyUseCase,
  UpdateInconsistencyUseCase,
  GetInconsistenciesUseCase,
  CreateInterruptionUseCase,
  UpdateInterruptionUseCase,
  GetInterruptionsUseCase,
  GetDashboardStatsUseCase,
} from '@/lib/application/use-cases'

// Singleton instances
let failureRepo: FailureRepository
let conflictRepo: ConflictRepository
let inconsistencyRepo: InconsistencyRepository
let interruptionRepo: InterruptionRepository
let notificationRepo: NotificationRepository
let auditLogRepo: AuditLogRepository
let statisticsRepo: StatisticsRepository
let profileRepo: ProfileRepository

// Repository Factories
export function getFailureRepository(): FailureRepository {
  if (!failureRepo) {
    failureRepo = new FailureRepository()
  }
  return failureRepo
}

export function getConflictRepository(): ConflictRepository {
  if (!conflictRepo) {
    conflictRepo = new ConflictRepository()
  }
  return conflictRepo
}

export function getInconsistencyRepository(): InconsistencyRepository {
  if (!inconsistencyRepo) {
    inconsistencyRepo = new InconsistencyRepository()
  }
  return inconsistencyRepo
}

export function getInterruptionRepository(): InterruptionRepository {
  if (!interruptionRepo) {
    interruptionRepo = new InterruptionRepository()
  }
  return interruptionRepo
}

export function getNotificationRepository(): NotificationRepository {
  if (!notificationRepo) {
    notificationRepo = new NotificationRepository()
  }
  return notificationRepo
}

export function getAuditLogRepository(): AuditLogRepository {
  if (!auditLogRepo) {
    auditLogRepo = new AuditLogRepository()
  }
  return auditLogRepo
}

export function getStatisticsRepository(): StatisticsRepository {
  if (!statisticsRepo) {
    statisticsRepo = new StatisticsRepository()
  }
  return statisticsRepo
}

export function getProfileRepository(): ProfileRepository {
  if (!profileRepo) {
    profileRepo = new ProfileRepository()
  }
  return profileRepo
}

// Use Case Factories - Failure
export function getCreateFailureUseCase(): CreateFailureUseCase {
  return new CreateFailureUseCase(
    getFailureRepository(),
    getAuditLogRepository(),
    getNotificationRepository()
  )
}

export function getUpdateFailureUseCase(): UpdateFailureUseCase {
  return new UpdateFailureUseCase(getFailureRepository(), getAuditLogRepository())
}

export function getGetFailuresUseCase(): GetFailuresUseCase {
  return new GetFailuresUseCase(getFailureRepository())
}

export function getGetCriticalFailuresUseCase(): GetCriticalFailuresUseCase {
  return new GetCriticalFailuresUseCase(getFailureRepository())
}

// Use Case Factories - Conflict
export function getCreateConflictUseCase(): CreateConflictUseCase {
  return new CreateConflictUseCase(
    getConflictRepository(),
    getAuditLogRepository(),
    getNotificationRepository()
  )
}

export function getUpdateConflictUseCase(): UpdateConflictUseCase {
  return new UpdateConflictUseCase(getConflictRepository(), getAuditLogRepository())
}

export function getGetConflictsUseCase(): GetConflictsUseCase {
  return new GetConflictsUseCase(getConflictRepository())
}

// Use Case Factories - Inconsistency
export function getCreateInconsistencyUseCase(): CreateInconsistencyUseCase {
  return new CreateInconsistencyUseCase(
    getInconsistencyRepository(),
    getAuditLogRepository()
  )
}

export function getUpdateInconsistencyUseCase(): UpdateInconsistencyUseCase {
  return new UpdateInconsistencyUseCase(
    getInconsistencyRepository(),
    getAuditLogRepository()
  )
}

export function getGetInconsistenciesUseCase(): GetInconsistenciesUseCase {
  return new GetInconsistenciesUseCase(getInconsistencyRepository())
}

// Use Case Factories - Interruption
export function getCreateInterruptionUseCase(): CreateInterruptionUseCase {
  return new CreateInterruptionUseCase(
    getInterruptionRepository(),
    getAuditLogRepository(),
    getNotificationRepository()
  )
}

export function getUpdateInterruptionUseCase(): UpdateInterruptionUseCase {
  return new UpdateInterruptionUseCase(
    getInterruptionRepository(),
    getAuditLogRepository()
  )
}

export function getGetInterruptionsUseCase(): GetInterruptionsUseCase {
  return new GetInterruptionsUseCase(getInterruptionRepository())
}

// Use Case Factories - Dashboard
export function getGetDashboardStatsUseCase(): GetDashboardStatsUseCase {
  return new GetDashboardStatsUseCase(getStatisticsRepository())
}
