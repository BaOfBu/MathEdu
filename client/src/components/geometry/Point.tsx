import type React from 'react'
import { useGeometry } from '../../store/geometry'
import type { Point as PointData } from '../../types'

interface Props {
  point: PointData
  x: number
  y: number
  onStartDrag: (id: string, e: React.PointerEvent) => void
}

export default function Point({ point, x, y, onStartDrag }: Props) {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedPointId = useGeometry((s) => s.selectedPointId)
  const selectPoint = useGeometry((s) => s.selectPoint)
  const addSegment = useGeometry((s) => s.addSegment)
  const clearSelection = useGeometry((s) => s.clearSelection)
  const toggleVisibility = useGeometry((s) => s.toggleVisibility)
  const showToast = useGeometry((s) => s.showToast)

  const isSelected = point.id === selectedPointId
  const isConstrainedSeg = point.constraint?.type === 'segment'
  const isConstrainedInter = point.constraint?.type === 'intersection'

  const fillClass = isSelected
    ? 'fill-indigo-500 stroke-white'
    : isConstrainedSeg
      ? 'fill-pink-500 stroke-slate-900'
      : isConstrainedInter
        ? 'fill-emerald-500 stroke-slate-900'
        : 'fill-slate-900 stroke-indigo-400'

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (activeTool === 'move') {
      if (isConstrainedInter) {
        showToast('Điểm giao điểm được khóa cố định theo vị trí 2 đường thẳng!')
        return
      }
      onStartDrag(point.id, e)
    } else if (activeTool === 'segment') {
      if (selectedPointId === null) selectPoint(point.id)
      else if (selectedPointId !== point.id) addSegment(selectedPointId, point.id)
      else clearSelection()
    } else if (activeTool === 'parallel') {
      if (selectedPointId === null) selectPoint(point.id)
    }
  }

  const onDblClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleVisibility(point.id)
    showToast(`Đã ẩn Điểm ${point.name}. Có thể bật lại ở danh sách "Thành phần".`)
  }

  return (
    <g className="interactive-handle" onPointerDown={onPointerDown} onDoubleClick={onDblClick}>
      <circle cx={x} cy={y} r={24} fill="transparent" />
      {isSelected && (
        <circle cx={x} cy={y} r={8} fill="none" stroke="#6366f1" strokeWidth={4} className="pulse-active" />
      )}
      <circle cx={x} cy={y} r={7.5} className={fillClass} strokeWidth={2.5} />
      <text
        x={x}
        y={y - 15}
        textAnchor="middle"
        className="fill-slate-700 dark:fill-slate-200 font-bold text-sm pointer-events-none select-none"
      >
        {point.name}
      </text>
    </g>
  )
}
