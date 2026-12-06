import { Router } from 'express'
import {
  findUserByEmail,
  createUser,
  updateUser,
  createSession,
  deleteSession,
  createFpRequest,
  findApprovedFp,
  deleteFpRequest,
  incrementVisits,
} from '../lib/db.js'
import { hashPassword, verifyPassword, createToken, newId } from '../lib/auth.js'
import { requireAuth } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { isRootAdminCandidate, getRoleDisplayName, toPublicUser } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'
import type { GroupMember, User, UserType } from '../types.js'

const router = Router()

interface RegisterBody {
  name?: string
  email?: string
  password?: string
  userType?: string
  school?: string
  class?: string
  stt?: string
  members?: GroupMember[]
  requestAdmin?: boolean
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = req.body as RegisterBody
    const name = (body.name ?? '').trim()
    const email = (body.email ?? '').trim().toLowerCase()
    const password = body.password ?? ''
    const userType = (body.userType ?? 'student') as UserType

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Vui lòng nhập đầy đủ Họ tên, Email và Mật khẩu.' })
      return
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Mật khẩu cần có ít nhất 6 ký tự.' })
      return
    }
    if (await findUserByEmail(email)) {
      res.status(409).json({ error: 'Email này đã được đăng ký trước đó. Hãy đăng nhập hoặc dùng email khác.' })
      return
    }
    if (userType === 'student_group' && (!body.members || body.members.length === 0)) {
      res.status(400).json({ error: 'Vui lòng nhập ít nhất 1 thành viên (Tên và STT) cho nhóm học sinh.' })
      return
    }

    const isRoot = isRootAdminCandidate(name, userType)
    const { hash, salt } = hashPassword(password)
    const uid = newId('user')
    const now = Date.now()
    const user: User = {
      uid,
      id: uid,
      name,
      email,
      passwordHash: hash,
      salt,
      leaderEmail: userType === 'student_group' ? email : '',
      school: body.school ?? '',
      class: body.class ?? '',
      stt: body.stt ?? '',
      members: body.members ?? [],
      userType,
      role: isRoot ? 'root_admin' : userType === 'teacher' ? 'teacher' : 'student',
      requestAdmin: isRoot ? false : !!body.requestAdmin,
      bonusPoints: 0,
      createdAt: now,
      lastActiveAt: now,
    }

    await createUser(user)
    await incrementVisits()
    const token = createToken()
    await createSession(token, { uid, createdAt: Date.now() })
    await logActivity(`Đăng ký tài khoản mới: ${name} (${getRoleDisplayName(user)})`, user, 'register')
    res.json({ token, user: toPublicUser(user) })
  }),
)

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string }
    const norm = (email ?? '').trim().toLowerCase()
    if (!norm || !password) {
      res.status(400).json({ error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' })
      return
    }
    const found = await findUserByEmail(norm)
    if (!found) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản với email này.' })
      return
    }
    if (!verifyPassword(password, found.salt, found.passwordHash)) {
      res.status(401).json({ error: 'Mật khẩu không chính xác.' })
      return
    }
    const patch: Partial<User> = { lastActiveAt: Date.now() }
    if (isRootAdminCandidate(found.name, found.userType) && found.role !== 'root_admin') {
      patch.role = 'root_admin'
      patch.requestAdmin = false
    }
    const updated = (await updateUser(found.uid, patch)) ?? found
    const token = createToken()
    await createSession(token, { uid: updated.uid, createdAt: Date.now() })
    await incrementVisits()
    await logActivity(`Đăng nhập hệ thống (${getRoleDisplayName(updated)})`, updated, 'login')
    res.json({ token, user: toPublicUser(updated) })
  }),
)

router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    const token = (req.headers.authorization ?? '').slice(7)
    await deleteSession(token)
    res.json({ ok: true })
  }),
)

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: toPublicUser(req.user!) })
})

router.put(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, school, class: cls, stt, members } = req.body as {
      name?: string
      school?: string
      class?: string
      stt?: string
      members?: GroupMember[]
    }
    if (!name || !name.trim()) {
      res.status(400).json({ error: 'Tên hiển thị không được để trống.' })
      return
    }
    const u = req.user!
    const patch: Partial<User> = { name: name.trim(), school: school ?? u.school }
    if (u.userType === 'student') {
      patch.class = cls ?? u.class
      patch.stt = stt ?? u.stt
    } else if (u.userType === 'student_group') {
      patch.class = cls ?? u.class
      patch.members = members ?? u.members
    }
    const updated = (await updateUser(u.uid, patch)) ?? u
    res.json({ user: toPublicUser(updated) })
  }),
)

router.post(
  '/request-admin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const u = req.user!
    const updated = (await updateUser(u.uid, { requestAdmin: true })) ?? u
    await logActivity('Gửi yêu cầu cấp quyền Admin', updated, 'admin_req')
    res.json({ user: toPublicUser(updated) })
  }),
)

router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = req.body as { email?: string }
    const norm = (email ?? '').trim().toLowerCase()
    const user = await findUserByEmail(norm)
    if (!user) {
      res.status(404).json({ error: 'Email này chưa được đăng ký trên hệ thống.' })
      return
    }
    const reqId = newId('fp')
    await createFpRequest({
      id: reqId,
      email: norm,
      userName: user.name,
      status: 'pending',
      createdAt: Date.now(),
    })
    await logActivity(`Yêu cầu khôi phục mật khẩu cho tài khoản: ${user.name} (${norm})`, user, 'fp_req')
    res.json({ reqId })
  }),
)

router.post(
  '/reset-password',
  asyncHandler(async (req, res) => {
    const { email, code, newPassword } = req.body as { email?: string; code?: string; newPassword?: string }
    const norm = (email ?? '').trim().toLowerCase()
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'Mật khẩu mới cần có ít nhất 6 ký tự.' })
      return
    }
    const fp = await findApprovedFp(norm)
    if (!fp) {
      res.status(400).json({ error: 'Chưa có yêu cầu khôi phục nào được duyệt cho email này.' })
      return
    }
    if (code !== '123456') {
      res.status(400).json({ error: 'Mã xác nhận chưa chính xác (gợi ý: 123456).' })
      return
    }
    const user = await findUserByEmail(norm)
    if (!user) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản.' })
      return
    }
    const { hash, salt } = hashPassword(newPassword)
    const updated = (await updateUser(user.uid, { passwordHash: hash, salt })) ?? user
    await deleteFpRequest(fp.id)
    await logActivity('Đã đổi mật khẩu mới thành công', updated, 'fp_done')
    res.json({ ok: true })
  }),
)

router.post(
  '/bonus-points',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { points } = req.body as { points?: number }
    const amount = Math.min(Math.max(points ?? 0, 0), 100)
    if (amount === 0) {
      res.json({ ok: true, bonusPoints: req.user!.bonusPoints ?? 0 })
      return
    }
    const current = req.user!.bonusPoints ?? 0
    const updated = (await updateUser(req.user!.uid, { bonusPoints: current + amount })) ?? req.user!
    res.json({ ok: true, bonusPoints: updated.bonusPoints ?? current + amount })
  }),
)

export default router
