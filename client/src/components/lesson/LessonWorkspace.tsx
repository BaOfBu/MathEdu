import { useEffect } from 'react'
import GeometryCanvas from '../geometry/GeometryCanvas'
import Toast from '../geometry/Toast'
import LessonSidebar from './LessonSidebar'
import TabBar from './TabBar'
import ActionButtons from './ActionButtons'
import TaskModal from './TaskModal'
import QuestionBubble from './QuestionBubble'
import PracticeModal from './PracticeModal'
import CalculatorPanel from './CalculatorPanel'
import ErrorStatsPanel from './ErrorStatsPanel'
import DiscoveryModal from './DiscoveryModal'
import TheoremModal from './TheoremModal'
import ConverseModal from './ConverseModal'
import BridgeModal from './BridgeModal'
import Celebration from './Celebration'
import { useGeometry } from '../../store/geometry'
import { useLesson } from '../../store/lesson'
import type { LessonContent } from '../../types'

export default function LessonWorkspace({ lesson }: { lesson: LessonContent }) {
  const clear = useGeometry((s) => s.clear)
  const showToast = useGeometry((s) => s.showToast)
  const openPanel = useLesson((s) => s.openPanel)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const activeTab = useLesson((s) => s.activeTab)
  const setActiveTab = useLesson((s) => s.setActiveTab)
  const modals = useLesson((s) => s.modals)
  const openModal = useLesson((s) => s.openModal)
  const closeModal = useLesson((s) => s.closeModal)
  const markQuestionDone = useLesson((s) => s.markQuestionDone)
  const markPracticeDone = useLesson((s) => s.markPracticeDone)
  const unlockTab2 = useLesson((s) => s.unlockTab2)
  const unlockTab3 = useLesson((s) => s.unlockTab3)
  const doneQuestions = useLesson((s) => s.doneQuestions)
  const donePractices = useLesson((s) => s.donePractices)
  const celebrating = useLesson((s) => s.celebrating)

  useEffect(() => {
    clear()
  }, [lesson.id, clear])

  const tab = lesson.tabs.find((t) => t.id === activeTab)!
  const closePanel = () => setOpenPanel(null)

  function onQuestionDone(id: string) {
    markQuestionDone(id)
    if (id === 'q3' && lesson.id === 'thales') {
      openModal('discovery')
    }
    if (id === 'q4' && lesson.id === 'median') {
      openModal('theorem')
    }
  }

  function onPracticeDone(id: string) {
    markPracticeDone(id)
    const currentTab = lesson.tabs.find((t) => t.id === activeTab)
    if (currentTab && currentTab.practices.length > 0) {
      // Auto-open next practice
      const idx = currentTab.practices.findIndex((p) => p.id === id)
      const nextPractice = currentTab.practices[idx + 1]
      if (nextPractice) {
        setTimeout(() => setOpenPanel(nextPractice.id), 1000)
      }
      const allDone = currentTab.practices.every((p) => p.id === id || donePractices[p.id])
      if (allDone) {
        const nextTab = lesson.tabs.find((t) => t.id === (activeTab + 1) as 1 | 2 | 3)
        if (nextTab) {
          if (activeTab === 1) {
            unlockTab2()
            setActiveTab(2)
            showToast(`Phần "${nextTab.label}" đã được mở khóa!`)
          } else if (activeTab === 2) {
            unlockTab3()
            setActiveTab(3)
            showToast(`Phần "${nextTab.label}" đã được mở khóa!`)
          }
        } else {
          openModal(lesson.id === 'median' ? 'bridge' : 'theorem')
        }
      }
    }
    if (id === 'p2' && lesson.id === 'thales') {
      unlockTab2()
      setActiveTab(2)
      showToast('Phần 2 - Định lí Thalès đã được mở khóa!')
    } else if (id === 'p3' && lesson.id === 'thales') {
      unlockTab3()
      setActiveTab(3)
      showToast('Chào mừng đến phần Định lí Thalès đảo! Hãy bấm vào "Nhiệm vụ 3" ở góc phải.')
    }
  }

  const question = tab.questions.find((q) => q.id === openPanel)
  const practice = tab.practices.find((p) => p.id === openPanel)

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      <TabBar tabs={lesson.tabs} lessonId={lesson.id} />
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <LessonSidebar lesson={lesson} />

        <section className="flex-1 relative overflow-hidden h-[500px] lg:h-auto">
          <GeometryCanvas />
          <Toast />

          <ActionButtons lesson={lesson} />

          {openPanel === 'task' && <TaskModal task={tab.task} tabId={tab.id} onClose={closePanel} />}
          {openPanel === 'task2' && tab.task2 && <TaskModal task={tab.task2} tabId={tab.id} onClose={closePanel} />}
          {question && <QuestionBubble question={question} onClose={closePanel} onDone={() => onQuestionDone(question.id)} />}
          {practice && <PracticeModal practice={practice} onClose={closePanel} onDone={() => onPracticeDone(practice.id)} />}
          {openPanel === 'calc' && <CalculatorPanel onClose={closePanel} />}
          {openPanel === 'errors' && <ErrorStatsPanel onClose={closePanel} />}

          {modals.discovery && tab.discovery && <DiscoveryModal discovery={tab.discovery} onDone={lesson.id === 'median' ? () => showToast('Bấm "Luyện tập 1" để tiếp tục!') : undefined} />}
          {modals.theorem && <TheoremModal theorem={lesson.theorem} />}
          {modals.converse && <ConverseModal converse={lesson.converse} onOk={() => openModal('bridge')} />}
          {modals.bridge && <BridgeModal realWorld={lesson.realWorld} />}

          {celebrating && <Celebration />}
        </section>
      </div>
    </main>
  )
}
