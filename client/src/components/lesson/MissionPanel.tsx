import type { LessonMission } from '../../types'

interface Props {
  mission: LessonMission
  onClose: () => void
}

export default function MissionPanel({ mission, onClose }: Props) {
  return (
    <div className="absolute top-4 left-4 z-40 w-[340px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-amber-500/10 border-b border-amber-500/20 cursor-move select-none">
        <h3 className="text-xs font-black text-amber-500 dark:text-amber-400 tracking-widest uppercase flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          {mission.title}
        </h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">{mission.text}</p>
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Hướng dẫn chi tiết</p>
          <ul className="space-y-1.5">
            {mission.guide.map((step, i) => (
              <li key={i} className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed flex gap-2">
                <span className="text-amber-500 font-bold shrink-0">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
