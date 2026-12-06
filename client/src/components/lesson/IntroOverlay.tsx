import { useNavigate } from 'react-router-dom'
import type { LessonContent } from '../../types'

interface Props {
  lesson: LessonContent
}

export default function IntroOverlay({ lesson }: Props) {
  const navigate = useNavigate()
  const { intro } = lesson
  return (
    <div className="fixed inset-0 bg-slate-100/95 dark:bg-slate-950/98 backdrop-blur-lg z-[100] flex flex-col items-center justify-center p-4 md:p-8 overflow-y-auto">
      <button
        onClick={() => navigate(`/lesson/${lesson.id}`)}
        className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl transition-all active:scale-95 border border-slate-200 dark:border-slate-700/60"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Quay lại chi tiết bài học
      </button>

      <div className="max-w-lg w-full relative mt-10">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm font-black rounded-full shadow-lg shadow-pink-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-300 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z" />
          </svg>
          {intro.badge}
        </div>
        <div className="speech-bubble p-6 md:p-8 rounded-3xl shadow-2xl w-full">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic mb-5">{intro.text}</p>
          <img
            src={intro.image}
            alt="Cầu Thuận Phước"
            className="w-full rounded-2xl border-4 border-white dark:border-slate-800 shadow-lg mb-5 hover:scale-[1.01] transition-transform"
          />
          <button
            onClick={() => navigate(`/lesson/${lesson.id}/workspace`)}
            className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-white transition-all active:scale-95 shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2"
          >
            {intro.startLabel}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
