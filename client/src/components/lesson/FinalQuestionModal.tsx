import { useState } from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { removeAccents } from '../../lib/geometry'
import { api } from '../../lib/api'

interface Props {
  onClose: () => void
}

const SOLUTION = `△ABC có:
M là trung điểm AB (gt)
N là trung điểm AC (gt)
Suy ra: MN là đường trung bình của △ABC
⟹ MN = 1/2 · BC
MN = 1/2 · 1,6 = 0,8 (m)`

function hasValue(input: string): boolean {
  const norm = removeAccents(input)
  return norm.includes('0,8') || norm.includes('0.8') || norm.includes('80')
}

function hasUnit(input: string): boolean {
  const norm = removeAccents(input)
  return norm.includes('m') || norm.includes('cm')
}

export default function FinalQuestionModal({ onClose }: Props) {
  const celebrate = useLesson((s) => s.celebrate)
  const markBridgeDone = useLesson((s) => s.markBridgeDone)
  const showToast = useGeometry((s) => s.showToast)
  const [value, setValue] = useState('')
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warn' | 'error'; text: string } | null>(null)
  const [showSolution, setShowSolution] = useState(false)

  function submit() {
    const v = value.trim()
    if (!v) {
      setFeedback({ type: 'warn', text: 'Em hãy nhập đáp án nhé!' })
      return
    }
    if (hasValue(v) && hasUnit(v)) {
      setFeedback({ type: 'success', text: 'Chính xác! MN = 0,8 m (hay 80 cm).' })
      markBridgeDone()
      api.addBonusPoints(10).catch(() => {})
      setTimeout(() => {
        celebrate()
        showToast('Chúc mừng em đã hoàn thành bài học! 🎉')
      }, 1500)
      return
    }
    if (hasValue(v) && !hasUnit(v)) {
      setFeedback({ type: 'warn', text: 'Gần đúng rồi! Em nhớ thêm đơn vị (m hoặc cm) nhé!' })
      return
    }
    setFeedback({ type: 'error', text: 'Chưa chính xác. Hãy xem lại lời giải bên dưới nhé.' })
    setShowSolution(true)
  }

  return (
    <PanelShell title="Câu hỏi cuối bài" accent="text-amber-400" onClose={onClose} maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="flex justify-center">
          <img
            src="https://res.cloudinary.com/dirbcviix/image/upload/v1796540437/Thang_ty7etx.png"
            alt="Thang gấp"
            className="h-32 object-contain"
          />
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
          Một chiếc thang gấp hình chữ A có hai chân B, C cách nhau 1,6 m. Thanh ngang MN nối trung điểm của hai cạnh thang AB, AC.
          Hãy tính độ dài thanh ngang MN.
        </p>
        <div className="flex items-center gap-2">
          <input
            value={value}
            onChange={(e) => { setValue(e.target.value); setFeedback(null); setShowSolution(false) }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Độ dài MN = ... (đơn vị: m hoặc cm)"
            className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-amber-500"
          />
          <button onClick={submit} className="px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-white transition-all shrink-0">
            Kiểm tra
          </button>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-xl text-[11px] font-semibold border leading-relaxed ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                : feedback.type === 'warn'
                  ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30'
                  : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {showSolution && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
            <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-2">Lời giải</p>
            <pre className="text-[11px] text-slate-700 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">{SOLUTION}</pre>
          </div>
        )}
      </div>
    </PanelShell>
  )
}
