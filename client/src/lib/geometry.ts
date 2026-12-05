import type { Point, Segment, Parallel, GeometryState, XY, Endpoints, LineEndpoints } from '../types'

// Pure geometry math. No React, no DOM — fully unit-testable.
// Ported from thales.html and refactored to take explicit state arguments.

export const EXT = 10000 // length used to extend "infinite" lines for rendering

export function dist(p1: XY, p2: XY): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y)
}

// Grid cell size in user units (matches the canvas <pattern> tile).
export const GRID_STEP = 40

// Snap a coordinate to the nearest grid intersection so points land on clean numbers.
export function snapToGrid(x: number, y: number): XY {
  return {
    x: Math.round(x / GRID_STEP) * GRID_STEP,
    y: Math.round(y / GRID_STEP) * GRID_STEP,
  }
}

// Relative position t of the projection of (mx,my) onto line A->B.
export function projectPointOntoSegment(mx: number, my: number, pA: XY, pB: XY): number {
  const abX = pB.x - pA.x
  const abY = pB.y - pA.y
  const amX = mx - pA.x
  const amY = my - pA.y
  const dot = amX * abX + amY * abY
  const lenSq = abX * abX + abY * abY
  if (lenSq === 0) return 0
  return dot / lenSq
}

// Returns the two endpoints defining a line, given a segment or parallel id.
export function getLineRepresentation(lineId: string, state: GeometryState): LineEndpoints | null {
  const { points, segments, parallels } = state
  if (lineId.startsWith('seg_')) {
    const seg = segments.find((s) => s.id === lineId)
    if (!seg) return null
    const p1 = points.find((p) => p.id === seg.p1Id)
    const p2 = points.find((p) => p.id === seg.p2Id)
    if (!p1 || !p2) return null
    return { p1, p2 }
  }
  if (lineId.startsWith('par_')) {
    const par = parallels.find((p) => p.id === lineId)
    if (!par) return null
    const p0 = points.find((p) => p.id === par.pointId)
    const seg = segments.find((s) => s.id === par.segmentId)
    if (!p0 || !seg) return null
    const p1 = points.find((p) => p.id === seg.p1Id)
    const p2 = points.find((p) => p.id === seg.p2Id)
    if (!p1 || !p2) return null
    return { p1: p0, p2: { x: p0.x + (p2.x - p1.x), y: p0.y + (p2.y - p1.y) } }
  }
  return null
}

// Intersection of two infinite lines identified by segment/parallel ids.
export function getLineIntersection(line1Id: string, line2Id: string, state: GeometryState): XY | null {
  const l1 = getLineRepresentation(line1Id, state)
  const l2 = getLineRepresentation(line2Id, state)
  if (!l1 || !l2) return null
  const { p1: a, p2: b } = l1
  const { p1: c, p2: d } = l2
  const x1 = a.x
  const y1 = a.y
  const x2 = b.x
  const y2 = b.y
  const x3 = c.x
  const y3 = c.y
  const x4 = d.x
  const y4 = d.y
  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  if (Math.abs(denom) < 1e-4) return null
  const x = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom
  const y = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom
  return { x, y }
}

// Endpoints of the line through p0 parallel to p1p2, extended for rendering.
export function calculateParallelCoords(p0: XY, p1: XY, p2: XY): Endpoints | null {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const length = Math.hypot(dx, dy)
  if (length === 0) return null
  const ux = dx / length
  const uy = dy / length
  return {
    x1: p0.x - EXT * ux,
    y1: p0.y - EXT * uy,
    x2: p0.x + EXT * ux,
    y2: p0.y + EXT * uy,
  }
}

// Endpoints of the infinite line through p1p2, extended for rendering.
export function calculateInfiniteLineCoords(p1: XY, p2: XY): Endpoints | null {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const length = Math.hypot(dx, dy)
  if (length === 0) return null
  const ux = dx / length
  const uy = dy / length
  return {
    x1: p1.x - EXT * ux,
    y1: p1.y - EXT * uy,
    x2: p1.x + EXT * ux,
    y2: p1.y + EXT * uy,
  }
}

// Returns a NEW points array with all constraints resolved (up to 5 passes).
export function resolveConstraints(points: Point[], segments: Segment[], parallels: Parallel[]): Point[] {
  const pts: Point[] = points.map((p) => ({ ...p }))
  const state: GeometryState = { points: pts, segments, parallels }
  for (let iter = 0; iter < 5; iter++) {
    for (const pt of pts) {
      const c = pt.constraint
      if (!c) continue
      if (c.type === 'segment') {
        const seg = segments.find((s) => s.id === c.segmentId)
        if (!seg) continue
        const p1 = pts.find((p) => p.id === seg.p1Id)
        const p2 = pts.find((p) => p.id === seg.p2Id)
        if (!p1 || !p2) continue
        const t = c.t
        pt.x = p1.x + t * (p2.x - p1.x)
        pt.y = p1.y + t * (p2.y - p1.y)
      } else if (c.type === 'intersection') {
        const inter = getLineIntersection(c.line1Id, c.line2Id, state)
        if (inter) {
          pt.x = inter.x
          pt.y = inter.y
        }
      }
    }
  }
  return pts
}

export function getNextPointName(index: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const idx = index % 26
  const suffix = Math.floor(index / 26)
  return alphabet[idx] + (suffix > 0 ? String(suffix) : '')
}

export function removeAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}
