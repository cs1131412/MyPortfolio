// Entry point for the backend. Locally (`npm start`, `npm run dev`) it connects to MongoDB
// and starts the Express server. On Vercel (the "app" service) it is loaded as a function:
// the exported app handles each request and nothing listens on a port. Environment
// variables (.env locally, the dashboard on Vercel) are loaded by config/config.js.
import express from 'express'
import config from './config/config.js'
import { connectToDatabase } from './server/db.js'

const onVercel = Boolean(process.env.VERCEL)
const missing = [
  ['MONGODB_URI', config.mongoUri],
  ['JWT_SECRET', config.jwtSecret],
]
  .filter(([, value]) => !value)
  .map(([name]) => name)

const app = express()

if (missing.length > 0) {
  if (!onVercel) {
    console.error(`Missing ${missing.join(' and ')}. Copy .env.example to .env and fill it in.`)
    process.exit(1)
  }
  // On Vercel, answer with a clear error instead of crashing the function.
  app.use((req, res) => {
    res.status(500).json({ error: `Server misconfigured: ${missing.join(', ')} not set.` })
  })
} else {
  // Imported only once the settings exist: the auth middleware needs JWT_SECRET.
  const { default: portfolioApp } = await import('./server/express.js')

  // Make sure the database is connected before a request reaches the API. The
  // connection is opened once and reused (important on Vercel, where a function
  // instance can be created on any request).
  app.use(async (req, res, next) => {
    try {
      await connectToDatabase()
      next()
    } catch (err) {
      console.error('Unable to connect to the database:', err.message) // never log the URI
      res.status(503).json({ error: 'Database unavailable, please try again shortly.' })
    }
  })
  app.use(portfolioApp)
}

if (!onVercel) {
  connectToDatabase()
    .then(() => console.log('Connected to the database!'))
    .catch((err) => console.error('Unable to connect to the database:', err.message))

  app.listen(config.port, (err) => {
    if (err) {
      // e.g. the port is already in use or reserved by Windows
      console.error(`Could not start server on port ${config.port}:`, err.message)
      process.exit(1)
    }
    console.info('Server started on port %s.', config.port)
  })
}

export default app
