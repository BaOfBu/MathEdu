import { useState } from 'react'
import PanelShell from './PanelShell'
import Feedback, { type FeedbackData } from './Feedback'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { gradeQ2 } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import type { LessonQuestion, Pattern } from '../../types'

interface Row {
  c1: string
  c2: string
}

interface Props {
  question: LessonQuestion
  patterns: Pattern[][]
  onClose: () => void
}

export default function QuestionPanel2({ question, patterns, onClose }: Props) {
  const [rows, setRows] = useState<Row[]>([
    { c1: '', c2: '' },
    { c1: '', c2: '' },
    { c1: '', c2: '' },
  ])
  const [feedback, setFeedback] = useState<FeedbackData | null>(null)
  const q2 = useLesson((s) => s.q2)
  const q2Submit = useLesson((s) => s.q2Submit)
  const unlockQ3 = useLesson((s) => s.unlockQ3)
  const showToast = useGeometry((s) => s.showToast)

  function setCell(i: number, field: 'c1' | 'c2', val: string) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: val } : r)))
  }

  function submit() {
    const firstTry = q2.attempts === 0
    const result = gradeQ2(
      rows.map((r, i) => ({ id: i, c1: r.c1, c2: r.c2 })),
      patterns,
      q2.rowStatus,
      q2.matchedPatterns,
    )
    q2Submit({
      ...result,
      detail: result.wrongRows
        .map((r) => `Hàng ${r.id + 1} nhập "${r.c1 || 'trống'}" và "${r.c2 || 'trống'}" (Chưa đúng)`)
        .join('; '),
    })
    if (result.allCorrect) {
      setFeedback({
        type: 'success',
        text: firstTry ? '🎉 Bạn thật xuất sắc!' : '👏 Bạn đã không bỏ cuộc mà rất kiên trì. Đáng khen!',
      })
      unlockQ3()
      showToast("Tuyệt vời! Bạn đã trả lời đúng hết. 'Câu hỏi 3' đã mở khóa thành công!")
    } else {
      recordMistake(
        'Câu hỏi 2 (So sánh các tỉ số đoạn thẳng)',
        rows.map((r) => `${r.c1 || 'trống'}/${r.c2 || 'trống'}`).join(', '),
        'Chưa nhận ra các cặp đoạn thẳng tương ứng tỉ lệ.',
      )
      setFeedback({
        type: 'error',
        text: '⚠️ Bạn hãy kiểm tra lại xem các đoạn thẳng đó có vị trí giống nhau không?',
        hint: 'Ví dụ cùng ở trên, cùng ở dưới hoặc cùng bên trái, cùng bên phải?',
      })
    }
  }

  const cellClass = (i: number, _field: 'c1' | 'c2') => {
    const locked = q2.rowStatus[i]
    return `w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono text-center focus:outline-none transition-all duration-200 ${
      locked ? 'border-slate-200 dark:border-slate-900 text-slate-400 dark:text-slate-500' : 'border-slate-200 dark:border-slate-800 focus:border-fuchsia-500'
    }`
  }

  return (
    <PanelShell title="Câu hỏi 2" accent="text-fuchsia-400" onClose={onClose} maxWidth="max-w-xl">
      <p className="text-xs text-slate-700 dark:text-slate-200 mb-3 font-semibold">{question.text}</p>
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/40 p-1">
          <table className="w-full text-xs text-left text-slate-700 dark:text-slate-300 border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="p-3 font-semibold w-[45%]">Cặp cạnh thứ nhất</th>
                <th className="p-3 font-semibold w-[45%]">Cặp cạnh thứ 2</th>
                <th className="p-3 w-[10%] text-center">Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={i < 2 ? 'border-b border-slate-200 dark:border-slate-800/60' : ''}>
                  <td className="p-2">
                    <input
                      value={r.c1}
                      disabled={q2.rowStatus[i]}
                      onChange={(e) => setCell(i, 'c1', e.target.value)}
                      placeholder={i === 0 ? 'Ví dụ: AD, AB' : 'Nhập cặp...'}
                      className={cellClass(i, 'c1')}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      value={r.c2}
                      disabled={q2.rowStatus[i]}
                      onChange={(e) => setCell(i, 'c2', e.target.value)}
                      placeholder={i === 0 ? 'Ví dụ: AE, AC' : 'Nhập cặp...'}
                      className={cellClass(i, 'c2')}
                    />
                  </td>
                  <td className="p-2 text-center text-xs font-bold">
                    {q2.rowStatus[i] ? <span className="text-emerald-600 dark:text-emerald-400">🟢 Đúng</span> : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          onClick={submit}
          disabled={q2.correct}
          className={`w-full py-2.5 rounded-xl font-bold text-xs bg-fuchsia-600 hover:bg-fuchsia-500 text-white border border-fuchsia-500 transition-all ${
            q2.correct ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Trả lời
        </button>
        <Feedback feedback={feedback} />
      </div>
    </PanelShell>
  )
}
