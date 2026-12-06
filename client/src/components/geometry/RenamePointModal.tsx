import { useState } from 'react'
import { useGeometry } from '../../store/geometry'

export default function RenamePointModal() {
  const renameTargetId = useGeometry((s) => s.renameTargetId)
  const setRenameTarget = useGeometry((s) => s.setRenameTarget)
  const renamePoint = useGeometry((s) => s.renamePoint)
  const points = useGeometry((s) => s.points)
  const [value, setValue] = useState('')

  if (!renameTargetId) return null
  const targetId = renameTargetId
  const point = points.find((p) => p.id === targetId)
  if (!point) return null

  function submit() {
    renamePoint(targetId, value)
    setValue('')
  }

  function cancel() {
    setRenameTarget(null)
    setValue('')
  }

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/30 dark:bg-slate-950/50">
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700/80 p-5 rounded-2xl shadow-2xl backdrop-blur-md w-full max-w-xs">
        <h3 className="text-sm font-bold text-pink-500 dark:text-pink-400 tracking-wider uppercase mb-3">Đổi tên điểm {point.name}</h3>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase().slice(0, 2))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
            if (e.key === 'Escape') cancel()
          }}
          placeholder="Nhập tên mới (2 chữ cái)"
          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono text-center focus:outline-none focus:border-pink-500"
        />
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={cancel}
            className="py-2 rounded-xl font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all"
          >
            Hủy
          </button>
          <button
            onClick={submit}
            className="py-2 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  )
}
