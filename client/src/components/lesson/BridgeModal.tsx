import { useState } from 'react'
import type React from 'react'
import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { recordMistake } from '../../lib/mistakes'
import { removeAccents } from '../../lib/geometry'
import { api } from '../../lib/api'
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
  const celebrate = useLesson((s) => s.celebrate)
  const showToast = useGeometry((s) => s.showToast)
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null)
  const [solved, setSolved] = useState(false)
  const [imgStage, setImgStage] = useState(0)
  const [ftValue, setFtValue] = useState('')
  const [ftFeedback, setFtFeedback] = useState<{ type: 'success' | 'warn' | 'error'; text: string } | null>(null)
  const [showSolution, setShowSolution] = useState(false)

  const isFreeText = !!realWorld.freeText

  function choose(id: string) {
    if (id === realWorld.correctId) {
      setSolved(true)
      markBridgeDone()
      setFeedback(
        <div className="space-y-2">
          <p>
            🌟 <span className="text-sm font-bold text-emerald-500 dark:text-emerald-300">Chính xác!</span> {realWorld.solution!.lead}
          </p>
          <div className="flex justify-center items-center gap-2 my-1">
            <Fraction top={realWorld.solution!.ratio[0]} bottom={realWorld.solution!.ratio[1]} />
            <span className="font-bold">=</span>
            <Fraction top={realWorld.solution!.ratio[2]} bottom={realWorld.solution!.ratio[3]} />
          </div>
          <p>Từ đó, ta hoàn toàn tính được độ dài sợi cáp EC bằng công thức:</p>
          <div className="text-center font-mono text-sm bg-slate-100 dark:bg-slate-950/80 p-2 rounded border border-slate-200 dark:border-slate-800">
            {realWorld.solution!.formula}
          </div>
          <p className="font-bold text-amber-500 dark:text-amber-400">🏆 {realWorld.solution!.congrats}</p>
        </div>,
      )
    } else {
      addError('bridge', { input: id, reason: realWorld.wrongFeedback! })
      recordMistake('Câu hỏi mở đầu (Cầu Thuận Phước)', id, realWorld.wrongFeedback!)
      setFeedback(
        <div>
          ❌ <span className="font-bold">Chưa chính xác!</span> {realWorld.wrongFeedback}
        </div>,
      )
    }
  }

  function hasValue(input: string): boolean {
    const norm = removeAccents(input)
    return realWorld.freeText!.acceptValues.some((v) => {
      const str = String(v).replace('.', ',')
      const strDot = String(v)
      return norm.includes(str) || norm.includes(strDot)
    })
  }

  function hasUnit(input: string): boolean {
    const norm = removeAccents(input)
    return norm.includes('m') || norm.includes('cm')
  }

  function submitFreeText() {
    const v = ftValue.trim()
    if (!v) {
      setFtFeedback({ type: 'warn', text: 'Em hãy nhập đáp án nhé!' })
      return
    }
    if (hasValue(v) && (!realWorld.freeText!.unitRequired || hasUnit(v))) {
      setFtFeedback({ type: 'success', text: `Chính xác! ${realWorld.freeText!.congrats}` })
      setSolved(true)
      markBridgeDone()
      api.addBonusPoints(10).catch(() => {})
      return
    }
    if (hasValue(v) && realWorld.freeText!.unitRequired && !hasUnit(v)) {
      setFtFeedback({ type: 'warn', text: realWorld.freeText!.unitHint })
      return
    }
    setFtFeedback({ type: 'error', text: 'Chưa chính xác. Hãy xem lại lời giải bên dưới nhé.' })
    setShowSolution(true)
    addError('bridge', { input: v, reason: 'Đáp án chưa đúng.' })
    recordMistake(realWorld.title, v, 'Đáp án chưa đúng.')
  }

  function finish() {
    closeModal('bridge')
    celebrate()
    showToast(`Chúc mừng em đã hoàn thành bài học ${realWorld.title}!`)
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
          src={imgStage === 0 ? realWorld.image : (realWorld.imageFallback ?? realWorld.image)}
          onError={() => setImgStage((s) => Math.min(s + 1, 1))}
          className="w-full max-h-48 object-contain rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950"
          alt={realWorld.title}
        />
      </div>
      <div className="space-y-3">
        {isFreeText ? (
          <>
            <div className="flex items-center gap-2">
              <input
                value={ftValue}
                onChange={(e) => { setFtValue(e.target.value); setFtFeedback(null); setShowSolution(false) }}
                onKeyDown={(e) => e.key === 'Enter' && submitFreeText()}
                placeholder="Nhập đáp án..."
                disabled={solved}
                className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:border-amber-500 disabled:opacity-50"
              />
              <button onClick={submitFreeText} disabled={solved} className="px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-white transition-all shrink-0 disabled:opacity-50">
                Kiểm tra
              </button>
            </div>
            {ftFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold border transition-all duration-300 leading-relaxed ${
                  ftFeedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                    : ftFeedback.type === 'warn'
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30'
                      : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
                }`}
              >
                {ftFeedback.text}
              </div>
            )}
            {showSolution && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-2">Lời giải</p>
                <pre className="text-[11px] text-slate-700 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">{realWorld.freeText!.solutionText}</pre>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {realWorld.options!.map((opt) => (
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
          </>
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
