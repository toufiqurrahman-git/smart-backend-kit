import { Express } from 'express'
import { Configuration } from './configuration'
import { Diagnostics } from './diagnostics'
import { Logger } from './logger'

export type ModuleContext = {
  config: Configuration
  logger: Logger
  diagnostics: Diagnostics
}

export type ModuleDefinition = {
  name: string
  routes?: (app: Express, context: ModuleContext) => Promise<void> | void
  start?: (context: ModuleContext) => Promise<void> | void
  stop?: (context: ModuleContext) => Promise<void> | void
}
