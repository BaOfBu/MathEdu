import { useNavigate } from 'react-router-dom'
import type { LessonContent } from '../../types'

const MENU_ICONS: Record<string, string> = {
  play: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664zM21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  box: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
  pencil: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  puzzle: 'M9 4a2 2 0 114 0v1h3a1 1 0 011 1v3h1a2 2 0 110 4h-1v3a1 1 0 01-1 1h-3v1a2 2 0 11-4 0v-1H6a1 1 0 01-1-1v-3H4a2 2 0 110-4h1V6a1 1 0 011-1h3V4z',
  dumbbell: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
}

function MenuIcon({ id }: { id: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={MENU_ICONS[id] || MENU_ICONS.box} />
    </svg>
  )
}

const MENU_COLORS: Record<string, { circle: string; border: string }> = {
  learn: { circle: 'bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400', border: 'hover:border-pink-500' },
  reinforce: { circle: 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400', border: 'hover:border-blue-500' },
  practice: { circle: 'bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400', border: 'hover:border-green-500' },
  quiz: { circle: 'bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400', border: 'hover:border-purple-500' },
}

const DEFAULT_COLOR = { circle: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300', border: 'hover:border-slate-400' }

interface Props {
  lesson: LessonContent
}

export default function LessonMenu({ lesson }: Props) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative flex items-center justify-center p-4">
      <button
        onClick={() => navigate('/')}
        className="absolute top-4 left-4 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 z-20"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Trở lại
      </button>

      <div className="max-w-4xl w-full mx-4 p-8 flex flex-col items-center text-center gap-10 z-10">
        <div className="mt-8">
          <p className="text-indigo-500 dark:text-indigo-400 font-bold tracking-widest uppercase text-sm mb-2">{lesson.subtitle}</p>
          <h1 className="text-5xl md:text-7xl font-black bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent uppercase tracking-tight">
            {lesson.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full mt-6">
          {lesson.menu.map((item) =>
            item.enabled ? (
              <button
                key={item.id}
                onClick={() => navigate(item.id === 'learn' ? `/lesson/${lesson.id}/intro` : `/lesson/${lesson.id}/quiz/${item.id}`)}
                className={`group flex flex-col items-center gap-3 p-6 bg-white dark:bg-slate-900 border-2 border-transparent rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-95 transition-all cursor-pointer ${
                  (MENU_COLORS[item.id] ?? DEFAULT_COLOR).border
                }`}
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner ${
                  (MENU_COLORS[item.id] ?? DEFAULT_COLOR).circle
                }`}>
                  <MenuIcon id={item.icon} />
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{item.label}</span>
              </button>
            ) : (
              <div
                key={item.id}
                className="group flex flex-col items-center gap-3 p-6 bg-slate-200 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-2xl transition-all cursor-not-allowed opacity-50"
              >
                <div className="p-3 bg-slate-300 dark:bg-slate-700 rounded-full text-slate-500 dark:text-slate-300">
                  <MenuIcon id={item.icon} />
                </div>
                <span className="text-lg font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">{item.label}</span>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
