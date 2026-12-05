import { useNavigate } from 'react-router-dom'
import ToolsPanel from '../geometry/ToolsPanel'
import ElementsList from '../geometry/ElementsList'
import StatusGuide from '../geometry/StatusGuide'
import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import type { LessonContent } from '../../types'

export default function LessonSidebar({ lesson }: { lesson: LessonContent }) {
  const navigate = useNavigate()
  const undo = useGeometry((s) => s.undo)
  const clear = useGeometry((s) => s.clear)
  const markSaved = useGeometry((s) => s.markSaved)
  const showToast = useGeometry((s) => s.showToast)
  const unlockQ1 = useLesson((s) => s.unlockQ1)

  return (
    <section className="w-full lg:w-80 shrink-0 bg-white/80 dark:bg-slate-900/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/80 flex flex-col overflow-y-auto lg:overflow-hidden">
      <div className="p-4 flex flex-col gap-4 flex-1 overflow-y-auto">
        <button
          onClick={() => navigate('/')}
          className="self-start flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl transition-all active:scale-95 border border-slate-200 dark:border-slate-700/60"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Trở lại
        </button>
        <div>
          <h2 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-1.5">{lesson.title}</h2>
          <StatusGuide />
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4">
          <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-2">Công cụ dựng hình</h3>
          <ToolsPanel />
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800/80 pt-4">
          <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-2">Thành phần</h3>
          <ElementsList />
        </div>
      </div>
      <div className="p-4 bg-slate-100/60 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5">
        <button
          onClick={undo}
          className="w-full py-2 rounded-lg font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-slate-700/60"
        >
          Hoàn tác
        </button>
        <button
          onClick={clear}
          className="w-full py-2 rounded-lg font-semibold text-xs bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-500 dark:text-red-400 transition-all border border-red-200 dark:border-red-900/30"
        >
          Xóa sạch
        </button>
        <button
          onClick={() => {
            markSaved()
            unlockQ1()
            showToast("Đã lưu hình vẽ thành công! Hãy bấm chọn 'Câu hỏi 1' để làm bài tập.")
          }}
          className="w-full py-2 rounded-lg font-bold text-xs bg-emerald-50 dark:bg-emerald-600/20 hover:bg-emerald-100 dark:hover:bg-emerald-600/30 text-emerald-600 dark:text-emerald-400 transition-all border border-emerald-200 dark:border-emerald-500/30"
        >
          Lưu hình
        </button>
      </div>
    </section>
  )
}
