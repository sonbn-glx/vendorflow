import { calculateSupplierScore, daysUntil, getRiskLevel } from './risk'

describe('supplier risk model', () => {
  it('weights delivery, quality and compliance', () => {
    expect(calculateSupplierScore({ onTimeDelivery: 80, qualityScore: 90, compliance: 100 })).toBe(90)
  })

  it('clamps malformed values', () => {
    expect(calculateSupplierScore({ onTimeDelivery: -20, qualityScore: 200, compliance: 100 })).toBe(65)
  })

  it.each([[64, 'High'], [65, 'Medium'], [79, 'Medium'], [80, 'Low']])('maps %i to %s risk', (score, expected) => {
    expect(getRiskLevel(score)).toBe(expected)
  })

  it('returns whole calendar days until a date', () => {
    expect(daysUntil('2026-12-10', new Date('2026-12-03T19:30:00'))).toBe(7)
  })
})
