import GeometryCanvas from './GeometryCanvas'
import ToolsPanel from './ToolsPanel'
import ElementsList from './ElementsList'
import StatusGuide from './StatusGuide'
import { useGeometry } from '../../store/geometry'

export default function GeometryDemo() {
  const undo = useGeometry((s) => s.undo)
  const clear = useGeometry((s) => s.clear)
  const markSaved = useGeometry((s) => s.markSaved)
  const showToast = useGeometry((s) => s.showToast)

  return (
    <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      <section className="w-full lg:w-80 shrink-0 bg-slate-900/60 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col overflow-y-auto lg:overflow-hidden">
        <div className="p-4 flex flex-col gap-4 flex-1 overflow-y-auto">
          <div>
            <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider mb-1.5">Định lí Thalès</h2>
            <StatusGuide />
          </div>
          <div className="border-t border-slate-800/80 pt-4">
            <h3 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Công cụ dựng hình</h3>
            <ToolsPanel />
          </div>
          <div className="border-t border-slate-800/80 pt-4">
            <h3 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">Thành phần</h3>
            <ElementsList />
          </div>
        </div>
        <div className="p-4 bg-slate-950/40 border-t border-slate-800/80 space-y-1.5">
          <button
            onClick={undo}
            className="w-full py-2 rounded-lg font-semibold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700/60"
          >
            Hoàn tác
          </button>
          <button
            onClick={clear}
            className="w-full py-2 rounded-lg font-semibold text-xs bg-red-950/20 hover:bg-red-950/40 text-red-400 transition-all border border-red-900/30"
          >
            Xóa sạch
          </button>
          <button
            onClick={() => {
              markSaved()
              showToast("Đã lưu hình vẽ thành công! Hãy bấm chọn 'Câu hỏi 1' để làm bài tập.")
            }}
            className="w-full py-2 rounded-lg font-bold text-xs bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 transition-all border border-emerald-500/30"
          >
            Lưu hình
          </button>
        </div>
      </section>

      <section className="flex-1 relative overflow-hidden bg-slate-950 h-[500px] lg:h-auto">
        <GeometryCanvas />
      </section>
    </main>
  )
}
