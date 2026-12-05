import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { useAuth } from '../../store/auth'
import type { ApiFpRequest, ApiLog, ApiUser } from '../../types'

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
      <p className="text-3xl font-extrabold text-pink-600 dark:text-pink-400">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  )
}

function activityBadge(type: string): string {
  switch (type) {
    case 'register':
      return 'bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300'
    case 'login':
      return 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
    case 'visit':
      return 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
    case 'post':
      return 'bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300'
    case 'admin_req':
    case 'fp_req':
      return 'bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300'
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
  }
}

function roleBadge(u: ApiUser) {
  if (u.role === 'root_admin') return 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
  if (u.role === 'admin') return 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
  if (u.userType === 'student_group') return 'bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300'
  if (u.userType === 'teacher') return 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
  return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
}

function roleLabel(u: ApiUser) {
  if (u.role === 'root_admin') return 'Admin'
  if (u.role === 'admin') return 'Admin'
  if (u.userType === 'student_group') return 'Nhóm HS'
  if (u.userType === 'teacher') return 'Giáo viên'
  return 'Học sinh'
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const isRoot = user?.role === 'root_admin'
  const [summary, setSummary] = useState({ users: 0, posts: 0, visits: 0 })
  const [users, setUsers] = useState<ApiUser[]>([])
  const [fpRequests, setFpRequests] = useState<ApiFpRequest[]>([])
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [detail, setDetail] = useState<ApiUser | null>(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [s, u, fp, lg] = await Promise.all([api.adminSummary(), api.adminUsers(), api.adminFpRequests(), api.getLogs()])
        if (!active) return
        setSummary(s)
        setUsers(u.users)
        setFpRequests(fp.fpRequests)
        setLogs(lg.logs)
      } catch {
        // ignore
      }
    }
    load()
    const timer = setInterval(load, 8000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const pendingFp = fpRequests.filter((r) => r.status === 'pending')

  async function approveAdmin(uid: string) {
    try {
      await api.adminApproveAdmin(uid)
    } catch {
      // ignore
    }
  }

  async function approveFp(id: string) {
    try {
      await api.adminApproveFp(id)
    } catch {
      // ignore
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Bảng điều khiển quản trị</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Người dùng" value={summary.users} />
        <StatCard label="Bài viết" value={summary.posts} />
        <StatCard label="Lượt truy cập" value={summary.visits} />
      </div>

      {isRoot && pendingFp.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-yellow-300 dark:border-yellow-800 rounded-2xl p-5">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3">Yêu cầu khôi phục mật khẩu</h3>
          <div className="space-y-2">
            {pendingFp.map((r) => (
              <div key={r.id} className="p-3 flex items-center justify-between gap-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl">
                <div className="min-w-0">
                  <span className="font-bold text-yellow-700 dark:text-yellow-400">🔑 Quên mật khẩu:</span>{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{r.userName}</span>{' '}
                  <span className="text-slate-500">({r.email})</span>
                </div>
                <button
                  onClick={() => void approveFp(r.id)}
                  className="px-2.5 py-1 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white font-bold shrink-0"
                >
                  Duyệt cấp mã
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3">Danh sách người dùng</h3>
        {users.length === 0 ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-6 text-sm">Chưa có người dùng nào đăng ký.</p>
        ) : (
          <div className="space-y-1">
            {users.map((u) => (
              <div key={u.uid} className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0 cursor-pointer flex-1" onClick={() => setDetail(u)}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{u.name}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${roleBadge(u)}`}>{roleLabel(u)}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {u.email}
                    {u.school ? ` • ${u.school}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isRoot && u.requestAdmin && u.role !== 'admin' && u.role !== 'root_admin' && (
                    <button
                      onClick={() => void approveAdmin(u.uid)}
                      className="px-2.5 py-1 rounded-lg bg-green-500 hover:bg-green-600 text-white text-xs font-bold"
                    >
                      Duyệt Admin
                    </button>
                  )}
                  <button
                    onClick={() => setDetail(u)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Chi tiết
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3">Nhật ký hoạt động</h3>
        {logs.length === 0 ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-6 text-sm">Chưa có hoạt động nào.</p>
        ) : (
          <div className="space-y-2">
            {logs.slice(0, 50).map((l) => (
              <div key={l.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs flex justify-between items-start gap-2">
                <div className="leading-relaxed text-slate-700 dark:text-slate-300">
                  <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded mr-1.5 ${activityBadge(l.activityType)}`}>
                    {l.activityType}
                  </span>
                  <span className="font-bold text-pink-600 dark:text-pink-400">{l.actorName}:</span> {l.message}
                </div>
                <span className="text-slate-400 shrink-0">{new Date(l.timestamp).toLocaleString('vi-VN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setDetail(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-2 text-sm text-slate-700 dark:text-slate-100"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Chi tiết người dùng</h3>
            <p><b>Tên hiển thị / Nhóm:</b> {detail.name}</p>
            <p><b>Vai trò:</b> {roleLabel(detail)}</p>
            <p><b>Email:</b> {detail.email}</p>
            {detail.school && <p><b>Trường:</b> {detail.school}</p>}
            {detail.class && <p><b>Lớp:</b> {detail.class}</p>}
            {detail.stt && <p><b>Số thứ tự:</b> {detail.stt}</p>}
            {detail.userType === 'student_group' && detail.members && detail.members.length > 0 && (
              <div className="mt-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="font-bold text-xs mb-1.5">Danh sách thành viên nhóm:</p>
                <ul className="space-y-1 text-xs">
                  {detail.members.map((m, i) => (
                    <li key={i}>• STT {m.stt || '?'}: <b>{m.name}</b></li>
                  ))}
                </ul>
              </div>
            )}
            <button
              onClick={() => setDetail(null)}
              className="w-full mt-3 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
