import { useNavigate } from 'react-router-dom'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import type { LessonTab } from '../../types'

interface Props {
  tabs: LessonTab[]
  lessonId: string
}

export default function TabBar({ tabs, lessonId }: Props) {
  const navigate = useNavigate()
  const activeTab = useLesson((s) => s.activeTab)
  const setActiveTab = useLesson((s) => s.setActiveTab)
  const unlockedTab2 = useLesson((s) => s.unlockedTab2)
  const unlockedTab3 = useLesson((s) => s.unlockedTab3)
  const score = useLesson((s) => s.score)
  const bonusScore = useLesson((s) => s.bonusScore)
  const showToast = useGeometry((s) => s.showToast)

  const isUnlocked = (tab: LessonTab) => {
    if (tab.id === 1) return true
    if (tab.id === 2) return unlockedTab2
    return unlockedTab3
  }

  function clickTab(tab: LessonTab) {
    if (!isUnlocked(tab)) {
      showToast(`Chưa mở khóa: ${tab.lockHint || 'Hãy hoàn thành phần trước nhé!'}`)
      return
    }
    setActiveTab(tab.id)
  }

  return (
    <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800/80 backdrop-blur-md overflow-x-auto">
      <button
        onClick={() => navigate(`/lesson/${lessonId}`)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all shrink-0"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        Thoát
      </button>

      <div className="flex items-center gap-1 ml-2">
        {tabs.map((tab, idx) => {
          const unlocked = isUnlocked(tab)
          const active = activeTab === tab.id
          return (
            <div key={tab.id} className="flex items-center">
              {idx > 0 && (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-300 dark:text-slate-600 mx-1 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              )}
              <button
                onClick={() => clickTab(tab)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all shrink-0 ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md shadow-pink-500/20'
                    : unlocked
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      : 'bg-slate-50 dark:bg-slate-900/60 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                }`}
                title={unlocked ? tab.label : tab.lockHint}
              >
                <span
                  className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black ${
                    active ? 'bg-white/25 text-white' : unlocked ? 'bg-pink-500/15 text-pink-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {unlocked ? tab.id : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  )}
                </span>
                {tab.label}
              </button>
            </div>
          )
        })}
      </div>

      <div className="ml-auto flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40">
          <span className="text-[10px] font-black text-amber-600 dark:text-amber-400">{score + bonusScore}đ</span>
          {bonusScore > 0 && <span className="text-[9px] font-bold text-amber-400">(+{bonusScore} bonus)</span>}
        </div>
      </div>
    </div>
  )
}
