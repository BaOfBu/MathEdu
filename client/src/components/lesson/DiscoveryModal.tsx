import PanelShell from './PanelShell'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'

export default function DiscoveryModal() {
  const closeModal = useLesson((s) => s.closeModal)
  const unlockQ4 = useLesson((s) => s.unlockQ4)
  const setOpenPanel = useLesson((s) => s.setOpenPanel)
  const showToast = useGeometry((s) => s.showToast)

  function complete() {
    closeModal('discovery')
    setOpenPanel(null)
    unlockQ4()
    showToast("Xuất sắc! Nút 'Câu hỏi 4' đã được mở khóa ở góc bên phải!")
  }

  return (
    <PanelShell title="🎉 KHÁM PHÁ THÀNH CÔNG!" accent="text-emerald-400" onClose={complete} maxWidth="max-w-sm" zIndex="z-[60]">
      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold mb-4 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
        Đúng vậy! Chúng ta có thể thấy trong mọi trường hợp, khi thực hiện CHIA các cặp cạnh tương ứng với nhau, ta sẽ có các cặp tỉ lệ bằng nhau.
      </p>
      <button
        onClick={complete}
        className="w-full py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
      >
        Tuyệt vời!
      </button>
    </PanelShell>
  )
}
