import { NavLink } from 'react-router-dom'
import { useAuth, isAdmin, roleDisplayName } from '../../store/auth'
import { useTheme } from '../../store/theme'
import { useState } from 'react'
import ProfileModal from './ProfileModal'

interface Props {
  mistakeCount: number
  onOpenMistakes: () => void
  onNavigate?: () => void
}

const navItem = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
    isActive ? 'bg-pink-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
  }`

export default function Sidebar({ mistakeCount, onOpenMistakes, onNavigate }: Props) {
  const { user, logout, requestAdmin } = useAuth()
  const { theme, toggle } = useTheme()
  const [showProfile, setShowProfile] = useState(false)
  if (!user) return null

  const admin = isAdmin(user)
  const canRequestAdmin = user.userType === 'teacher' && !admin && !user.requestAdmin

  async function handleRequestAdmin() {
    try {
      await requestAdmin()
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-col h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4">
      <div className="flex items-center gap-2 px-2 py-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white font-black flex items-center justify-center">
          M
        </div>
        <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100">MathEdu</span>
      </div>

      <nav className="space-y-1">
        <NavLink to="/" end className={navItem} onClick={onNavigate}>
          <span>📚</span> Khóa học
        </NavLink>
        <NavLink to="/forum" className={navItem} onClick={onNavigate}>
          <span>💬</span> Diễn đàn
        </NavLink>
        <NavLink to="/tutor" className={navItem} onClick={onNavigate}>
          <span>🤖</span> Trợ giảng AI
        </NavLink>
        {admin && (
          <NavLink to="/admin" className={navItem} onClick={onNavigate}>
            <span>⚙️</span> Quản trị
          </NavLink>
        )}
      </nav>

      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
        <button
          onClick={onOpenMistakes}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span className="flex items-center gap-3">
            <span>📊</span> Thống kê lỗi
          </span>
          <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 text-xs font-bold">
            {mistakeCount}
          </span>
        </button>

        {canRequestAdmin && (
          <button
            onClick={handleRequestAdmin}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-950"
          >
            <span>🛡️</span> Yêu cầu quyền Admin
          </button>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 text-white font-bold flex items-center justify-center shrink-0">
            {(user.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{roleDisplayName(user)}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 mt-2">
          <button
            onClick={() => setShowProfile(true)}
            className="py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Hồ sơ
          </button>
          <button
            onClick={toggle}
            className="py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? '☀️ Sáng' : '🌙 Tối'}
          </button>
          <button
            onClick={() => void logout()}
            className="py-2 rounded-lg text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
          >
            Thoát
          </button>
        </div>
      </div>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  )
}
