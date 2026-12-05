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
  const [lt, lb] = l
  const [rt, rb] = r
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Fraction top={lt} bottom={lb} />
      <span className="text-slate-500 font-bold">=</span>
      <Fraction top={rt} bottom={rb} />
    </div>
  )
}

interface Props {
  theorem: LessonTheorem
  onOk?: () => void
}

export default function TheoremModal({ theorem, onOk }: Props) {
  const closeModal = useLesson((s) => s.closeModal)

  function ok() {
    closeModal('theoremFinal')
    if (onOk) onOk()
  }

  return (
    <PanelShell title="🌟 ĐỊNH LÍ THALÈS" accent="text-emerald-300" onClose={() => closeModal('theoremFinal')} maxWidth="max-w-lg" zIndex="z-[70]">
      <div className="space-y-4 text-slate-700 dark:text-slate-200 leading-relaxed text-xs">
        <p className="font-medium bg-indigo-50 dark:bg-indigo-950/40 p-4 rounded-xl border border-indigo-200 dark:border-indigo-500/20 text-slate-700 dark:text-slate-300 italic text-center">
          "{theorem.statement}"
        </p>
        <div className="pt-2">
          <p className="font-bold text-emerald-500 dark:text-emerald-300 mb-3 text-center">
            Cho tam giác ABC có DE//BC (D ∈ AB, E ∈ AC). Khi đó ta có các tỉ lệ thức:
          </p>
          <div className="grid grid-cols-5 items-center bg-slate-100 dark:bg-slate-950/80 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="col-span-1">
              <RatioPair l={['AD', 'AB']} r={['AE', 'AC']} />
            </div>
            <span className="text-slate-500 font-bold text-lg text-center col-span-1">|</span>
            <div className="col-span-1">
              <RatioPair l={['AD', 'DB']} r={['AE', 'EC']} />
            </div>
            <span className="text-slate-500 font-bold text-lg text-center col-span-1">|</span>
            <div className="col-span-1">
              <RatioPair l={['DB', 'AB']} r={['EC', 'AC']} />
            </div>
          </div>
        </div>
      </div>
      <button
        onClick={ok}
        className="w-full mt-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
      >
        Tuyệt vời! Tôi đã hiểu Định lí Thalès
      </button>
    </PanelShell>
  )
}
