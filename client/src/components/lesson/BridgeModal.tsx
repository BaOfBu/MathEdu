import { useState } from 'react'
import type React from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { recordMistake } from '../../lib/mistakes'
import type { LessonRealWorld } from '../../types'

function Fraction({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="flex flex-col items-center font-mono text-xs leading-none font-bold text-emerald-600 dark:text-emerald-400">
      <span className="pb-0.5 px-1">{top}</span>
      <span className="w-full h-px bg-emerald-500" />
      <span className="pt-0.5 px-1">{bottom}</span>
    </div>
  )
}

export default function BridgeModal({ realWorld }: { realWorld: LessonRealWorld }) {
  const closeModal = useLesson((s) => s.closeModal)
  const markBridgeDone = useLesson((s) => s.markBridgeDone)
  const addError = useLesson((s) => s.addError)
  const showToast = useGeometry((s) => s.showToast)
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null)
  const [solved, setSolved] = useState(false)
  const [imgStage, setImgStage] = useState(0)

  function choose(id: string) {
    if (id === realWorld.correctId) {
      setSolved(true)
      markBridgeDone()
      setFeedback(
        <div className="space-y-2">
          <p>
            🌟 <span className="text-sm font-bold text-emerald-500 dark:text-emerald-300">Chính xác!</span> {realWorld.solution.lead}
          </p>
          <div className="flex justify-center items-center gap-2 my-1">
            <Fraction top={realWorld.solution.ratio[0]} bottom={realWorld.solution.ratio[1]} />
            <span className="font-bold">=</span>
            <Fraction top={realWorld.solution.ratio[2]} bottom={realWorld.solution.ratio[3]} />
          </div>
          <p>Từ đó, ta hoàn toàn tính được độ dài sợi cáp EC bằng công thức:</p>
          <div className="text-center font-mono text-sm bg-slate-100 dark:bg-slate-950/80 p-2 rounded border border-slate-200 dark:border-slate-800">
            {realWorld.solution.formula}
          </div>
          <p className="font-bold text-amber-500 dark:text-amber-400">🏆 {realWorld.solution.congrats}</p>
        </div>,
      )
    } else {
      addError('bridge', { input: id, reason: realWorld.wrongFeedback })
      recordMistake('Câu hỏi mở đầu (Cầu Thuận Phước)', id, realWorld.wrongFeedback)
      setFeedback(
        <div>
          ❌ <span className="font-bold">Chưa chính xác!</span> {realWorld.wrongFeedback}
        </div>,
      )
    }
  }

  function finish() {
    closeModal('bridge')
    showToast('Chúc mừng em đã hoàn thành xuất sắc toàn bộ bài học Định lí Thalès!')
  }

  return (
    <PanelShell title={realWorld.title} accent="text-amber-400" onClose={solved ? finish : () => closeModal('bridge')} maxWidth="max-w-md" zIndex="z-[70]">
      <div className="flex justify-center mb-3">
        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black tracking-wider">{realWorld.badge}</span>
      </div>
      <div className="bg-slate-100 dark:bg-slate-950/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-2">
        {realWorld.text}
      </div>
      <p className="text-xs font-black text-slate-900 dark:text-slate-100 mb-3">{realWorld.question}</p>
      <div className="flex flex-col items-center mb-3">
        <img
          src={imgStage === 0 ? realWorld.image : realWorld.imageFallback}
          onError={() => setImgStage((s) => Math.min(s + 1, 1))}
          className="w-full max-h-48 object-contain rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950"
          alt="Cầu Thuận Phước"
        />
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {realWorld.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => choose(opt.id)}
              disabled={solved}
              className={`py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 ${
                opt.id === 'yes'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-md shadow-emerald-600/10'
                  : 'bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
              } ${solved ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold border transition-all duration-300 leading-relaxed ${
              solved
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
            }`}
          >
            {feedback}
          </div>
        )}
        {solved && (
          <button
            onClick={finish}
            className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-lg shadow-amber-500/20 transition-all active:scale-95"
          >
            Hoàn tất
          </button>
        )}
      </div>
    </PanelShell>
  )
}
