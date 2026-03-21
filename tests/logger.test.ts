import { Logger } from '../src/logger'

describe('Logger', () => {
  it('logs only messages above level', () => {
    const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => undefined)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const logger = new Logger('warn', 'test')
    logger.info('hidden')
    expect(consoleLog).not.toHaveBeenCalled()
    logger.error('visible')
    expect(consoleError).toHaveBeenCalled()
    consoleLog.mockRestore()
    consoleError.mockRestore()
  })

  it('formats error metadata', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const logger = new Logger('error', 'test')
    logger.error('failure', new Error('oops'))
    const payload = JSON.parse((consoleError.mock.calls[0][0] as string) ?? '{}')
    expect(payload.meta.message).toBe('oops')
    consoleError.mockRestore()
  })

  it('creates scoped loggers', () => {
    const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const logger = new Logger('warn', 'root')
    const scoped = logger.withScope('child')
    scoped.warn('warned')
    const payload = JSON.parse((consoleWarn.mock.calls[0][0] as string) ?? '{}')
    expect(payload.scope).toBe('child')
    consoleWarn.mockRestore()
  })
})
