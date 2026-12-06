import { useRef, useState } from 'react'
import type React from 'react'
import { useGeometry } from '../../store/geometry'
import { resolveConstraints } from '../../lib/geometry'
import type { XY } from '../../types'
import Point from './Point'
import Segment from './Segment'
import Parallel from './Parallel'
import AngleBisector from './AngleBisector'
import Toast from './Toast'
import RenamePointModal from './RenamePointModal'

export default function GeometryCanvas() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const points = useGeometry((s) => s.points)
  const segments = useGeometry((s) => s.segments)
  const parallels = useGeometry((s) => s.parallels)
  const angleBisectors = useGeometry((s) => s.angleBisectors)
  const activeTool = useGeometry((s) => s.activeTool)
  const selectedPointId = useGeometry((s) => s.selectedPointId)
  const selectedLineId = useGeometry((s) => s.selectedLineId)
  const addFreePoint = useGeometry((s) => s.addFreePoint)
  const clearSelection = useGeometry((s) => s.clearSelection)
  const movePoint = useGeometry((s) => s.movePoint)
  const beginDrag = useGeometry((s) => s.beginDrag)
  const selectLine = useGeometry((s) => s.selectLine)
  const addParallel = useGeometry((s) => s.addParallel)
  const addIntersection = useGeometry((s) => s.addIntersection)

  const resolved = resolveConstraints(points, segments, parallels, angleBisectors)
  const byId = (id: string) => resolved.find((p) => p.id === id)

  const getCoords = (e: React.PointerEvent): XY => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onStartDrag = (pointId: string, e: React.PointerEvent) => {
    beginDrag()
    setDraggingId(pointId)
    svgRef.current?.setPointerCapture?.(e.pointerId)
  }

  const onLineClick = (lineId: string) => {
    if (activeTool === 'parallel' && selectedPointId !== null) {
      if (lineId.startsWith('seg_')) addParallel(selectedPointId, lineId)
    } else if (activeTool === 'intersection') {
      if (selectedLineId === null) selectLine(lineId)
      else addIntersection(selectedLineId, lineId)
    }
  }

  const onBackgroundPointerDown = (e: React.PointerEvent) => {
    if (activeTool === 'point') {
      const { x, y } = getCoords(e)
      addFreePoint(x, y)
    } else {
      clearSelection()
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingId) return
    const { x, y } = getCoords(e)
    movePoint(draggingId, x, y)
  }

  const endDrag = (e: React.PointerEvent) => {
    if (draggingId) {
      svgRef.current?.releasePointerCapture?.(e.pointerId)
      setDraggingId(null)
    }
  }

  return (
    <div className="relative w-full h-full">
      <svg
        ref={svgRef}
        className="w-full h-full touch-none select-none"
        onPointerDown={onBackgroundPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <defs>
          <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--grid-stroke)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="var(--canvas-bg)" />
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />

        <g>
          {parallels
            .filter((p) => p.visible !== false)
            .map((par) => {
              const p0 = byId(par.pointId)
              const seg = segments.find((s) => s.id === par.segmentId)
              if (!p0 || !seg) return null
              const p1 = byId(seg.p1Id)
              const p2 = byId(seg.p2Id)
              if (!p1 || !p2 || p1.visible === false || p2.visible === false) return null
              return <Parallel key={par.id} par={par} p0={p0} p1={p1} p2={p2} onLineClick={onLineClick} />
            })}
        </g>

        <g>
          {angleBisectors
            .filter((ab) => ab.visible !== false)
            .map((bis) => {
              const vertex = byId(bis.vertexId)
              const arm1 = byId(bis.arm1Id)
              const arm2 = byId(bis.arm2Id)
              if (!vertex || !arm1 || !arm2) return null
              if (vertex.visible === false || arm1.visible === false || arm2.visible === false) return null
              return <AngleBisector key={bis.id} bis={bis} vertex={vertex} arm1={arm1} arm2={arm2} />
            })}
        </g>

        <g>
          {segments
            .filter((s) => s.visible !== false)
            .map((seg) => {
              const p1 = byId(seg.p1Id)
              const p2 = byId(seg.p2Id)
              if (!p1 || !p2 || p1.visible === false || p2.visible === false) return null
              return <Segment key={seg.id} seg={seg} p1={p1} p2={p2} getCoords={getCoords} onLineClick={onLineClick} />
            })}
        </g>

        <g>
          {resolved
            .filter((p) => p.visible !== false)
            .map((pt) => (
              <Point key={pt.id} point={pt} x={pt.x} y={pt.y} onStartDrag={onStartDrag} />
            ))}
        </g>
      </svg>
      <Toast />
      <RenamePointModal />
    </div>
  )
}
