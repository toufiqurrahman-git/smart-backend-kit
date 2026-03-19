export type ConfigurationInput = Record<string, string | undefined>

export class Configuration {
  constructor(private values: ConfigurationInput) {}

  static fromEnv(defaults: Record<string, string> = {}): Configuration {
    const values: ConfigurationInput = { ...defaults, ...process.env }
    return new Configuration(values)
  }

  getString(key: string, fallback?: string): string {
    const value = this.values[key]
    if (value === undefined || value === null || value === '') {
      if (fallback !== undefined) {
        return fallback
      }
      throw new Error(`Missing configuration value for ${key}`)
    }
    return value
  }

  getNumber(key: string, fallback?: number): number {
    const raw = this.values[key]
    if (raw === undefined || raw === null || raw === '') {
      if (fallback !== undefined) {
        return fallback
      }
      throw new Error(`Missing configuration value for ${key}`)
    }
    const parsed = Number(raw)
    if (Number.isNaN(parsed)) {
      throw new Error(`Invalid number for ${key}`)
    }
    return parsed
  }

  getBoolean(key: string, fallback?: boolean): boolean {
    const raw = this.values[key]
    if (raw === undefined || raw === null || raw === '') {
      if (fallback !== undefined) {
        return fallback
      }
      throw new Error(`Missing configuration value for ${key}`)
    }
    const normalized = raw.toLowerCase()
    if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
      return true
    }
    if (normalized === 'false' || normalized === '0' || normalized === 'no') {
      return false
    }
    throw new Error(`Invalid boolean for ${key}`)
  }

  all(): ConfigurationInput {
    return { ...this.values }
  }
}
