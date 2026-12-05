import { MongoClient } from 'mongodb'
import type { Db } from 'mongodb'
import type { User, Session, Post, Mistake, LogEntry, FpRequest, Stats } from '../types.js'

type StatsDoc = { _id: string; visits: number }

let client: MongoClient
let db: Db

export async function connectDb(): Promise<void> {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI environment variable is not set')
  client = new MongoClient(uri)
  await client.connect()
  db = client.db()
  await db.collection('users').createIndex({ email: 1 }, { unique: true })
  await db.collection('users').createIndex({ uid: 1 }, { unique: true })
  await db.collection('sessions').createIndex({ token: 1 }, { unique: true })
  await db.collection('fpRequests').createIndex({ email: 1 })
}

export async function closeDb(): Promise<void> {
  if (client) await client.close()
}

const users = () => db.collection<User>('users')
const sessions = () => db.collection<Session & { token: string }>('sessions')
const posts = () => db.collection<Post>('posts')
const mistakes = () => db.collection<Mistake>('mistakes')
const logs = () => db.collection<LogEntry>('logs')
const stats = () => db.collection<StatsDoc>('stats')
const fpRequests = () => db.collection<FpRequest>('fpRequests')

// ---- Users ----
export async function findUserByEmail(email: string): Promise<User | null> {
  return users().findOne({ email }, { projection: { _id: 0 } })
}
export async function findUserByUid(uid: string): Promise<User | null> {
  return users().findOne({ uid }, { projection: { _id: 0 } })
}
export async function listUsers(): Promise<User[]> {
  return users().find({}, { projection: { _id: 0 } }).toArray()
}
export async function createUser(user: User): Promise<void> {
  await users().insertOne(user)
}
export async function updateUser(uid: string, patch: Partial<User>): Promise<User | null> {
  const r = await users().findOneAndUpdate(
    { uid },
    { $set: patch },
    { returnDocument: 'after', projection: { _id: 0 } },
  )
  return r as User | null
}

// ---- Sessions ----
export async function getSession(token: string): Promise<Session | null> {
  const s = await sessions().findOne({ token }, { projection: { _id: 0 } })
  return s ? { uid: s.uid, createdAt: s.createdAt } : null
}
export async function createSession(token: string, session: Session): Promise<void> {
  await sessions().insertOne({ token, ...session })
}
export async function deleteSession(token: string): Promise<void> {
  await sessions().deleteOne({ token })
}

// ---- Posts ----
export async function listPosts(): Promise<Post[]> {
  return posts().find({}, { projection: { _id: 0 } }).toArray()
}
export async function createPost(post: Post): Promise<void> {
  await posts().insertOne(post)
}

// ---- Mistakes ----
export async function listMistakes(): Promise<Mistake[]> {
  return mistakes().find({}, { projection: { _id: 0 } }).toArray()
}
export async function createMistake(m: Mistake): Promise<void> {
  await mistakes().insertOne(m)
}

// ---- Logs ----
export async function listLogs(): Promise<LogEntry[]> {
  return logs().find({}, { projection: { _id: 0 } }).toArray()
}
export async function createLog(log: LogEntry): Promise<void> {
  await logs().insertOne(log)
}

// ---- Stats ----
export async function getStats(): Promise<Stats> {
  const s = await stats().findOne({ _id: 'global' })
  return s ? { visits: s.visits } : { visits: 0 }
}
export async function incrementVisits(): Promise<void> {
  await stats().findOneAndUpdate({ _id: 'global' }, { $inc: { visits: 1 } }, { upsert: true })
}

// ---- Forgot-password requests ----
export async function listFpRequests(): Promise<FpRequest[]> {
  return fpRequests().find({}, { projection: { _id: 0 } }).toArray()
}
export async function findApprovedFp(email: string): Promise<FpRequest | null> {
  return fpRequests().findOne({ email, status: 'approved' }, { projection: { _id: 0 } })
}
export async function createFpRequest(r: FpRequest): Promise<void> {
  await fpRequests().insertOne(r)
}
export async function updateFpRequest(id: string, patch: Partial<FpRequest>): Promise<FpRequest | null> {
  const r = await fpRequests().findOneAndUpdate(
    { id },
    { $set: patch },
    { returnDocument: 'after', projection: { _id: 0 } },
  )
  return r as FpRequest | null
}
export async function deleteFpRequest(id: string): Promise<void> {
  await fpRequests().deleteOne({ id })
}
