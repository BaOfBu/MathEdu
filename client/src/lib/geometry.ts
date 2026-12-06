import type { Point, Segment, Parallel, AngleBisector, GeometryState, XY, Endpoints, LineEndpoints } from '../types'

// Pure geometry math. No React, no DOM — fully unit-testable.
// Ported from thales.html and refactored to take explicit state arguments.

export const EXT = 10000 // length used to extend "infinite" lines for rendering

export function dist(p1: XY, p2: XY): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y)
}

// Grid cell size in user units (matches the canvas <pattern> tile).
export const GRID_STEP = 40

// Pixels per unit and cm per unit (1 unit = 2 cm), matching the reference.
export const GRID_PX = 40
export const CM_PER_UNIT = 2

// Soft snap: only snap when the pointer is within SNAP_TOLERANCE px of a grid node.
const SNAP_TOLERANCE = 12

export function snapToGrid(x: number, y: number): XY {
  const gx = Math.round(x / GRID_STEP) * GRID_STEP
  const gy = Math.round(y / GRID_STEP) * GRID_STEP
  if (Math.abs(gx - x) <= SNAP_TOLERANCE && Math.abs(gy - y) <= SNAP_TOLERANCE) {
    return { x: gx, y: gy }
  }
  return { x, y }
}

// Length of a segment in display units (1 grid cell = 1 unit).
export function segmentLengthUnits(p1: XY, p2: XY): number {
  return dist(p1, p2) / GRID_PX
}

// Display value for a length in the active unit system.
export function toDisplayUnits(lengthPx: number, unit: 'unit' | 'cm'): number {
  const base = lengthPx / GRID_PX
  return unit === 'cm' ? base * CM_PER_UNIT : base
}

export function formatNumber(n: number): string {
  const r = Math.round(n * 100) / 100
  return Number.isInteger(r) ? String(r) : String(r)
}

export interface NamedSegment {
  name: string
  p1: XY
  p2: XY
}

// Derive all named segments, including sub-segments formed by points lying on a segment
// (e.g. D on AB yields AD and DB). Matches the reference getAllNamedSegments.
export function getAllNamedSegments(points: Point[], segments: Segment[]): NamedSegment[] {
  const byId = (id: string) => points.find((p) => p.id === id)
  const result: NamedSegment[] = []
  const seen = new Set<string>()

  for (const seg of segments) {
    const a = byId(seg.p1Id)
    const b = byId(seg.p2Id)
    if (!a || !b) continue
    const push = (p1: Point, p2: Point) => {
      const key = [p1.name, p2.name].sort().join('')
      if (seen.has(key)) return
      seen.add(key)
      result.push({ name: p1.name + p2.name, p1: { x: p1.x, y: p1.y }, p2: { x: p2.x, y: p2.y } })
    }
    push(a, b)
    // Points lying on this segment split it into sub-segments.
    // Check both constrained points AND points that geometrically lie on the segment
    // (e.g. intersection points that happen to fall on the segment).
    const onSeg = points
      .filter((p) => {
        if (p.id === a.id || p.id === b.id) return false
        // Already constrained to this segment
        const c = p.constraint
        if (c && c.type === 'segment' && c.segmentId === seg.id) return true
        // Geometric check: point is collinear with segment and between endpoints
        return pointOnSegment(p, a, b)
      })
      .map((p) => ({ point: p, t: projectPointOntoSegment(p.x, p.y, a, b) }))
      .sort((x, y) => x.t - y.t)
      .map((x) => x.point)
    const ordered = [a, ...onSeg, b]
    for (let i = 0; i < ordered.length - 1; i++) {
      push(ordered[i], ordered[i + 1])
    }
  }
  return result
}

// Check if point p lies on segment ab (collinear and between endpoints, with tolerance).
function pointOnSegment(p: XY, a: XY, b: XY): boolean {
  const EPS = 2 // pixels tolerance
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
  const lenSq = (b.x - a.x) ** 2 + (b.y - a.y) ** 2
  if (lenSq === 0) return false
  if (Math.abs(cross) > EPS * Math.sqrt(lenSq)) return false
  const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)
  return dot > -EPS && dot < lenSq + EPS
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

// Endpoints of the angle bisector ray from vertex through the bisector of angle(arm1, vertex, arm2).
export function calculateAngleBisectorCoords(vertex: XY, arm1: XY, arm2: XY): Endpoints | null {
  const v1x = arm1.x - vertex.x
  const v1y = arm1.y - vertex.y
  const v2x = arm2.x - vertex.x
  const v2y = arm2.y - vertex.y
  const len1 = Math.hypot(v1x, v1y)
  const len2 = Math.hypot(v2x, v2y)
  if (len1 === 0 || len2 === 0) return null
  const u1x = v1x / len1
  const u1y = v1y / len1
  const u2x = v2x / len2
  const u2y = v2y / len2
  const bx = u1x + u2x
  const by = u1y + u2y
  const bLen = Math.hypot(bx, by)
  if (bLen === 0) return null
  const ux = bx / bLen
  const uy = by / bLen
  return {
    x1: vertex.x,
    y1: vertex.y,
    x2: vertex.x + EXT * ux,
    y2: vertex.y + EXT * uy,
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
export function resolveConstraints(points: Point[], segments: Segment[], parallels: Parallel[], angleBisectors: AngleBisector[] = []): Point[] {
  const pts: Point[] = points.map((p) => ({ ...p }))
  const state: GeometryState = { points: pts, segments, parallels, angleBisectors }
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
      } else if (c.type === 'midpoint') {
        const p1 = pts.find((p) => p.id === c.p1Id)
        const p2 = pts.find((p) => p.id === c.p2Id)
        if (p1 && p2) {
          pt.x = (p1.x + p2.x) / 2
          pt.y = (p1.y + p2.y) / 2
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
