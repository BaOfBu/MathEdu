import PanelShell from './PanelShell'
import type { LessonQuestion } from '../../types'

interface Props {
  question: LessonQuestion
  onOpenCalculator: () => void
  onClose: () => void
}

export default function QuestionPanel3({ question, onOpenCalculator, onClose }: Props) {
  return (
    <PanelShell title="Câu hỏi 3" accent="text-emerald-400" onClose={onClose} maxWidth="max-w-sm">
      <p className="text-xs text-slate-700 dark:text-slate-200 mb-4 leading-relaxed font-semibold">{question.text}</p>
      <div className="bg-slate-100 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
        <p>
          💡 <span className="text-emerald-600 dark:text-emerald-400 font-bold">Gợi ý khám phá:</span>
        </p>
        <ul className="list-disc pl-4 space-y-1">
          <li>{question.hint}</li>
        </ul>
      </div>
      <button
        onClick={onOpenCalculator}
        className="w-full mt-4 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-500 transition-all"
      >
        Mở Hộp tính toán
      </button>
    </PanelShell>
  )
}
