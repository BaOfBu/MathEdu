import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { recordMistake } from '../../lib/mistakes'
import type { Quiz } from '../../types'

interface Props {
  lessonId: string
  quiz: Quiz
}

const OPTION_STYLES = [
  { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-300 dark:border-amber-800', text: 'text-amber-900 dark:text-amber-100', shape: 'diamond', shapeColor: 'text-amber-500' },
  { bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-300 dark:border-blue-800', text: 'text-blue-900 dark:text-blue-100', shape: 'triangle', shapeColor: 'text-blue-500' },
  { bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-300 dark:border-emerald-800', text: 'text-emerald-900 dark:text-emerald-100', shape: 'circle', shapeColor: 'text-emerald-500' },
  { bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-300 dark:border-rose-800', text: 'text-rose-900 dark:text-rose-100', shape: 'square', shapeColor: 'text-rose-500' },
] as const

function ShapeIcon({ shape, className }: { shape: string; className?: string }) {
  switch (shape) {
    case 'diamond':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <rect x="6.5" y="6.5" width="11" height="11" transform="rotate(45 12 12)" />
        </svg>
      )
    case 'triangle':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 5l8 13H4z" />
        </svg>
      )
    case 'circle':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="7" />
        </svg>
      )
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <rect x="5" y="5" width="14" height="14" rx="1.5" />
        </svg>
      )
  }
}

function CheckIcon() {
  return (
    <svg className="h-6 w-6 shrink-0 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg className="h-6 w-6 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

export default function QuizView({ lessonId, quiz }: Props) {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const total = quiz.questions.length
  const question = quiz.questions[currentIndex]
  const answered = selected !== null
  const isCorrect = answered && selected === question.correctIndex

  function handleSelect(idx: number) {
    if (answered) return
    setSelected(idx)
    if (idx === question.correctIndex) {
      setScore((s) => s + 1)
    } else {
      recordMistake(
        `${quiz.title} - Câu ${currentIndex + 1}`,
        question.options[idx],
        question.explanation ?? `Đáp án đúng: ${question.options[question.correctIndex]}`,
      )
    }
  }

  function handleNext() {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1)
      setSelected(null)
    } else {
      setFinished(true)
    }
  }

  function handleRetry() {
    setCurrentIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    const pct = Math.round((score / total) * 100)
    const msg =
      pct === 100
        ? 'Xuất sắc! Em làm đúng tất cả các câu!'
        : pct >= 60
          ? 'Tốt lắm! Em đã nắm được kiến thức.'
          : 'Cần luyện tập thêm. Em hãy xem lại bài nhé!'
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-8 text-center">
          <div className="text-6xl mb-4">{pct >= 60 ? '🎉' : '💪'}</div>
          <h2 className="text-2xl font-black mb-2">Hoàn thành {quiz.title}</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">{msg}</p>
          <div className="text-6xl font-black bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-2">
            {score}/{total}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">đáp án đúng ({pct}%)</p>
          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 py-3 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Làm lại
            </button>
            <button
              onClick={() => navigate(`/lesson/${lessonId}`)}
              className="flex-1 py-3 rounded-xl font-bold bg-pink-500 hover:bg-pink-600 text-white transition-colors"
            >
              Về bài học
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col p-4">
      <div className="max-w-2xl w-full mx-auto flex items-center justify-between py-4">
        <button
          onClick={() => navigate(`/lesson/${lessonId}`)}
          className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Thoát
        </button>
        <div className="text-sm font-bold text-slate-500 dark:text-slate-400">
          Câu {currentIndex + 1}/{total}
        </div>
        <div className="text-sm font-black text-pink-500">Điểm: {score}</div>
      </div>

      <div className="max-w-2xl w-full mx-auto h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-gradient-to-r from-pink-500 to-purple-600 transition-all duration-300"
          style={{ width: `${((currentIndex + (answered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
            {question.question}
          </h2>
          {question.image && (
            <div className="mt-4 flex justify-center">
              <img src={question.image} alt="" className="max-h-48 object-contain rounded-lg" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((opt, idx) => {
            const style = OPTION_STYLES[idx % OPTION_STYLES.length]
            const isThisCorrect = idx === question.correctIndex
            const isThisSelected = idx === selected
            let stateClass = `${style.bg} ${style.border} ${style.text}`
            if (answered) {
              if (isThisCorrect) stateClass = 'bg-green-100 dark:bg-green-950/40 border-green-500 text-green-800 dark:text-green-200 ring-2 ring-green-400'
              else if (isThisSelected) stateClass = 'bg-red-100 dark:bg-red-950/40 border-red-500 text-red-800 dark:text-red-200 ring-2 ring-red-400'
              else stateClass = `${style.bg} ${style.border} ${style.text} opacity-40`
            }
            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={answered}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 font-semibold text-left transition-all ${stateClass} ${
                  !answered ? 'hover:scale-[1.02] hover:shadow-md cursor-pointer' : ''
                }`}
              >
                <ShapeIcon
                  shape={style.shape}
                  className={`h-7 w-7 shrink-0 ${
                    answered && isThisCorrect ? 'text-green-500' : answered && isThisSelected ? 'text-red-500' : style.shapeColor
                  }`}
                />
                <span className="flex-1">{opt}</span>
                {answered && isThisCorrect && <CheckIcon />}
                {answered && isThisSelected && !isThisCorrect && <XIcon />}
              </button>
            )
          })}
        </div>

        {answered && (
          <div
            className={`mt-4 p-4 rounded-2xl border ${
              isCorrect
                ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/40'
                : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/40'
            }`}
          >
            <p className={`font-bold mb-1 ${isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              {isCorrect ? 'Chính xác!' : 'Chưa đúng!'}
            </p>
            {question.explanation && <p className="text-sm text-slate-600 dark:text-slate-300">{question.explanation}</p>}
            <button
              onClick={handleNext}
              className="mt-3 w-full py-3 rounded-xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white transition-all"
            >
              {currentIndex < total - 1 ? 'Câu tiếp theo →' : 'Xem kết quả →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
