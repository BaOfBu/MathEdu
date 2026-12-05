import { useState } from 'react'
import PanelShell from './PanelShell'
import { useLesson, type ErrorKey } from '../../store/lesson'

const TABS: { id: ErrorKey; label: string }[] = [
  { id: 'task1', label: 'NV1' },
  { id: 'q1', label: 'Câu 1' },
  { id: 'p1', label: 'LT1' },
  { id: 'q2', label: 'Câu 2' },
  { id: 'p2', label: 'LT2' },
  { id: 'q3_step1', label: 'Câu 3a' },
  { id: 'q3_step2', label: 'Câu 3b' },
  { id: 'p3', label: 'LT3' },
  { id: 'task3', label: 'NV3' },
  { id: 'bridge', label: 'Cầu' },
]

function Empty() {
  return <p className="italic text-slate-500 text-[10px]">Chưa ghi nhận lỗi sai nào.</p>
}

export default function ErrorStatsPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<ErrorKey>('q1')
  const errors = useLesson((s) => s.errors)

  const counts = TABS.reduce<Record<string, number>>((acc, t) => {
    acc[t.id] = errors[t.id].length
    return acc
  }, {})

  const current = errors[tab]

  return (
    <PanelShell title="Thống kê lỗi sai" accent="text-red-400" onClose={onClose} maxWidth="max-w-sm">
      <div className="grid grid-cols-5 gap-1.5 mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
              tab === t.id ? 'bg-red-50 dark:bg-red-900/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800/40' : 'bg-slate-100 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
            <div className="text-[9px] opacity-70">{counts[t.id]} lần</div>
          </button>
        ))}
      </div>
      <div className="max-h-60 overflow-y-auto text-[11px] space-y-1.5 pr-1">
        {current.length === 0 ? (
          <Empty />
        ) : (
          current.map((e, i) => (
            <div key={i} className="border-b border-slate-200 dark:border-slate-800/60 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0">
              <span className="text-slate-500 dark:text-slate-400 font-bold">Lần {i + 1}:</span> Nhập: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded text-violet-600 dark:text-violet-300 font-mono">{e.input || 'trống'}</code>
              <div className="text-red-500 dark:text-red-400 mt-0.5 ml-2 font-semibold">↳ {e.reason}</div>
            </div>
          ))
        )}
      </div>
    </PanelShell>
  )
}
