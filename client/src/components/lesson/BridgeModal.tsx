import { useState } from 'react'
import type React from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import type { LessonRealWorld } from '../../types'

interface FeedbackState {
  type: 'success' | 'error'
  html: React.ReactNode
}

export default function BridgeModal({ realWorld }: { realWorld: LessonRealWorld }) {
  const closeModal = useLesson((s) => s.closeModal)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  function choose(id: string) {
    if (id === realWorld.correctId) {
      setFeedback({
        type: 'success',
        html: (
          <>
            🌟 <span className="text-sm font-bold text-emerald-500 dark:text-emerald-300">Chính xác!</span>
            <br />
            Theo Định lí Thalès, vì các sợi cáp thẳng đứng song song nhau (DE//BC), ta có tỉ lệ thức:
            <div className="flex justify-center my-2 font-mono text-xs">
              <div className="flex flex-col items-center">
                <span className="border-b border-emerald-500 pb-0.5 px-1">AD</span>
                <span className="pt-0.5 px-1">DB</span>
              </div>
              <span className="mx-2 self-center">=</span>
              <div className="flex flex-col items-center">
                <span className="border-b border-emerald-500 pb-0.5 px-1">AE</span>
                <span className="pt-0.5 px-1">EC</span>
              </div>
            </div>
            Từ đó, ta hoàn toàn tính được độ dài sợi cáp EC bằng công thức:
            <div className="text-center font-mono text-sm bg-slate-100 dark:bg-slate-950/80 p-2 rounded border border-slate-200 dark:border-slate-800 mt-1">EC = (DB * AE) / AD</div>
            Chúc mừng bạn đã hoàn thành bài học khám phá Định lí Thalès xuất sắc!
          </>
        ),
      })
    } else {
      setFeedback({
        type: 'error',
        html: (
          <>
            ❌ <span className="font-bold">Chưa chính xác!</span>
            <br />
            Hãy nhớ rằng các sợi cáp song song (DE//BC) chia hai cạnh bên thành các đoạn tương ứng tỉ lệ. Bạn hãy xem lại hệ thức tỉ lệ giữa các đoạn thẳng nhé!
          </>
        ),
      })
    }
  }

  return (
    <PanelShell title="🌉 ỨNG DỤNG THỰC TẾ: CẦU THUẬN PHƯỚC" accent="text-amber-400" onClose={() => closeModal('bridge')} maxWidth="max-w-md" zIndex="z-[70]">
      <p className="text-[13px] text-amber-500 dark:text-amber-300 font-bold mb-2">{realWorld.lead}</p>
      <div className="bg-slate-100 dark:bg-slate-950/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
        {realWorld.text}
      </div>
      <div className="flex flex-col items-center mb-3">
        <img
          src={realWorld.image}
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            e.currentTarget.src = realWorld.imageFallback
          }}
          className="w-full max-h-48 object-contain rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950"
          alt="Cầu Thuận Phước và sơ đồ hình học"
        />
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {realWorld.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => choose(opt.id)}
              className={`py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 ${
                opt.id === 'yes'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-md shadow-emerald-600/10'
                  : 'bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold border transition-all duration-300 leading-relaxed ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
            }`}
          >
            {feedback.html}
          </div>
        )}
      </div>
    </PanelShell>
  )
}
