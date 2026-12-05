import { describe, it, expect } from 'vitest'
import {
  dist,
  snapToGrid,
  GRID_STEP,
  projectPointOntoSegment,
  getLineIntersection,
  calculateParallelCoords,
  calculateInfiniteLineCoords,
  resolveConstraints,
  getNextPointName,
  removeAccents,
} from '../geometry'
import type { Point, Segment, GeometryState } from '../../types'

describe('dist', () => {
  it('computes euclidean distance', () => {
    expect(dist({ x: 0, y: 0 }, { x: 3, y: 4 })).toBeCloseTo(5)
    expect(dist({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(0)
  })
})

describe('snapToGrid', () => {
  it('snaps to the nearest grid intersection', () => {
    expect(snapToGrid(0, 0)).toEqual({ x: 0, y: 0 })
    expect(snapToGrid(12, 33)).toEqual({ x: 0, y: 40 })
    expect(snapToGrid(40, 80)).toEqual({ x: 40, y: 80 })
    expect(snapToGrid(58, 22)).toEqual({ x: 40, y: 40 })
  })

  it('always returns multiples of GRID_STEP', () => {
    for (const [x, y] of [[7, 13], [99, 41], [200, 201], [1, 1]] as const) {
      const s = snapToGrid(x, y)
      expect(s.x % GRID_STEP).toBe(0)
      expect(s.y % GRID_STEP).toBe(0)
    }
  })
})

describe('projectPointOntoSegment', () => {
  it('projects onto the segment parameter t', () => {
    const A = { x: 0, y: 0 }
    const B = { x: 10, y: 0 }
    expect(projectPointOntoSegment(5, 3, A, B)).toBeCloseTo(0.5)
    expect(projectPointOntoSegment(0, 9, A, B)).toBeCloseTo(0)
    expect(projectPointOntoSegment(10, -2, A, B)).toBeCloseTo(1)
  })
})

describe('getLineIntersection', () => {
  const mk = (id: string, p1: Point, p2: Point): Segment => ({ id, p1Id: p1.id, p2Id: p2.id, visible: true })
  const A: Point = { id: 'pa', name: 'A', x: 0, y: 0 }
  const B: Point = { id: 'pb', name: 'B', x: 10, y: 10 }
  const C: Point = { id: 'pc', name: 'C', x: 10, y: 0 }
  const D: Point = { id: 'pd', name: 'D', x: 0, y: 10 }
  const segAB = mk('seg_ab', A, B)
  const segCD = mk('seg_cd', C, D)
  const state: GeometryState = { points: [A, B, C, D], segments: [segAB, segCD], parallels: [] }

  it('finds the crossing of two segments', () => {
    const inter = getLineIntersection('seg_ab', 'seg_cd', state)
    expect(inter).toBeTruthy()
    expect(inter!.x).toBeCloseTo(5)
    expect(inter!.y).toBeCloseTo(5)
  })

  it('returns null for parallel lines', () => {
    const E: Point = { id: 'pe', name: 'E', x: 0, y: 5 }
    const F: Point = { id: 'pf', name: 'F', x: 10, y: 5 }
    const segEF = mk('seg_ef', E, F)
    const G: Point = { id: 'pg', name: 'G', x: 0, y: 2 }
    const H: Point = { id: 'ph', name: 'H', x: 10, y: 2 }
    const segGH = mk('seg_gh', G, H)
    const s3: GeometryState = { points: [E, F, G, H], segments: [segEF, segGH], parallels: [] }
    expect(getLineIntersection('seg_ef', 'seg_gh', s3)).toBeNull()
  })
})

describe('calculateParallelCoords', () => {
  it('produces a line through p0 parallel to p1p2', () => {
    const p0 = { x: 0, y: 5 }
    const p1 = { x: 0, y: 0 }
    const p2 = { x: 10, y: 0 }
    const c = calculateParallelCoords(p0, p1, p2)
    expect(c!.y1).toBeCloseTo(5)
    expect(c!.y2).toBeCloseTo(5)
  })
})

describe('calculateInfiniteLineCoords', () => {
  it('extends a segment into a long line', () => {
    const c = calculateInfiniteLineCoords({ x: 0, y: 0 }, { x: 10, y: 0 })
    expect(c!.x1).toBeLessThan(0)
    expect(c!.x2).toBeGreaterThan(10)
    expect(c!.y1).toBeCloseTo(0)
  })
})

describe('resolveConstraints', () => {
  it('keeps a segment-constrained point on its segment', () => {
    const A: Point = { id: 'pa', name: 'A', x: 0, y: 0, visible: true, constraint: null }
    const B: Point = { id: 'pb', name: 'B', x: 10, y: 0, visible: true, constraint: null }
    const seg: Segment = { id: 'seg_ab', p1Id: 'pa', p2Id: 'pb', visible: true }
    const D: Point = { id: 'pd', name: 'D', x: 99, y: 99, visible: true, constraint: { type: 'segment', segmentId: 'seg_ab', t: 0.5 } }
    const resolved = resolveConstraints([A, B, D], [seg], [])
    const d = resolved.find((p) => p.id === 'pd')
    expect(d!.x).toBeCloseTo(5)
    expect(d!.y).toBeCloseTo(0)
  })

  it('resolves an intersection point to the crossing', () => {
    const A: Point = { id: 'pa', name: 'A', x: 0, y: 0, visible: true, constraint: null }
    const B: Point = { id: 'pb', name: 'B', x: 10, y: 10, visible: true, constraint: null }
    const C: Point = { id: 'pc', name: 'C', x: 10, y: 0, visible: true, constraint: null }
    const D: Point = { id: 'pd', name: 'D', x: 0, y: 10, visible: true, constraint: null }
    const segAB: Segment = { id: 'seg_ab', p1Id: 'pa', p2Id: 'pb', visible: true }
    const segCD: Segment = { id: 'seg_cd', p1Id: 'pc', p2Id: 'pd', visible: true }
    const X: Point = { id: 'px', name: 'X', x: 0, y: 0, visible: true, constraint: { type: 'intersection', line1Id: 'seg_ab', line2Id: 'seg_cd' } }
    const resolved = resolveConstraints([A, B, C, D, X], [segAB, segCD], [])
    const x = resolved.find((p) => p.id === 'px')
    expect(x!.x).toBeCloseTo(5)
    expect(x!.y).toBeCloseTo(5)
  })
})

describe('getNextPointName', () => {
  it('walks the alphabet then suffixes', () => {
    expect(getNextPointName(0)).toBe('A')
    expect(getNextPointName(25)).toBe('Z')
    expect(getNextPointName(26)).toBe('A1')
  })
})

describe('removeAccents', () => {
  it('strips Vietnamese diacritics and normalizes case', () => {
    expect(removeAccents('Đường Thẳng')).toBe('duong thang')
    expect(removeAccents('  BẰNG  ')).toBe('bang')
  })
})
