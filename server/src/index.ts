import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectDb, closeDb } from './lib/db.js'
import chatRouter from './routes/chat.js'
import authRouter from './routes/auth.js'
import postsRouter from './routes/posts.js'
import mistakesRouter from './routes/mistakes.js'
import logsRouter from './routes/logs.js'
import statsRouter from './routes/stats.js'
import adminRouter from './routes/admin.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 4000

const corsOrigin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true
app.use(cors({ origin: corsOrigin }))
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => res.json({ ok: true, ts: Date.now() }))
app.use('/api', chatRouter)
app.use('/api/auth', authRouter)
app.use('/api/posts', postsRouter)
app.use('/api/mistakes', mistakesRouter)
app.use('/api/logs', logsRouter)
app.use('/api/stats', statsRouter)
app.use('/api/admin', adminRouter)

// Serve the built React app (production). In dev, Vite serves the client and
// proxies /api here.
const dist = path.resolve(__dirname, '../../client/dist')
app.use(express.static(dist))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next()
  res.sendFile(path.join(dist, 'index.html'), (err) => (err ? next() : undefined))
})

async function main(): Promise<void> {
  await connectDb()
  const server = app.listen(PORT, () => {
    console.log(`[server] API + static on http://localhost:${PORT}`)
  })
  const shutdown = (): void => {
    server.close()
    void closeDb()
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

main().catch((err) => {
  console.error('[server] failed to start:', err)
  process.exit(1)
})
