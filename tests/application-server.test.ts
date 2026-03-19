import { createApplicationServer } from '../src/application-server'
import { createDiagnosticsModule } from '../src/modules/diagnostics'
import { createHealthModule } from '../src/modules/health'
import { Configuration } from '../src/configuration'
import { Diagnostics } from '../src/diagnostics'
import { Logger } from '../src/logger'
import { ModuleDefinition } from '../src/types'

describe('ApplicationServer', () => {
  it('starts server and responds to health', async () => {
    const modules: ModuleDefinition[] = [createHealthModule(), createDiagnosticsModule()]
    const server = createApplicationServer({
      modules,
      config: Configuration.fromEnv({ PORT: '0' }),
      logger: new Logger('error'),
      diagnostics: new Diagnostics(),
      port: 0
    })
    await server.start()
    const port = server.getPort()
    expect(port).not.toBeNull()
    const response = await fetch(`http://127.0.0.1:${port}/health`)
    expect(response.status).toBe(200)
    const payload = await response.json()
    expect(payload.status).toBe('ok')
    await server.stop()
  })
})
