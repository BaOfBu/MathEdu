export interface XY {
  x: number
  y: number
}

export interface Endpoints {
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface SegmentConstraint {
  type: 'segment'
  segmentId: string
  t: number
}

export interface IntersectionConstraint {
  type: 'intersection'
  line1Id: string
  line2Id: string
}

export interface MidpointConstraint {
  type: 'midpoint'
  p1Id: string
  p2Id: string
}

export type PointConstraint = SegmentConstraint | IntersectionConstraint | MidpointConstraint

export interface Point extends XY {
  id: string
  name: string
  visible?: boolean
  constraint?: PointConstraint | null
}

export interface Segment {
  id: string
  p1Id: string
  p2Id: string
  visible?: boolean
  hideLength?: boolean
}

export interface Parallel {
  id: string
  pointId: string
  segmentId: string
  visible?: boolean
}

export interface AngleBisector {
  id: string
  vertexId: string
  arm1Id: string
  arm2Id: string
  visible?: boolean
}

export interface GeometryState {
  points: Point[]
  segments: Segment[]
  parallels: Parallel[]
  angleBisectors: AngleBisector[]
}

export interface LineEndpoints {
  p1: XY
  p2: XY
}

export type Tool = 'move' | 'point' | 'segment' | 'parallel' | 'intersection' | 'midpoint' | 'angleBisector' | 'delete'

// ---------- Lesson content (3-tab progression model) ----------

export interface LessonIntro {
  badge: string
  text: string
  image: string
  startLabel: string
}

export interface LessonMenuItem {
  id: string
  label: string
  icon: string
  enabled: boolean
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation?: string
  image?: string
}

export interface Quiz {
  id: string
  title: string
  questions: QuizQuestion[]
}

export type SaveCheck = 'ab_cd' | 'triangle' | 'midpoint_parallel' | 'two_midpoints' | null

export interface TabTask {
  title: string
  text: string
  guide?: string[]
  saveCheck: SaveCheck
  failTitle?: string
  failMessage?: string
  question?: {
    text: string
    answerLabel: string
    placeholder: string
    options?: string[]
    correctIndex?: number
  }
}

export type QuestionKind = 'single' | 'compare3' | 'drag'

export interface TabQuestion {
  id: string
  label: string
  text: string
  kind: QuestionKind
  answerLabel?: string
  placeholder?: string
  options?: string[]
  correctIndex?: number
  items?: string[]
  choiceOptions?: string[]
  choiceCorrect?: number
  keywords?: string[]
  successText?: string
  wrongText?: string
  bonus?: {
    text: string
    answerLabel: string
    placeholder: string
    keywords: string[]
    solution: string
    choiceOptions?: string[]
    choiceCorrect?: number
  }
  step2?: {
    text: string
    answerLabel: string
    choiceOptions?: string[]
    choiceCorrect?: number
  }
}

export type PracticeKind = 'ratio' | 'compare' | 'proof' | 'nameSegments' | 'fillBlank'

export interface NameSegmentsConfig {
  expected: string[]
  hint?: string
  timerHint?: { seconds: number; message: string }
  specialHints?: { trigger: string[]; message: string }[]
}

export interface PracticeRatioItem {
  label: string
  answer: string
  hint: string
}

export interface PracticeCompareItem {
  label: string
  expected: 'equal' | 'notEqual'
  proportion?: [string, string, string, string]
  hint: string
  formatHint?: string
  choiceOptions?: string[]
}

export type ProofPart = { t: string } | { s: string }

export interface FillBlankSlot {
  key: string
  placeholder?: string
  width?: string
  mustContain?: string[]
  mustContainAny?: string[]
  segmentLetters?: string
  numericValue?: number
  isReason?: boolean
}

export type FillBlankPart = { t: string } | { s: FillBlankSlot }

export interface FillBlankLine {
  parts: FillBlankPart[]
}

export interface FillBlankConfig {
  lines: FillBlankLine[]
}

export interface ProofLine {
  parts: ProofPart[]
}

export interface TabPractice {
  id: string
  title: string
  text: string
  kind: PracticeKind
  ratioItems?: PracticeRatioItem[]
  compareItems?: PracticeCompareItem[]
  proof?: { lines: ProofLine[] }
  nameSegments?: NameSegmentsConfig
  fillBlank?: FillBlankConfig
  successTitle: string
  successText: string
}

export interface LessonTab {
  id: 1 | 2 | 3
  label: string
  lockHint: string
  task: TabTask
  task2?: TabTask
  questions: TabQuestion[]
  practices: TabPractice[]
  discovery?: { title: string; text: string; buttonLabel: string }
}

export interface RatioPair {
  left: [string, string]
  right: [string, string]
}

export interface LessonTheorem {
  badge: string
  title: string
  statement: string
  gt: string
  ratios: RatioPair[]
  conclusion?: string
  figureCaption: string
  okLabel: string
}

export interface LessonConverse {
  badge: string
  title: string
  statement: string
  gt: string
  ratios: RatioPair[]
  conclusion: string
  congrats: string
  okLabel: string
}

export interface RealWorldOption {
  id: string
  label: string
}

export interface LessonRealWorld {
  badge: string
  title: string
  text: string
  question: string
  image: string
  imageFallback?: string
  options?: RealWorldOption[]
  correctId?: string
  wrongFeedback?: string
  solution?: {
    lead: string
    ratio: [string, string, string, string]
    formula: string
    congrats: string
  }
  freeText?: {
    acceptValues: number[]
    unitRequired: boolean
    unitHint: string
    solutionText: string
    congrats: string
  }
}

export interface LessonContent {
  id: string
  grade: number
  title: string
  subtitle: string
  status: string
  intro: LessonIntro
  menu: LessonMenuItem[]
  tabs: LessonTab[]
  theorem: LessonTheorem
  converse: LessonConverse
  realWorld: LessonRealWorld
  quizzes?: Record<string, Quiz>
  ai?: { systemPrompt: string }
}

export interface LessonEntry {
  id: string
  title: string
  grade: number
  status: string
  content?: LessonContent
}

// ---- API / auth types (mirror server/src/types.ts) ----
export type UserType = 'student' | 'student_group' | 'teacher'
export type Role = 'student' | 'teacher' | 'admin' | 'root_admin'

export interface GroupMember {
  name: string
  stt: string
}

export interface ApiUser {
  uid: string
  id: string
  name: string
  email: string
  leaderEmail?: string
  school?: string
  class?: string
  stt?: string
  members?: GroupMember[]
  userType: UserType
  role: Role
  requestAdmin?: boolean
  bonusPoints: number
  createdAt: number
  lastActiveAt: number
}

export interface ApiPost {
  id: string
  title: string
  hashtags: string
  content: string
  image?: string
  authorUid: string
  authorName: string
  authorRole: string
  createdAt: number
}

export interface ApiMistake {
  id: string
  uid: string
  userName: string
  userRole: string
  taskName: string
  userAnswer: string
  detailReason: string
  timestamp: number
}

export interface ApiLog {
  id: string
  actorUid: string
  actorName: string
  actorRole: string
  message: string
  activityType: string
  timestamp: number
}

export interface ApiFpRequest {
  id: string
  email: string
  userName: string
  status: 'pending' | 'approved'
  createdAt: number
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  userType: UserType
  school?: string
  class?: string
  stt?: string
  members?: GroupMember[]
  requestAdmin?: boolean
}

export interface ProfileInput {
  name: string
  school?: string
  class?: string
  stt?: string
  members?: GroupMember[]
}

export interface PostInput {
  title: string
  hashtags: string
  content: string
  image?: string
}

export interface MistakeInput {
  taskName: string
  userAnswer: string
  detailReason: string
}
