import fs from 'fs-extra'
import os from 'os'
import path from 'path'
import { scaffoldProject } from '../src/scaffolder'
import packageJson from '../package.json'

describe('scaffolder', () => {
  it('creates a project skeleton', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sbk-'))
    const projectDir = await scaffoldProject({
      projectName: 'demo-service',
      targetDir: tmp,
      skipInstall: true
    })
    const pkg = await fs.readJson(path.join(projectDir, 'package.json'))
    expect(pkg.name).toBe('demo-service')
    expect(pkg.dependencies['smart-backend-kit']).toBe(`^${packageJson.version}`)
    const main = await fs.readFile(path.join(projectDir, 'src', 'main.ts'), 'utf8')
    expect(main).toContain('createHealthModule')
    expect(main).toContain('createDiagnosticsModule')
  })

  it('throws when target directory is not empty', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sbk-occupied-'))
    const occupied = path.join(tmp, 'occupied')
    await fs.mkdirp(occupied)
    await fs.writeFile(path.join(occupied, 'file.txt'), 'data')
    await expect(
      scaffoldProject({ projectName: 'occupied', targetDir: tmp, skipInstall: true })
    ).rejects.toThrow()
  })
})
