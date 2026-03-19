import path from 'path'

export type TemplateContext = {
  projectName: string
  kitVersion: string
  packageManager: string
}

export const buildTemplateFiles = (context: TemplateContext): Map<string, string> => {
  const files = new Map<string, string>()
  files.set(
    'package.json',
    JSON.stringify(
      {
        name: context.projectName,
        version: '0.1.0',
        main: 'dist/main.js',
        types: 'dist/main.d.ts',
        type: 'commonjs',
        scripts: {
          build: 'tsc -p tsconfig.json',
          dev: 'ts-node src/main.ts',
          start: 'node dist/main.js',
          test: 'jest --coverage'
        },
        dependencies: {
          express: '^4.19.2',
          'smart-backend-kit': `^${context.kitVersion}`
        },
        devDependencies: {
          '@types/express': '^4.17.21',
          '@types/jest': '^29.5.12',
          '@types/node': '^20.11.30',
          jest: '^29.7.0',
          'ts-jest': '^29.1.2',
          'ts-node': '^10.9.2',
          typescript: '^5.4.5'
        },
        engines: { node: '>=18' }
      },
      null,
      2
    ) + '\n'
  )
  files.set(
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          module: 'CommonJS',
          moduleResolution: 'node',
          outDir: 'dist',
          rootDir: 'src',
          strict: true,
          esModuleInterop: true,
          forceConsistentCasingInFileNames: true,
          skipLibCheck: true,
          resolveJsonModule: true,
          types: ['node', 'jest']
        },
        include: ['src', 'tests']
      },
      null,
      2
    ) + '\n'
  )
  files.set(
    'jest.config.js',
    `module.exports = {\n  preset: 'ts-jest',\n  testEnvironment: 'node',\n  testMatch: ['**/tests/**/*.test.ts'],\n  collectCoverageFrom: ['src/**/*.{ts,tsx}'],\n  coverageDirectory: 'coverage'\n};\n`
  )
  files.set(
    '.gitignore',
    ['node_modules', 'dist', 'coverage', '.DS_Store'].join('\n') + '\n'
  )
  files.set(
    '.env.example',
    `PORT=3000\nSERVICE_NAME=${context.projectName}\nLOG_LEVEL=info\n`
  )
  files.set(
    'README.md',
    [
      `# ${context.projectName}`,
      '',
      'Generated with smart-backend-kit.',
      '',
      '## Scripts',
      '',
      '- `npm run dev` to start in watch mode',
      '- `npm run build` to compile to dist',
      '- `npm start` to run the compiled server',
      '- `npm test` to run tests and coverage',
      '',
      '## Environment',
      '',
      '- PORT: port to listen on',
      '- SERVICE_NAME: service identifier',
      '- LOG_LEVEL: debug|info|warn|error'
    ].join('\n') + '\n'
  )
  files.set(
    path.join('src', 'main.ts'),
    [
      "import { Configuration, Diagnostics, LogLevel, Logger, ModuleDefinition, createApplicationServer, createDiagnosticsModule, createHealthModule } from 'smart-backend-kit'",
      "import { createExampleModule } from './modules/example'",
      '',
      "const config = Configuration.fromEnv({ PORT: '3000', SERVICE_NAME: '" + context.projectName + "', LOG_LEVEL: 'info' })",
      "const logLevel = config.getString('LOG_LEVEL', 'info') as LogLevel",
      "const logger = new Logger(logLevel, 'bootstrap')",
      'const diagnostics = new Diagnostics()',
      'const modules: ModuleDefinition[] = [createHealthModule(), createDiagnosticsModule(), createExampleModule()]',
      'const server = createApplicationServer({ modules, config, logger, diagnostics, port: config.getNumber(' + "'PORT', 3000)" + ' })',
      '',
      "server.start().catch(error => { logger.error('Failed to start service', error); process.exit(1) })",
      '',
      'const shutdown = async () => {',
      '  await server.stop()',
      '  process.exit(0)',
      '}',
      "process.on('SIGTERM', shutdown)",
      "process.on('SIGINT', shutdown)",
      ''
    ].join('\n') + '\n'
  )
  files.set(
    path.join('src', 'modules', 'example.ts'),
    [
      "import { ModuleDefinition } from 'smart-backend-kit'",
      '',
      'export const createExampleModule = (): ModuleDefinition => ({',
      "  name: 'example',",
      '  start: context => {',
      "    context.logger.info('Example module initialized')",
      '  },',
      '  routes: app => {',
      "    app.get('/api/v1/ping', (_req, res) => {",
      "      res.json({ message: 'pong' })",
      '    })',
      '  },',
      '  stop: context => {',
      "    context.logger.info('Example module stopped')",
      '  }',
      '})',
      ''
    ].join('\n') + '\n'
  )
  return files
}
