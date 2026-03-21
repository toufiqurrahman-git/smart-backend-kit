import express, { Express, Request, Response, NextFunction } from 'express'
import http from 'http'
import { AddressInfo } from 'net'
import { Configuration } from './configuration'
import { Diagnostics } from './diagnostics'
import { Logger } from './logger'
import { ModuleRegistry } from './module-registry'
import { ModuleDefinition, ModuleContext } from './types'

export type ApplicationServerOptions = {
  port?: number
  modules: ModuleDefinition[]
  config?: Configuration
  logger?: Logger
  diagnostics?: Diagnostics
  trustProxy?: boolean
}

export class ApplicationServer {
  private app: Express | null = null
  private server: http.Server | null = null
  private registry: ModuleRegistry | null = null
  private started = false
  private listeningPort: number | null = null

  constructor(private options: ApplicationServerOptions) {}

  async start(): Promise<void> {
    if (this.started) {
      return
    }
    const logger = this.options.logger ?? new Logger('info', 'app')
    const config = this.options.config ?? Configuration.fromEnv({ PORT: '3000' })
    const diagnostics = this.options.diagnostics ?? new Diagnostics()
    const port = this.options.port ?? config.getNumber('PORT', 3000)
    const context: ModuleContext = { config, logger, diagnostics }
    const app = express()
    app.set('trust proxy', this.options.trustProxy ?? false)
    app.use(express.json({ limit: '1mb' }))
    app.use((req: Request, res: Response, next: NextFunction) => {
      const start = Date.now()
      res.on('finish', () => {
        diagnostics.recordRequest({
          path: req.path,
          method: req.method,
          status: res.statusCode,
          durationMs: Date.now() - start
        })
      })
      next()
    })
    const registry = new ModuleRegistry(this.options.modules, context, logger)
    await registry.startAll(app)
    app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
      diagnostics.recordError(err)
      logger.error('Unhandled error', err)
      res.status(500).json({ error: 'internal_error' })
    })
    await new Promise<void>((resolve, reject) => {
      this.server = app.listen(port, () => {
        const address = this.server?.address() as AddressInfo | null
        this.listeningPort = address?.port ?? port
        logger.info(`Server listening on port ${this.listeningPort}`)
        resolve()
      })
      this.server.on('error', reject)
    })
    this.app = app
    this.registry = registry
    this.started = true
  }

  async stop(): Promise<void> {
    if (!this.started) {
      return
    }
    await this.registry?.stopAll()
    await new Promise<void>((resolve, reject) => {
      if (!this.server) {
        resolve()
        return
      }
      this.server.close(error => {
        if (error) reject(error)
        else resolve()
      })
    })
    this.started = false
    this.listeningPort = null
  }

  getExpressApp(): Express | null {
    return this.app
  }

  getPort(): number | null {
    return this.listeningPort
  }
}

export const createApplicationServer = (options: ApplicationServerOptions): ApplicationServer => {
  return new ApplicationServer(options)
}
