import thalesJson from './grade8/thales.json'
import { systemPrompt as thalesPrompt } from './grade8/thales.prompt'
import medianJson from './grade8/median.json'
import angleBisectorJson from './grade8/angle-bisector.json'
import type { LessonContent, LessonEntry } from '../../types'

const thalesContent = {
  ...(thalesJson as unknown as LessonContent),
  ai: { systemPrompt: thalesPrompt },
} as LessonContent

const medianContent = medianJson as unknown as LessonContent
const angleBisectorContent = angleBisectorJson as unknown as LessonContent

export const LESSONS: LessonEntry[] = [
  {
    id: 'thales',
    title: 'Định lí Thalès',
    grade: 8,
    status: 'active',
    content: thalesContent,
  },
  {
    id: 'median',
    title: 'Đường trung bình trong tam giác',
    grade: 8,
    status: 'active',
    content: medianContent,
  },
  {
    id: 'angle-bisector',
    title: 'Tính chất đường phân giác trong tam giác',
    grade: 8,
    status: 'active',
    content: angleBisectorContent,
  },
]

export function getLesson(id: string): LessonContent | null {
  const entry = LESSONS.find((l) => l.id === id)
  return entry?.content ?? null
}
