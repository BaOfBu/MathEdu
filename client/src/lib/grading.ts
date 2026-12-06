// Grading predicates for the 3-tab Thales lesson.
// Ported from thales_update.html and refactored to pure functions.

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
  return s.toUpperCase().split('').sort().join('')
}

// ---------- Meaning predicates ----------

export function hasNoChangeMeaning(input: string): boolean {
  const s = removeAccents(input)
  return /khong (thay doi|doi|bien doi|co thay|co doi|thay)|giu nguyen|nhu cu|van vay|van khong thay|khong thay doi/.test(s)
}

export function hasEqualMeaning(input: string): boolean {
  const s = removeAccents(input)
  return /bang nhau|giong nhau|bang|giong|trung nhau|dong nhat|van bang|khong thay doi/.test(s)
}

export function hasNotEqualMeaning(input: string): boolean {
  const s = removeAccents(input)
  return /khong bang|khong giong|khac nhau|khong truc|khong con|het bang|khac/.test(s)
}

export function hasParallelMeaning(input: string): boolean {
  const raw = input
  const s = removeAccents(raw)
  const hasMark = /song song|\/\/|∥/.test(raw) || /song song/.test(s)
  if (!hasMark) return false
  if (/khong song song|khong thuc|khong phai song song|khong vuong/.test(s)) return false
  const segs = raw.toUpperCase().match(/[A-Z]{2}/g) || []
  if (segs.length >= 2) {
    const set = new Set(segs.map(normSeg))
    if (!set.has(normSeg('DE')) || !set.has(normSeg('BC'))) return false
  }
  return true
}

// Checks that the input contains a proportion a/b = c/d (with swaps/inversions).
// Each segment may be written in either order (e.g. "UL" or "LU").
export function hasProportionText(input: string, a: string, b: string, c: string, d: string): boolean {
  const s = removeAccents(input).replace(/\s+/g, '').toUpperCase()
  const rev = (x: string) => x[1] + x[0]
  const forms: [string, string, string, string][] = [
    [a, b, c, d],
    [c, d, a, b],
    [b, a, d, c],
    [d, c, b, a],
    [a, c, b, d],
    [b, d, a, c],
    [d, b, c, a],
    [c, a, d, b],
  ]
  const opts = (x: string) => [x, rev(x)]
  for (const [p, q, r, t] of forms) {
    for (const p1 of opts(p))
      for (const q1 of opts(q))
        for (const r1 of opts(r))
          for (const t1 of opts(t)) {
            if (s.includes(`${p1}/${q1}=${r1}/${t1}`)) return true
          }
  }
  return false
}

// Accepts "a/b" or a decimal, compared to target within tolerance.
export function isApproxRatio(input: string, target: number, tol = 0.015): boolean {
  const s = input.trim()
  if (!s) return false
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/)
  let val: number | null = null
  if (frac) {
    const num = parseFloat(frac[1])
    const den = parseFloat(frac[2])
    if (den !== 0) val = num / den
  } else {
    const f = parseFloat(s.replace(',', '.'))
    if (!isNaN(f)) val = f
  }
  if (val === null) return false
  return Math.abs(val - target) <= tol
}

// ---------- Exercise 3 (proof) grading ----------

export interface ProofResult {
  slotStatus: Record<string, boolean>
  allCorrect: boolean
  reason?: string
}

function ratioParts(r: string): [string, string] | null {
  const s = r.toUpperCase().replace(/\s+/g, '')
  const m = s.match(/^([A-Z]{2})[\/:]([A-Z]{2})$/)
  if (!m) return null
  return [normSeg(m[1]), normSeg(m[2])]
}

function gradeRatioPair(L: string, R: string): boolean {
  const lp = ratioParts(L)
  const rp = ratioParts(R)
  if (!lp || !rp) return false
  const [a, b] = lp
  const [c, d] = rp
  const valid = new Set([
    [normSeg('AD'), normSeg('EC')].sort().join(''),
    [normSeg('DB'), normSeg('AE')].sort().join(''),
  ])
  const prod1 = [a, d].sort().join('')
  const prod2 = [b, c].sort().join('')
  return valid.has(prod1) && valid.has(prod2)
}

