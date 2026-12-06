import { useLesson } from '../../store/lesson'
import type { LessonContent } from '../../types'

interface Btn {
  id: string
  label: string
  show: boolean
  done: boolean
  style: 'task' | 'question' | 'practice'
}

const STYLE: Record<Btn['style'], string> = {
  task: 'bg-pink-600/90 hover:bg-pink-500 text-white',
  question: 'bg-white/95 dark:bg-slate-900/95 text-pink-600 dark:text-pink-400 border-2 border-pink-500/60 hover:bg-pink-50 dark:hover:bg-pink-950/30',
  practice: 'bg-white/95 dark:bg-slate-900/95 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-500/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/30',
}

export default function ActionButtons({ lesson }: { lesson: LessonContent }) {
  const activeTab = useLesson((s) => s.activeTab)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const task1Saved = useLesson((s) => s.task1Saved)
  const task2Saved = useLesson((s) => s.task2Saved)
  const doneQuestions = useLesson((s) => s.doneQuestions)
  const donePractices = useLesson((s) => s.donePractices)
  const theoremSeen = useLesson((s) => s.theoremSeen)

  const tab = lesson.tabs.find((t) => t.id === activeTab)

  let buttons: Btn[] = []
  if (activeTab === 1) {
    if (lesson.id === 'median') {
      buttons = [
        { id: 'task', label: 'Nhiệm vụ 1', show: true, done: task1Saved, style: 'task' },
        { id: 'q1', label: 'Câu hỏi 1', show: task1Saved, done: !!doneQuestions.q1, style: 'question' },
        { id: 'task2', label: 'Nhiệm vụ 2', show: !!doneQuestions.q1, done: task2Saved, style: 'task' },
        { id: 'p1', label: 'Luyện tập 1', show: task2Saved, done: !!donePractices.p1, style: 'practice' },
        { id: 'p2', label: 'Luyện tập 2', show: !!donePractices.p1, done: !!donePractices.p2, style: 'practice' },
      ]
    } else {
      buttons = [
        { id: 'task', label: 'Nhiệm vụ', show: true, done: task1Saved, style: 'task' },
        { id: 'q1', label: 'Câu hỏi 1', show: task1Saved, done: !!doneQuestions.q1, style: 'question' },
        { id: 'p1', label: 'Luyện tập 1', show: !!doneQuestions.q1, done: !!donePractices.p1, style: 'practice' },
        { id: 'q2', label: 'Câu hỏi 2', show: !!donePractices.p1, done: !!doneQuestions.q2, style: 'question' },
        { id: 'p2', label: 'Luyện tập 2', show: !!doneQuestions.q2, done: !!donePractices.p2, style: 'practice' },
      ]
    }
  } else if (activeTab === 2) {
    if (lesson.id === 'median') {
      buttons = [
        { id: 'q3', label: 'Câu hỏi 3', show: true, done: !!doneQuestions.q3, style: 'question' },
        { id: 'q4', label: 'Nhiệm vụ 3', show: !!doneQuestions.q3, done: !!doneQuestions.q4, style: 'task' },
        { id: 'p3', label: 'Luyện tập 3', show: !!doneQuestions.q4 && theoremSeen, done: !!donePractices.p3, style: 'practice' },
      ]
    } else {
      buttons = [
        { id: 'task', label: 'Nhiệm vụ 2', show: true, done: task2Saved, style: 'task' },
        { id: 'q3', label: 'Câu hỏi 3', show: task2Saved, done: !!doneQuestions.q3, style: 'question' },
        { id: 'p3', label: 'Luyện tập 3', show: !!doneQuestions.q3 && theoremSeen, done: !!donePractices.p3, style: 'practice' },
      ]
    }
  } else {
    buttons = [{ id: 'task', label: 'Nhiệm vụ 3', show: true, done: false, style: 'task' }]
  }

  const visible = buttons.filter((b) => b.show)
  if (visible.length === 0) return null

  return (
    <div className="absolute top-4 right-4 z-30 flex flex-col gap-2 items-end">
      {visible.map((b) => (
        <button
          key={b.id}
          onClick={() => setOpenPanel(b.id)}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95 ${STYLE[b.style]} ${b.done ? 'opacity-90' : ''}`}
        >
          {b.label}
          {b.done && <span className="text-emerald-500">✓</span>}
        </button>
      ))}
    </div>
  )
}
