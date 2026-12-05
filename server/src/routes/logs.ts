import { Router } from 'express'
import { listLogs } from '../lib/db.js'
import { requireAuth, requireAdmin } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const logs = (await listLogs()).sort((a, b) => b.timestamp - a.timestamp)
    res.json({ logs })
  }),
)

export default router
