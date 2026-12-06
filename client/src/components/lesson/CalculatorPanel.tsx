import { useState } from 'react'
import { XIcon } from './PanelShell'
import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import { getAllNamedSegments, toDisplayUnits, dist, formatNumber } from '../../lib/geometry'
import { evaluateExpr } from '../../lib/grading'

const OPERATORS = ['+', '-', 'x', '/', '⌫']

export default function CalculatorPanel({ onClose }: { onClose: () => void }) {
  const points = useGeometry((s) => s.points)
  const segments = useGeometry((s) => s.segments)
  const unit = useGeometry((s) => s.unit)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)

  const [mode, setMode] = useState<'1' | '2'>('1')
  const [expr1, setExpr1] = useState('')
  const [expr2, setExpr2] = useState('')
  const [active, setActive] = useState<'1' | '2'>('1')

  const named = getAllNamedSegments(points, segments).map((ns) => ({
    name: ns.name,
    length: toDisplayUnits(dist(ns.p1, ns.p2), unit),
  }))

  const res1 = evaluateExpr(expr1, named)
  const res2 = evaluateExpr(expr2, named)

  function append(token: string) {
    const setter = active === '1' ? setExpr1 : setExpr2
    setter((prev) => {
      if (token === '⌫') return prev.slice(0, -2)
      return prev + token + ' '
    })
  }

  function clickSeg(name: string) {
    append(name)
  }

  const unitLabel = unit === 'cm' ? 'cm' : 'đv'

  return (
    <div className="absolute top-4 left-4 z-40 w-[400px] max-w-[calc(100%-2rem)] bg-white/97 dark:bg-slate-900/97 backdrop-blur-md border border-amber-400/40 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-amber-500/10 border-b border-amber-500/20">
        <h3 className="text-xs font-black text-amber-500 dark:text-amber-400 tracking-widest uppercase">Hộp tính toán</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
          <XIcon />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode('1')}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${mode === '1' ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
          >
            1 cặp
          </button>
          <button
            onClick={() => setMode('2')}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${mode === '2' ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
          >
            2 cặp
          </button>
        </div>

        <div className={mode === '2' ? 'grid grid-cols-2 gap-3' : ''}>
          <div
            onClick={() => setActive('1')}
            className={`space-y-1.5 cursor-pointer rounded-xl p-1 -m-1 transition-all ${active === '1' ? 'ring-2 ring-pink-400 dark:ring-pink-500' : ''}`}
          >
            <div className="h-7 bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800/40 rounded-lg px-2 flex items-center font-mono text-xs text-pink-600 dark:text-pink-400 overflow-x-auto whitespace-nowrap">
              {expr1 || <span className="text-slate-400">Chọn đoạn thẳng...</span>}
            </div>
            <div className="text-center font-mono text-sm font-black text-pink-500 dark:text-pink-400 bg-slate-100 dark:bg-slate-950/60 rounded-lg py-1.5">
              {res1 !== null ? `= ${formatNumber(res1)}` : '='}
            </div>
          </div>
          {mode === '2' && (
            <div
              onClick={() => setActive('2')}
              className={`space-y-1.5 cursor-pointer rounded-xl p-1 -m-1 transition-all ${active === '2' ? 'ring-2 ring-sky-400 dark:ring-sky-500' : ''}`}
            >
              <div className="h-7 bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/40 rounded-lg px-2 flex items-center font-mono text-xs text-sky-600 dark:text-sky-400 overflow-x-auto whitespace-nowrap">
                {expr2 || <span className="text-slate-400">Chọn đoạn thẳng...</span>}
              </div>
              <div className="text-center font-mono text-sm font-black text-sky-500 dark:text-sky-400 bg-slate-100 dark:bg-slate-950/60 rounded-lg py-1.5">
                {res2 !== null ? `= ${formatNumber(res2)}` : '='}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
          {OPERATORS.map((op) => (
            <button
              key={op}
              onClick={() => append(op)}
              className={`py-2 rounded-lg active:scale-95 transition-all ${
                op === '⌫' ? 'bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {op}
            </button>
          ))}
        </div>

        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Chọn đoạn thẳng để tính toán:</p>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {named.length === 0 && <span className="text-[11px] text-slate-400 italic">Chưa có đoạn thẳng nào.</span>}
            {named.map((ns) => (
              <button
                key={ns.name}
                onClick={() => clickSeg(ns.name)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-pink-50 dark:bg-pink-950/30 text-pink-600 dark:text-pink-400 border border-pink-200 dark:border-pink-800/40 hover:bg-pink-100 dark:hover:bg-pink-950/50 transition-all"
              >
                {ns.name} ({formatNumber(ns.length)} {unitLabel})
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setOpenPanel(null)}
          className="w-full py-2 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all active:scale-95"
        >
          Đóng
        </button>
      </div>
    </div>
  )
}
