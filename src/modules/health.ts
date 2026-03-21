import { Express } from 'express'
import { ModuleDefinition, ModuleContext } from '../types'

export const createHealthModule = (path = '/health'): ModuleDefinition => ({
  name: 'health',
  routes: (app: Express, context: ModuleContext) => {
    app.get(path, (_req, res) => {
      const snapshot = context.diagnostics.snapshot()
      res.json({
        status: 'ok',
        uptimeSeconds: snapshot.uptimeSeconds,
        service: context.config.getString('SERVICE_NAME', 'smart-backend-service')
      })
    })
  }
})
