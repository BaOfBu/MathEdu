import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { calculateInfiniteLineCoords } from '../../lib/geometry'
import type { Segment as SegmentData, Point as PointData, XY } from '../../types'

interface Props {
  seg: SegmentData
  p1: PointData
  p2: PointData
  getCoords: (e: React.PointerEvent) => XY
  onLineClick: (id: string) => void
}

export default function Segment({ seg, p1, p2, getCoords, onLineClick }: Props) {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedPointId = useGeometry((s) => s.selectedPointId)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const hoveredSegmentId = useGeometry((s) => s.hoveredSegmentId)
  const setHoveredSegment = useGeometry((s) => s.setHoveredSegment)
  const addPointOnSegment = useGeometry((s) => s.addPointOnSegment)
  const toggleVisibility = useGeometry((s) => s.toggleVisibility)
  const showToast = useGeometry((s) => s.showToast)

  const isHovered = seg.id === hoveredSegmentId
  const isSelected = seg.id === selectedLineId

  let stroke = '#3b82f6'
  let width = 3.5
  if (isSelected) {
    stroke = '#f59e0b'
    width = 5
  } else if (isHovered) {
    stroke = activeTool === 'parallel' ? '#10b981' : '#f59e0b'
    width = 4.5
  }

  const inf = calculateInfiniteLineCoords(p1, p2)

  const onPointerOver = () => {
    if ((activeTool === 'parallel' && selectedPointId !== null) || activeTool === 'intersection') {
      setHoveredSegment(seg.id)
    }
  }
  const onPointerOut = () => {
    if (hoveredSegmentId === seg.id) setHoveredSegment(null)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (activeTool === 'point') {
      const { x, y } = getCoords(e)
      addPointOnSegment(seg.id, x, y)
    } else {
      onLineClick(seg.id)
    }
  }
  const onDblClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleVisibility(seg.id)
    showToast(`Đã ẩn Đoạn thẳng ${p1.name}${p2.name}. Có thể bật lại ở danh sách "Thành phần".`)
  }

  return (
    <g onDoubleClick={onDblClick}>
      {inf && (
        <line
          x1={inf.x1}
          y1={inf.y1}
          x2={inf.x2}
          y2={inf.y2}
          stroke="#64748b"
          strokeWidth={1}
          strokeDasharray="5,5"
          opacity={0.35}
        />
      )}
      <line
        x1={p1.x}
        y1={p1.y}
        x2={p2.x}
        y2={p2.y}
        stroke="transparent"
        strokeWidth={16}
        className="line-click-target"
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        onPointerDown={onPointerDown}
      />
      <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={stroke} strokeWidth={width} strokeLinecap="round" />
    </g>
  )
}
