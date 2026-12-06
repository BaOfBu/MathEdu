import type {
  ApiFpRequest,
  ApiLog,
  ApiMistake,
  ApiPost,
  ApiUser,
  MistakeInput,
  PostInput,
  ProfileInput,
  RegisterInput,
} from '../types'

const TOKEN_KEY = 'mathedu_token'
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers })
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`)
  }
  return data
}

export const api = {
  register: (body: RegisterInput) =>
    request<{ token: string; user: ApiUser }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (email: string, password: string) =>
    request<{ token: string; user: ApiUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  me: () => request<{ user: ApiUser }>('/auth/me'),
  updateProfile: (body: ProfileInput) =>
    request<{ user: ApiUser }>('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  requestAdmin: () => request<{ user: ApiUser }>('/auth/request-admin', { method: 'POST' }),
  forgotPassword: (email: string) =>
    request<{ reqId: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (email: string, code: string, newPassword: string) =>
    request<{ ok: boolean }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    }),

  getPosts: () => request<{ posts: ApiPost[] }>('/posts'),
  createPost: (body: PostInput) => request<{ post: ApiPost }>('/posts', { method: 'POST', body: JSON.stringify(body) }),

  getMistakes: () => request<{ mistakes: ApiMistake[] }>('/mistakes'),
  recordMistake: (body: MistakeInput) =>
    request<{ mistake: ApiMistake }>('/mistakes', { method: 'POST', body: JSON.stringify(body) }),

  getLogs: () => request<{ logs: ApiLog[] }>('/logs'),
  getStats: () => request<{ visits: number }>('/stats'),

  adminSummary: () => request<{ users: number; posts: number; visits: number }>('/admin/summary'),
  adminUsers: () => request<{ users: ApiUser[] }>('/admin/users'),
  adminApproveAdmin: (uid: string) =>
    request<{ user: ApiUser }>(`/admin/users/${uid}/approve-admin`, { method: 'POST' }),
  adminFpRequests: () => request<{ fpRequests: ApiFpRequest[] }>('/admin/fp-requests'),
  adminApproveFp: (id: string) =>
    request<{ fpRequest: ApiFpRequest }>(`/admin/fp-requests/${id}/approve`, { method: 'POST' }),

  chat: (systemPrompt: string, messages: { role: string; text: string }[]) =>
    request<{ reply: string }>('/chat', { method: 'POST', body: JSON.stringify({ systemPrompt, messages }) }),

  addBonusPoints: (points: number) =>
    request<{ ok: boolean; bonusPoints: number }>('/auth/bonus-points', { method: 'POST', body: JSON.stringify({ points }) }),
}
