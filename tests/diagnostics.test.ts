import { Diagnostics } from '../src/diagnostics'

describe('Diagnostics', () => {
  it('captures request and error metrics', () => {
    const diagnostics = new Diagnostics()
    diagnostics.recordRequest({ path: '/health', method: 'GET', status: 200, durationMs: 5 })
    diagnostics.recordRequest({ path: '/api', method: 'POST', status: 201, durationMs: 12 })
    diagnostics.recordError(new Error('boom'))

    const snapshot = diagnostics.snapshot()
    expect(snapshot.requestCount).toBe(2)
    expect(snapshot.errorCount).toBe(1)
    expect(snapshot.recentRequests[0].path).toBe('/api')
    expect(snapshot.recentRequests[1].path).toBe('/health')
    expect(snapshot.memory.rss).toBeGreaterThan(0)
    expect(snapshot.loadAverage.length).toBeGreaterThan(0)
  })
})
