import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import type { Tool } from '../../types'

function ToolIcon({ id }: { id: string }) {
  const common = {
    className: 'h-4 w-4',
    fill: 'none',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    'stroke-width': 2,
  }
  switch (id) {
    case 'move':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 6l6 6-6 6M11 6L5 12l6 6M12 2v20" />
        </svg>
      )
    case 'point':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.5" strokeWidth="2" />
        </svg>
      )
    case 'segment':
      return (
        <svg {...common}>
          <path strokeLinecap="round" d="M6 18L18 6" />
          <circle cx="6" cy="18" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="18" cy="6" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'parallel':
      return (
        <svg {...common}>
          <path strokeLinecap="round" d="M4 8l16-3M4 16l16-3" />
        </svg>
      )
    case 'intersection':
      return (
        <svg {...common}>
          <path strokeLinecap="round" d="M4 4l16 16M20 4L4 20" />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'midpoint':
      return (
        <svg {...common}>
          <path strokeLinecap="round" d="M4 12h16" />
          <circle cx="4" cy="12" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="20" cy="12" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'angleBisector':
      return (
        <svg {...common}>
          <path strokeLinecap="round" d="M4 20L12 4M4 20L20 12" />
          <path strokeLinecap="round" d="M4 20L14 16" strokeDasharray="3,3" />
          <circle cx="4" cy="20" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'delete':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      )
    default:
      return null
  }
}

interface ToolDef {
  id: Tool
  label: string
  full?: boolean
}

const TOOLS: ToolDef[] = [
  { id: 'move', label: 'Di chuyển' },
  { id: 'point', label: 'Điểm' },
  { id: 'segment', label: 'Đoạn thẳng' },
  { id: 'parallel', label: 'Song song' },
  { id: 'intersection', label: 'Giao điểm' },
  { id: 'midpoint', label: 'Trung điểm' },
  { id: 'angleBisector', label: 'Phân giác' },
  { id: 'delete', label: 'Xóa' },
]

export default function ToolsPanel() {
  const activeTool = useGeometry((s) => s.activeTool)
  const setTool = useGeometry((s) => s.setTool)
  const showLengths = useGeometry((s) => s.showLengths)
  const toggleLengths = useGeometry((s) => s.toggleLengths)
  const unit = useGeometry((s) => s.unit)
  const toggleUnit = useGeometry((s) => s.toggleUnit)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all border ${
              activeTool === t.id
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/10'
                : 'bg-slate-100 dark:bg-slate-950/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-900/60'
            }`}
          >
            <ToolIcon id={t.id} />
            {t.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setOpenPanel('calc')}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all border bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/40 hover:bg-amber-100 dark:hover:bg-amber-950/50"
        >
          Tính toán
        </button>
        <button
          onClick={toggleLengths}
          className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all border ${
            showLengths
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40'
              : 'bg-slate-100 dark:bg-slate-950/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
          }`}
        >
          Độ dài
        </button>
        <button
          onClick={toggleUnit}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all border bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 dark:hover:bg-sky-950/50"
        >
          Đổi đ.vị ({unit === 'cm' ? 'cm' : 'ô'})
        </button>
        <button
          onClick={() => setOpenPanel('errors')}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-all border bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-950/50"
        >
          Lỗi sai
        </button>
      </div>
    </div>
  )
}
