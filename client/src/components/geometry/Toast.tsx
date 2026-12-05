import { useEffect } from 'react'
import { useGeometry } from '../../store/geometry'

export default function Toast() {
  const toast = useGeometry((s) => s.toast)
  const clearToast = useGeometry((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clearToast, 3500)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  if (!toast) return null
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-4 py-2.5 rounded-xl shadow-xl z-50">
      {toast.msg}
    </div>
  )
}
