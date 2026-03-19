import { Express } from 'express'
import { Logger } from './logger'
import { ModuleDefinition, ModuleContext } from './types'

export class ModuleRegistry {
  constructor(private modules: ModuleDefinition[], private context: ModuleContext, private logger: Logger) {}

  async startAll(app: Express): Promise<void> {
    for (const module of this.modules) {
      const scopedLogger = this.logger.withScope(module.name)
      const scopedContext = { ...this.context, logger: scopedLogger }
      if (module.start) {
        await this.invokeLifecycle(module.name, 'start', () => module.start?.(scopedContext))
      }
      if (module.routes) {
        await this.invokeLifecycle(module.name, 'routes', () => module.routes?.(app, scopedContext))
      }
    }
  }

  async stopAll(): Promise<void> {
    for (const module of [...this.modules].reverse()) {
      if (module.stop) {
        const scopedLogger = this.logger.withScope(module.name)
        const scopedContext = { ...this.context, logger: scopedLogger }
        await this.invokeLifecycle(module.name, 'stop', () => module.stop?.(scopedContext))
      }
    }
  }

  private async invokeLifecycle(name: string, phase: string, fn: () => Promise<void> | void): Promise<void> {
    try {
      await fn()
    } catch (error) {
      this.logger.error(`Module ${name} failed during ${phase}`, error as Error)
      throw error
    }
  }
}
