import { create } from 'zustand'
import type { Point, Segment, Parallel, Tool } from '../types'
import { projectPointOntoSegment, getLineIntersection, getNextPointName, snapToGrid } from '../lib/geometry'

interface Snapshot {
  points: Point[]
  segments: Segment[]
  parallels: Parallel[]
  nextPointIndex: number
}

interface Toast {
  msg: string
  id: number
}

interface GeometryStore extends Snapshot {
  activeTool: Tool
  selectedPointId: string | null
  selectedLineId: string | null
  hoveredSegmentId: string | null
  hoveredParallelId: string | null
  history: Snapshot[]
  saved: boolean
  toast: Toast | null
  unit: 'unit' | 'cm'
  showLengths: boolean
  renameTargetId: string | null

  showToast: (msg: string) => void
  clearToast: () => void
  setTool: (tool: Tool) => void
  selectPoint: (id: string | null) => void
  selectLine: (id: string | null) => void
  clearSelection: () => void
  setHoveredSegment: (id: string | null) => void
  setHoveredParallel: (id: string | null) => void
  addFreePoint: (x: number, y: number) => void
  addPointOnSegment: (segId: string, x: number, y: number) => void
  addSegment: (p1Id: string, p2Id: string) => void
  addParallel: (pointId: string, segmentId: string) => void
  addIntersection: (line1Id: string, line2Id: string) => void
  addMidpoint: (p1Id: string, p2Id: string) => void
  beginDrag: () => void
  movePoint: (id: string, x: number, y: number) => void
  toggleVisibility: (id: string) => void
  setSegmentLength: (id: string, show: boolean) => void
  deleteObject: (id: string) => void
  renamePoint: (id: string, name: string) => void
  setRenameTarget: (id: string | null) => void
  toggleUnit: () => void
  toggleLengths: () => void
  undo: () => void
  clear: () => void
  markSaved: () => void
}

const uid = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
const HISTORY_LIMIT = 50

const snapshot = (s: GeometryStore): Snapshot => ({
  points: JSON.parse(JSON.stringify(s.points)),
  segments: JSON.parse(JSON.stringify(s.segments)),
  parallels: JSON.parse(JSON.stringify(s.parallels)),
  nextPointIndex: s.nextPointIndex,
})

