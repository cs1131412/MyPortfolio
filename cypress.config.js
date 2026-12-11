// Cypress end-to-end test configuration. Run with `npm run e2e` (see scripts/e2e.mjs),
// which starts the app against a separate test database and passes these values in.
import { defineConfig } from 'cypress'
import createBundler from '@bahmutov/cypress-esbuild-preprocessor'

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5400',
    specPattern: 'cypress/e2e/**/*.cy.js',
    viewportWidth: 1366,
    viewportHeight: 900,
    defaultCommandTimeout: 10000, // the hosted database can take a moment to answer
    // Bundle the test files with esbuild instead of Cypress's default webpack, which
    // cannot handle "!" in folder names (e.g. "O:\\Documents\\!Life\\...").
    setupNodeEvents(on) {
      on('file:preprocessor', createBundler())
    },
  },
  // Record an .mp4 of every spec (cypress/videos) and screenshot any failure.
  video: true,
  screenshotOnRunFailure: true,
  env: {
    adminEmail: process.env.CYPRESS_ADMIN_EMAIL,
    adminPassword: process.env.CYPRESS_ADMIN_PASSWORD,
  },
})
