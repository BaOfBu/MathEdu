import { Router } from 'express'
import { getDb, mutate } from '../lib/db.js'
import { hashPassword, verifyPassword, createToken, newId } from '../lib/auth.js'
import { requireAuth } from '../lib/middleware.js'
import { isRootAdminCandidate, getRoleDisplayName, toPublicUser } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'
import type { GroupMember, User, UserType } from '../types.js'

const router = Router()

function findUserByEmail(email: string): User | undefined {
  const norm = email.trim().toLowerCase()
  return getDb().users.find((u) => u.email === norm)
}

function createSession(uid: string): string {
  const token = createToken()
  mutate((db) => {
    db.sessions[token] = { uid, createdAt: Date.now() }
  })
  return token
}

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

router.post('/register', (req, res) => {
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
  if (findUserByEmail(email)) {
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
    createdAt: now,
    lastActiveAt: now,
  }

  mutate((db) => {
    db.users.push(user)
    db.stats.visits += 1
  })
  const token = createSession(uid)
  logActivity(`Đăng ký tài khoản mới: ${name} (${getRoleDisplayName(user)})`, user, 'register')
  res.json({ token, user: toPublicUser(user) })
})

router.post('/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string }
  const norm = (email ?? '').trim().toLowerCase()
  if (!norm || !password) {
    res.status(400).json({ error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' })
    return
  }
  const found = findUserByEmail(norm)
  if (!found) {
    res.status(404).json({ error: 'Không tìm thấy tài khoản với email này.' })
    return
  }
  if (!verifyPassword(password, found.salt, found.passwordHash)) {
    res.status(401).json({ error: 'Mật khẩu không chính xác.' })
    return
  }
  const updated = mutate((db) => {
    const u = db.users.find((x) => x.uid === found.uid)!
    u.lastActiveAt = Date.now()
    if (isRootAdminCandidate(u.name, u.userType) && u.role !== 'root_admin') {
      u.role = 'root_admin'
      u.requestAdmin = false
    }
    db.stats.visits += 1
    return u
  })
  const token = createSession(updated.uid)
  logActivity(`Đăng nhập hệ thống (${getRoleDisplayName(updated)})`, updated, 'login')
  res.json({ token, user: toPublicUser(updated) })
})

router.post('/logout', requireAuth, (req, res) => {
  const token = (req.headers.authorization ?? '').slice(7)
  mutate((db) => {
    delete db.sessions[token]
  })
  res.json({ ok: true })
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: toPublicUser(req.user!) })
})

router.put('/profile', requireAuth, (req, res) => {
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
  const updated = mutate((db) => {
    const u = db.users.find((x) => x.uid === req.user!.uid)!
    u.name = name.trim()
    u.school = school ?? u.school
    if (u.userType === 'student') {
      u.class = cls ?? u.class
      u.stt = stt ?? u.stt
    } else if (u.userType === 'student_group') {
      u.class = cls ?? u.class
      u.members = members ?? u.members
    }
    return u
  })
  res.json({ user: toPublicUser(updated) })
})

router.post('/request-admin', requireAuth, (req, res) => {
  const updated = mutate((db) => {
    const u = db.users.find((x) => x.uid === req.user!.uid)!
    u.requestAdmin = true
    return u
  })
  logActivity('Gửi yêu cầu cấp quyền Admin', updated, 'admin_req')
  res.json({ user: toPublicUser(updated) })
})

router.post('/forgot-password', (req, res) => {
  const { email } = req.body as { email?: string }
  const norm = (email ?? '').trim().toLowerCase()
  const user = findUserByEmail(norm)
  if (!user) {
    res.status(404).json({ error: 'Email này chưa được đăng ký trên hệ thống.' })
    return
  }
  const reqId = newId('fp')
  mutate((db) => {
    db.fpRequests.unshift({
      id: reqId,
      email: norm,
      userName: user.name,
      status: 'pending',
      createdAt: Date.now(),
    })
  })
  logActivity(`Yêu cầu khôi phục mật khẩu cho tài khoản: ${user.name} (${norm})`, user, 'fp_req')
  res.json({ reqId })
})

router.post('/reset-password', (req, res) => {
  const { email, code, newPassword } = req.body as {
    email?: string
    code?: string
    newPassword?: string
  }
  const norm = (email ?? '').trim().toLowerCase()
  if (!newPassword || newPassword.length < 6) {
    res.status(400).json({ error: 'Mật khẩu mới cần có ít nhất 6 ký tự.' })
    return
  }
  const fp = getDb().fpRequests.find((r) => r.email === norm && r.status === 'approved')
  if (!fp) {
    res.status(400).json({ error: 'Chưa có yêu cầu khôi phục nào được duyệt cho email này.' })
    return
  }
  if (code !== '123456') {
    res.status(400).json({ error: 'Mã xác nhận chưa chính xác (gợi ý: 123456).' })
    return
  }
  const { hash, salt } = hashPassword(newPassword)
  const updated = mutate((db) => {
    const u = db.users.find((x) => x.email === norm)!
    u.passwordHash = hash
    u.salt = salt
    db.fpRequests = db.fpRequests.filter((r) => r.id !== fp.id)
    return u
  })
  logActivity('Đã đổi mật khẩu mới thành công', updated, 'fp_done')
  res.json({ ok: true })
})

export default router
