import util from 'util'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const levelOrder: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 }

export class Logger {
  constructor(private level: LogLevel = 'info', private scope?: string) {}

  withScope(scope: string): Logger {
    return new Logger(this.level, scope)
  }

  setLevel(level: LogLevel): void {
    this.level = level
  }

  debug(message: string, meta?: unknown): void {
    this.write('debug', message, meta)
  }

  info(message: string, meta?: unknown): void {
    this.write('info', message, meta)
  }

  warn(message: string, meta?: unknown): void {
    this.write('warn', message, meta)
  }

  error(message: string, meta?: unknown): void {
    this.write('error', message, meta)
  }

  private write(level: LogLevel, message: string, meta?: unknown): void {
    if (!this.shouldLog(level)) {
      return
    }
    const timestamp = new Date().toISOString()
    const payload = { level, message, scope: this.scope, timestamp, meta: this.formatMeta(meta) }
    const line = JSON.stringify(payload)
    if (level === 'error') {
      console.error(line)
    } else if (level === 'warn') {
      console.warn(line)
    } else {
      console.log(line)
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return levelOrder[level] >= levelOrder[this.level]
  }

  private formatMeta(meta?: unknown): unknown {
    if (!meta) {
      return undefined
    }
    if (meta instanceof Error) {
      return { name: meta.name, message: meta.message, stack: meta.stack }
    }
    if (typeof meta === 'object') {
      return JSON.parse(JSON.stringify(meta))
    }
    return util.format(meta as never)
  }
}
