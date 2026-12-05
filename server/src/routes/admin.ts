import { Router } from 'express'
import { listUsers, listPosts, updateUser, listFpRequests, updateFpRequest, getStats } from '../lib/db.js'
import { requireAuth, requireAdmin, requireRootAdmin } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { toPublicUser } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'

const router = Router()

router.use(requireAuth, requireAdmin)

router.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    const [users, posts, stats] = await Promise.all([listUsers(), listPosts(), getStats()])
    res.json({
      users: users.length,
      posts: posts.length,
      visits: stats.visits,
    })
  }),
)

router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const users = (await listUsers())
      .filter((u) => u.uid !== 'root_admin_01')
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(toPublicUser)
    res.json({ users })
  }),
)

router.post(
  '/users/:uid/approve-admin',
  requireRootAdmin,
  asyncHandler(async (req, res) => {
    const uid = req.params.uid
    const updated = await updateUser(uid, { role: 'admin', requestAdmin: false })
    if (!updated) {
      res.status(404).json({ error: 'Không tìm thấy người dùng.' })
      return
    }
    await logActivity(`Duyệt quyền Admin cho ${updated.name}`, req.user!, 'admin_req')
    res.json({ user: toPublicUser(updated) })
  }),
)

router.get(
  '/fp-requests',
  asyncHandler(async (_req, res) => {
    const fpRequests = (await listFpRequests()).sort((a, b) => b.createdAt - a.createdAt)
    res.json({ fpRequests })
  }),
)

router.post(
  '/fp-requests/:id/approve',
  requireRootAdmin,
  asyncHandler(async (req, res) => {
    const id = req.params.id
    const updated = await updateFpRequest(id, { status: 'approved' })
    if (!updated) {
      res.status(404).json({ error: 'Không tìm thấy yêu cầu.' })
      return
    }
    await logActivity('Admin đã duyệt yêu cầu cấp lại mật khẩu', req.user!, 'admin_req')
    res.json({ fpRequest: updated })
  }),
)

export default router
