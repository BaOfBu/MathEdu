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
  const bisectorArm1Id = useGeometry((s) => s.bisectorArm1Id)
  const selectPoint = useGeometry((s) => s.selectPoint)
  const setBisectorArm1 = useGeometry((s) => s.setBisectorArm1)
  const addSegment = useGeometry((s) => s.addSegment)
  const addMidpoint = useGeometry((s) => s.addMidpoint)
  const addAngleBisector = useGeometry((s) => s.addAngleBisector)
  const clearSelection = useGeometry((s) => s.clearSelection)
  const setRenameTarget = useGeometry((s) => s.setRenameTarget)
  const deleteObject = useGeometry((s) => s.deleteObject)
  const showToast = useGeometry((s) => s.showToast)

  const isSelected = point.id === selectedPointId
  const isConstrainedInter = point.constraint?.type === 'intersection'
  const isConstrainedMid = point.constraint?.type === 'midpoint'

  const fill = isSelected ? '#f59e0b' : 'var(--point-fill)'
  const r = isSelected ? 7 : 5.5

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (activeTool === 'delete') {
      deleteObject(point.id)
      return
    }
    if (activeTool === 'move') {
      if (isConstrainedInter) {
        showToast('Điểm giao điểm được khóa cố định theo vị trí 2 đường thẳng!')
        return
      }
      if (isConstrainedMid) {
        showToast('Điểm trung điểm được khóa cố định giữa 2 điểm!')
        return
      }
      onStartDrag(point.id, e)
    } else if (activeTool === 'segment') {
      if (selectedPointId === null) selectPoint(point.id)
      else if (selectedPointId !== point.id) addSegment(selectedPointId, point.id)
      else clearSelection()
    } else if (activeTool === 'midpoint') {
      if (selectedPointId === null) selectPoint(point.id)
      else if (selectedPointId !== point.id) addMidpoint(selectedPointId, point.id)
      else clearSelection()
    } else if (activeTool === 'parallel') {
      if (selectedPointId === null) selectPoint(point.id)
    } else if (activeTool === 'angleBisector') {
      if (selectedPointId === null) {
        selectPoint(point.id)
        showToast('Đã chọn cạnh 1. Hãy chọn ĐỈNH góc.')
      } else if (bisectorArm1Id === null) {
        if (point.id === selectedPointId) return
        setBisectorArm1(point.id)
        showToast('Đã chọn đỉnh. Hãy chọn điểm trên cạnh thứ hai.')
      } else {
        if (point.id === selectedPointId || point.id === bisectorArm1Id) return
        addAngleBisector(bisectorArm1Id, selectedPointId, point.id)
      }
    }
  }

  const onDblClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setRenameTarget(point.id)
  }

  return (
    <g className="interactive-handle" onPointerDown={onPointerDown} onDoubleClick={onDblClick}>
      <circle cx={x} cy={y} r={24} fill="transparent" />
      <circle cx={x} cy={y} r={r} fill={fill} stroke="#ffffff" strokeWidth={2} />
      <text
        x={x + 9}
        y={y - 8}
        textAnchor="start"
        fontSize={14}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100 pointer-events-none select-none"
      >
        {point.name}
      </text>
    </g>
  )
}
