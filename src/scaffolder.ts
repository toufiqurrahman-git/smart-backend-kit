import path from 'path'
import fs from 'fs-extra'
import { spawnSync } from 'child_process'
import { Logger } from './logger'
import packageJson from '../package.json'
import { buildTemplateFiles } from './templates/project-template'

export type ScaffoldOptions = {
  projectName: string
  targetDir?: string
  packageManager?: 'npm' | 'yarn' | 'pnpm'
  skipInstall?: boolean
  logger?: Logger
}

export const scaffoldProject = async (options: ScaffoldOptions): Promise<string> => {
  const projectName = options.projectName?.trim()
  if (!projectName) {
    throw new Error('Project name is required')
  }
  const targetDir = options.targetDir ? path.resolve(options.targetDir) : process.cwd()
  const packageManager = normalizePackageManager(options.packageManager)
  const skipInstall = options.skipInstall ?? false
  const logger = options.logger ?? new Logger('info', 'cli')
  const projectDir = path.join(targetDir, projectName)

  await ensureEmptyDirectory(projectDir, logger)
  const files = buildTemplateFiles({
    projectName,
    kitVersion: packageJson.version,
    packageManager
  })
  for (const [relativePath, content] of files) {
    const fullPath = path.join(projectDir, relativePath)
    await fs.outputFile(fullPath, content)
  }
  if (!skipInstall) {
    installDependencies(projectDir, packageManager, logger)
  }
  logger.info(`Project created at ${projectDir}`)
  return projectDir
}

const normalizePackageManager = (value?: string): 'npm' | 'yarn' | 'pnpm' => {
  const managers: Array<'npm' | 'yarn' | 'pnpm'> = ['npm', 'yarn', 'pnpm']
  if (!value) return 'npm'
  if (managers.includes(value as 'npm' | 'yarn' | 'pnpm')) {
    return value as 'npm' | 'yarn' | 'pnpm'
  }
  throw new Error(`Unsupported package manager: ${value}`)
}

const ensureEmptyDirectory = async (dir: string, logger: Logger): Promise<void> => {
  const exists = await fs.pathExists(dir)
  if (exists) {
    const files = await fs.readdir(dir)
    if (files.length > 0) {
      throw new Error(`Target directory ${dir} is not empty`)
    }
  } else {
    await fs.mkdirp(dir)
  }
  logger.info(`Scaffolding into ${dir}`)
}

const installDependencies = (dir: string, packageManager: 'npm' | 'yarn' | 'pnpm', logger: Logger): void => {
  logger.info(`Installing dependencies with ${packageManager}`)
  const args = packageManager === 'npm' ? ['install'] : ['install']
  const result = spawnSync(packageManager, args, { cwd: dir, stdio: 'inherit' })
  if (result.error) {
    throw result.error
  }
  if (result.status !== 0) {
    throw new Error(`Dependency installation failed with ${packageManager}`)
  }
}
