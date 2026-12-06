import { describe, it, expect } from 'vitest'
import {
  hasNoChangeMeaning,
  hasEqualMeaning,
  hasNotEqualMeaning,
  hasParallelMeaning,
  hasProportionText,
  isApproxRatio,
  gradeProof,
  evaluateExpr,
  detectOperator,
  removeAccents,
} from '../grading'

describe('hasNoChangeMeaning', () => {
  it('accepts "không thay đổi"', () => {
    expect(hasNoChangeMeaning('Không thay đổi')).toBe(true)
    expect(hasNoChangeMeaning('giữ nguyên')).toBe(true)
  })
  it('rejects "thay đổi"', () => {
    expect(hasNoChangeMeaning('Thay đổi')).toBe(false)
  })
})

describe('hasEqualMeaning', () => {
  it('accepts equal meanings', () => {
    expect(hasEqualMeaning('bằng nhau')).toBe(true)
    expect(hasEqualMeaning('giống nhau')).toBe(true)
  })
  it('rejects non-equal', () => {
    expect(hasEqualMeaning('khác nhau')).toBe(false)
  })
})

describe('hasNotEqualMeaning', () => {
  it('accepts not-equal meanings', () => {
    expect(hasNotEqualMeaning('không bằng nhau')).toBe(true)
    expect(hasNotEqualMeaning('khác nhau')).toBe(true)
  })
})

describe('hasParallelMeaning', () => {
  it('accepts "song song"', () => {
    expect(hasParallelMeaning('DE song song với BC')).toBe(true)
    expect(hasParallelMeaning('DE // BC')).toBe(true)
  })
  it('rejects negation', () => {
    expect(hasParallelMeaning('DE không song song với BC')).toBe(false)
  })
})

describe('hasProportionText', () => {
  it('accepts a valid proportion', () => {
    expect(hasProportionText('MN/PQ = IJ/KL', 'MN', 'PQ', 'IJ', 'KL')).toBe(true)
    expect(hasProportionText('IJ/KL = MN/PQ', 'MN', 'PQ', 'IJ', 'KL')).toBe(true)
  })
  it('rejects a wrong proportion', () => {
    expect(hasProportionText('MN/PQ = IJ/IJ', 'MN', 'PQ', 'IJ', 'KL')).toBe(false)
  })
  it('accepts a segment written in non-alphabetical order (UL)', () => {
    expect(hasProportionText('Bằng nhau. HQ/CK = BS/UL', 'HQ', 'CK', 'BS', 'UL')).toBe(true)
    expect(hasProportionText('HQ/CK = BS/LU', 'HQ', 'CK', 'BS', 'UL')).toBe(true)
  })
})

describe('isApproxRatio', () => {
  it('accepts fraction and decimal forms', () => {
    expect(isApproxRatio('1/3', 1 / 3)).toBe(true)
    expect(isApproxRatio('0.333', 1 / 3)).toBe(true)
    expect(isApproxRatio('1/4', 0.25)).toBe(true)
  })
  it('rejects a wrong ratio', () => {
    expect(isApproxRatio('1/2', 1 / 3)).toBe(false)
  })
})

describe('gradeProof', () => {
  const good = {
    tri: 'ABC',
    d: 'D',
    ab: 'AB',
    e: 'E',
    ac: 'AC',
    de: 'DE',
    bc: 'BC',
    reason: 'gt',
    ratioL: 'AD/DB',
    ratioR: 'AE/EC',
    formula: 'AD.EC/AE',
    result: '6.2:4 = 3',
  }
  it('accepts a correct proof', () => {
    expect(gradeProof(good).allCorrect).toBe(true)
  })
  it('accepts ratio pair inversions', () => {
    const v = { ...good, ratioL: 'AE/EC', ratioR: 'AD/DB' }
    expect(gradeProof(v).allCorrect).toBe(true)
  })
  it('rejects a wrong triangle', () => {
    const v = { ...good, tri: 'XYZ' }
    expect(gradeProof(v).allCorrect).toBe(false)
  })
  it('rejects a wrong result', () => {
    const v = { ...good, result: '6.2:4 = 4' }
    expect(gradeProof(v).allCorrect).toBe(false)
  })
})

describe('evaluateExpr', () => {
  const named = [
    { name: 'AB', length: 6 },
    { name: 'CD', length: 4 },
  ]
  it('evaluates division of segments', () => {
    expect(evaluateExpr('AB / CD', named)).toBeCloseTo(1.5)
  })
  it('returns null for empty', () => {
    expect(evaluateExpr('', named)).toBeNull()
  })
})

describe('detectOperator', () => {
  it('detects division', () => {
    expect(detectOperator('AD/AB', 'AE/AC')).toBe('/')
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
