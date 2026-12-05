import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { calculateParallelCoords } from '../../lib/geometry'
import type { Parallel as ParallelData, Point as PointData } from '../../types'

interface Props {
  par: ParallelData
  p0: PointData
  p1: PointData
  p2: PointData
  onLineClick: (id: string) => void
}

export default function Parallel({ par, p0, p1, p2, onLineClick }: Props) {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const hoveredParallelId = useGeometry((s) => s.hoveredParallelId)
  const setHoveredParallel = useGeometry((s) => s.setHoveredParallel)
  const toggleVisibility = useGeometry((s) => s.toggleVisibility)
  const showToast = useGeometry((s) => s.showToast)

  const isHovered = par.id === hoveredParallelId
  const isSelected = par.id === selectedLineId

  let stroke = '#10b981'
  let width = 2
  if (isSelected) {
    stroke = '#f59e0b'
    width = 3.5
  } else if (isHovered) {
    stroke = '#f59e0b'
    width = 3
  }

  const coords = calculateParallelCoords(p0, p1, p2)
  if (!coords) return null

  const onPointerOver = () => {
    if (activeTool === 'intersection') setHoveredParallel(par.id)
  }
  const onPointerOut = () => {
    if (hoveredParallelId === par.id) setHoveredParallel(null)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (activeTool === 'intersection') onLineClick(par.id)
  }
  const onDblClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleVisibility(par.id)
    showToast('Đã ẩn Đường song song. Có thể bật lại ở danh sách "Thành phần".')
  }

  return (
    <g onDoubleClick={onDblClick}>
      <line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x2}
        y2={coords.y2}
        stroke="transparent"
        strokeWidth={16}
        className="line-click-target"
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        onPointerDown={onPointerDown}
      />
      <line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x2}
        y2={coords.y2}
        stroke={stroke}
        strokeWidth={width}
        strokeDasharray="6,6"
        opacity={0.85}
      />
    </g>
  )
}
