import { useState } from 'react'
import { useAuth } from '../../store/auth'
import type { GroupMember, UserType } from '../../types'
import ForgotPasswordModal from './ForgotPasswordModal'

type Tab = 'login' | 'register'

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400'

export default function AuthScreen() {
  const { login, register } = useAuth()
  const [tab, setTab] = useState<Tab>('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showForgot, setShowForgot] = useState(false)

  // login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // register
  const [role, setRole] = useState<UserType>('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [school, setSchool] = useState('')
  const [cls, setCls] = useState('')
  const [stt, setStt] = useState('')
  const [requestAdmin, setRequestAdmin] = useState(false)
  const [members, setMembers] = useState<GroupMember[]>([{ name: '', stt: '' }, { name: '', stt: '' }])

  const nameLabel = role === 'student_group' ? 'Tên nhóm' : role === 'teacher' ? 'Họ và tên Giáo viên' : 'Họ và tên'

  function setMember(i: number, field: 'name' | 'stt', value: string) {
    setMembers((prev) => prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)))
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(loginEmail, loginPassword)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register({
        name,
        email,
        password,
        userType: role,
        school,
        class: cls,
        stt,
        members: role === 'student_group' ? members.filter((m) => m.name || m.stt) : undefined,
        requestAdmin: role === 'teacher' ? requestAdmin : false,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 text-white text-2xl font-black mb-3">
            M
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">MathEdu</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Nền tảng học Toán tương tác</p>
        </div>

        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-5">
          <button
            onClick={() => {
              setTab('login')
              setError('')
            }}
            className={`flex-1 pb-2 text-sm font-bold border-b-2 transition-colors ${
              tab === 'login'
                ? 'border-pink-500 text-pink-600 dark:text-pink-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => {
              setTab('register')
              setError('')
            }}
            className={`flex-1 pb-2 text-sm font-bold border-b-2 transition-colors ${
              tab === 'register'
                ? 'border-pink-500 text-pink-600 dark:text-pink-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            Đăng ký
          </button>
        </div>

        {error && <p className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email"
              className={inputCls}
            />
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Mật khẩu"
              className={inputCls}
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-bold text-sm"
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => setShowForgot(true)}
              className="w-full py-1 text-xs text-slate-500 hover:text-pink-600"
            >
              Quên mật khẩu?
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <select value={role} onChange={(e) => setRole(e.target.value as UserType)} className={inputCls}>
              <option value="student">Học sinh</option>
              <option value="student_group">Nhóm học sinh</option>
              <option value="teacher">Giáo viên</option>
            </select>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={nameLabel} className={inputCls} />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email đăng nhập" className={inputCls} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (tối thiểu 6 ký tự)"
              className={inputCls}
            />
            <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Trường (tùy chọn)" className={inputCls} />

            {role === 'student' && (
              <div className="grid grid-cols-2 gap-2">
                <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Lớp (VD: 8A)" className={inputCls} />
                <input value={stt} onChange={(e) => setStt(e.target.value)} placeholder="Số thứ tự" className={inputCls} />
              </div>
            )}

            {role === 'student_group' && (
              <div className="space-y-2">
                <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Lớp (VD: 8A)" className={inputCls} />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Danh sách thành viên:</p>
                {members.map((m, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={m.name}
                      onChange={(e) => setMember(i, 'name', e.target.value)}
                      placeholder="Họ và tên"
                      className={inputCls}
                    />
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
                <button
                  type="button"
                  onClick={() => setMembers((prev) => [...prev, { name: '', stt: '' }])}
                  className="text-xs text-pink-600 font-bold"
                >
                  + Thêm thành viên
                </button>
              </div>
            )}

            {role === 'teacher' && (
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={requestAdmin}
                  onChange={(e) => setRequestAdmin(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                Yêu cầu cấp quyền Admin
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-bold text-sm"
            >
              Đăng ký
            </button>
          </form>
        )}
      </div>

      {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
    </div>
  )
}
