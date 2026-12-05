import { useNavigate } from 'react-router-dom'
import type { LessonContent } from '../../types'

interface Props {
  lesson: LessonContent
}

export default function IntroOverlay({ lesson }: Props) {
  const navigate = useNavigate()
  return (
    <div className="fixed inset-0 bg-slate-100/95 dark:bg-slate-950/98 backdrop-blur-lg z-[100] flex flex-col items-center justify-center p-4 md:p-8 overflow-y-auto">
      <div className="max-w-5xl w-full flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10">
        <div className="flex-1 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32 md:h-52 md:w-52 text-indigo-500 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <div className="speech-bubble flex-1 p-6 md:p-8 rounded-3xl shadow-2xl max-w-md w-full">
          <h2 className="text-xl md:text-2xl font-black text-indigo-500 dark:text-indigo-300 mb-3 uppercase tracking-wide">{lesson.intro.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">{lesson.intro.text}</p>
          <button
            onClick={() => navigate(`/lesson/${lesson.id}/workspace`)}
            className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white transition-all active:scale-95 shadow-lg shadow-indigo-600/20"
          >
            {lesson.intro.startLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
