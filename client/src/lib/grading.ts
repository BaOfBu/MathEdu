import { dist } from './geometry'
import type { Pattern } from '../types'

export interface Q1Result {
  correct: boolean
  extraToken?: string
  missing?: boolean
  reason?: string
}

export interface Q2Row {
  id: number
  c1: string
  c2: string
}

export interface Q2Result {
  rowStatus: boolean[]
  matchedPatterns: (number | null)[]
  allCorrect: boolean
  wrongRows: Q2Row[]
}

export interface EqObj {
  s1: string
  s2: string
  s3: string
  s4: string
}

export interface Q4Result {
  cats: (number | null)[]
  allValid: boolean
  distinct: boolean
  allCorrect: boolean
  invalid: boolean[]
}

export function removeAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

function normSeg(s: string): string {
  return s.split('').sort().join('')
}

// ---------- Question 1: list of segments ----------
export function gradeQ1(input: string, accept: string[]): Q1Result {
  const targetSet = new Set(accept)
  const rawTokens = input
    .toUpperCase()
    .split(/[,\s;+\-/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)

  const userSet = new Set<string>()
  const extraTokens: string[] = []

  rawTokens.forEach((token) => {
    if (token.length !== 2 || !/^[A-Z]{2}$/.test(token)) {
      extraTokens.push(token)
    } else {
      const sortedSegment = normSeg(token)
      userSet.add(sortedSegment)
      if (!targetSet.has(sortedSegment)) extraTokens.push(token)
    }
  })

  if (extraTokens.length > 0) {
    return {
      correct: false,
      extraToken: extraTokens[0],
      reason: `Nhập thừa đoạn thẳng không tồn tại: "${extraTokens[0]}"`,
    }
  }
  if (userSet.size < targetSet.size) {
    return {
      correct: false,
      missing: true,
      reason: `Thiếu đoạn thẳng (chỉ có ${userSet.size}/${targetSet.size} đoạn thẳng đúng)`,
    }
  }
  return { correct: true }
}

// ---------- Question 2: pairs of corresponding sides ----------
export function normalizeCell(str: string): string | null {
  if (!str) return null
  const tokens = str
    .toUpperCase()
    .split(/[,\s;+\-/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
  if (tokens.length !== 2) return null
  const seg1 = normSeg(tokens[0])
  const seg2 = normSeg(tokens[1])
  return [seg1, seg2].sort().join(',')
}

function pairKey(a: string, b: string): string {
  return [normSeg(a), normSeg(b)].sort().join(',')
}

export function rowMatchesPattern(n1: string | null, n2: string | null, patterns: Pattern[][], pIndex: number): boolean {
  if (!n1 || !n2 || n1 === n2) return false
  const options = patterns[pIndex]
  const pairSet = new Set(options.map((o) => pairKey(o.p1, o.p2)))
  return pairSet.has(n1) && pairSet.has(n2)
}

function permutations(arr: number[]): number[][] {
  if (arr.length <= 1) return [arr]
  const result: number[][] = []
  for (let i = 0; i < arr.length; i++) {
    const current = arr[i]
    const remaining = arr.slice(0, i).concat(arr.slice(i + 1))
    for (const sub of permutations(remaining)) {
      result.push([current].concat(sub))
    }
  }
  return result
}

export function gradeQ2(
  rows: Q2Row[],
  patterns: Pattern[][],
  prevRowStatus: boolean[],
  prevMatchedPatterns: (number | null)[],
): Q2Result {
  const rowStatus = [...prevRowStatus]
  const matchedPatterns = [...prevMatchedPatterns]
  const remainingRows = rows.filter((r, i) => !rowStatus[i])
  const remainingPatterns = [0, 1, 2].filter((p) => !matchedPatterns.includes(p))
  const newlyMatched: number[] = []

  if (remainingRows.length > 0 && remainingPatterns.length > 0) {
    const normalized = remainingRows.map((r) => ({
      id: r.id,
      n1: normalizeCell(r.c1),
      n2: normalizeCell(r.c2),
    }))
    const perms = permutations(remainingPatterns)
    let bestMatches: { rowId: number; patternIdx: number }[] = []
    let maxMatch = -1
    for (const perm of perms) {
      const cur: { rowId: number; patternIdx: number }[] = []
      let count = 0
      for (let j = 0; j < normalized.length; j++) {
        const rowData = normalized[j]
        const patIdx = perm[j]
        if (rowMatchesPattern(rowData.n1, rowData.n2, patterns, patIdx)) {
          cur.push({ rowId: rowData.id, patternIdx: patIdx })
          count++
        }
      }
      if (count > maxMatch) {
        maxMatch = count
        bestMatches = cur
      }
    }
    bestMatches.forEach((m) => {
      rowStatus[m.rowId] = true
      matchedPatterns[m.rowId] = m.patternIdx
      newlyMatched.push(m.rowId)
    })
  }

  const allCorrect = rowStatus.every((s) => s === true)
  const wrongRows = remainingRows.filter((r) => !newlyMatched.includes(r.id) && (r.c1 || r.c2))
  return { rowStatus, matchedPatterns, allCorrect, wrongRows }
}

// ---------- Question 4: three ratios ----------
export function normalizeEquation(eq: string): EqObj | null {
  if (!eq) return null
  const clean = eq.toUpperCase().replace(/\s+/g, '')
  const parts = clean.split('=')
  if (parts.length !== 2) return null
  const ratio1 = parts[0].split('/')
  const ratio2 = parts[1].split('/')
  if (ratio1.length !== 2 || ratio2.length !== 2) return null
  return {
    s1: normSeg(ratio1[0]),
    s2: normSeg(ratio1[1]),
    s3: normSeg(ratio2[0]),
    s4: normSeg(ratio2[1]),
  }
}

function isEqualSet(arr1: string[], arr2: string[]): boolean {
  if (arr1.length !== arr2.length) return false
  const s1 = [...arr1].sort()
  const s2 = [...arr2].sort()
  return s1.every((v, i) => v === s2[i])
}

export function getCategory(eqObj: EqObj | null): number | null {
  if (!eqObj) return null
  const { s1, s2, s3, s4 } = eqObj
  const p1 = [s1, s4].sort()
  const p2 = [s2, s3].sort()

  if ((isEqualSet(p1, ['AC', 'AD']) && isEqualSet(p2, ['AB', 'AE'])) ||
    (isEqualSet(p1, ['AB', 'AE']) && isEqualSet(p2, ['AC', 'AD']))) {
    return 1
  }

  if ((isEqualSet(p1, ['AD', 'CE']) && isEqualSet(p2, ['BD', 'AE'])) ||
    (isEqualSet(p1, ['BD', 'AE']) && isEqualSet(p2, ['AD', 'CE']))) {
    return 2
  }

  if ((isEqualSet(p1, ['BD', 'AC']) && isEqualSet(p2, ['AB', 'CE'])) ||
    (isEqualSet(p1, ['AB', 'CE']) && isEqualSet(p2, ['BD', 'AC']))) {
    return 3
  }

  const literalStr = `${s1}/${s2}=${s3}/${s4}`
  const reverseLiteralStr = `${s3}/${s4}=${s1}/${s2}`
  if (literalStr === 'BD/AD=CE/AC' || reverseLiteralStr === 'BD/AD=CE/AC') return 2

  return null
}

export function gradeQ4(blanks: string[]): Q4Result {
  const eqs = blanks.map(normalizeEquation)
  const cats = eqs.map(getCategory)
  const invalid = cats.map((c) => !c)
  const allValid = !invalid.some(Boolean)
  const distinct = allValid && new Set(cats).size === 3
  const allCorrect = distinct
  return { cats, allValid, distinct, allCorrect, invalid }
}

// ---------- Calculator (Question 3) ----------
export function calculateSide(expr: string, points: { name: string; x: number; y: number }[]): string {
  if (!expr || !expr.trim()) return '---'
  let sanitized = expr.toUpperCase().replace(/\s+/g, '')
  sanitized = sanitized.replace(/[A-Z]{2}/g, (match) => {
    const p1 = points.find((p) => p.name === match[0])
    const p2 = points.find((p) => p.name === match[1])
    if (p1 && p2) return (dist(p1, p2) / 40).toFixed(4)
    return '0'
  })
  sanitized = sanitized.replace(/X/g, '*').replace(/:/g, '/')
  sanitized = sanitized.replace(/[^0-9\+\-\*\/\(\)\.]/g, '')
  try {
    // eslint-disable-next-line no-new-func
    const res = Function('"use strict"; return (' + sanitized + ')')()
    if (typeof res === 'number' && !isNaN(res)) return Number(res.toFixed(2)).toString()
  } catch (e) {
    return '---'
  }
  return '---'
}

export function detectOperator(left: string, right: string): string | null {
  const combined = (left + ' ' + right).toLowerCase()
  if (combined.includes('/') || combined.includes(':')) return '/'
  if (combined.includes('x') || combined.includes('*')) return 'x'
  if (combined.includes('-')) return '-'
  if (combined.includes('+')) return '+'
  return null
}

export const CALC_MATCH = {
  equal: /bang|giong|nhu nhau|trung|dong nhat/,
  notEqual: /khong|ko|khac|thay doi|k bang|k giong|k con|het/,
  stillEqual: /co|van|giong|bang|nhu nhau|trung/,
}
