import type { SupplierCategory } from '../types'

export function VendorMark({ name, category, size = 'small' }: {
  name: string
  category: SupplierCategory
  size?: 'small' | 'large'
}) {
  const words = name.trim().split(/\s+/)
  const initials = words.length > 1
    ? words[0].slice(0, 1) + words[words.length - 1].slice(0, 1)
    : (words[0] || 'NCC').slice(0, 2)
  return <span className={'vendor-mark mark-' + category.toLowerCase() + ' mark-' + size} aria-hidden="true">
    {initials.toLocaleUpperCase('vi-VN')}
  </span>
}
