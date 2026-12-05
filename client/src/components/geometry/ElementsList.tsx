import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { dist, resolveConstraints } from '../../lib/geometry'

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-rose-500 hover:text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
    </svg>
  )
}

export default function ElementsList() {
  const points = useGeometry((s) => s.points)
  const segments = useGeometry((s) => s.segments)
  const parallels = useGeometry((s) => s.parallels)
  const toggleVisibility = useGeometry((s) => s.toggleVisibility)

  const resolved = resolveConstraints(points, segments, parallels)
  const byId = (id: string) => resolved.find((p) => p.id === id)
  const total = points.length + segments.length + parallels.length

  if (total === 0) {
    return (
      <div className="text-slate-500 italic p-2.5 text-center bg-slate-100 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800/40 rounded-xl text-[11px]">
        Màn hình trống.
      </div>
    )
  }

  const row = (isVisible: boolean) =>
    `flex justify-between items-center bg-slate-100 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700/60 px-2 py-2 rounded-lg transition-all ${
      isVisible ? '' : 'opacity-40'
    }`

  return (
    <div id="elements-list" className="space-y-1.5 overflow-y-auto max-h-[180px] pr-1.5 text-[11px]">
      {points.map((pt) => {
        const rp = byId(pt.id)
        const isVisible = pt.visible !== false
        let dot = 'bg-indigo-500'
        let constraint: React.ReactNode = null
        const c = pt.constraint
        if (c?.type === 'segment') {
          const seg = segments.find((s) => s.id === c.segmentId)
          const a = seg && byId(seg.p1Id)
          const b = seg && byId(seg.p2Id)
          if (a && b) {
            dot = 'bg-pink-500'
            constraint = <span className="text-pink-500 dark:text-pink-400 font-medium text-[9px]"> ↳ Thuộc {a.name}{b.name}</span>
          }
        } else if (c?.type === 'intersection') {
          dot = 'bg-emerald-500'
          constraint = <span className="text-emerald-600 dark:text-emerald-400 font-medium text-[9px]"> ↳ Giao điểm</span>
        }
        return (
          <div key={pt.id} className={row(isVisible)}>
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className={`w-2 h-2 rounded-full ${dot} shrink-0`} />
              <span className={`font-bold text-slate-800 dark:text-slate-200 truncate ${isVisible ? '' : 'line-through text-slate-500'}`}>
                Điểm {pt.name}
                {constraint}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[9px] text-slate-500">
                ({Math.round(rp?.x ?? 0)}, {Math.round(rp?.y ?? 0)})
              </span>
              <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-all" onClick={() => toggleVisibility(pt.id)}>
                <EyeIcon visible={isVisible} />
              </button>
            </div>
          </div>
        )
      })}

      {segments.map((seg) => {
        const a = byId(seg.p1Id)
        const b = byId(seg.p2Id)
        if (!a || !b) return null
        const isVisible = seg.visible !== false
        return (
          <div key={seg.id} className={row(isVisible)}>
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
              <span className={`font-semibold text-slate-700 dark:text-slate-300 truncate ${isVisible ? '' : 'line-through text-slate-500'}`}>
                Đoạn {a.name}{b.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[9px] text-slate-500">{Math.round(dist(a, b))}px</span>
              <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-all" onClick={() => toggleVisibility(seg.id)}>
                <EyeIcon visible={isVisible} />
              </button>
            </div>
          </div>
        )
      })}

      {parallels.map((par, idx) => {
        const p0 = byId(par.pointId)
        const seg = segments.find((s) => s.id === par.segmentId)
        const a = seg && byId(seg.p1Id)
        const b = seg && byId(seg.p2Id)
        if (!p0 || !a || !b) return null
        const isVisible = par.visible !== false
        return (
          <div key={par.id} className={row(isVisible)}>
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className={`font-semibold text-slate-700 dark:text-slate-300 truncate ${isVisible ? '' : 'line-through text-slate-500'}`}>
                Đường d{idx + 1}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[9px] text-slate-500 truncate max-w-[70px]">
                Qua {p0.name}∥{a.name}{b.name}
              </span>
              <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-all" onClick={() => toggleVisibility(par.id)}>
                <EyeIcon visible={isVisible} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
