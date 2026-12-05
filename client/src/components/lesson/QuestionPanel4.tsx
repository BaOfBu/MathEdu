import { useState } from 'react'
import PanelShell from './PanelShell'
import Feedback, { type FeedbackData } from './Feedback'
import { useLesson } from '../../store/lesson'
import { gradeQ4 } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import type { LessonQuestion } from '../../types'

interface Props {
  question: LessonQuestion
  onClose: () => void
}

export default function QuestionPanel4({ question, onClose }: Props) {
  const [blanks, setBlanks] = useState<string[]>(['', '', ''])
  const [feedback, setFeedback] = useState<FeedbackData | null>(null)
  const [invalid, setInvalid] = useState<boolean[]>([false, false, false])
  const q4Submit = useLesson((s) => s.q4Submit)
  const openModal = useLesson((s) => s.openModal)
  const celebrate = useLesson((s) => s.celebrate)
  const stopCelebrating = useLesson((s) => s.stopCelebrating)

  function setBlank(i: number, val: string) {
    setBlanks((prev) => prev.map((b, idx) => (idx === i ? val : b)))
  }

  function submit() {
    const result = gradeQ4(blanks)
    q4Submit({
      ...result,
      inputs: [...blanks],
      reason: !result.allValid
        ? 'Sai tỉ số hoặc sai thứ tự tương ứng giữa các đoạn thẳng.'
        : 'Điền trùng nhóm tỉ lệ thức (phát sinh tỉ lệ thức tương đương).',
    })
    setInvalid(result.invalid)
    if (result.allCorrect) {
      setFeedback({ type: 'success', text: 'Chính xác! Câu trả lời của bạn chính là nội dung của Định lí Thalès' })
      celebrate()
      setTimeout(() => {
        stopCelebrating()
        onClose()
        openModal('theoremFinal')
      }, 2000)
    } else {
      recordMistake(
        'Hình thành kiến thức (Định lí Thalès)',
        blanks.join(' | '),
        !result.allValid
          ? 'Sai tỉ số hoặc sai thứ tự tương ứng giữa các đoạn thẳng.'
          : 'Điền trùng nhóm tỉ lệ thức (phát sinh tỉ lệ thức tương đương).',
      )
      setFeedback({ type: 'error', text: '❌ Chưa chính xác! Bạn hãy kiểm tra xem các đoạn thẳng đã điền đúng thứ tự chưa?' })
    }
  }

  return (
    <PanelShell title="HÌNH THÀNH KIẾN THỨC" accent="text-amber-400" onClose={onClose}>
      <p className="text-xs text-slate-700 dark:text-slate-200 mb-4 leading-relaxed font-semibold">{question.text}</p>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5">
          {['Tỉ lệ thức 1', 'Tỉ lệ thức 2', 'Tỉ lệ thức 3'].map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400 font-bold shrink-0 w-24">{label}:</span>
              <input
                value={blanks[i]}
                onChange={(e) => setBlank(i, e.target.value)}
                placeholder={['Ví dụ: AD/AB = AE/AC', 'Ví dụ: AD/DB = AE/EC', 'Ví dụ: DB/AB = EC/AC'][i]}
                className={`flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none uppercase text-center transition-colors duration-200 placeholder-slate-400 dark:placeholder-slate-600 ${
                  invalid[i] ? 'border-red-500 text-red-500' : 'border-slate-200 dark:border-slate-800 focus:border-amber-500'
                }`}
              />
            </div>
          ))}
        </div>
        <div className="bg-slate-100 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          💡 <span className="text-amber-500 dark:text-amber-400 font-bold">Gợi ý:</span> Bạn có nhớ các phép toán mà chúng ta vừa tính được ở câu hỏi 3 không?
        </div>
        <button
          onClick={submit}
          className="w-full py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-500 transition-all active:scale-95 shadow-md shadow-amber-500/10"
        >
          Trả lời
        </button>
        <Feedback feedback={feedback} />
      </div>
    </PanelShell>
  )
}
