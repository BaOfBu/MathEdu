import { describe, it, expect } from 'vitest'
import {
  gradeQ1,
  normalizeCell,
  gradeQ2,
  normalizeEquation,
  getCategory,
  gradeQ4,
  calculateSide,
  detectOperator,
  removeAccents,
} from '../grading'
import type { Pattern } from '../../types'

const ACCEPT = ['AB', 'AC', 'AD', 'AE', 'BC', 'BD', 'CE', 'DE']

const PATTERNS: Pattern[][] = [
  [
    { p1: 'AD', p2: 'AE' }, { p1: 'AB', p2: 'AC' }, { p1: 'BD', p2: 'CE' },
    { p1: 'AD', p2: 'AB' }, { p1: 'AE', p2: 'AC' }, { p1: 'BD', p2: 'BC' },
  ],
  [
    { p1: 'AD', p2: 'AB' }, { p1: 'AE', p2: 'AC' }, { p1: 'BD', p2: 'BC' },
  ],
  [
    { p1: 'BD', p2: 'AB' }, { p1: 'CE', p2: 'AC' }, { p1: 'BD', p2: 'BC' },
  ],
]

describe('gradeQ1', () => {
  it('accepts the full correct set in any order/case', () => {
    const r = gradeQ1('ab, AC, ad, ae, bc, bd, ce, de', ACCEPT)
    expect(r.correct).toBe(true)
  })
  it('flags an extra non-existent segment', () => {
    const r = gradeQ1('AB, AC, AD, AE, BC, BD, CE, DE, XX', ACCEPT)
    expect(r.correct).toBe(false)
    expect(r.extraToken).toBe('XX')
  })
  it('flags a missing segment', () => {
    const r = gradeQ1('AB, AC, AD, AE, BC, BD, CE', ACCEPT)
    expect(r.correct).toBe(false)
    expect(r.missing).toBe(true)
  })
})

describe('normalizeCell', () => {
  it('normalizes a pair of segments', () => {
    expect(normalizeCell('ad ae')).toBe('AD,AE')
    expect(normalizeCell('AE, AD')).toBe('AD,AE')
  })
  it('returns null for a single token', () => {
    expect(normalizeCell('AD')).toBeNull()
  })
})

describe('gradeQ2', () => {
  it('matches three rows assignable to three distinct patterns', () => {
    const rows = [
      { id: 0, c1: 'AD, AE', c2: 'AB, AC' },
      { id: 1, c1: 'AD, AB', c2: 'AE, AC' },
      { id: 2, c1: 'BD, AB', c2: 'CE, AC' },
    ]
    const r = gradeQ2(rows, PATTERNS, [false, false, false], [null, null, null])
    expect(r.allCorrect).toBe(true)
    expect(r.rowStatus).toEqual([true, true, true])
  })
  it('keeps already-matched rows and matches the rest', () => {
    const rows = [
      { id: 0, c1: 'AD, AE', c2: 'AB, AC' },
      { id: 1, c1: 'AD, AB', c2: 'AE, AC' },
      { id: 2, c1: 'BD, AB', c2: 'CE, AC' },
    ]
    const r = gradeQ2(rows, PATTERNS, [true, false, false], [0, null, null])
    expect(r.allCorrect).toBe(true)
    expect(r.matchedPatterns[0]).toBe(0)
  })
  it('reports wrong rows when nothing matches', () => {
    const rows = [
      { id: 0, c1: 'ZZ', c2: 'YY' },
      { id: 1, c1: '', c2: '' },
      { id: 2, c1: 'QQ', c2: 'WW' },
    ]
    const r = gradeQ2(rows, PATTERNS, [false, false, false], [null, null, null])
    expect(r.allCorrect).toBe(false)
    expect(r.wrongRows.length).toBe(2)
  })
})

describe('gradeQ4', () => {
  it('accepts the three canonical ratios', () => {
    const r = gradeQ4(['AD/AB = AE/AC', 'AD/DB = AE/EC', 'DB/AB = EC/AC'])
    expect(r.allCorrect).toBe(true)
    expect(r.cats).toEqual([1, 2, 3])
  })
  it('rejects a wrong ratio', () => {
    const r = gradeQ4(['AD/AB = AE/AC', 'AD/DB = AE/EC', 'AD/AB = AE/AC'])
    expect(r.allCorrect).toBe(false)
    expect(r.distinct).toBe(false)
  })
  it('rejects an unparseable ratio', () => {
    const r = gradeQ4(['AD/AB = AE/AC', 'AD/DB = AE/EC', 'hello'])
    expect(r.allValid).toBe(false)
    expect(r.allCorrect).toBe(false)
  })
})

describe('getCategory', () => {
  it('classifies each canonical form', () => {
    expect(getCategory(normalizeEquation('AD/AB = AE/AC'))).toBe(1)
    expect(getCategory(normalizeEquation('AD/DB = AE/EC'))).toBe(2)
    expect(getCategory(normalizeEquation('DB/AB = EC/AC'))).toBe(3)
  })
  it('returns null for a non-Thales equation', () => {
    expect(getCategory(normalizeEquation('AB/BC = AD/AE'))).toBeNull()
  })
})

describe('calculateSide', () => {
  const pts = [
    { name: 'A', x: 0, y: 0 },
    { name: 'B', x: 80, y: 0 },
    { name: 'C', x: 0, y: 80 },
  ]
  it('evaluates a segment arithmetic expression', () => {
    // AB = 80px -> 80/40 = 2 ; AC = 80px -> 2 ; AD? no D. Use AB + AC
    expect(calculateSide('AB + AC', pts)).toBe('4')
  })
  it('returns --- for empty', () => {
    expect(calculateSide('', pts)).toBe('---')
  })
})

describe('detectOperator', () => {
  it('detects division', () => {
    expect(detectOperator('AD/AB', 'AE/AC')).toBe('/')
  })
  it('detects addition', () => {
    expect(detectOperator('AD + AB', 'AE + AC')).toBe('+')
  })
  it('returns null when no operator', () => {
    expect(detectOperator('AD', 'AE')).toBeNull()
  })
})

describe('removeAccents', () => {
  it('strips diacritics and đ', () => {
    expect(removeAccents('bằng nhau')).toBe('bang nhau')
    expect(removeAccents('không')).toBe('khong')
  })
})
