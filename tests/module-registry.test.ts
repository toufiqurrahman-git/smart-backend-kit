import express from 'express'
import { ModuleRegistry } from '../src/module-registry'
import { Configuration } from '../src/configuration'
import { Diagnostics } from '../src/diagnostics'
import { Logger } from '../src/logger'
import { ModuleDefinition } from '../src/types'

describe('ModuleRegistry', () => {
  it('starts and stops modules in order', async () => {
    const events: string[] = []
    const modules: ModuleDefinition[] = [
      {
        name: 'alpha',
        start: () => {
          events.push('alpha-start')
        },
        stop: () => {
          events.push('alpha-stop')
        },
        routes: app => {
          app.get('/alpha', (_req, res) => res.json({ ok: true }))
        }
      },
      {
        name: 'beta',
        start: () => {
          events.push('beta-start')
        },
        stop: () => {
          events.push('beta-stop')
        }
      }
    ]
    const registry = new ModuleRegistry(
      modules,
      { config: Configuration.fromEnv(), diagnostics: new Diagnostics(), logger: new Logger('debug') },
      new Logger('debug')
    )
    const app = express()
    await registry.startAll(app)
    await registry.stopAll()

    expect(events).toEqual(['alpha-start', 'beta-start', 'beta-stop', 'alpha-stop'])
  })

  it('propagates module errors', async () => {
    const modules: ModuleDefinition[] = [
      {
        name: 'error-module',
        start: () => {
          throw new Error('fail-start')
        }
      }
    ]
    const registry = new ModuleRegistry(
      modules,
      { config: Configuration.fromEnv(), diagnostics: new Diagnostics(), logger: new Logger('debug') },
      new Logger('debug')
    )
    const app = express()
    await expect(registry.startAll(app)).rejects.toThrow('fail-start')
  })
})
