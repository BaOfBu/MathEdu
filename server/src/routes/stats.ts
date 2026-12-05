import { Router } from 'express'
import { mutate } from '../lib/db.js'
import { requireAuth } from '../lib/middleware.js'

const router = Router()

router.get('/', requireAuth, (_req, res) => {
  const stats = mutate((db) => db.stats)
  res.json({ visits: stats.visits })
})

export default router
