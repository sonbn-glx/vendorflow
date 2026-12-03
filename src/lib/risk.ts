import type { RiskLevel } from '../types'

export interface RiskInputs {
  onTimeDelivery: number
  qualityScore: number
  compliance: number
}

export function calculateSupplierScore(input: RiskInputs): number {
  const bounded = Object.values(input).map((value) => Math.min(100, Math.max(0, value)))
  const [delivery, quality, compliance] = bounded
  return Math.round(delivery * 0.35 + quality * 0.3 + compliance * 0.35)
}

export function getRiskLevel(score: number): RiskLevel {
  if (score < 65) return 'High'
  if (score < 80) return 'Medium'
  return 'Low'
}

export function daysUntil(date: string, now = new Date()): number {
  const target = new Date(`${date}T00:00:00`)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.ceil((target.getTime() - start.getTime()) / 86_400_000)
}
