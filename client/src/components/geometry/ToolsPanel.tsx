import { useGeometry } from '../../store/geometry'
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
  { id: 'intersection', label: 'Giao điểm', full: true },
]

export default function ToolsPanel() {
  const activeTool = useGeometry((s) => s.activeTool)
  const setTool = useGeometry((s) => s.setTool)
  return (
    <div className="grid grid-cols-2 gap-2">
      {TOOLS.map((t) => (
        <button
          key={t.id}
          onClick={() => setTool(t.id)}
          className={`flex items-center ${t.full ? 'col-span-2 justify-center' : 'gap-2'} px-3 py-2.5 rounded-lg text-xs font-medium transition-all border ${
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
  )
}
