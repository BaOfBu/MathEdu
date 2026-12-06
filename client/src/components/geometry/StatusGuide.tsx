import { useGeometry } from '../../store/geometry'

export default function StatusGuide() {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedPointId = useGeometry((s) => s.selectedPointId)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const bisectorArm1Id = useGeometry((s) => s.bisectorArm1Id)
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
    case 'angleBisector': {
      if (selectedPointId === null) msg = 'Chế độ phân giác: Nhấp chọn điểm trên CẠNH THỨ NHẤT (điểm 1/3).'
      else if (bisectorArm1Id === null) {
        const pt = points.find((p) => p.id === selectedPointId)
        msg = `Chế độ phân giác: Cạnh 1 qua ${pt ? pt.name : ''}. Nhấp chọn ĐỈNH góc (điểm 2/3).`
      } else {
        const arm1 = points.find((p) => p.id === selectedPointId)
        const vertex = points.find((p) => p.id === bisectorArm1Id)
        msg = `Chế độ phân giác: Cạnh 1 qua ${arm1 ? arm1.name : ''}, đỉnh ${vertex ? vertex.name : ''}. Nhấp chọn điểm trên CẠNH THỨ HAI (điểm 3/3).`
      }
      break
    }
    case 'delete':
      msg = 'Chế độ xóa: Nhấp vào điểm, đoạn thẳng, đường song song hoặc đường phân giác để xóa.'
      break
  }

  return (
    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed min-h-[32px] bg-slate-100 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800/40 rounded-lg p-2">
      {msg}
    </p>
  )
}
