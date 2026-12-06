import ToolsPanel from '../geometry/ToolsPanel'
import ElementsList from '../geometry/ElementsList'
import StatusGuide from '../geometry/StatusGuide'
import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import { getAllNamedSegments, segmentLengthUnits } from '../../lib/geometry'
import type { LessonContent } from '../../types'

export default function LessonSidebar({ lesson }: { lesson: LessonContent }) {
  const points = useGeometry((s) => s.points)
  const segments = useGeometry((s) => s.segments)
  const parallels = useGeometry((s) => s.parallels)
  const undo = useGeometry((s) => s.undo)
  const clear = useGeometry((s) => s.clear)
  const markSaved = useGeometry((s) => s.markSaved)
  const showToast = useGeometry((s) => s.showToast)

  const activeTab = useLesson((s) => s.activeTab)
  const markTask1Saved = useLesson((s) => s.markTask1Saved)
  const markTask2Saved = useLesson((s) => s.markTask2Saved)
  const addError = useLesson((s) => s.addError)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const openPanel = useLesson((s) => s.openPanel)
  const openModal = useLesson((s) => s.openModal)
  const task1Saved = useLesson((s) => s.task1Saved)

  const activeTabData = lesson.tabs.find((t) => t.id === activeTab)
  const activeTask = task1Saved && activeTabData?.task2 ? activeTabData.task2 : activeTabData?.task

  function handleSave() {
    const check = activeTask?.saveCheck
    if (!check) {
      showToast('Phần này không cần lưu hình.')
      return
    }
    if (check === 'ab_cd') {
      const named = getAllNamedSegments(points, segments).map((ns) => ({ name: ns.name, length: segmentLengthUnits(ns.p1, ns.p2) }))
      const ab = named.find((n) => n.name === 'AB' || n.name === 'BA')
      const cd = named.find((n) => n.name === 'CD' || n.name === 'DC')
      const ok = ab && cd && Math.abs(ab.length - 6) <= 0.25 && Math.abs(cd.length - 4) <= 0.25
      if (ok) {
        markSaved()
        markTask1Saved()
        showToast('Đã lưu! Hãy bấm "Câu hỏi 1" để tiếp tục.')
        setOpenPanel('q1')
      } else {
        addError('task1', { input: 'hình vẽ', reason: activeTask?.failMessage ?? '' })
        showToast(activeTask?.failMessage ?? 'Kiểm tra lại hình vẽ nhé!')
      }
    } else if (check === 'triangle') {
      const names = new Set(points.map((p) => p.name))
      const ok = names.has('A') && names.has('B') && names.has('C') && parallels.length >= 1
      if (ok) {
        markSaved()
        markTask2Saved()
        showToast('Đã lưu! Hãy bấm "Câu hỏi 3" để tiếp tục.')
        setOpenPanel('q3')
      } else {
        addError('task1', { input: 'hình vẽ', reason: activeTask?.failMessage ?? '' })
        showToast(activeTask?.failMessage ?? 'Kiểm tra lại hình vẽ nhé!')
      }
    } else if (check === 'midpoint_parallel') {
      const names = new Set(points.map((p) => p.name))
      const hasTriangle = names.has('A') && names.has('B') && names.has('C')
      const hasMidpoint = points.some((p) => p.constraint?.type === 'midpoint')
      const hasParallel = parallels.length >= 1
      const hasIntersection = points.some((p) => p.constraint?.type === 'intersection')
      const ok = hasTriangle && hasMidpoint && hasParallel && hasIntersection
      if (ok) {
        markSaved()
        markTask1Saved()
        showToast('Đã lưu! Hãy bấm "Câu hỏi 1" để tiếp tục.')
        setOpenPanel('q1')
      } else {
        const missing: string[] = []
        if (!hasTriangle) missing.push('tam giác ABC')
        if (!hasMidpoint) missing.push('trung điểm M')
        if (!hasParallel) missing.push('đường song song')
        if (!hasIntersection) missing.push('giao điểm E')
        addError('task1', { input: 'hình vẽ', reason: `Thiếu: ${missing.join(', ')}` })
        showToast(activeTask?.failMessage ?? `Em còn thiếu: ${missing.join(', ')}. Hãy kiểm tra lại nhé!`)
      }
    } else if (check === 'two_midpoints') {
      const names = new Set(points.map((p) => p.name))
      const hasTriangle = names.has('A') && names.has('B') && names.has('C')
      const midpoints = points.filter((p) => p.constraint?.type === 'midpoint')
      const hasTwoMidpoints = midpoints.length >= 2
      const hasSegment = segments.length >= 3
      const ok = hasTriangle && hasTwoMidpoints && hasSegment
      if (ok) {
        markSaved()
        markTask2Saved()
        showToast('Đã lưu!')
        const tab = lesson.tabs.find((t) => t.id === activeTab)
        if (tab?.discovery) openModal('discovery')
      } else {
        const missing: string[] = []
        if (!hasTriangle) missing.push('tam giác ABC')
        if (!hasTwoMidpoints) missing.push('2 trung điểm D, E')
        if (!hasSegment) missing.push('đoạn DE')
        addError('task1', { input: 'hình vẽ', reason: `Thiếu: ${missing.join(', ')}` })
        showToast(activeTask?.failMessage ?? `Em còn thiếu: ${missing.join(', ')}. Hãy kiểm tra lại nhé!`)
      }
    }
  }

  return (
    <section className="w-full lg:w-72 shrink-0 bg-white/80 dark:bg-slate-900/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/80 flex flex-col overflow-y-auto lg:overflow-hidden">
      <div className="p-4 flex flex-col gap-4 flex-1 overflow-y-auto">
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
          onClick={handleSave}
          className="w-full py-2 rounded-lg font-bold text-xs bg-emerald-50 dark:bg-emerald-600/20 hover:bg-emerald-100 dark:hover:bg-emerald-600/30 text-emerald-600 dark:text-emerald-400 transition-all border border-emerald-200 dark:border-emerald-500/30"
        >
          Lưu hình
        </button>
      </div>
    </section>
  )
}
