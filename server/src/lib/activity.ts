import { createLog } from './db.js'
import { newId } from './auth.js'
import { getRoleDisplayName } from './roles.js'
import type { ActivityType, User } from '../types.js'

export async function logActivity(message: string, actor: User | null, activityType: ActivityType): Promise<void> {
  await createLog({
    id: newId('log'),
    actorUid: actor?.uid ?? 'guest',
    actorName: actor?.name ?? 'Khách truy cập',
    actorRole: actor ? getRoleDisplayName(actor) : 'Khách',
    message,
    activityType,
    timestamp: Date.now(),
  })
}
