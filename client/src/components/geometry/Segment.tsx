import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { dist, toDisplayUnits, formatNumber } from '../../lib/geometry'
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
  const setSegmentLength = useGeometry((s) => s.setSegmentLength)
  const deleteObject = useGeometry((s) => s.deleteObject)
  const showLengths = useGeometry((s) => s.showLengths)
  const unit = useGeometry((s) => s.unit)

  const isHovered = seg.id === hoveredSegmentId
  const isSelected = seg.id === selectedLineId

  let stroke = '#db2777'
  let width = 3
  if (isSelected) {
    stroke = '#f59e0b'
    width = 4.5
  } else if (isHovered) {
    stroke = activeTool === 'parallel' ? '#0284c7' : '#f59e0b'
    width = 4
  }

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
    } else if (activeTool === 'delete') {
      deleteObject(seg.id)
    } else {
      onLineClick(seg.id)
    }
  }
  const onDblClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSegmentLength(seg.id, true)
  }
  const onLabelClick = (e: React.PointerEvent) => {
    e.stopPropagation()
    setSegmentLength(seg.id, false)
  }

  const midX = (p1.x + p2.x) / 2
  const midY = (p1.y + p2.y) / 2
  const lenText = `${formatNumber(toDisplayUnits(dist(p1, p2), unit))} ${unit === 'cm' ? 'cm' : 'đv'}`
  const showLen = showLengths && !seg.hideLength

  return (
    <>
      <g onDoubleClick={onDblClick}>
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
      {showLen && (
        <g onPointerDown={onLabelClick} className="cursor-pointer">
          <rect x={midX - 22} y={midY - 22} width={44} height={18} rx={4} className="fill-white dark:fill-slate-900" opacity={0.92} />
          <text x={midX} y={midY - 8} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-[#9d174d] dark:fill-[#fbcfe8]">
            {lenText}
          </text>
        </g>
      )}
    </>
  )
}
