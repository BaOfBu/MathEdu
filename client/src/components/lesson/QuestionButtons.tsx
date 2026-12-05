import { useLesson } from '../../store/lesson'

export default function QuestionButtons() {
  const unlocked = useLesson((s) => s.unlocked)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const q1 = useLesson((s) => s.q1)
  const q2 = useLesson((s) => s.q2)
  const q3 = useLesson((s) => s.q3)
  const q4 = useLesson((s) => s.q4)

  const buttons = [
    { id: 'q1', label: 'Câu hỏi 1', show: unlocked.q1, done: q1.correct },
    { id: 'q2', label: 'Câu hỏi 2', show: unlocked.q2, done: q2.correct },
    { id: 'q3', label: 'Câu hỏi 3', show: unlocked.q3, done: q3.done },
    { id: 'q4', label: 'Câu hỏi 4', show: unlocked.q4, done: q4.correct },
  ]

  const visible = buttons.filter((b) => b.show)
  if (visible.length === 0) return null

  return (
    <div className="absolute top-4 right-4 z-30 flex flex-col gap-2 items-end">
      {visible.map((b) => (
        <button
          key={b.id}
          onClick={() => setOpenPanel(b.id)}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95 ${
            b.done ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white' : 'bg-indigo-600/90 hover:bg-indigo-500 text-white'
          }`}
        >
          {b.label}
          {b.done && <span>✓</span>}
        </button>
      ))}
    </div>
  )
}
