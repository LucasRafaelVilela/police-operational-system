// Resilience Patterns - Circuit Breaker, Retry Policy, Graceful Degradation
// Ensures system stability under failures

export class CircuitBreakerError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CircuitBreakerError'
  }
}

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

export interface CircuitBreakerConfig {
  failureThreshold: number
  successThreshold: number
  timeout: number
  resetTimeout: number
}

// Circuit Breaker Pattern - Prevents cascading failures
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED
  private failureCount = 0
  private successCount = 0
  private lastFailureTime: number | null = null
  private nextAttemptTime: number | null = null

  constructor(private config: CircuitBreakerConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.state = CircuitState.HALF_OPEN
        console.log('[v0] Circuit Breaker: Transitioning to HALF_OPEN')
      } else {
        throw new CircuitBreakerError('Circuit breaker is OPEN')
      }
    }

    try {
      const result = await this.withTimeout(fn)
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }

  private async withTimeout<T>(fn: () => Promise<T>): Promise<T> {
    return Promise.race([
      fn(),
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Operation timeout')), this.config.timeout)
      ),
    ])
  }

  private onSuccess() {
    this.failureCount = 0

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++
      if (this.successCount >= this.config.successThreshold) {
        this.state = CircuitState.CLOSED
        this.successCount = 0
        console.log('[v0] Circuit Breaker: CLOSED')
      }
    }
  }

  private onFailure() {
    this.failureCount++
    this.lastFailureTime = Date.now()

    if (this.state === CircuitState.HALF_OPEN) {
      this.state = CircuitState.OPEN
      this.nextAttemptTime = Date.now() + this.config.resetTimeout
      console.log('[v0] Circuit Breaker: OPEN (from HALF_OPEN)')
    }

    if (this.failureCount >= this.config.failureThreshold) {
      this.state = CircuitState.OPEN
      this.nextAttemptTime = Date.now() + this.config.resetTimeout
      console.log('[v0] Circuit Breaker: OPEN (threshold reached)')
    }
  }

  private shouldAttemptReset(): boolean {
    return this.nextAttemptTime !== null && Date.now() >= this.nextAttemptTime
  }

  getState(): CircuitState {
    return this.state
  }
}

// Retry Policy with Exponential Backoff
export interface RetryConfig {
  maxAttempts: number
  initialDelayMs: number
  maxDelayMs: number
  backoffMultiplier: number
}

export class RetryPolicy {
  constructor(private config: RetryConfig) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null
    let delay = this.config.initialDelayMs

    for (let attempt = 1; attempt <= this.config.maxAttempts; attempt++) {
      try {
        return await fn()
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error')
        console.log(`[v0] Retry attempt ${attempt}/${this.config.maxAttempts} failed: ${lastError.message}`)

        if (attempt < this.config.maxAttempts) {
          await this.sleep(delay)
          delay = Math.min(delay * this.config.backoffMultiplier, this.config.maxDelayMs)
        }
      }
    }

    throw lastError || new Error('All retry attempts failed')
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

// Graceful Degradation - Fallback strategies
export class FallbackStrategy {
  static async withFallback<T>(
    primary: () => Promise<T>,
    fallback: () => Promise<T> | T,
    onFallback?: (error: Error) => void
  ): Promise<T> {
    try {
      return await primary()
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Unknown error')
      console.log(`[v0] Primary operation failed, using fallback: ${err.message}`)
      
      if (onFallback) {
        onFallback(err)
      }

      return await Promise.resolve(fallback())
    }
  }
}

// Combined Resilient Executor
export class ResilientExecutor {
  private circuitBreaker: CircuitBreaker
  private retryPolicy: RetryPolicy

  constructor(
    circuitBreakerConfig: CircuitBreakerConfig,
    retryConfig: RetryConfig
  ) {
    this.circuitBreaker = new CircuitBreaker(circuitBreakerConfig)
    this.retryPolicy = new RetryPolicy(retryConfig)
  }

  async execute<T>(fn: () => Promise<T>, fallback?: () => Promise<T> | T): Promise<T> {
    try {
      return await this.circuitBreaker.execute(() => this.retryPolicy.execute(fn))
    } catch (error) {
      if (fallback) {
        console.log('[v0] All resilience strategies failed, using fallback')
        return await Promise.resolve(fallback())
      }
      throw error
    }
  }

  getCircuitState(): CircuitState {
    return this.circuitBreaker.getState()
  }
}

// Default configurations
export const DEFAULT_CIRCUIT_BREAKER_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 10000, // 10 seconds
  resetTimeout: 60000, // 1 minute
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
}

// Global executor instance
export const globalResilientExecutor = new ResilientExecutor(
  DEFAULT_CIRCUIT_BREAKER_CONFIG,
  DEFAULT_RETRY_CONFIG
)
