// Vercel serverless function: every /api/* and /auth/* request is routed here (see
// vercel.json) and handled by the same Express app used locally. The built React
// site is served separately as static files from Vercel's CDN.
import app from '../server/express.js'
import { connectToDatabase } from '../server/db.js'

export default async function handler(req, res) {
  try {
    await connectToDatabase() // reused across requests on a warm instance
  } catch (err) {
    console.error('Unable to connect to the database:', err.message) // never log the URI
    res.statusCode = 503
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Database unavailable, please try again shortly.' }))
    return
  }
  return app(req, res)
}