function gradeFormula(input: string): boolean {
  const s = input
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/\./g, '*')
    .replace(/:/g, '/')
    .replace(/X/g, '*')
  return s === 'AD*EC/AE'
}

function gradeResult(input: string): boolean {
  const raw = input.trim()
  if (!/3\s*$/.test(raw)) return false
  const parts = raw.split('=')
  const expr = (parts.length > 1 ? parts[0] : raw).trim()
  const sanitized = expr.toUpperCase().replace(/\s+/g, '').replace(/\./g, '*').replace(/:/g, '/').replace(/X/g, '*')
  if (!sanitized) return false
  try {
    // eslint-disable-next-line no-new-func
    const val = Function('"use strict"; return (' + sanitized + ')')()
    return Math.abs(val - 3) < 1e-6
  } catch {
    return false
  }
}

const REASON_OK = /gt|gia thiet|giá thiết|de bai|đề bài|giả thiết/i

export function gradeProof(values: Record<string, string>): ProofResult {
  const v = (k: string) => (values[k] ?? '').trim()
  const status: Record<string, boolean> = {}

  status.tri = v('tri').toUpperCase().replace(/\s+/g, '').split('').sort().join('') === 'ABC'
  status.d = v('d').toUpperCase() === 'D'
  status.ab = normSeg(v('ab')) === normSeg('AB')
  status.e = v('e').toUpperCase() === 'E'
  status.ac = normSeg(v('ac')) === normSeg('AC')
  status.de = normSeg(v('de')) === normSeg('DE')
  status.bc = normSeg(v('bc')) === normSeg('BC')
  status.reason = REASON_OK.test(v('reason'))
  status.ratioL = gradeRatioPair(v('ratioL'), v('ratioR'))
  status.ratioR = status.ratioL
  status.formula = gradeFormula(v('formula'))
  status.result = gradeResult(v('result'))

  const allCorrect = Object.values(status).every(Boolean)
  let reason: string | undefined
  if (!allCorrect) {
    const first = Object.keys(status).find((k) => !status[k])
    const hints: Record<string, string> = {
      tri: 'Tam giác phải gồm 3 đỉnh A, B, C.',
      d: 'Điểm D thuộc cạnh AB.',
      ab: 'D thuộc cạnh AB.',
      e: 'Điểm E thuộc cạnh AC.',
      ac: 'E thuộc cạnh AC.',
      de: 'Đoạn DE song song BC.',
      bc: 'Đoạn DE song song BC.',
      reason: 'Lý do ở đây là "giả thiết" (gt).',
      ratioL: 'Tỉ lệ thức đúng là AD/DB = AE/EC (định lí Thalès).',
      ratioR: 'Tỉ lệ thức đúng là AD/DB = AE/EC (định lí Thalès).',
      formula: 'Từ AD/DB = AE/EC suy ra DB = AD·EC/AE.',
      result: 'DB = 6·2/4 = 3 (cm).',
    }
    reason = first ? hints[first] : undefined
  }
  return { slotStatus: status, allCorrect, reason }
}

// ---------- Calculator ----------

export interface NamedSeg {
  name: string
  length: number
}

export function evaluateExpr(expr: string, named: NamedSeg[]): number | null {
  if (!expr || !expr.trim()) return null
  let s = expr.toUpperCase().replace(/\s+/g, '')
  s = s.replace(/[A-Z]{2}/g, (match) => {
    const seg = named.find((n) => n.name === match || n.name === match[1] + match[0])
    if (seg) return '(' + seg.length.toFixed(4) + ')'
    return '0'
  })
  s = s.replace(/X/g, '*').replace(/:/g, '/')
  s = s.replace(/[^0-9\+\-\*\/\(\)\.]/g, '')
  if (!s) return null
  try {
    // eslint-disable-next-line no-new-func
    const res = Function('"use strict"; return (' + s + ')')()
    if (typeof res === 'number' && !isNaN(res) && isFinite(res)) return res
  } catch {
    return null
  }
  return null
}

