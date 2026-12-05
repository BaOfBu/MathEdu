import { Router } from 'express'
import { mutate } from '../lib/db.js'
import { requireAuth, requireAdmin, requireRootAdmin } from '../lib/middleware.js'
import { toPublicUser } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'

const router = Router()

router.use(requireAuth, requireAdmin)

router.get('/summary', (_req, res) => {
  const db = mutate((d) => d)
  res.json({
    users: db.users.length,
    posts: db.posts.length,
    visits: db.stats.visits,
  })
})

router.get('/users', (_req, res) => {
  const users = [...mutate((db) => db.users)]
    .filter((u) => u.uid !== 'root_admin_01')
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(toPublicUser)
  res.json({ users })
})

router.post('/users/:uid/approve-admin', requireRootAdmin, (req, res) => {
  const uid = req.params.uid
  const updated = mutate((db) => {
    const u = db.users.find((x) => x.uid === uid)
    if (!u) return null
    u.role = 'admin'
    u.requestAdmin = false
    return u
  })
  if (!updated) {
    res.status(404).json({ error: 'Không tìm thấy người dùng.' })
    return
  }
  logActivity(`Duyệt quyền Admin cho ${updated.name}`, req.user!, 'admin_req')
  res.json({ user: toPublicUser(updated) })
})

router.get('/fp-requests', (_req, res) => {
  const fpRequests = [...mutate((db) => db.fpRequests)].sort((a, b) => b.createdAt - a.createdAt)
  res.json({ fpRequests })
})

router.post('/fp-requests/:id/approve', requireRootAdmin, (req, res) => {
  const id = req.params.id
  const updated = mutate((db) => {
    const r = db.fpRequests.find((x) => x.id === id)
    if (!r) return null
    r.status = 'approved'
    return r
  })
  if (!updated) {
    res.status(404).json({ error: 'Không tìm thấy yêu cầu.' })
    return
  }
  logActivity('Admin đã duyệt yêu cầu cấp lại mật khẩu', req.user!, 'admin_req')
  res.json({ fpRequest: updated })
})

export default router
