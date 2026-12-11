// Opens the MongoDB connection once and reuses it. On a normal server this runs at
// startup; on Vercel each serverless function instance calls it per request, and the
// cached promise means warm instances reuse the existing connection.
import dns from 'dns'
import mongoose from 'mongoose'
import config from '../config/config.js'

// Some systems (Node 24.14+) can't resolve Atlas "mongodb+srv" addresses with the
// system DNS; the course skeleton forces 8.8.8.8 for that. It's opt-in here because
// networks that block outside DNS servers (e.g. VPNs) then can't connect at all.
if (process.env.DNS_SERVER) {
  dns.setServers([process.env.DNS_SERVER])
}

let connection = null // the connection promise, shared by every caller

export function connectToDatabase() {
  if (!connection) {
    connection = mongoose.connect(config.mongoUri).catch((err) => {
      connection = null // let the next request try again
      throw err
    })
  }
  return connection
}
