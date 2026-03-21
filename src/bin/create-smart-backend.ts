#!/usr/bin/env node
import { runCli } from '../cli'
import { Logger } from '../logger'

const logger = new Logger('info', 'cli')

runCli(process.argv).catch(error => {
  logger.error('CLI failed', error as Error)
  process.exit(1)
})
