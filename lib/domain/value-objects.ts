// Value Objects - Immutable domain primitives
// Following DDD principles for encapsulation and validation

import { FailureSeverity, UserRole } from './types'

export class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    if (!this.isValid(email)) {
      throw new Error('Invalid email format')
    }
    return new Email(email.toLowerCase().trim())
  }

  private static isValid(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  getValue(): string {
    return this.value
  }
}

export class BadgeNumber {
  private constructor(private readonly value: string) {}

  static create(badgeNumber: string): BadgeNumber {
    if (!this.isValid(badgeNumber)) {
      throw new Error('Invalid badge number format')
    }
    return new BadgeNumber(badgeNumber.toUpperCase().trim())
  }

  private static isValid(badgeNumber: string): boolean {
    // Badge format: 2 letters + 4-6 digits (e.g., PO-123456)
    const badgeRegex = /^[A-Z]{2}-?\d{4,6}$/i
    return badgeRegex.test(badgeNumber)
  }

  getValue(): string {
    return this.value
  }
}

export class ErrorCode {
  private constructor(private readonly value: string) {}

  static create(code: string): ErrorCode {
    if (!this.isValid(code)) {
      throw new Error('Invalid error code format')
    }
    return new ErrorCode(code.toUpperCase())
  }

  private static isValid(code: string): boolean {
    // Error code format: ERR-XXXX (e.g., ERR-5001)
    const codeRegex = /^ERR-\d{4}$/i
    return codeRegex.test(code)
  }

  getValue(): string {
    return this.value
  }
}

export class SeverityLevel {
  private static readonly SEVERITY_WEIGHTS: Record<FailureSeverity, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  }

  constructor(private readonly severity: FailureSeverity) {}

  getWeight(): number {
    return SeverityLevel.SEVERITY_WEIGHTS[this.severity]
  }

  isMoreSevereThan(other: SeverityLevel): boolean {
    return this.getWeight() > other.getWeight()
  }

  isCriticalOrHigh(): boolean {
    return this.severity === 'critical' || this.severity === 'high'
  }

  getValue(): FailureSeverity {
    return this.severity
  }
}

export class DateRange {
  constructor(
    private readonly startDate: Date,
    private readonly endDate: Date
  ) {
    if (startDate > endDate) {
      throw new Error('Start date must be before end date')
    }
  }

  getDurationInDays(): number {
    const diffMs = this.endDate.getTime() - this.startDate.getTime()
    return Math.floor(diffMs / (1000 * 60 * 60 * 24))
  }

  getDurationInHours(): number {
    const diffMs = this.endDate.getTime() - this.startDate.getTime()
    return Math.floor(diffMs / (1000 * 60 * 60))
  }

  contains(date: Date): boolean {
    return date >= this.startDate && date <= this.endDate
  }

  getStartDate(): Date {
    return this.startDate
  }

  getEndDate(): Date {
    return this.endDate
  }
}

export class Permission {
  private static readonly ROLE_PERMISSIONS: Record<UserRole, string[]> = {
    admin: ['create', 'read', 'update', 'delete', 'manage_users', 'view_audit'],
    operator: ['create', 'read', 'update'],
    analyst: ['read', 'update'],
    viewer: ['read'],
  }

  constructor(private readonly role: UserRole) {}

  canPerform(action: string): boolean {
    return Permission.ROLE_PERMISSIONS[this.role].includes(action)
  }

  canManageUsers(): boolean {
    return this.canPerform('manage_users')
  }

  canViewAudit(): boolean {
    return this.canPerform('view_audit')
  }

  canDelete(): boolean {
    return this.canPerform('delete')
  }

  getRole(): UserRole {
    return this.role
  }
}
