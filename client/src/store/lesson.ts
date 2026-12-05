import { create } from 'zustand'
import type { Q1Result, Q2Result, Q4Result } from '../lib/grading'

interface Q1Error {
  input: string
  reason: string
}
interface Q2Error {
  attempt: number
  detail: string
}
interface Q3Error {
  input: string
  reason: string
}
interface Q4Error {
  inputs: string[]
  reason: string
}

type ModalName = 'discovery' | 'theoremFinal' | 'bridge'

interface LessonStore {
  unlocked: { q1: boolean; q2: boolean; q3: boolean; q4: boolean }
  q1: { attempts: number; wrongCount: number; errors: Q1Error[]; correct: boolean }
  q2: {
    rowStatus: boolean[]
    matchedPatterns: (number | null)[]
    attempts: number
    wrongCount: number
    errors: Q2Error[]
    correct: boolean
  }
  q3: { wrongCount: number; errors: Q3Error[]; done: boolean }
  q4: { wrongCount: number; errors: Q4Error[]; correct: boolean }
  modals: { discovery: boolean; theoremFinal: boolean; bridge: boolean }
  celebrating: boolean
  openPanel: string | null

  setOpenPanel: (p: string | null) => void
  unlockQ1: () => void
  unlockQ2: () => void
  unlockQ3: () => void
  unlockQ4: () => void
  q1Submit: (result: Q1Result & { input?: string }) => void
  q2Submit: (result: Q2Result & { detail: string }) => void
  q4Submit: (result: Q4Result & { inputs: string[]; reason: string }) => void
  calcError: (err: Q3Error) => void
  calcDone: () => void
  openModal: (name: ModalName) => void
  closeModal: (name: ModalName) => void
  celebrate: () => void
  stopCelebrating: () => void
  reset: () => void
}

const initialState = {
  unlocked: { q1: false, q2: false, q3: false, q4: false },
  q1: { attempts: 0, wrongCount: 0, errors: [] as Q1Error[], correct: false },
  q2: {
    rowStatus: [false, false, false],
    matchedPatterns: [null, null, null] as (number | null)[],
    attempts: 0,
    wrongCount: 0,
    errors: [] as Q2Error[],
    correct: false,
  },
  q3: { wrongCount: 0, errors: [] as Q3Error[], done: false },
  q4: { wrongCount: 0, errors: [] as Q4Error[], correct: false },
  modals: { discovery: false, theoremFinal: false, bridge: false },
  celebrating: false,
  openPanel: null as string | null,
}

export const useLesson = create<LessonStore>((set) => ({
  ...initialState,

  setOpenPanel: (p) => set({ openPanel: p }),

  unlockQ1: () => set((s) => ({ unlocked: { ...s.unlocked, q1: true } })),
  unlockQ2: () => set((s) => ({ unlocked: { ...s.unlocked, q2: true } })),
  unlockQ3: () => set((s) => ({ unlocked: { ...s.unlocked, q3: true } })),
  unlockQ4: () => set((s) => ({ unlocked: { ...s.unlocked, q4: true } })),

  q1Submit: (result) =>
    set((s) => {
      const attempts = s.q1.attempts + 1
      if (result.correct) {
        return { q1: { ...s.q1, attempts, correct: true } }
      }
      return {
        q1: {
          ...s.q1,
          attempts,
          wrongCount: s.q1.wrongCount + 1,
          errors: [...s.q1.errors, { input: result.input ?? '', reason: result.reason ?? '' }],
        },
      }
    }),

  q2Submit: (result) =>
    set((s) => {
      const attempts = s.q2.attempts + 1
      const hasWrong = result.wrongRows.length > 0
      const wrongCount = s.q2.wrongCount + (hasWrong ? 1 : 0)
      const errors = hasWrong ? [...s.q2.errors, { attempt: wrongCount, detail: result.detail }] : s.q2.errors
      return {
        q2: {
          ...s.q2,
          attempts,
          rowStatus: result.rowStatus,
          matchedPatterns: result.matchedPatterns,
          wrongCount,
          errors,
          correct: result.allCorrect,
        },
      }
    }),

  q4Submit: (result) =>
    set((s) => {
      if (result.allCorrect) {
        return { q4: { ...s.q4, correct: true } }
      }
      return {
        q4: {
          ...s.q4,
          wrongCount: s.q4.wrongCount + 1,
          errors: [...s.q4.errors, { inputs: result.inputs, reason: result.reason }],
        },
      }
    }),

  calcError: (err) =>
    set((s) => ({
      q3: { ...s.q3, wrongCount: s.q3.wrongCount + 1, errors: [...s.q3.errors, err] },
    })),
  calcDone: () => set((s) => ({ q3: { ...s.q3, done: true } })),

  openModal: (name) => set((s) => ({ modals: { ...s.modals, [name]: true } })),
  closeModal: (name) => set((s) => ({ modals: { ...s.modals, [name]: false } })),

  celebrate: () => set({ celebrating: true }),
  stopCelebrating: () => set({ celebrating: false }),

  reset: () => set({ ...initialState }),
}))
