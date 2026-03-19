import os from 'os'

export type RequestMetric = {
  path: string
  method: string
  status: number
  durationMs: number
}

export type DiagnosticsSnapshot = {
  uptimeSeconds: number
  requestCount: number
  errorCount: number
  memory: NodeJS.MemoryUsage
  loadAverage: number[]
  lastError?: { message: string; name: string }
  recentRequests: RequestMetric[]
}

export class Diagnostics {
  private startedAt = Date.now()
  private requestCount = 0
  private errorCount = 0
  private lastError?: Error
  private recentRequests: RequestMetric[] = []

  recordRequest(metric: RequestMetric): void {
    this.requestCount += 1
    this.recentRequests.unshift(metric)
    this.recentRequests = this.recentRequests.slice(0, 10)
  }

  recordError(error: Error): void {
    this.errorCount += 1
    this.lastError = error
  }

  snapshot(): DiagnosticsSnapshot {
    const uptimeSeconds = (Date.now() - this.startedAt) / 1000
    return {
      uptimeSeconds,
      requestCount: this.requestCount,
      errorCount: this.errorCount,
      memory: process.memoryUsage(),
      loadAverage: os.loadavg(),
      lastError: this.lastError
        ? { message: this.lastError.message, name: this.lastError.name }
        : undefined,
      recentRequests: [...this.recentRequests]
    }
  }
}
