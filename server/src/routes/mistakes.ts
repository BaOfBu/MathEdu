import { Router } from 'express'
import { listMistakes, createMistake } from '../lib/db.js'
import { newId } from '../lib/auth.js'
import { requireAuth } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { getRoleDisplayName } from '../lib/roles.js'
import type { Mistake } from '../types.js'

const router = Router()

router.use(requireAuth)

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const all = (await listMistakes()).sort((a, b) => b.timestamp - a.timestamp)
    const isAdmin = req.user!.role === 'admin' || req.user!.role === 'root_admin'
    const mistakes = isAdmin ? all : all.filter((m) => m.uid === req.user!.uid)
    res.json({ mistakes })
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { taskName, userAnswer, detailReason } = req.body as {
      taskName?: string
      userAnswer?: string
      detailReason?: string
    }
    const user = req.user!
    const mistake: Mistake = {
      id: newId('err'),
      uid: user.uid,
      userName: user.name,
      userRole: getRoleDisplayName(user),
      taskName: taskName ?? '',
      userAnswer: String(userAnswer ?? '(Bỏ trống)'),
      detailReason: detailReason ?? '',
      timestamp: Date.now(),
    }
    await createMistake(mistake)
    res.json({ mistake })
  }),
)

export default router
