import { Command } from 'commander'
import { Logger } from './logger'
import { scaffoldProject } from './scaffolder'

export const runCli = async (argv: string[]): Promise<void> => {
  const program = new Command()
  program
    .name('create-smart-backend')
    .description('Generate a clean architecture backend service')
    .argument('[project-name]', 'Name of the project', 'smart-backend-service')
    .option('-p, --package-manager <manager>', 'npm | yarn | pnpm', 'npm')
    .option('--skip-install', 'Skip dependency installation', false)
    .action(async (projectName: string, options: { packageManager: string; skipInstall?: boolean }) => {
      const logger = new Logger('info', 'cli')
      await scaffoldProject({
        projectName,
        packageManager: options.packageManager as 'npm' | 'yarn' | 'pnpm',
        skipInstall: options.skipInstall ?? false,
        logger
      })
    })

  await program.parseAsync(argv)
}
