import { useState } from 'react'
import GeometryCanvas from '../geometry/GeometryCanvas'
import Toast from '../geometry/Toast'
import LessonSidebar from './LessonSidebar'
import MissionPanel from './MissionPanel'
import QuestionButtons from './QuestionButtons'
import QuestionPanel from './QuestionPanel'
import QuestionPanel2 from './QuestionPanel2'
import QuestionPanel3 from './QuestionPanel3'
import QuestionPanel4 from './QuestionPanel4'
import CalculatorPanel from './CalculatorPanel'
import ErrorStatsPanel from './ErrorStatsPanel'
import DiscoveryModal from './DiscoveryModal'
import TheoremModal from './TheoremModal'
import BridgeModal from './BridgeModal'
import Celebration from './Celebration'
import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import type { LessonContent, LessonQuestion } from '../../types'

export default function LessonWorkspace({ lesson }: { lesson: LessonContent }) {
  const [missionOpen, setMissionOpen] = useState(true)
  const saved = useGeometry((s) => s.saved)

  const openPanel = useLesson((s) => s.openPanel)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const modals = useLesson((s) => s.modals)
  const openModal = useLesson((s) => s.openModal)
  const celebrating = useLesson((s) => s.celebrating)

  const q = (id: string): LessonQuestion => lesson.questions.find((x) => x.id === id)!

  return (
    <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      <LessonSidebar lesson={lesson} />

      <section className="flex-1 relative overflow-hidden bg-slate-50 dark:bg-slate-950 h-[500px] lg:h-auto">
        <GeometryCanvas />
        <Toast />

        <button
          onClick={() => setMissionOpen((o) => !o)}
          className="absolute top-4 left-4 z-30 flex items-center gap-2 px-4 py-2.5 bg-amber-600/90 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Nhiệm vụ
        </button>
        {missionOpen && <MissionPanel mission={lesson.mission} onClose={() => setMissionOpen(false)} />}

        {saved && <QuestionButtons />}

        <button
          onClick={() => setOpenPanel('errors')}
          className="absolute bottom-4 left-4 z-30 flex items-center gap-2 px-3 py-2 bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-[11px] font-bold rounded-xl shadow-lg transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10" />
          </svg>
          Thống kê lỗi
        </button>

        {openPanel === 'q1' && <QuestionPanel question={q('q1')} onClose={() => setOpenPanel(null)} />}
        {openPanel === 'q2' && <QuestionPanel2 question={q('q2')} patterns={lesson.q2Patterns} onClose={() => setOpenPanel(null)} />}
        {openPanel === 'q3' && (
          <QuestionPanel3 question={q('q3')} onOpenCalculator={() => setOpenPanel('calc')} onClose={() => setOpenPanel(null)} />
        )}
        {openPanel === 'q4' && <QuestionPanel4 question={q('q4')} onClose={() => setOpenPanel(null)} />}
        {openPanel === 'calc' && <CalculatorPanel onClose={() => setOpenPanel(null)} />}
        {openPanel === 'errors' && <ErrorStatsPanel onClose={() => setOpenPanel(null)} />}

        {modals.discovery && <DiscoveryModal />}
        {modals.theoremFinal && <TheoremModal theorem={lesson.theorem} onOk={() => openModal('bridge')} />}
        {modals.bridge && <BridgeModal realWorld={lesson.realWorld} />}

        {celebrating && <Celebration />}
      </section>
    </main>
  )
}
