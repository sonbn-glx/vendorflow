import type { SupplierCategory } from '../types'

export const stages = {
  draft: 'Đang hoàn thiện',
  pending: 'Chờ duyệt',
  active: 'Đang giao dịch',
  candidate: 'Tiềm năng',
  prospective: 'Đang đánh giá',
  inactive: 'Tạm ngưng',
  rejected: 'Đã loại',
} as const

export type Stage = keyof typeof stages
export type StageFilter = Stage | 'all' | 'sourcing'

export const categories: Record<SupplierCategory, string> = {
  Packaging: 'Bao bì',
  Technology: 'Công nghệ',
  Ingredients: 'Nguyên liệu',
  Logistics: 'Vận chuyển',
  Facilities: 'Cơ sở vật chất',
}

export type ProfileTab = 'legal' | 'contacts' | 'finance' | 'assessment' | 'history'

export const profileTabs: Record<ProfileTab, string> = {
  legal: 'Pháp lý & hồ sơ',
  contacts: 'Liên hệ & giao hàng',
  finance: 'Tài chính & kế toán',
  assessment: 'Đánh giá & tuân thủ',
  history: 'Lịch sử',
}

export interface Contact {
  name: string
  email: string
  phone: string
  receivesPo: boolean
}

export interface DocumentRecord {
  id: string
  kind: 'Đăng ký doanh nghiệp' | 'Hợp đồng' | 'Chứng nhận chất lượng'
  name: string
  expires: string
}

export interface HistoryEvent {
  id: string
  date: string
  action: string
  note: string
}

export interface Vendor {
  id: string
  code: string
  posCode: string
  posName: string
  name: string
  taxCode: string
  category: SupplierCategory
  kind: 'Hàng hóa' | 'Dịch vụ'
  segment: 'Hàng hóa & vận hành' | 'Truyền thông & công nghệ'
  stage: Stage
  location: string
  representative: string
  registration: string
  delivery: string
  payment: string
  capital: number
  spend: number
  deliveryScore: number
  quality: number
  compliance: number
  assessment: string
  tender: string
  taxFlag: boolean
  stopRequested: boolean
  contacts: Contact[]
  documents: DocumentRecord[]
  history: HistoryEvent[]
}

export const documentKinds: DocumentRecord['kind'][] = [
  'Đăng ký doanh nghiệp', 'Hợp đồng', 'Chứng nhận chất lượng',
]

export const demoDate = '2026-12-03'
export const formatDate = (value: string) => value ? value.slice(0, 10).split('-').reverse().join('/') : '—'
export const formatMoney = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + ' ₫'
export const dateDistance = (value: string) =>
  Math.round((Date.parse(value) - Date.parse(demoDate)) / 86_400_000)

export function normalized(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd').trim()
}

export function matchesStage(stage: Stage, filter: StageFilter) {
  if (filter === 'all') return true
  if (filter === 'sourcing') return stage === 'candidate' || stage === 'prospective'
  return stage === filter
}

export function missingItems(vendor: Vendor) {
  const required: [boolean, string][] = [
    [Boolean(vendor.name.trim()), 'Tên nhà cung cấp'],
    [Boolean(vendor.taxCode.trim()), 'Mã số thuế'],
    [Boolean(vendor.registration.trim()), 'Số đăng ký doanh nghiệp'],
    [Boolean(vendor.location.trim()), 'Địa chỉ'],
    [Boolean(vendor.representative.trim()), 'Người đại diện'],
    [vendor.contacts.some(contact => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())), 'Liên hệ có email hợp lệ'],
    [Boolean(vendor.tender.trim()), 'Kết quả đánh giá thầu'],
    [vendor.documents.some(doc => doc.kind === 'Đăng ký doanh nghiệp'), 'Hồ sơ đăng ký doanh nghiệp'],
  ]
  return required.filter(([valid]) => !valid).map(([, field]) => field)
}

export function validationMessage(vendor: Vendor, vendors: Vendor[]) {
  if (!vendor.name.trim()) return 'Nhập tên nhà cung cấp trước khi lưu.'
  const taxCode = normalized(vendor.taxCode)
  if (taxCode && vendors.some(other => other.id !== vendor.id && normalized(other.taxCode) === taxCode)) {
    return 'Mã số thuế đã được sử dụng trong hồ sơ khác.'
  }
  if (vendor.contacts.some(contact => contact.receivesPo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()))) {
    return 'Liên hệ được chọn nhận PO cần có email hợp lệ.'
  }
  return ''
}

export type VendorAction = 'qualify' | 'prepare' | 'submit' | 'approve' | 'changes' | 'request-stop' | 'stop' | 'keep'

export const actionLabels: Record<VendorAction, string> = {
  qualify: 'Đưa vào đánh giá',
  prepare: 'Chuyển sang hồ sơ mua hàng',
  submit: 'Gửi duyệt',
  approve: 'Duyệt hồ sơ',
  changes: 'Yêu cầu bổ sung',
  'request-stop': 'Đề nghị ngừng',
  stop: 'Duyệt ngừng giao dịch',
  keep: 'Giữ giao dịch',
}

export function availableActions(vendor: Vendor): VendorAction[] {
  switch (vendor.stage) {
    case 'candidate': return ['qualify']
    case 'prospective': return ['prepare']
    case 'draft': return ['submit']
    case 'pending': return ['approve', 'changes']
    case 'active': return vendor.stopRequested ? ['stop', 'keep'] : ['request-stop']
    default: return []
  }
}

const nextStage: Partial<Record<VendorAction, Stage>> = {
  qualify: 'prospective', prepare: 'draft', submit: 'pending', approve: 'active',
  changes: 'draft', stop: 'inactive',
}

export function transitionVendor(vendor: Vendor, action: VendorAction):
  { vendor: Vendor } | { error: string } {
  if (!availableActions(vendor).includes(action)) {
    return { error: 'Thao tác không khả dụng ở trạng thái hiện tại.' }
  }
  if (action === 'submit' || action === 'approve') {
    const missing = missingItems(vendor)
    if (missing.length) return { error: 'Cần bổ sung: ' + missing.join(', ') + '.' }
  }
  const stage = nextStage[action] ?? vendor.stage
  const stopRequested = action === 'request-stop'
  const note = stage === vendor.stage ? '' : stages[vendor.stage] + ' → ' + stages[stage]
  return { vendor: addHistory({ ...vendor, stage, stopRequested }, actionLabels[action], note) }
}

export function addHistory(vendor: Vendor, action: string, note = '') {
  return {
    ...vendor,
    history: [{ id: crypto.randomUUID(), date: new Date().toISOString(), action, note }, ...vendor.history],
  }
}

export function createVendor(stage: 'candidate' | 'draft', vendors: Vendor[]): Vendor {
  const sequence = Math.max(1000, ...vendors.map(vendor => Number(vendor.code.replace('VF-', '')) || 0)) + 1
  return {
    id: crypto.randomUUID(), code: 'VF-' + sequence, posCode: '', posName: '', name: '',
    taxCode: '', category: 'Packaging', kind: 'Hàng hóa', segment: 'Hàng hóa & vận hành',
    stage, location: '', representative: '', registration: '', delivery: '', payment: 'NET30',
    capital: 0, spend: 0, deliveryScore: 0, quality: 0, compliance: 0,
    assessment: '', tender: '', taxFlag: false, stopRequested: false,
    contacts: [], documents: [], history: [],
  }
}