export function detectOperator(left: string, right: string): string | null {
  const combined = (left + ' ' + right).toLowerCase()
  if (combined.includes('/') || combined.includes(':')) return '/'
  if (combined.includes('x') || combined.includes('*')) return 'x'
  if (combined.includes('-')) return '-'
  if (combined.includes('+')) return '+'
  return null
}

// ---------- Fill-blank grading ----------

import type { FillBlankSlot } from '../types'

const REASON_OK_FB = /gt|gia thiet|giá thiết|de bai|đề bài|giả thiết/i

function checkSegmentInInput(input: string, letters: string): boolean {
  const norm = input.toUpperCase().replace(/\s/g, '')
  const target = letters.toUpperCase()
  const reversed = target.split('').reverse().join('')
  return norm.includes(target) || norm.includes(reversed)
}

function checkNumeric(input: string, expected: number): boolean {
  const trimmed = input.trim()
  if (!trimmed) return false
  // Try direct parse
  const direct = parseFloat(trimmed.replace(',', '.'))
  if (!isNaN(direct) && Math.abs(direct - expected) < 0.01) return true
  // Try fraction: "1/2"
  const fracMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/)
  if (fracMatch) {
    const val = parseFloat(fracMatch[1]) / parseFloat(fracMatch[2])
    if (!isNaN(val) && Math.abs(val - expected) < 0.01) return true
  }
  // Try expression like "1/2 * 10" or "0.5 x 10"
  const exprMatch = trimmed.replace(/,/g, '.').match(/^([\d.]+)\s*\/\s*([\d.]+)\s*[x*]\s*([\d.]+)$/)
  if (exprMatch) {
    const val = (parseFloat(exprMatch[1]) / parseFloat(exprMatch[2])) * parseFloat(exprMatch[3])
    if (!isNaN(val) && Math.abs(val - expected) < 0.01) return true
  }
  // Try Vietnamese notation "1/2 . 10" (dot with spaces = multiplication)
  const vnMatch = trimmed.replace(/,/g, '.').match(/^([\d.]+)\s*\/\s*([\d.]+)\s*\.\s+([\d.]+)$/)
  if (vnMatch) {
    const val = (parseFloat(vnMatch[1]) / parseFloat(vnMatch[2])) * parseFloat(vnMatch[3])
    if (!isNaN(val) && Math.abs(val - expected) < 0.01) return true
  }
  return false
}

export function gradeFillBlankSlot(slot: FillBlankSlot, input: string): boolean {
  const val = input.trim()
  if (!val) return false
  const norm = removeAccents(val)

  if (slot.isReason) return REASON_OK_FB.test(val)

  if (slot.numericValue !== undefined) return checkNumeric(val, slot.numericValue)

  if (slot.segmentLetters && !slot.mustContain) {
    return checkSegmentInInput(val, slot.segmentLetters)
  }

  let ok = true
  if (slot.mustContain) {
    for (const mc of slot.mustContain) {
      if (!norm.includes(removeAccents(mc))) { ok = false; break }
    }
  }
  if (ok && slot.mustContainAny) {
    ok = slot.mustContainAny.some((mc) => norm.includes(removeAccents(mc)))
  }
  if (ok && slot.segmentLetters) {
    ok = checkSegmentInInput(val, slot.segmentLetters)
  }
  return ok
}

export function gradeFillBlank(values: Record<string, string>, lines: { parts: ({ t: string } | { s: FillBlankSlot })[] }[]): { allCorrect: boolean; firstWrong?: { key: string; hint: string } } {
  for (const line of lines) {
    for (const part of line.parts) {
      if ('s' in part) {
        const slot = part.s
        if (!gradeFillBlankSlot(slot, values[slot.key] ?? '')) {
          const hint = slot.isReason
            ? 'Lý do ở đây là "giả thiết" (gt).'
            : slot.numericValue !== undefined
              ? `Giá trị đúng là ${slot.numericValue}.`
              : slot.segmentLetters
                ? `Cần chứa đoạn ${slot.segmentLetters} (có thể viết ${slot.segmentLetters.split('').reverse().join('')}).`
                : 'Hãy kiểm tra lại đáp án.'
          return { allCorrect: false, firstWrong: { key: slot.key, hint } }
        }
      }
    }
  }
  return { allCorrect: true }
}
