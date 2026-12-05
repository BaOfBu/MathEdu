import { useNavigate } from 'react-router-dom'
import type { LessonContent } from '../../types'

const MENU_ICONS: Record<string, string> = {
  play: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664zM21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  box: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
  pencil: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
}

function MenuIcon({ id }: { id: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={MENU_ICONS[id] || MENU_ICONS.box} />
    </svg>
  )
}

interface Props {
  lesson: LessonContent
}

export default function LessonMenu({ lesson }: Props) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full mx-4 p-8 flex flex-col items-center text-center gap-10 relative z-10">
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-0 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Trở lại
        </button>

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
                onClick={() => navigate(`/lesson/${lesson.id}/intro`)}
                className="group flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 border border-indigo-400/30 rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all"
              >
                <div className="p-3 bg-white/10 rounded-full group-hover:scale-110 transition-transform text-white">
                  <MenuIcon id={item.icon} />
                </div>
                <span className="text-lg font-bold text-white uppercase tracking-wider">{item.label}</span>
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
