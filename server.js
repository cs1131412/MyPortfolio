// Entry point for the backend (local development, `npm start`, and the Vercel "app"
// service): connects to MongoDB and starts the Express server. Environment variables
// (.env locally, the dashboard on Vercel) are loaded by config/config.js, imported first.
import config from './config/config.js'
import app from './server/express.js'
import { connectToDatabase } from './server/db.js'

if (!config.mongoUri || !config.jwtSecret) {
  console.error('Missing MONGODB_URI or JWT_SECRET. Copy .env.example to .env and fill it in.')
  process.exit(1)
}

connectToDatabase()
  .then(() => {
    console.log('Connected to the database!')
  })
  .catch((err) => {
    // Log the reason only, never the connection string (it contains the password).
    console.error('Unable to connect to the database:', err.message)
  })

app.listen(config.port, (err) => {
  if (err) {
    // e.g. the port is already in use or reserved by Windows
    console.error(`Could not start server on port ${config.port}:`, err.message)
    process.exit(1)
  }
  console.info('Server started on port %s.', config.port)
})
