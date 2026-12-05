export interface FeedbackData {
  type: 'success' | 'error' | 'warn'
  text: string
  hint?: string
}

const STYLES: Record<FeedbackData['type'], string> = {
  success: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
  error: 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30',
  warn: 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/30',
}

export default function Feedback({ feedback }: { feedback: FeedbackData | null }) {
  if (!feedback) return null
  return (
    <div className={`p-3.5 rounded-xl text-xs font-semibold text-center border transition-all duration-300 leading-relaxed ${STYLES[feedback.type]}`}>
      <div>{feedback.text}</div>
      {feedback.hint && (
        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 block font-normal text-left leading-relaxed">{feedback.hint}</div>
      )}
    </div>
  )
}
