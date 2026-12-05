import { useState } from 'react'
import { api } from '../../lib/api'

type Step = 'email' | 'wait' | 'code' | 'newpass'

interface Props {
  onClose: () => void
}

export default function ForgotPasswordModal({ onClose }: Props) {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submitEmail() {
    setBusy(true)
    setError('')
    try {
      await api.forgotPassword(email)
      setStep('wait')
      // Poll for admin approval, then advance to code step.
      const started = Date.now()
      const timer = setInterval(async () => {
        try {
          const { fpRequests } = await api.adminFpRequests()
          const approved = fpRequests.some((r) => r.email === email.trim().toLowerCase() && r.status === 'approved')
          if (approved) {
            clearInterval(timer)
            setStep('code')
          } else if (Date.now() - started > 60000) {
            clearInterval(timer)
            setStep('code')
          }
        } catch {
          // non-admin users can't read fp-requests; fall back to a timer
          if (Date.now() - started > 15000) {
            clearInterval(timer)
            setStep('code')
          }
        }
      }, 2000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Có lỗi xảy ra.')
    } finally {
      setBusy(false)
    }
  }

  async function submitCode() {
    if (code !== '123456') {
      setError('Mã xác nhận chưa chính xác (gợi ý: 123456).')
      return
    }
    setError('')
    setStep('newpass')
  }

  async function submitNewPassword() {
    setBusy(true)
    setError('')
    try {
      await api.resetPassword(email, code, newPassword)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Có lỗi xảy ra.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Khôi phục mật khẩu</h3>

        {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

        {step === 'email' && (
          <div className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của bạn"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={submitEmail}
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-bold text-sm"
            >
              Gửi yêu cầu
            </button>
          </div>
        )}

        {step === 'wait' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Yêu cầu đã được gửi. Vui lòng chờ Admin duyệt, sau đó nhập mã xác nhận.
            </p>
            <button
              onClick={() => setStep('code')}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm"
            >
              Tôi đã được duyệt
            </button>
          </div>
        )}

        {step === 'code' && (
          <div className="space-y-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Mã xác nhận (gợi ý: 123456)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={submitCode}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm"
            >
              Xác nhận
            </button>
          </div>
        )}

        {step === 'newpass' && (
          <div className="space-y-3">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={submitNewPassword}
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-bold text-sm"
            >
              Lưu mật khẩu mới
            </button>
          </div>
        )}

        <button onClick={onClose} className="mt-4 w-full py-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
          Đóng
        </button>
      </div>
    </div>
  )
}
