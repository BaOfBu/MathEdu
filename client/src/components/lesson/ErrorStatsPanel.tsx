import { useState } from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'

type TabId = 'q1' | 'q2' | 'calc' | 'q4'

const TABS: { id: TabId; label: string }[] = [
  { id: 'q1', label: 'Câu 1' },
  { id: 'q2', label: 'Câu 2' },
  { id: 'calc', label: 'Tính toán' },
  { id: 'q4', label: 'Câu 4' },
]

function Empty() {
  return <p className="italic text-slate-500 text-[10px]">Chưa ghi nhận lỗi sai nào.</p>
}

export default function ErrorStatsPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<TabId>('q1')
  const q1 = useLesson((s) => s.q1)
  const q2 = useLesson((s) => s.q2)
  const q3 = useLesson((s) => s.q3)
  const q4 = useLesson((s) => s.q4)

  const counts: Record<TabId, number> = {
    q1: q1.wrongCount,
    q2: q2.wrongCount,
    calc: q3.wrongCount,
    q4: q4.wrongCount,
  }

  function renderErrors() {
    if (tab === 'q1') {
      if (q1.errors.length === 0) return <Empty />
      return q1.errors.map((e, i) => (
        <div key={i} className="border-b border-slate-200 dark:border-slate-800/60 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0">
          <span className="text-slate-500 dark:text-slate-400 font-bold">Lần {i + 1}:</span> Nhập: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded text-violet-600 dark:text-violet-300 font-mono">{e.input}</code>
          <div className="text-red-500 dark:text-red-400 mt-0.5 ml-2 font-semibold">↳ {e.reason}</div>
        </div>
      ))
    }
    if (tab === 'q2') {
      if (q2.errors.length === 0) return <Empty />
      return q2.errors.map((e, i) => (
        <div key={i} className="border-b border-slate-200 dark:border-slate-800/60 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0">
          <span className="text-slate-500 dark:text-slate-400 font-bold">Lần {i + 1}:</span>
          <div className="text-red-500 dark:text-red-400 mt-0.5 ml-2 font-semibold">↳ {e.detail}</div>
        </div>
      ))
    }
    if (tab === 'calc') {
      if (q3.errors.length === 0) return <Empty />
      return q3.errors.map((e, i) => (
        <div key={i} className="border-b border-slate-200 dark:border-slate-800/60 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0">
          <span className="text-slate-500 dark:text-slate-400 font-bold">Lần {i + 1}:</span> Nhập: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded text-amber-600 dark:text-amber-300 font-mono">{e.input}</code>
          <div className="text-red-500 dark:text-red-400 mt-0.5 ml-2 font-semibold">↳ {e.reason}</div>
        </div>
      ))
    }
    if (q4.errors.length === 0) return <Empty />
    return q4.errors.map((e, i) => (
      <div key={i} className="border-b border-slate-800/60 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0">
        <span className="text-slate-500 dark:text-slate-400 font-bold">Lần {i + 1}:</span>
        <div className="space-y-0.5 pl-2 mt-0.5">
          <div>Tỉ lệ 1: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.2 rounded text-amber-600 dark:text-amber-400/90 font-mono">{e.inputs[0] || 'trống'}</code></div>
          <div>Tỉ lệ 2: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.2 rounded text-amber-600 dark:text-amber-400/90 font-mono">{e.inputs[1] || 'trống'}</code></div>
          <div>Tỉ lệ 3: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.2 rounded text-amber-600 dark:text-amber-400/90 font-mono">{e.inputs[2] || 'trống'}</code></div>
        </div>
        <div className="text-red-500 dark:text-red-400 mt-1 ml-2 font-semibold">↳ {e.reason}</div>
      </div>
    ))
  }

  return (
    <PanelShell title="Thống kê lỗi sai" accent="text-red-400" onClose={onClose} maxWidth="max-w-sm">
      <div className="grid grid-cols-4 gap-1.5 mb-4">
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
      <div className="max-h-60 overflow-y-auto text-[11px] space-y-1.5 pr-1">{renderErrors()}</div>
    </PanelShell>
  )
}
