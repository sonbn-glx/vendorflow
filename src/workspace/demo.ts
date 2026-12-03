import type { Supplier, SupplierCategory } from '../types'
import type { Stage, Vendor } from './model'

const fixtures: {
  label: string
  category: SupplierCategory
  stage: Stage
  place: string
  expires: string
  spend: number
  scores: [number, number, number]
  taxFlag?: boolean
  stopRequested?: boolean
}[] = [
  { label: 'Bao bì Sen Giấy', category: 'Packaging', stage: 'active', place: 'Khu demo Miền Nam', expires: '2027-01-18', spend: 4_820_000_000, scores: [97, 94, 100] },
  { label: 'Hạ tầng Sao Lam', category: 'Technology', stage: 'active', place: 'Khu demo Trung tâm', expires: '2027-04-30', spend: 2_340_000_000, scores: [95, 91, 96] },
  { label: 'Thực phẩm Cánh Đồng Mây', category: 'Ingredients', stage: 'pending', place: 'Khu demo Miền Tây', expires: '2027-06-28', spend: 0, scores: [86, 84, 90] },
  { label: 'Vận tải Gió Bắc', category: 'Logistics', stage: 'active', place: 'Khu demo Miền Bắc', expires: '2026-12-20', spend: 1_960_000_000, scores: [61, 68, 56], taxFlag: true, stopRequested: true },
  { label: 'Dịch vụ Vườn Xanh', category: 'Facilities', stage: 'draft', place: 'Khu demo Miền Trung', expires: '', spend: 0, scores: [0, 0, 0] },
  { label: 'Bao bì Hạt Sương', category: 'Packaging', stage: 'candidate', place: 'Khu demo Miền Nam', expires: '', spend: 0, scores: [0, 0, 0] },
  { label: 'Thiết bị Mạch Xanh', category: 'Technology', stage: 'prospective', place: 'Khu demo Trung tâm', expires: '', spend: 0, scores: [0, 0, 0] },
  { label: 'Thương mại Trăng Non', category: 'Ingredients', stage: 'inactive', place: 'Khu demo Miền Bắc', expires: '2026-11-21', spend: 310_000_000, scores: [72, 74, 82], taxFlag: true },
  { label: 'Kho vận Sông Mây', category: 'Logistics', stage: 'draft', place: 'Khu demo Miền Tây', expires: '', spend: 0, scores: [0, 0, 0] },
  { label: 'Cơ điện Núi Lam', category: 'Facilities', stage: 'rejected', place: 'Khu demo Miền Trung', expires: '', spend: 0, scores: [0, 0, 0] },
]

export const demoVendors: Vendor[] = fixtures.map((item, index) => {
  const number = index + 1001
  const complete = ['active', 'pending', 'inactive'].includes(item.stage)
  return {
    id: 'demo-' + number,
    code: 'VF-' + number,
    posCode: item.stage === 'active' ? 'POS-D' + number : '',
    posName: item.stage === 'active' ? item.label : '',
    name: item.label,
    taxCode: 'DEMO-TAX-' + number,
    category: item.category,
    kind: ['Technology', 'Logistics', 'Facilities'].includes(item.category) ? 'Dịch vụ' : 'Hàng hóa',
    segment: item.category === 'Technology' ? 'Truyền thông & công nghệ' : 'Hàng hóa & vận hành',
    stage: item.stage,
    location: item.place,
    representative: complete ? 'Đại diện demo ' + (index + 1) : '',
    registration: complete ? 'DKDN-DEMO-' + number : '',
    delivery: complete ? 'Giao theo lịch hẹn · 09:00–16:00 · Kho demo' : '',
    payment: index % 2 === 0 ? 'NET30' : 'NET45',
    capital: complete ? (index + 3) * 1_000_000_000 : 0,
    spend: item.spend,
    deliveryScore: item.scores[0],
    quality: item.scores[1],
    compliance: item.scores[2],
    assessment: complete ? 'SA-DEMO-' + number : '',
    tender: complete ? 'TE-DEMO-' + number : '',
    taxFlag: Boolean(item.taxFlag),
    stopRequested: Boolean(item.stopRequested),
    contacts: complete ? [{ name: 'Liên hệ demo', email: 'lienhe' + number + '@vendorflow.example', phone: '', receivesPo: true }] : [],
    documents: complete ? [
      { id: 'reg-' + number, kind: 'Đăng ký doanh nghiệp', name: 'dang-ky-demo.pdf', expires: '' },
      { id: 'contract-' + number, kind: 'Hợp đồng', name: 'hop-dong-demo.pdf', expires: item.expires },
    ] : [],
    history: [{ id: 'seed-' + number, date: '2026-11-25', action: 'Khởi tạo hồ sơ demo', note: 'Bộ dữ liệu mô phỏng' }],
  }
})

export const vendorStorageKey = 'vendorflow.workspace.v1'

export function loadVendors(): Vendor[] {
  try {
    const saved = localStorage.getItem(vendorStorageKey)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed as Vendor[]
    }
    // Keep suppliers entered by the reviewer in the first demo, not its old seed.
    const old: Supplier[] = JSON.parse(localStorage.getItem('vendorflow_suppliers') ?? '[]')
    const seedIds = new Set(['1', '2', '3', '4', '5', '6', '7', '8'])
    const added = old.filter(supplier => !seedIds.has(supplier.id))
    return [
      ...demoVendors,
      ...added.map<Vendor>((supplier, index) => ({
        id: supplier.id, code: 'VF-' + (2001 + index), posCode: '', posName: '', name: supplier.name,
        taxCode: '', category: supplier.category, kind: 'Hàng hóa', segment: 'Hàng hóa & vận hành',
        stage: 'draft', location: supplier.location, representative: '', registration: '', delivery: '',
        payment: 'NET30', capital: 0, spend: supplier.spend, deliveryScore: supplier.onTimeDelivery,
        quality: supplier.qualityScore, compliance: supplier.compliance, assessment: '', tender: '',
        taxFlag: false, stopRequested: false, contacts: supplier.email.includes('@')
          ? [{ name: '', email: supplier.email, phone: '', receivesPo: false }] : [],
        documents: [], history: [],
      })),
    ]
  } catch {
    return demoVendors
  }
}
