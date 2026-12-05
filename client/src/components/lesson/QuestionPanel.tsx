import { useState } from 'react'
import PanelShell from './PanelShell'
import Feedback, { type FeedbackData } from './Feedback'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { gradeQ1 } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import type { LessonQuestion } from '../../types'

interface Props {
  question: LessonQuestion
  onClose: () => void
}

export default function QuestionPanel({ question, onClose }: Props) {
  const [value, setValue] = useState('')
  const [feedback, setFeedback] = useState<FeedbackData | null>(null)
  const q1Submit = useLesson((s) => s.q1Submit)
  const unlockQ2 = useLesson((s) => s.unlockQ2)
  const showToast = useGeometry((s) => s.showToast)

  function submit() {
    if (!value.trim()) {
      setFeedback({ type: 'warn', text: 'Vui lòng nhập câu trả lời của bạn!' })
      return
    }
    const result = gradeQ1(value, question.accept ?? [])
    q1Submit({ ...result, input: value })
    if (result.correct) {
      setFeedback({ type: 'success', text: '🟢 Chính xác! Hãy tiếp tục phát huy ở câu hỏi tiếp theo nhé.' })
      unlockQ2()
      showToast("Chúc mừng! Bạn đã trả lời đúng. Nút chọn 'Câu hỏi 2' đã hiện lên ở góc phải!")
    } else if (result.extraToken) {
      recordMistake('Câu hỏi 1 (Tỉ số AB và CD)', value, `Đoạn thẳng ${result.extraToken} chưa được thể hiện trên hình.`)
      setFeedback({ type: 'error', text: `❌ Đoạn thẳng ${result.extraToken} đã được thể hiện trên hình chưa?` })
    } else {
      recordMistake('Câu hỏi 1 (Tỉ số AB và CD)', value, 'Chưa nêu được các đoạn thẳng đúng.')
      setFeedback({
        type: 'error',
        text: '❌ Bạn kiểm tra kĩ lại nhé',
        hint: 'Gợi ý: Với 3 điểm thẳng hàng (giả sử là M, N, P), ta luôn xác định được 3 đoạn thẳng khác nhau là MN, NP và MP.',
      })
    }
  }

  return (
    <PanelShell title="Câu hỏi 1" accent="text-violet-400" onClose={onClose}>
      <p className="text-xs text-slate-700 dark:text-slate-200 mb-3 font-semibold">{question.text}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">{question.placeholder}</p>
      <div className="space-y-4">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Nhập câu trả lời của bạn..."
          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-violet-500 font-mono"
        />
        <button
          onClick={submit}
          className="w-full py-2.5 rounded-xl font-bold text-xs bg-violet-600 hover:bg-violet-500 text-white border border-violet-500 transition-all"
        >
          Gửi câu trả lời
        </button>
        <Feedback feedback={feedback} />
      </div>
    </PanelShell>
  )
}
