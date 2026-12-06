import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'

interface Props {
  discovery: { title: string; text: string; buttonLabel: string }
}

export default function DiscoveryModal({ discovery, onDone }: Props & { onDone?: () => void }) {
  const closeModal = useLesson((s) => s.closeModal)
  const openModal = useLesson((s) => s.openModal)

  function complete() {
    closeModal('discovery')
    if (onDone) {
      onDone()
    } else {
      openModal('theorem')
    }
  }

  return (
    <PanelShell title={discovery.title} accent="text-emerald-400" onClose={complete} maxWidth="max-w-sm" zIndex="z-[60]">
      <div className="flex justify-center mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
          <path d="M5 16L3 5l5.5 4L12 4l3.5 5L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
        </svg>
      </div>
      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold mb-4 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
        {discovery.text}
      </p>
      <button
        onClick={complete}
        className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
      >
        {discovery.buttonLabel}
      </button>
    </PanelShell>
  )
}