export const useGeometry = create<GeometryStore>((set) => ({
  points: [],
  segments: [],
  parallels: [],
  activeTool: 'move',
  selectedPointId: null,
  selectedLineId: null,
  hoveredSegmentId: null,
  hoveredParallelId: null,
  nextPointIndex: 0,
  history: [],
  saved: false,
  toast: null,
  unit: 'unit',
  showLengths: true,
  renameTargetId: null,

  showToast: (msg) => set({ toast: { msg, id: Date.now() } }),
  clearToast: () => set({ toast: null }),

  setTool: (tool) =>
    set({ activeTool: tool, selectedPointId: null, selectedLineId: null, hoveredSegmentId: null, hoveredParallelId: null }),

  selectPoint: (id) => set({ selectedPointId: id }),
  selectLine: (id) => set({ selectedLineId: id }),
  clearSelection: () => set({ selectedPointId: null, selectedLineId: null }),
  setHoveredSegment: (id) => set({ hoveredSegmentId: id }),
  setHoveredParallel: (id) => set({ hoveredParallelId: id }),

  addFreePoint: (x, y) =>
    set((s) => {
      const pos = snapToGrid(x, y)
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        points: [...s.points, { id: uid('pt'), name: getNextPointName(s.nextPointIndex), x: pos.x, y: pos.y, visible: true, constraint: null }],
        nextPointIndex: s.nextPointIndex + 1,
      }
    }),

  addPointOnSegment: (segId, x, y) =>
    set((s) => {
      const seg = s.segments.find((sg) => sg.id === segId)
      if (!seg) return {}
      const p1 = s.points.find((p) => p.id === seg.p1Id)
      const p2 = s.points.find((p) => p.id === seg.p2Id)
      if (!p1 || !p2) return {}
      const t = Math.min(0.95, Math.max(0.05, projectPointOntoSegment(x, y, p1, p2)))
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        points: [
          ...s.points,
          {
            id: uid('pt'),
            name: getNextPointName(s.nextPointIndex),
            x: p1.x + t * (p2.x - p1.x),
            y: p1.y + t * (p2.y - p1.y),
            visible: true,
            constraint: { type: 'segment', segmentId: segId, t },
          },
        ],
        nextPointIndex: s.nextPointIndex + 1,
      }
    }),

  addSegment: (p1Id, p2Id) =>
    set((s) => {
      const dup = s.segments.some(
        (sg) => (sg.p1Id === p1Id && sg.p2Id === p2Id) || (sg.p1Id === p2Id && sg.p2Id === p1Id),
      )
      if (dup) return { selectedPointId: null }
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        segments: [...s.segments, { id: uid('seg'), p1Id, p2Id, visible: true }],
        selectedPointId: null,
      }
    }),

  addParallel: (pointId, segmentId) =>
    set((s) => {
      const seg = s.segments.find((sg) => sg.id === segmentId)
      if (!seg || seg.p1Id === pointId || seg.p2Id === pointId) {
        return { selectedPointId: null, hoveredSegmentId: null }
      }
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        parallels: [...s.parallels, { id: uid('par'), pointId, segmentId, visible: true }],
        selectedPointId: null,
        hoveredSegmentId: null,
      }
    }),

  addIntersection: (line1Id, line2Id) =>
    set((s) => {
      if (line1Id === line2Id) {
        return { selectedLineId: null, hoveredSegmentId: null, hoveredParallelId: null }
      }
      const inter = getLineIntersection(line1Id, line2Id, s)
      if (!inter) {
        return {
          selectedLineId: null,
          hoveredSegmentId: null,
          hoveredParallelId: null,
          toast: { msg: 'Lỗi: Hai đường thẳng này song song hoặc trùng khít nhau!', id: Date.now() },
        }
      }
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        points: [
          ...s.points,
          {
            id: uid('pt'),
            name: getNextPointName(s.nextPointIndex),
            x: inter.x,
            y: inter.y,
            visible: true,
            constraint: { type: 'intersection', line1Id, line2Id },
          },
        ],
        nextPointIndex: s.nextPointIndex + 1,
        selectedLineId: null,
        hoveredSegmentId: null,
        hoveredParallelId: null,
      }
    }),

  addMidpoint: (p1Id, p2Id) =>
    set((s) => {
      if (p1Id === p2Id) return { selectedPointId: null }
      const p1 = s.points.find((p) => p.id === p1Id)
      const p2 = s.points.find((p) => p.id === p2Id)
      if (!p1 || !p2) return { selectedPointId: null }
      const dup = s.points.some(
        (p) =>
          p.constraint?.type === 'midpoint' &&
          ((p.constraint.p1Id === p1Id && p.constraint.p2Id === p2Id) ||
            (p.constraint.p1Id === p2Id && p.constraint.p2Id === p1Id)),
      )
      if (dup) return { selectedPointId: null }
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        points: [
          ...s.points,
          {
            id: uid('pt'),
            name: getNextPointName(s.nextPointIndex),
            x: (p1.x + p2.x) / 2,
            y: (p1.y + p2.y) / 2,
            visible: true,
            constraint: { type: 'midpoint', p1Id, p2Id },
          },
        ],
        nextPointIndex: s.nextPointIndex + 1,
        selectedPointId: null,
      }
    }),

  beginDrag: () => set((s) => ({ history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT) })),

  movePoint: (id, x, y) =>
    set((s) => ({
      points: s.points.map((p) => {
        if (p.id !== id) return p
        const c = p.constraint
        if (c && c.type === 'segment') {
          const seg = s.segments.find((sg) => sg.id === c.segmentId)
          if (!seg) return p
          const p1 = s.points.find((q) => q.id === seg.p1Id)
          const p2 = s.points.find((q) => q.id === seg.p2Id)
          if (!p1 || !p2) return p
          const t = Math.min(0.95, Math.max(0.05, projectPointOntoSegment(x, y, p1, p2)))
          return { ...p, constraint: { ...c, t } }
        }
        if (c && c.type === 'intersection') return p
        if (c && c.type === 'midpoint') return p
        const pos = snapToGrid(x, y)
        return { ...p, x: pos.x, y: pos.y }
      }),
    })),

  setSegmentLength: (id, show) =>
    set((s) => ({
      segments: s.segments.map((sg) => (sg.id === id ? { ...sg, hideLength: !show } : sg)),
    })),

  deleteObject: (id) =>
    set((s) => {
      const isPoint = s.points.some((p) => p.id === id)
      const isSeg = s.segments.some((sg) => sg.id === id)
      const isPar = s.parallels.some((pa) => pa.id === id)
      if (!isPoint && !isSeg && !isPar) return {}
      let points = s.points
      let segments = s.segments
      let parallels = s.parallels
      if (isPoint) {
        const dependentSegs = segments.filter((sg) => sg.p1Id === id || sg.p2Id === id)
        const depIds = new Set(dependentSegs.map((sg) => sg.id))
        segments = segments.filter((sg) => !depIds.has(sg.id))
        parallels = parallels.filter((pa) => pa.pointId !== id && !depIds.has(pa.segmentId))
        points = points.filter((p) => {
          if (p.id === id) return false
          const c = p.constraint
          if (c?.type === 'midpoint' && (c.p1Id === id || c.p2Id === id)) return false
          return true
        })
      } else if (isSeg) {
        segments = segments.filter((sg) => sg.id !== id)
        parallels = parallels.filter((pa) => pa.segmentId !== id)
        // Remove points constrained to this segment.
        points = points.filter((p) => !(p.constraint?.type === 'segment' && p.constraint.segmentId === id))
      } else if (isPar) {
        parallels = parallels.filter((pa) => pa.id !== id)
      }
      return {
        history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
        points,
        segments,
        parallels,
        selectedPointId: s.selectedPointId === id ? null : s.selectedPointId,
        selectedLineId: s.selectedLineId === id ? null : s.selectedLineId,
      }
    }),

  renamePoint: (id, name) =>
    set((s) => ({
      points: s.points.map((p) => (p.id === id ? { ...p, name: name.trim().toUpperCase().slice(0, 2) || p.name } : p)),
      renameTargetId: null,
    })),

  setRenameTarget: (id) => set({ renameTargetId: id }),
  toggleUnit: () => set((s) => ({ unit: s.unit === 'unit' ? 'cm' : 'unit' })),
  toggleLengths: () => set((s) => ({ showLengths: !s.showLengths })),

  toggleVisibility: (id) =>
    set((s) => ({
      history: [...s.history, snapshot(s)].slice(-HISTORY_LIMIT),
      points: s.points.map((p) => (p.id === id ? { ...p, visible: p.visible === false } : p)),
      segments: s.segments.map((sg) => (sg.id === id ? { ...sg, visible: sg.visible === false } : sg)),
      parallels: s.parallels.map((pa) => (pa.id === id ? { ...pa, visible: pa.visible === false } : pa)),
      selectedPointId: s.selectedPointId === id ? null : s.selectedPointId,
      selectedLineId: s.selectedLineId === id ? null : s.selectedLineId,
    })),

  undo: () =>
    set((s) => {
      if (s.history.length === 0) return {}
      const prev = s.history[s.history.length - 1]
      return {
        ...prev,
        history: s.history.slice(0, -1),
        selectedPointId: null,
        selectedLineId: null,
        hoveredSegmentId: null,
        hoveredParallelId: null,
      }
    }),

  clear: () =>
    set({
      points: [],
      segments: [],
      parallels: [],
      history: [],
      nextPointIndex: 0,
      selectedPointId: null,
      selectedLineId: null,
      hoveredSegmentId: null,
      hoveredParallelId: null,
      saved: false,
    }),

  markSaved: () => set({ saved: true }),
}))
