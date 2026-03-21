# smart-backend-kit

A production-ready CLI and runtime toolkit for building clean architecture Node.js backends with strict module isolation and built-in diagnostics.

## Features

- `npx create-smart-backend` scaffolds a modular TypeScript service with health and diagnostics endpoints
- Clean architecture primitives: module lifecycle, request logging, configuration, diagnostics, structured logging
- Express-based HTTP server with graceful startup and shutdown
- Modules remain isolated and can be extracted into standalone microservices without refactoring
- Self-debugging endpoints for health and diagnostics

## Quick start

```bash
npx create-smart-backend my-service
cd my-service
npm start
```

Use `--skip-install` to defer dependency installation and `--package-manager` to select npm, yarn, or pnpm.

## Library usage

```ts
import { Configuration, Diagnostics, Logger, createApplicationServer, createHealthModule, createDiagnosticsModule } from 'smart-backend-kit'
import { ModuleDefinition } from 'smart-backend-kit'

const config = Configuration.fromEnv({ PORT: '3000', SERVICE_NAME: 'sample-service' })
const logger = new Logger('info', 'bootstrap')
const diagnostics = new Diagnostics()
const modules: ModuleDefinition[] = [createHealthModule(), createDiagnosticsModule()]
const server = createApplicationServer({ modules, config, logger, diagnostics })
await server.start()
```

## Scripts

- `npm run build` – compile TypeScript to JavaScript
- `npm test` – run Jest tests with coverage
- `npm run check` – build then run tests

## Modularity

Modules implement `ModuleDefinition` with optional `start`, `routes`, and `stop` lifecycle hooks. They only receive a scoped logger, configuration, and diagnostics context, so they can be lifted into standalone microservices by wiring them to their own `createApplicationServer` instance.

## Diagnostics and health

Generated services expose `/health` and `/diagnostics` endpoints. The diagnostics feed captures uptime, recent requests, error counts, and memory usage to simplify incident response.

## Testing and validation

Run `npm install` once, then execute the scripts above. Generated projects include the same scripts and start immediately after creation.
