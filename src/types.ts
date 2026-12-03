export type SupplierStatus = 'Active' | 'Review' | 'At risk' | 'Onboarding'
export type RiskLevel = 'Low' | 'Medium' | 'High'
export type SupplierCategory = 'Packaging' | 'Technology' | 'Ingredients' | 'Logistics' | 'Facilities'

export interface Supplier {
  id: string
  code: string
  name: string
  initials: string
  category: SupplierCategory
  location: string
  owner: string
  status: SupplierStatus
  risk: RiskLevel
  score: number
  spend: number
  onTimeDelivery: number
  qualityScore: number
  compliance: number
  taxCode: string
  email: string
  phone: string
  contractEnd: string
  tags: string[]
}

export interface Rfq {
  id: string
  title: string
  category: SupplierCategory
  due: string
  invited: number
  responses: number
  budget: number
  status: 'Draft' | 'Open' | 'Evaluation' | 'Awarded'
}

export type PageKey = 'dashboard' | 'suppliers' | 'sourcing' | 'compliance' | 'analytics' | 'settings'
