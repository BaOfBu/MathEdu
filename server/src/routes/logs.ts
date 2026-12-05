import { Router } from 'express'
import { mutate } from '../lib/db.js'
import { requireAuth, requireAdmin } from '../lib/middleware.js'

const router = Router()

router.get('/', requireAuth, requireAdmin, (_req, res) => {
  const logs = [...mutate((db) => db.logs)].sort((a, b) => b.timestamp - a.timestamp)
  res.json({ logs })
})

export default router
