import { useState } from 'react'
import PanelShell from './PanelShell'
import { useLesson, type ErrorKey } from '../../store/lesson'

interface GroupItem {
  id: ErrorKey
  label: string
}

interface Group {
  title: string
  items: GroupItem[]
}

const GROUPS: Group[] = [
  {
    title: 'Phần 1: Đoạn thẳng tỉ lệ',
    items: [
      { id: 'task1', label: 'Nhiệm vụ 1 (Vẽ AB, CD)' },
      { id: 'q1', label: 'Câu hỏi 1 (Đổi đơn vị)' },
      { id: 'p1', label: 'Luyện tập 1 (Tính tỉ số)' },
      { id: 'q2', label: 'Câu hỏi 2 (So sánh tỉ số)' },
      { id: 'p2', label: 'Luyện tập 2 (So sánh & tỉ lệ thức)' },
    ],
  },
  {
    title: 'Phần 2: Định lí Thalès',
    items: [
      { id: 'q3_step1', label: 'Câu hỏi 3a (So sánh 3 tỉ số)' },
      { id: 'q3_step2', label: 'Câu hỏi 3b (Kéo thả D)' },
      { id: 'p3', label: 'Luyện tập 3 (Chứng minh)' },
    ],
  },
  {
    title: 'Phần 3: Thalès đảo',
    items: [
      { id: 'task3', label: 'Nhiệm vụ 3 (Vẽ & nhận xét)' },
      { id: 'bridge', label: 'Câu hỏi thực tế (Cầu)' },
    ],
  },
]

function ErrorEntry({ input, reason, index }: { input: string; reason: string; index: number }) {
  return (
    <div className="border-b border-slate-200 dark:border-slate-800/60 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0">
      <span className="text-slate-400 dark:text-slate-500 font-bold text-[10px]">Lần {index + 1}</span>
      <div className="mt-0.5">
        <span className="text-slate-500 dark:text-slate-400">Đã nhập: </span>
        <code className="bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded text-violet-600 dark:text-violet-300 font-mono text-[10px]">{input || '(trống)'}</code>
      </div>
      <div className="text-red-500 dark:text-red-400 mt-1 text-[10px] font-semibold leading-relaxed">↳ {reason}</div>
    </div>
  )
}

export default function ErrorStatsPanel({ onClose }: { onClose: () => void }) {
  const [expandedItem, setExpandedItem] = useState<ErrorKey | null>(null)
  const errors = useLesson((s) => s.errors)

  const totalErrors = GROUPS.flatMap((g) => g.items).reduce((sum, item) => sum + errors[item.id].length, 0)

  return (
    <PanelShell title="Thống kê lỗi sai" accent="text-red-400" onClose={onClose} maxWidth="max-w-md">
      {totalErrors === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Chưa có lỗi sai nào!</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Em đang làm rất tốt. Tiếp tục nhé!</p>
        </div>
      ) : (
        <>
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center">
                <span className="text-red-600 dark:text-red-400 font-black text-sm">{totalErrors}</span>
              </div>
              <div>
                <p className="text-xs font-bold text-red-600 dark:text-red-400">Tổng số lỗi</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Bấm vào từng mục để xem chi tiết</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {GROUPS.map((group) => {
              const groupCount = group.items.reduce((sum, item) => sum + errors[item.id].length, 0)
              if (groupCount === 0) return null
              return (
                <div key={group.title}>
                  <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    {group.title}
                    <span className="px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-[9px] font-bold">{groupCount}</span>
                  </h4>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const count = errors[item.id].length
                      if (count === 0) return null
                      const isExpanded = expandedItem === item.id
                      return (
                        <div key={item.id} className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                          <button
                            onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors ${
                              isExpanded ? 'bg-red-50 dark:bg-red-950/20' : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{item.label}</span>
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-[10px] font-bold">{count} lần</span>
                              <svg
                                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="px-3 pb-3 pt-1 bg-slate-50 dark:bg-slate-950/30">
                              {errors[item.id].map((e, i) => (
                                <ErrorEntry key={i} input={e.input} reason={e.reason} index={i} />
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </PanelShell>
  )
}
