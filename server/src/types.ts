export type UserType = 'student' | 'student_group' | 'teacher'
export type Role = 'student' | 'teacher' | 'admin' | 'root_admin'

export interface GroupMember {
  name: string
  stt: string
}

export interface User {
  uid: string
  id: string
  name: string
  email: string
  passwordHash: string
  salt: string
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

export type PublicUser = Omit<User, 'passwordHash' | 'salt'>

export interface Session {
  uid: string
  createdAt: number
}

export interface Post {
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

export interface Mistake {
  id: string
  uid: string
  userName: string
  userRole: string
  taskName: string
  userAnswer: string
  detailReason: string
  timestamp: number
}

export type ActivityType =
  | 'register'
  | 'login'
  | 'visit'
  | 'post'
  | 'admin_req'
  | 'fp_req'
  | 'fp_done'
  | 'info'

export interface LogEntry {
  id: string
  actorUid: string
  actorName: string
  actorRole: string
  message: string
  activityType: ActivityType
  timestamp: number
}

export interface FpRequest {
  id: string
  email: string
  userName: string
  status: 'pending' | 'approved'
  createdAt: number
}

export interface Stats {
  visits: number
}

export interface Db {
  users: User[]
  sessions: Record<string, Session>
  posts: Post[]
  mistakes: Mistake[]
  logs: LogEntry[]
  stats: Stats
  fpRequests: FpRequest[]
}
