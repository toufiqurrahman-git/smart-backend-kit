import * as kit from '../src'

describe('index exports', () => {
  it('exposes primary APIs', () => {
    expect(kit.createApplicationServer).toBeDefined()
    expect(kit.createHealthModule).toBeDefined()
    expect(kit.createDiagnosticsModule).toBeDefined()
    expect(kit.scaffoldProject).toBeDefined()
  })
})
