import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Sidebar from './Sidebar'
import MistakeStatsModal from '../mistakes/MistakeStatsModal'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mistakeCount, setMistakeCount] = useState(0)
  const [showMistakes, setShowMistakes] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const { mistakes } = await api.getMistakes()
        if (active) setMistakeCount(mistakes.length)
      } catch {
        // ignore
      }
    }
    load()
    const timer = setInterval(load, 10000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 flex overflow-hidden">
      <div className="hidden lg:block h-full shrink-0">
        <Sidebar mistakeCount={mistakeCount} onOpenMistakes={() => setShowMistakes(true)} />
      </div>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 h-full">
            <Sidebar
              mistakeCount={mistakeCount}
              onOpenMistakes={() => {
                setShowMistakes(true)
                setDrawerOpen(false)
              }}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <button onClick={() => setDrawerOpen(true)} className="text-2xl leading-none">
            ☰
          </button>
          <span className="font-extrabold text-slate-900 dark:text-slate-100">MathEdu</span>
        </div>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      {showMistakes && <MistakeStatsModal onClose={() => setShowMistakes(false)} />}
    </div>
  )
}
