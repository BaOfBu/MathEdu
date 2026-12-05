import { api } from './api'

export function recordMistake(taskName: string, userAnswer: string, detailReason: string): void {
  api.recordMistake({ taskName, userAnswer, detailReason }).catch(() => {
    // ignore (e.g. not logged in or offline)
  })
}
