import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { calculateAngleBisectorCoords } from '../../lib/geometry'
import type { AngleBisector as AngleBisectorData, Point as PointData } from '../../types'

interface Props {
  bis: AngleBisectorData
  vertex: PointData
  arm1: PointData
  arm2: PointData
}

export default function AngleBisector({ bis, vertex, arm1, arm2 }: Props) {
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const hoveredBisectorId = useGeometry((s) => s.hoveredBisectorId)
  const setHoveredBisector = useGeometry((s) => s.setHoveredBisector)
  const deleteObject = useGeometry((s) => s.deleteObject)

  const isHovered = bis.id === hoveredBisectorId
  const isSelected = bis.id === selectedLineId

  let stroke = '#8b5cf6'
  let width = 2
  if (isSelected) {
    stroke = '#f59e0b'
    width = 3.5
  } else if (isHovered) {
    stroke = '#f59e0b'
    width = 3
  }

  const coords = calculateAngleBisectorCoords(vertex, arm1, arm2)
  if (!coords) return null

  const onPointerOver = () => {
    if (activeTool === 'intersection') setHoveredBisector(bis.id)
  }
  const onPointerOut = () => {
    if (hoveredBisectorId === bis.id) setHoveredBisector(null)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (activeTool === 'delete') deleteObject(bis.id)
  }

  return (
    <g>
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
        strokeDasharray="6,4"
      />
    </g>
  )
}
