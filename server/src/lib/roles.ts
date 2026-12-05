import type { User } from '../types.js'

export function normalizeText(str: string | undefined): string {
  return String(str ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function stripVietnameseDiacritics(str: string | undefined): string {
  return normalizeText(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

export function isRootAdminCandidate(name: string | undefined, userType: string | undefined): boolean {
  return userType === 'teacher' && stripVietnameseDiacritics(name) === 'truong hai chau'
}

export function isAdminUser(user: User | null | undefined): boolean {
  return !!user && (user.role === 'admin' || user.role === 'root_admin')
}

export function getRoleDisplayName(user: User | null | undefined): string {
  if (!user) return 'Khách'
  if (user.role === 'root_admin') return 'Admin'
  if (user.role === 'admin') return 'Quản trị viên (Admin)'
  if (user.userType === 'teacher') return 'Giáo viên'
  if (user.userType === 'student_group') return 'Nhóm học sinh'
  return 'Học sinh'
}

export function toPublicUser(user: User) {
  const { passwordHash: _ph, salt: _s, ...rest } = user
  return rest
}
