import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import type { LessonTheorem } from '../../types'

function Fraction({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="flex flex-col items-center font-mono text-xs leading-none font-bold text-emerald-600 dark:text-emerald-400">
      <span className="pb-1 px-1">{top}</span>
      <span className="w-full h-px bg-slate-300 dark:bg-slate-700" />
      <span className="pt-1 px-1">{bottom}</span>
    </div>
  )
}

function RatioPair({ l, r }: { l: [string, string]; r: [string, string] }) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Fraction top={l[0]} bottom={l[1]} />
      <span className="text-slate-500 font-bold">=</span>
      <Fraction top={r[0]} bottom={r[1]} />
    </div>
  )
}

function TheoremFigure() {
  return (
    <svg viewBox="0 0 240 170" className="w-full max-h-40 mx-auto" role="img" aria-label="Tam giác ABC có DE song song BC">
      <polygon points="120,20 30,150 210,150" fill="rgba(236,72,153,0.08)" stroke="#db2777" strokeWidth="2.5" />
      <line x1="78" y1="82" x2="162" y2="82" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="6,4" />
      <line x1="70" y1="82" x2="170" y2="82" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.5" />
      <circle cx="120" cy="20" r="4" fill="#be185d" />
      <circle cx="30" cy="150" r="4" fill="#be185d" />
      <circle cx="210" cy="150" r="4" fill="#be185d" />
      <circle cx="78" cy="82" r="4" fill="#0284c7" />
      <circle cx="162" cy="82" r="4" fill="#0284c7" />
      <text x="120" y="14" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">A</text>
      <text x="20" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">B</text>
      <text x="220" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">C</text>
      <text x="66" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0284c7">D</text>
      <text x="174" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0284c7">E</text>
    </svg>
  )
}

interface Props {
  theorem: LessonTheorem
  onOk?: () => void
}

export default function TheoremModal({ theorem, onOk }: Props) {
  const closeModal = useLesson((s) => s.closeModal)
  const markTheoremSeen = useLesson((s) => s.markTheoremSeen)

  function ok() {
    markTheoremSeen()
    closeModal('theorem')
    if (onOk) onOk()
  }

  return (
    <PanelShell title={theorem.title} accent="text-pink-300" onClose={ok} maxWidth="max-w-lg" zIndex="z-[70]">
      <div className="flex justify-center mb-3">
        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-[10px] font-black tracking-wider">{theorem.badge}</span>
      </div>
      <div className="space-y-4 text-slate-700 dark:text-slate-200 leading-relaxed text-xs">
        <p className="font-medium bg-pink-50 dark:bg-pink-950/40 p-4 rounded-xl border border-pink-200 dark:border-pink-500/20 text-slate-700 dark:text-slate-300 italic text-center">
          "{theorem.statement}"
        </p>
        <TheoremFigure />
        <div className="bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <p className="font-bold text-pink-500 dark:text-pink-400 mb-1">GT</p>
          <p className="mb-3">{theorem.gt}</p>
          <p className="font-bold text-emerald-500 dark:text-emerald-300 mb-2">KL</p>
          {theorem.ratios.map((rp, i) => (
            <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-950/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <RatioPair key={i} l={rp.left} r={rp.right} />
            </div>
          ))}
          {theorem.conclusion && (
            <p className="mt-2 text-emerald-700 dark:text-emerald-300 font-bold">⟹ {theorem.conclusion}</p>
          )}
        </div>
      </div>
      <button
        onClick={ok}
        className="w-full mt-5 py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white border border-pink-500 shadow-lg shadow-pink-600/20 transition-all active:scale-95"
      >
        {theorem.okLabel}
      </button>
    </PanelShell>
  )
}
