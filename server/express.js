// Express app setup: middleware first, then the API routes, then the built React
// site (in production), then the error handler.
import fs from 'fs'
import path from 'path'
import express from 'express'
import cookieParser from 'cookie-parser'
import compress from 'compression'
import cors from 'cors'
import helmet from 'helmet'
import userRoutes from './routes/user.routes.js'
import authRoutes from './routes/auth.routes.js'
import contactRoutes from './routes/contact.routes.js'
import projectRoutes from './routes/project.routes.js'
import qualificationRoutes from './routes/qualification.routes.js'

const app = express()

// Behind a hosting proxy (e.g. Render), trust its X-Forwarded-* headers so
// req.secure and secure cookies work over HTTPS.
app.set('trust proxy', 1)

// Middleware must be registered before the routes, or it never runs for them.
app.use(express.json()) // parse JSON request bodies
app.use(express.urlencoded({ extended: true })) // parse form-encoded bodies
app.use(cookieParser())
app.use(compress()) // gzip responses
app.use(helmet())
app.use(cors())

const welcome = (req, res) => res.json({ message: 'Welcome to My Portfolio application.' })
app.get('/api', welcome) // health check / welcome message

// API routes
app.use('/', userRoutes)
app.use('/', authRoutes)
app.use('/', contactRoutes)
app.use('/', projectRoutes)
app.use('/', qualificationRoutes)

// Unknown API paths get a JSON 404 instead of Express's default HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` })
})

// --- The React site ----------------------------------------------------------
// In production (after `npm run build`) the same server serves the built site,
// so the website and the API share one address. In development Vite serves the
// site instead, and "/" keeps returning the welcome message.
const clientDist = path.join(import.meta.dirname, '..', 'client', 'dist')
const indexHtml = path.join(clientDist, 'index.html')

if (fs.existsSync(indexHtml)) {
  // Vite gives built JS/CSS files content-hashed names, so they can be cached for a year.
  app.use('/assets', express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }))
  // Other files (favicon, resume.pdf, ...) for a day; index.html is handled below.
  app.use(express.static(clientDist, { index: false, maxAge: '1d' }))
  // Every other page URL (/projects, /signin, ...) gets the React app, which routes in the browser.
  // index.html is never cached, so a new deploy shows up straight away.
  app.get('/{*page}', (req, res) => {
    res.set('Cache-Control', 'no-cache')
    res.sendFile(indexHtml)
  })
} else {
  app.get('/', welcome)
}

// Error handler: invalid or missing JWTs become 401s, anything else a 400.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({ error: err.name + ': ' + err.message })
  } else if (err) {
    res.status(400).json({ error: err.name + ': ' + err.message })
    console.log(err)
  }
})

export default app
