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

export type PointConstraint = SegmentConstraint | IntersectionConstraint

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
}

export interface Parallel {
  id: string
  pointId: string
  segmentId: string
  visible?: boolean
}

export interface GeometryState {
  points: Point[]
  segments: Segment[]
  parallels: Parallel[]
}

export interface LineEndpoints {
  p1: XY
  p2: XY
}

export type Tool = 'move' | 'point' | 'segment' | 'parallel' | 'intersection'

export interface Pattern {
  p1: string
  p2: string
}

export interface LessonIntro {
  title: string
  text: string
  startLabel: string
  situation?: {
    title: string
    text: string
  }
}

export interface LessonMenuItem {
  id: string
  label: string
  icon: string
  enabled: boolean
}

export interface LessonMission {
  title: string
  text: string
  guide: string[]
}

export type QuestionType = 'segments' | 'pairs' | 'calculator' | 'ratios'

export interface LessonQuestion {
  id: string
  label: string
  text: string
  type: QuestionType
  placeholder?: string
  hint?: string
  accept?: string[]
  rows?: number
  blanks?: number
}

export interface LessonTheorem {
  title: string
  statement: string
  ratios: string[]
}

export interface RealWorldOption {
  id: string
  label: string
}

export interface LessonRealWorld {
  title: string
  lead: string
  text: string
  image: string
  imageFallback: string
  options: RealWorldOption[]
  correctId: string
}

export interface LessonContent {
  id: string
  grade: number
  title: string
  subtitle: string
  status: string
  intro: LessonIntro
  menu: LessonMenuItem[]
  mission: LessonMission
  questions: LessonQuestion[]
  q2Patterns: Pattern[][]
  theorem: LessonTheorem
  realWorld: LessonRealWorld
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
