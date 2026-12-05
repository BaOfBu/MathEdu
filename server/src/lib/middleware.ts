import type { NextFunction, Request, Response } from 'express'
import { getDb } from './db.js'

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    res.status(401).json({ error: 'Chưa đăng nhập.' })
    return
  }
  const session = getDb().sessions[token]
  if (!session) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' })
    return
  }
  const user = getDb().users.find((u) => u.uid === session.uid)
  if (!user) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' })
    return
  }
  req.user = user
  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'root_admin')) {
    res.status(403).json({ error: 'Chức năng này chỉ dành cho Quản trị viên.' })
    return
  }
  next()
}

export function requireRootAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'root_admin') {
    res.status(403).json({ error: 'Chức năng này chỉ dành cho Admin.' })
    return
  }
  next()
}
