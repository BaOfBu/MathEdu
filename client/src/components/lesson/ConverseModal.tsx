import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import type { LessonConverse } from '../../types'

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

function ConverseFigure() {
  return (
    <svg viewBox="0 0 240 170" className="w-full max-h-40 mx-auto" role="img" aria-label="Tam giác ABC có D thuộc AB, E thuộc AC">
      <polygon points="120,20 30,150 210,150" fill="rgba(5,150,105,0.08)" stroke="#059669" strokeWidth="2.5" />
      <line x1="78" y1="82" x2="162" y2="82" stroke="#db2777" strokeWidth="3" />
      <circle cx="120" cy="20" r="4" fill="#059669" />
      <circle cx="30" cy="150" r="4" fill="#059669" />
      <circle cx="210" cy="150" r="4" fill="#059669" />
      <circle cx="78" cy="82" r="4" fill="#db2777" />
      <circle cx="162" cy="82" r="4" fill="#db2777" />
      <text x="120" y="14" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">A</text>
      <text x="20" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">B</text>
      <text x="220" y="162" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">C</text>
      <text x="66" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db2777">D</text>
      <text x="174" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db2777">E</text>
    </svg>
  )
}

interface Props {
  converse: LessonConverse
  onOk: () => void
}

export default function ConverseModal({ converse, onOk }: Props) {
  const closeModal = useLesson((s) => s.closeModal)

  function ok() {
    closeModal('converse')
    onOk()
  }

  return (
    <PanelShell title={converse.title} accent="text-emerald-300" onClose={ok} maxWidth="max-w-lg" zIndex="z-[70]">
      <div className="flex justify-center mb-3">
        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-black tracking-wider">{converse.badge}</span>
      </div>
      <div className="space-y-4 text-slate-700 dark:text-slate-200 leading-relaxed text-xs">
        <p className="font-medium bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20 text-slate-700 dark:text-slate-300 italic text-center">
          "{converse.statement}"
        </p>
        <ConverseFigure />
        <div className="bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <p className="font-bold text-emerald-600 dark:text-emerald-400 mb-2">GT</p>
          <p className="mb-3">{converse.gt}</p>
          <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-950/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            {converse.ratios.map((rp, i) => (
              <RatioPair key={i} l={rp.left} r={rp.right} />
            ))}
          </div>
          <p className="mt-3 font-bold text-emerald-600 dark:text-emerald-400">Suy ra: {converse.conclusion}</p>
        </div>
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20 text-center font-bold text-emerald-600 dark:text-emerald-400">
          🏆 {converse.congrats}
        </div>
      </div>
      <button
        onClick={ok}
        className="w-full mt-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
      >
        {converse.okLabel}
      </button>
    </PanelShell>
  )
}
