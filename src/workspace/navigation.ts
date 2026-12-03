import {
  BarChart3, Boxes, Building2, Database, LayoutDashboard,
  ListChecks, Settings, ShoppingCart, Zap,
} from 'lucide-react'

export const captions = {
  overview: 'Tổng quan mua hàng',
  tasks: 'Việc cần làm',
  vendors: 'Danh sách nhà cung cấp',
  health: 'SRM – Sức khỏe NCC',
  delivery: 'Điều kiện giao hàng',
  tax: 'Rủi ro thuế',
  expiry: 'Hồ sơ sắp hết hạn',
  suspension: 'Đề nghị ngừng nhà cung cấp',
  rfq: 'RFQ / So giá',
  prices: 'Giá & nguồn cung hiện hành',
  priceProposals: 'Đề xuất thay đổi giá',
  priceReview: 'Duyệt đề xuất giá',
  priceHistory: 'Lịch sử giá',
  orders: 'Danh sách đơn mua hàng',
  orderCheck: 'Kiểm tra PO',
  orderReview: 'Duyệt PO',
  analytics: 'Phân tích mua hàng',
  orderAnalysis: 'Phân tích PO',
  master: 'Danh mục chuẩn',
  settings: 'Thiết lập phiên demo',
  audit: 'Nhật ký hệ thống',
} as const

export type Screen = keyof typeof captions

interface Module {
  id: string
  label: string
  icon: typeof Building2
  groups: { title: string; items: Screen[] }[]
}

export const modules: Module[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard, groups: [{ title: '', items: ['overview'] }] },
  { id: 'tasks', label: 'Việc cần làm', icon: ListChecks, groups: [{ title: '', items: ['tasks'] }] },
  { id: 'suppliers', label: 'Nhà cung cấp', icon: Building2, groups: [
    { title: 'Hồ sơ nhà cung cấp', items: ['vendors', 'health', 'delivery'] },
    { title: 'Tuân thủ & rủi ro', items: ['tax', 'expiry', 'suspension'] },
  ] },
  { id: 'sourcing', label: 'Sourcing', icon: Zap, groups: [{ title: 'Tìm nguồn & chào giá', items: ['rfq'] }] },
  { id: 'prices', label: 'Danh mục mua & giá', icon: Boxes, groups: [
    { title: 'Giá & nguồn cung', items: ['prices', 'priceHistory'] },
    { title: 'Đề xuất', items: ['priceProposals', 'priceReview'] },
  ] },
  { id: 'orders', label: 'Đơn mua hàng', icon: ShoppingCart, groups: [
    { title: 'Xử lý đơn mua', items: ['orderCheck', 'orderReview', 'orders'] },
  ] },
  { id: 'analytics', label: 'Phân tích mua hàng', icon: BarChart3, groups: [
    { title: 'Chi mua', items: ['analytics', 'orderAnalysis'] },
  ] },
  { id: 'master', label: 'Dữ liệu gốc', icon: Database, groups: [{ title: 'Dữ liệu nghiệp vụ', items: ['master'] }] },
  { id: 'system', label: 'Hệ thống', icon: Settings, groups: [{ title: 'Quản trị demo', items: ['settings', 'audit'] }] },
]

export function moduleFor(screen: Screen) {
  return modules.find(module => module.groups.some(group => group.items.includes(screen))) ?? modules[2]
}
