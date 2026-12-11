// Runs the Cypress end-to-end tests against a real, freshly reset copy of the app:
//   1. builds the React site
//   2. resets a separate "PortfolioE2E" database (derived from MONGODB_URI) and seeds
//      it with a test admin and the starting content, so real data is never touched
//   3. starts the production server on E2E_PORT (default 5400)
//   4. runs Cypress (videos in cypress/videos, screenshots in cypress/screenshots)
//   5. stops the server
// Usage: npm run e2e            (headless, records video)
//        npm run e2e -- --open  (opens the interactive Cypress app instead)
import { spawn, spawnSync } from 'child_process'
import path from 'path'
import config from '../config/config.js' // also loads .env
import mongoose from 'mongoose'

const root = path.join(import.meta.dirname, '..')
const port = process.env.E2E_PORT || '5400'
const baseUrl = `http://localhost:${port}`
const open = process.argv.includes('--open')
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

if (!config.mongoUri) {
  console.error('MONGODB_URI is missing from .env')
  process.exit(1)
}
// Same cluster and credentials, different database name.
const e2eUrl = new URL(config.mongoUri)
e2eUrl.pathname = '/PortfolioE2E'
const e2eUri = e2eUrl.toString()
const admin = { ADMIN_NAME: 'E2E Admin', ADMIN_EMAIL: 'admin@e2e.example', ADMIN_PASSWORD: 'e2e-admin-pass' }
const serverEnv = { ...process.env, ...admin, MONGODB_URI: e2eUri, PORT: port, NODE_ENV: 'production' }

// npm/npx are .cmd scripts on Windows and need a shell; node itself must not use one
// (its path, C:\Program Files\..., contains a space).
const needsShell = (cmd) => process.platform === 'win32' && /\.cmd$/.test(cmd)
// With a shell, pass one command string (Node warns about separate args + shell).
const spawnCommand = (cmd, args, options) =>
  needsShell(cmd)
    ? spawnSync([cmd, ...args].join(' '), { ...options, shell: true })
    : spawnSync(cmd, args, options)
const run = (cmd, args, env = process.env) => {
  const result = spawnCommand(cmd, args, { cwd: root, env, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

console.log('› Building the site')
// .env sets NODE_ENV=development, which would make Vite produce React's larger dev build.
run(npm, ['--prefix', 'client', 'run', 'build'], { ...process.env, NODE_ENV: 'production' })

console.log('› Resetting the PortfolioE2E database')
const connection = await mongoose.createConnection(e2eUri, { serverSelectionTimeoutMS: 20000 }).asPromise()
await connection.dropDatabase()
await connection.close()
run(process.execPath, ['scripts/seed-admin.js'], serverEnv)
run(process.execPath, ['scripts/seed-content.js'], serverEnv)

console.log(`› Starting the server on ${baseUrl}`)
const server = spawn(process.execPath, ['server.js'], { cwd: root, env: serverEnv, stdio: 'inherit' })

// Wait until the API answers and the database is connected (up to ~60 s).
let ready = false
for (let i = 0; i < 120 && !ready; i++) {
  await new Promise((r) => setTimeout(r, 500))
  ready = await fetch(`${baseUrl}/api/projects`).then((r) => r.ok, () => false)
}
if (!ready) {
  console.error('Server did not become ready')
  server.kill()
  process.exit(1)
}

console.log('› Running Cypress')
const cypress = spawnCommand(npx, ['cypress', open ? 'open' : 'run', '--e2e', '--browser', 'electron'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    CYPRESS_BASE_URL: baseUrl,
    CYPRESS_ADMIN_EMAIL: admin.ADMIN_EMAIL,
    CYPRESS_ADMIN_PASSWORD: admin.ADMIN_PASSWORD,
  },
})

server.kill()
process.exit(cypress.status ?? 1)
