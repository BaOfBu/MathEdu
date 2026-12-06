import { useGeometry } from '../../store/geometry'

export default function StatusGuide() {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedPointId = useGeometry((s) => s.selectedPointId)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const points = useGeometry((s) => s.points)

  let msg = ''
  switch (activeTool) {
    case 'move':
      msg = 'Chế độ di chuyển: Kéo thả điểm để thay đổi hình. Nhấp đúp (Double-click) vào điểm/đường để ẩn.'
      break
    case 'point':
      msg = 'Chế độ điểm: Nhấp vào vùng trống hoặc ĐOẠN THẲNG/ĐƯỜNG THẲNG để đặt điểm thuộc giá.'
      break
    case 'segment': {
      if (selectedPointId === null) msg = 'Chế độ đoạn thẳng: Nhấp chọn ĐIỂM ĐẦU TIÊN.'
      else {
        const pt = points.find((p) => p.id === selectedPointId)
        msg = `Chế độ đoạn thẳng: Đang chọn điểm ${pt ? pt.name : ''}. Nhấp chọn ĐIỂM THỨ HAI.`
      }
      break
    }
    case 'parallel': {
      if (selectedPointId === null) msg = 'Chế độ song song: Nhấp chọn điểm gốc (ĐIỂM ĐI QUA).'
      else {
        const pt = points.find((p) => p.id === selectedPointId)
        msg = `Chế độ song song: Đang chọn điểm ${pt ? pt.name : ''}. Nhấp chọn ĐOẠN THẲNG định hướng song song.`
      }
      break
    }
    case 'intersection': {
      if (selectedLineId === null) msg = 'Chế độ giao điểm: Chọn ĐƯỜNG THẲNG hoặc ĐOẠN THẲNG thứ nhất.'
      else {
        const isSeg = selectedLineId.startsWith('seg_')
        const lineName = isSeg ? 'Đoạn thẳng' : 'Đường song song'
        msg = `Chế độ giao điểm: Đã chọn ${lineName}. Chọn ĐƯỜNG THẲNG hoặc ĐOẠN THẲNG thứ hai để tạo giao điểm.`
      }
      break
    }
    case 'midpoint': {
      if (selectedPointId === null) msg = 'Chế độ trung điểm: Nhấp chọn ĐIỂM ĐẦU TIÊN.'
      else {
        const pt = points.find((p) => p.id === selectedPointId)
        msg = `Chế độ trung điểm: Đang chọn điểm ${pt ? pt.name : ''}. Nhấp chọn ĐIỂM THỨ HAI để tạo trung điểm.`
      }
      break
    }
    case 'delete':
      msg = 'Chế độ xóa: Nhấp vào điểm, đoạn thẳng hoặc đường song song để xóa.'
      break
  }

  return (
    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed min-h-[32px] bg-slate-100 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800/40 rounded-lg p-2">
      {msg}
    </p>
  )
}
