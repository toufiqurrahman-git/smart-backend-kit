import { Express } from 'express'
import { ModuleDefinition, ModuleContext } from '../types'

export const createDiagnosticsModule = (path = '/diagnostics'): ModuleDefinition => ({
  name: 'diagnostics',
  routes: (app: Express, context: ModuleContext) => {
    app.get(path, (_req, res) => {
      res.json(context.diagnostics.snapshot())
    })
  }
})
