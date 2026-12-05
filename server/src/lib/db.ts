import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Db } from '../types.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../../data')
const DB_PATH = path.join(DATA_DIR, 'db.json')

const emptyDb = (): Db => ({
  users: [],
  sessions: {},
  posts: [],
  mistakes: [],
  logs: [],
  stats: { visits: 0 },
  fpRequests: [],
})

let cache: Db | null = null

function load(): Db {
  if (cache) return cache
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8')
    const parsed = JSON.parse(raw) as Partial<Db>
    cache = { ...emptyDb(), ...parsed }
  } catch {
    cache = emptyDb()
  }
  return cache
}

function save(): void {
  if (!cache) return
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tmp = `${DB_PATH}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8')
  fs.renameSync(tmp, DB_PATH)
}

export function getDb(): Db {
  return load()
}

export function mutate<T>(fn: (db: Db) => T): T {
  const db = load()
  const result = fn(db)
  save()
  return result
}
