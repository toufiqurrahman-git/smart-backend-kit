import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { runCli } from '../src/cli'

describe('CLI', () => {
  it('scaffolds a project via command', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sbk-cli-'))
    const previous = process.cwd()
    process.chdir(tmp)
    try {
      await runCli(['node', 'cli', 'cli-service', '--skip-install'])
      const exists = await fs.pathExists(path.join(tmp, 'cli-service', 'src', 'main.ts'))
      expect(exists).toBe(true)
    } finally {
      process.chdir(previous)
    }
  })
})
