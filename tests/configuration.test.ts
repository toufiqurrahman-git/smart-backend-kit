import { Configuration } from '../src/configuration'

describe('Configuration', () => {
  it('reads string, number, and boolean values', () => {
    const cfg = new Configuration({ PORT: '4000', ENABLED: 'true', NAME: 'svc' })
    expect(cfg.getString('NAME')).toBe('svc')
    expect(cfg.getNumber('PORT')).toBe(4000)
    expect(cfg.getBoolean('ENABLED')).toBe(true)
  })

  it('returns fallbacks when missing', () => {
    const cfg = new Configuration({})
    expect(cfg.getString('NAME', 'fallback')).toBe('fallback')
    expect(cfg.getNumber('PORT', 8080)).toBe(8080)
    expect(cfg.getBoolean('DEBUG', false)).toBe(false)
  })

  it('throws on invalid values', () => {
    const cfg = new Configuration({ PORT: 'x' })
    expect(() => cfg.getNumber('PORT')).toThrow()
    expect(() => cfg.getBoolean('DEBUG')).toThrow()
  })
})
