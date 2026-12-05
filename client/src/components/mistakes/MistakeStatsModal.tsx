import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { useAuth, isAdmin } from '../../store/auth'
import type { ApiMistake, ApiUser } from '../../types'

interface Props {
  onClose: () => void
}

interface Group {
  key: string
  uid: string
  userName: string
  taskName: string
  entries: ApiMistake[]
}

export default function MistakeStatsModal({ onClose }: Props) {
  const { user } = useAuth()
  const [mistakes, setMistakes] = useState<ApiMistake[]>([])
  const [users, setUsers] = useState<ApiUser[]>([])
  const [filterUid, setFilterUid] = useState('ALL')
  const [detail, setDetail] = useState<Group | null>(null)
  const admin = isAdmin(user)

  useEffect(() => {
    void (async () => {
      try {
        const m = await api.getMistakes()
        setMistakes(m.mistakes)
      } catch {
        // ignore
      }
      if (admin) {
        try {
          const u = await api.adminUsers()
          setUsers(u.users)
        } catch {
          // ignore
        }
      }
    })()
  }, [admin])

  const groups = useMemo<Group[]>(() => {
    const filtered = admin ? (filterUid === 'ALL' ? mistakes : mistakes.filter((m) => m.uid === filterUid)) : mistakes
    const map = new Map<string, Group>()
    filtered.forEach((item) => {
      const key = `${item.uid}__${item.taskName}`
      if (!map.has(key)) {
        map.set(key, { key, uid: item.uid, userName: item.userName, taskName: item.taskName, entries: [] })
      }
      map.get(key)!.entries.push(item)
    })
    return Array.from(map.values())
  }, [mistakes, admin, filterUid])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl"
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Thống kê lỗi sai</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            ✕
          </button>
        </div>

        {admin && (
          <div className="px-5 pt-4">
            <select
              value={filterUid}
              onChange={(e) => setFilterUid(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Tất cả học sinh / nhóm học sinh</option>
              {users
                .filter((u) => u.userType === 'student' || u.userType === 'student_group')
                .map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.name}
                  </option>
                ))}
            </select>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {groups.length === 0 ? (
            <p className="text-center text-slate-500 dark:text-slate-400 py-8 text-sm">Chưa ghi nhận lỗi sai nào!</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2">Người dùng</th>
                  <th className="py-2">Nhiệm vụ</th>
                  <th className="py-2 text-center">Số lần</th>
                  <th className="py-2 text-center">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.key} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-3 pr-3 font-semibold">{g.userName}</td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{g.taskName}</td>
                    <td className="py-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold text-xs">
                        {g.entries.length} lần
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => setDetail(g)}
                        className="w-8 h-8 rounded-lg bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-300 inline-flex items-center justify-center"
                      >
                        👁
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60" onClick={() => setDetail(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[80vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl"
          >
            <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-slate-100">
                {detail.taskName} - {detail.userName}
              </h4>
              <button onClick={() => setDetail(null)} className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {detail.entries.map((e, idx) => (
                <div key={e.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between font-bold text-red-600 dark:text-red-400">
                    <span>Lần sai #{detail.entries.length - idx}</span>
                    <span className="text-slate-400 font-normal">{new Date(e.timestamp).toLocaleString('vi-VN')}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <b>Câu trả lời đã nhập:</b> <span className="text-pink-600 dark:text-pink-400">{e.userAnswer}</span>
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    <b>Chi tiết lỗi sai:</b> {e.detailReason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
