import { Router } from 'express'
import { getStats } from '../lib/db.js'
import { requireAuth } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const stats = await getStats()
    res.json({ visits: stats.visits })
  }),
)

export default router
