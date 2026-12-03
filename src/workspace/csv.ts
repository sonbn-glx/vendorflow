import { categories, stages } from './model'
import type { Vendor } from './model'

export function exportVendors(vendors: Vendor[]) {
  const rows = [
    ['Mã NCC', 'Tên nhà cung cấp', 'Mã POS', 'Trạng thái', 'Nhóm hàng', 'Mã số thuế', 'Mua YTD (VND)'],
    ...vendors.map(vendor => [
      vendor.code, vendor.name, vendor.posCode, stages[vendor.stage], categories[vendor.category], vendor.taxCode, String(vendor.spend),
    ]),
  ]
  const csv = rows.map(row => row.map(value => {
    const cell = /^[\s]*[=+\-@]|^[\t\r\n]/.test(value) ? "'" + value : value
    return '"' + cell.replaceAll('"', '""') + '"'
  }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'vendorflow-nha-cung-cap.csv'
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
