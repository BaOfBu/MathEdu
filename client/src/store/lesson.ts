import { create } from 'zustand'

export interface ErrorEntry {
  input: string
  reason: string
}

export type ErrorKey =
  | 'task1'
  | 'q1'
  | 'p1'
  | 'q2'
  | 'p2'
  | 'q3_step1'
  | 'q3_step2'
  | 'p3'
  | 'task3'
  | 'bridge'

type ModalName = 'discovery' | 'theorem' | 'converse' | 'bridge' | 'final'

interface LessonStore {
  activeTab: 1 | 2 | 3
  unlockedTab2: boolean
  unlockedTab3: boolean
  task1Saved: boolean
  task2Saved: boolean
  task3Done: boolean
  doneQuestions: Record<string, boolean>
  donePractices: Record<string, boolean>
  theoremSeen: boolean
  bridgeDone: boolean
  score: number
  bonusScore: number

  errors: Record<ErrorKey, ErrorEntry[]>
  modals: Record<ModalName, boolean>
  openPanel: string | null
  celebrating: boolean

  setActiveTab: (tab: 1 | 2 | 3) => void
  unlockTab2: () => void
  unlockTab3: () => void
  markTask1Saved: () => void
  markTask2Saved: () => void
  markTask3Done: () => void
  markQuestionDone: (id: string) => void
  markPracticeDone: (id: string) => void
  markTheoremSeen: () => void
  markBridgeDone: () => void
  addError: (key: ErrorKey, entry: ErrorEntry) => void
  openModal: (name: ModalName) => void
  closeModal: (name: ModalName) => void
  setOpenPanel: (p: string | null) => void
  celebrate: () => void
  stopCelebrating: () => void
  addScore: (points: number) => void
  addBonusScore: (points: number) => void
  reset: () => void
}

const emptyErrors = (): Record<ErrorKey, ErrorEntry[]> => ({
  task1: [],
  q1: [],
  p1: [],
  q2: [],
  p2: [],
  q3_step1: [],
  q3_step2: [],
  p3: [],
  task3: [],
  bridge: [],
})

const initialState = {
  activeTab: 1 as 1 | 2 | 3,
  unlockedTab2: false,
  unlockedTab3: false,
  task1Saved: false,
  task2Saved: false,
  task3Done: false,
  doneQuestions: {} as Record<string, boolean>,
  donePractices: {} as Record<string, boolean>,
  theoremSeen: false,
  bridgeDone: false,
  score: 0,
  bonusScore: 0,
  errors: emptyErrors(),
  modals: { discovery: false, theorem: false, converse: false, bridge: false, final: false },
  openPanel: null as string | null,
  celebrating: false,
}

export const useLesson = create<LessonStore>((set) => ({
  ...initialState,

  setActiveTab: (tab) => set({ activeTab: tab }),
  unlockTab2: () => set({ unlockedTab2: true }),
  unlockTab3: () => set({ unlockedTab3: true }),
  markTask1Saved: () => set({ task1Saved: true }),
  markTask2Saved: () => set({ task2Saved: true }),
  markTask3Done: () => set({ task3Done: true }),
  markQuestionDone: (id) => set((s) => ({ doneQuestions: { ...s.doneQuestions, [id]: true } })),
  markPracticeDone: (id) => set((s) => ({ donePractices: { ...s.donePractices, [id]: true } })),
  markTheoremSeen: () => set({ theoremSeen: true }),
  markBridgeDone: () => set({ bridgeDone: true }),

  addError: (key, entry) =>
    set((s) => ({ errors: { ...s.errors, [key]: [...s.errors[key], entry] } })),

  openModal: (name) => set((s) => ({ modals: { ...s.modals, [name]: true } })),
  closeModal: (name) => set((s) => ({ modals: { ...s.modals, [name]: false } })),
  setOpenPanel: (p) => set({ openPanel: p }),
  celebrate: () => set({ celebrating: true }),
  stopCelebrating: () => set({ celebrating: false }),
  addScore: (points) => set((s) => ({ score: s.score + points })),
  addBonusScore: (points) => set((s) => ({ bonusScore: s.bonusScore + points })),

  reset: () => set({ ...initialState, errors: emptyErrors() }),
}))
