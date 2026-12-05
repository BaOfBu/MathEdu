import { mutate } from './db.js'
import { newId } from './auth.js'
import { getRoleDisplayName } from './roles.js'
import type { ActivityType, User } from '../types.js'

export function logActivity(message: string, actor: User | null, activityType: ActivityType): void {
  mutate((db) => {
    db.logs.unshift({
      id: newId('log'),
      actorUid: actor?.uid ?? 'guest',
      actorName: actor?.name ?? 'Khách truy cập',
      actorRole: actor ? getRoleDisplayName(actor) : 'Khách',
      message,
      activityType,
      timestamp: Date.now(),
    })
    if (db.logs.length > 300) db.logs.length = 300
  })
}
