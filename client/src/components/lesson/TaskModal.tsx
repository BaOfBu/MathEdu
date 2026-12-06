import { useState, useEffect } from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { hasParallelMeaning } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import type { TabTask } from '../../types'

interface Props {
  task: TabTask
  tabId: 1 | 2 | 3
  onClose: () => void
}

export default function TaskModal({ task, tabId, onClose }: Props) {
  const [value, setValue] = useState('')
  const [choiceIdx, setChoiceIdx] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [successDone, setSuccessDone] = useState(false)
  const markTask3Done = useLesson((s) => s.markTask3Done)
  const openModal = useLesson((s) => s.openModal)
  const addError = useLesson((s) => s.addError)
  const showToast = useGeometry((s) => s.showToast)

  useEffect(() => {
    if (successDone) {
      const t = setTimeout(() => {
        onClose()
        openModal('converse')
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [successDone])

  const hasInlineQuestion = !!task.question
  const hasChoice = !!task.question?.options

  function submitInline() {
    if (!task.question) return
    if (hasChoice) {
      if (choiceIdx === null) {
        setFeedback({ type: 'error', text: 'Em hãy chọn một đáp án nhé!' })
        return
      }
      if (choiceIdx === task.question.correctIndex) {
        setFeedback({ type: 'success', text: 'Chính xác! DE và BC song song với nhau.' })
        markTask3Done()
        setSuccessDone(true)
      } else {
        const chosen = task.question.options![choiceIdx]
        addError('task3', { input: chosen, reason: 'Chưa nhận ra DE và BC song song với nhau.' })
        recordMistake('Nhiệm vụ 3 (Định lí Thalès đảo)', chosen, 'Chưa nhận ra vị trí tương đối của DE và BC (song song).')
        setFeedback({
          type: 'error',
          text: 'Chưa chính xác. Em hãy quan sát kỹ hình vẽ sau khi lấy AD = 3/5 AB và AE = 3/5 AC xem hai đoạn thẳng DE và BC có vị trí tương đối như thế nào với nhau nhé!',
        })
      }
      return
    }
    if (!value.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập nhận xét của em!' })
      return
    }
    if (hasParallelMeaning(value)) {
      setFeedback({ type: 'success', text: 'Chính xác! DE và BC song song với nhau.' })
      markTask3Done()
      setSuccessDone(true)
    } else {
      addError('task3', { input: value, reason: 'Chưa nhận ra DE và BC song song với nhau.' })
      recordMistake('Nhiệm vụ 3 (Định lí Thalès đảo)', value, 'Chưa nhận ra vị trí tương đối của DE và BC (song song).')
      setFeedback({
        type: 'error',
        text: 'Chưa chính xác. Em hãy quan sát kỹ hình vẽ sau khi lấy AD = 3/5 AB và AE = 3/5 AC xem hai đoạn thẳng DE và BC có vị trí tương đối như thế nào với nhau nhé!',
      })
    }
  }

  return (
    <PanelShell title={task.title} accent="text-pink-400" onClose={onClose} maxWidth="max-w-md">
      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium mb-3">{task.text}</p>

      {task.guide && task.guide.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mb-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Hướng dẫn</p>
          <ul className="space-y-1.5">
            {task.guide.map((step, i) => (
              <li key={i} className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed flex gap-2">
                <span className="text-pink-500 font-bold shrink-0">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasInlineQuestion ? (
        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{task.question!.text}</p>
          <div>
            <label className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mb-1">{task.question!.answerLabel}</label>
            {hasChoice ? (
              <div className="grid grid-cols-2 gap-2">
                {task.question!.options!.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setChoiceIdx(i)}
                    className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all border ${
                      choiceIdx === i
                        ? 'bg-pink-600 border-pink-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={task.question!.placeholder}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-pink-500"
              />
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onClose} className="py-2.5 rounded-xl font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all">
              Đóng để vẽ hình
            </button>
            <button onClick={submitInline} className="py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all">
              Gửi câu trả lời
            </button>
          </div>
          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold border leading-relaxed ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                  : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-pink-50 dark:bg-pink-950/20 p-3 rounded-xl border border-pink-200 dark:border-pink-800/40 text-[11px] text-pink-600 dark:text-pink-400 leading-relaxed">
          💡 Sau khi vẽ xong, hãy bấm nút <span className="font-bold">"Lưu hình"</span> ở thanh bên để kiểm tra.
        </div>
      )}
    </PanelShell>
  )
}
