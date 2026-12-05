import { create } from 'zustand'
import { api, getToken, setToken } from '../lib/api'
import type { ApiUser, RegisterInput } from '../types'

interface AuthStore {
  user: ApiUser | null
  initializing: boolean
  init: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (body: RegisterInput) => Promise<void>
  logout: () => Promise<void>
  setUser: (u: ApiUser) => void
  requestAdmin: () => Promise<void>
}

export const useAuth = create<AuthStore>((set) => ({
  user: null,
  initializing: true,

  init: async () => {
    if (!getToken()) {
      set({ initializing: false })
      return
    }
    try {
      const { user } = await api.me()
      set({ user, initializing: false })
    } catch {
      setToken(null)
      set({ user: null, initializing: false })
    }
  },

  login: async (email, password) => {
    const { token, user } = await api.login(email, password)
    setToken(token)
    set({ user })
  },

  register: async (body) => {
    const { token, user } = await api.register(body)
    setToken(token)
    set({ user })
  },

  logout: async () => {
    try {
      await api.logout()
    } catch {
      // ignore network errors on logout
    }
    setToken(null)
    set({ user: null })
  },

  setUser: (u) => set({ user: u }),

  requestAdmin: async () => {
    const { user } = await api.requestAdmin()
    set({ user })
  },
}))

export function isAdmin(user: ApiUser | null): boolean {
  return !!user && (user.role === 'admin' || user.role === 'root_admin')
}

export function roleDisplayName(user: ApiUser | null): string {
  if (!user) return 'Khách'
  if (user.role === 'root_admin') return 'Admin'
  if (user.role === 'admin') return 'Quản trị viên (Admin)'
  if (user.userType === 'teacher') return 'Giáo viên'
  if (user.userType === 'student_group') return 'Nhóm học sinh'
  return 'Học sinh'
}
