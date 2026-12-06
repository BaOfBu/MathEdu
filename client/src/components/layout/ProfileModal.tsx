import { useState } from 'react'
import { api } from '../../lib/api'
import { useAuth } from '../../store/auth'
import type { GroupMember } from '../../types'

interface Props {
  onClose: () => void
}

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400'

export default function ProfileModal({ onClose }: Props) {
  const { user, setUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [school, setSchool] = useState(user?.school ?? '')
  const [cls, setCls] = useState(user?.class ?? '')
  const [stt, setStt] = useState(user?.stt ?? '')
  const [members, setMembers] = useState<GroupMember[]>(user?.members?.length ? user.members : [{ name: '', stt: '' }])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!user) return null

  function setMember(i: number, field: 'name' | 'stt', value: string) {
    setMembers((prev) => prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)))
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { user: updated } = await api.updateProfile({
        name,
        school,
        class: cls,
        stt,
        members: user!.userType === 'student_group' ? members : undefined,
      })
      setUser(updated)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-3"
      >
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Hồ sơ cá nhân</h3>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40">
          <span className="text-lg">🏆</span>
          <div>
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">Điểm thưởng</p>
            <p className="text-xl font-black text-amber-700 dark:text-amber-300">{user.bonusPoints ?? 0} điểm</p>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên hiển thị" className={inputCls} />
        <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Trường" className={inputCls} />
        {user.userType === 'student' && (
          <div className="grid grid-cols-2 gap-2">
            <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Lớp" className={inputCls} />
            <input value={stt} onChange={(e) => setStt(e.target.value)} placeholder="Số thứ tự" className={inputCls} />
          </div>
        )}
        {user.userType === 'student_group' && (
          <div className="space-y-2">
            <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Lớp" className={inputCls} />
            {members.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={m.name} onChange={(e) => setMember(i, 'name', e.target.value)} placeholder="Họ và tên" className={inputCls} />
                <input
                  value={m.stt}
                  onChange={(e) => setMember(i, 'stt', e.target.value)}
                  placeholder="STT"
                  className="w-20 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-center text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setMembers((prev) => prev.filter((_, idx) => idx !== i))}
                  className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950 shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setMembers((prev) => [...prev, { name: '', stt: '' }])} className="text-xs text-pink-600 font-bold">
              + Thêm thành viên
            </button>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300">
            Đóng
          </button>
          <button type="submit" disabled={busy} className="flex-1 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white text-sm font-bold">
            Lưu
          </button>
        </div>
      </form>
    </div>
  )
}
