import type { ReactNode } from 'react'
import { ArrowRight, CircleAlert } from 'lucide-react'
import { calculateSupplierScore, getRiskLevel } from '../lib/risk'
import { categories, dateDistance, formatDate, formatMoney, normalized } from './model'
import type { ProfileTab, Vendor } from './model'
import type { Screen } from './navigation'
import { Status } from './profile'

type Row = { id: string; cells: ReactNode[] }
type OpenVendor = (id: string, tab?: ProfileTab) => void

function Grid({ columns, rows, empty = 'Không có dữ liệu phù hợp.' }: {
  columns: string[]
  rows: Row[]
  empty?: string
}) {
  return <section className="panel">
    <div className="data-scroll"><table className="data-grid module-grid">
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>{row.cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
    {!rows.length && <p className="empty">{empty}</p>}
  </section>
}

const orderRows = [
  ['PO-DEMO-201', 'Bao bì Sen Giấy', '25/11/2026', 'Đã đặt hàng', '84.000.000 ₫'],
  ['PO-DEMO-202', 'Hạ tầng Sao Lam', '29/11/2026', 'Chờ duyệt', '57.000.000 ₫'],
  ['PO-DEMO-203', 'Vận tải Gió Bắc', '02/12/2026', 'Đang kiểm tra', '36.500.000 ₫'],
]
const priceRows = [
  ['HH-DEMO-01', 'Hộp giấy tiêu chuẩn', 'Bao bì Sen Giấy', '01/11/2026', '1.850 ₫ / hộp'],
  ['HH-DEMO-02', 'Gói giám sát hệ thống', 'Hạ tầng Sao Lam', '01/12/2026', '2.450.000 ₫ / tháng'],
  ['DV-DEMO-03', 'Vận chuyển theo tuyến', 'Vận tải Gió Bắc', '01/12/2026', '425.000 ₫ / chuyến'],
]
const rfqRows = [
  ['RFQ-DEMO-031', 'Bao bì tái chế cho quý I', '08/12/2026', '5 / 8', 'Đang so giá'],
  ['RFQ-DEMO-032', 'Vận chuyển nội vùng', '12/12/2026', '2 / 6', 'Đang nhận báo giá'],
  ['RFQ-DEMO-033', 'Bảo trì thiết bị', '18/12/2026', '0 / 5', 'Bản nháp'],
]
const proposalRows = [
  ['DG-DEMO-041', 'Hộp giấy tiêu chuẩn', '2.050 ₫ / hộp', 'Chờ duyệt'],
  ['DG-DEMO-042', 'Vận chuyển theo tuyến', '445.000 ₫ / chuyến', 'Bản nháp'],
  ['DG-DEMO-039', 'Gói giám sát hệ thống', '2.450.000 ₫ / tháng', 'Đã duyệt'],
]

export function ModuleScreen({ screen, vendors, query, onOpen, onChange, onReset }: {
  screen: Screen
  vendors: Vendor[]
  query: string
  onOpen: OpenVendor
  onChange: (screen: Screen) => void
  onReset: () => void
}) {
  const vendorLink = (vendor: Vendor, tab?: ProfileTab) => <button className="record-title" onClick={() => onOpen(vendor.id, tab)}>{vendor.name}</button>
  const matches = (values: string[]) => normalized(values.join(' ')).includes(normalized(query))
  const simpleRows = (rows: string[][]) => rows.filter(matches).map(cells => ({ id: cells[0], cells }))
  const expiries = vendors.flatMap(vendor => vendor.documents
    .filter(doc => doc.expires && dateDistance(doc.expires) <= 60)
    .map(doc => ({ vendor, doc })))
    .sort((a, b) => a.doc.expires.localeCompare(b.doc.expires))
  const pending = vendors.filter(vendor => vendor.stage === 'pending')
  const suspensions = vendors.filter(vendor => vendor.stopRequested)

  if (screen === 'overview' || screen === 'analytics') {
    const sum = vendors.reduce((total, vendor) => total + vendor.spend, 0)
    return <>
      <section className="stage-grid summary-grid">
        <button className="stage-card stage-all" onClick={() => onChange('vendors')}><span>Nhà cung cấp</span><strong>{vendors.length}</strong><small>Mở hồ sơ &amp; vòng đời</small></button>
        <button className="stage-card stage-pending" onClick={() => onChange('tasks')}><span>Hồ sơ chờ duyệt</span><strong>{pending.length}</strong><small>Mở việc cần làm</small></button>
        <button className="stage-card stage-draft" onClick={() => onChange('expiry')}><span>Tài liệu cần theo dõi</span><strong>{expiries.length}</strong><small>Quá hạn hoặc còn tối đa 60 ngày</small></button>
      </section>
      <section className="panel spend-panel">
        <h2>Chi mua theo nhóm hàng</h2><p>Tổng từ đầu năm: <strong>{formatMoney(sum)}</strong></p>
        {Object.entries(categories).map(([key, label]) => {
          const spend = vendors.filter(vendor => vendor.category === key).reduce((total, vendor) => total + vendor.spend, 0)
          const proportion = sum ? 100 * spend / sum : 0
          return <div className="bar-row" key={key}><span>{label}</span><div className="bar-track"><span style={{ width: proportion + '%' }}/></div><strong>{formatMoney(spend)}</strong></div>
        })}
      </section>
    </>
  }
  if (screen === 'tasks') {
    const rows = [
      ...pending.map(vendor => ({ id: vendor.id + '-pending', cells: ['Hồ sơ chờ duyệt', vendorLink(vendor)] })),
      ...suspensions.map(vendor => ({ id: vendor.id + '-stop', cells: ['Xử lý đề nghị ngừng', vendorLink(vendor)] })),
      ...expiries.map(({ vendor, doc }) => ({ id: vendor.id + '-' + doc.id, cells: ['Rà soát ' + doc.kind.toLowerCase() + ' · ' + formatDate(doc.expires), vendorLink(vendor, 'legal')] })),
    ]
    return <Grid columns={['Công việc', 'Nhà cung cấp']} rows={rows}/>
  }
  if (screen === 'health') {
    const labels = { Low: 'Thấp', Medium: 'Trung bình', High: 'Cao' }
    return <Grid columns={['Nhà cung cấp', 'Giao đúng hạn', 'Chất lượng', 'Tuân thủ', 'Điểm', 'Rủi ro']} rows={vendors.map(vendor => {
      const hasScore = Boolean(vendor.deliveryScore || vendor.quality || vendor.compliance)
      const score = calculateSupplierScore({ onTimeDelivery: vendor.deliveryScore, qualityScore: vendor.quality, compliance: vendor.compliance })
      return { id: vendor.id, cells: [
        vendorLink(vendor, 'assessment'), hasScore ? vendor.deliveryScore + '%' : '—',
        hasScore ? vendor.quality + '%' : '—', hasScore ? vendor.compliance + '%' : '—',
        hasScore ? score : '—', hasScore ? labels[getRiskLevel(score)] : 'Chưa đánh giá',
      ] }
    })}/>
  }
  if (screen === 'delivery') {
    return <Grid columns={['Mã NCC', 'Nhà cung cấp', 'Địa điểm', 'Điều kiện giao nhận']} rows={vendors.map(vendor => ({
      id: vendor.id, cells: [vendor.code, vendorLink(vendor, 'contacts'), vendor.location || '—', vendor.delivery || 'Chưa khai báo'],
    }))}/>
  }
  if (screen === 'tax') {
    return <Grid columns={['Mã số thuế demo', 'Nhà cung cấp', 'Tình trạng']} rows={vendors.filter(vendor => vendor.taxFlag).map(vendor => ({
      id: vendor.id, cells: [vendor.taxCode || '—', vendorLink(vendor, 'assessment'), <span className="text-alert">Cờ thuế demo</span>],
    }))} empty="Không có cờ thuế trong bộ dữ liệu đang xem."/>
  }
  if (screen === 'expiry') {
    return <Grid columns={['Nhà cung cấp', 'Loại hồ sơ', 'Ngày hết hạn', 'Tình trạng']} rows={expiries.map(({ vendor, doc }) => ({
      id: vendor.id + '-' + doc.id, cells: [
        vendorLink(vendor, 'legal'), doc.kind, formatDate(doc.expires),
        dateDistance(doc.expires) < 0 ? <span className="text-alert">Quá hạn</span> : 'Còn ' + dateDistance(doc.expires) + ' ngày',
      ],
    }))}/>
  }
  if (screen === 'suspension') {
    return <Grid columns={['Mã NCC', 'Nhà cung cấp', 'Trạng thái hiện tại', 'Đề nghị']} rows={suspensions.map(vendor => ({
      id: vendor.id, cells: [vendor.code, vendorLink(vendor), <Status stage={vendor.stage}/>, 'Chờ duyệt ngừng giao dịch'],
    }))} empty="Không có đề nghị ngừng đang chờ xử lý."/>
  }
  if (screen === 'rfq') return <Grid columns={['Mã RFQ', 'Yêu cầu báo giá', 'Hạn nhận', 'Phản hồi / Mời', 'Giai đoạn']} rows={simpleRows(rfqRows)}/>
  if (screen === 'prices') return <Grid columns={['Mã mặt hàng', 'Hàng hóa / Dịch vụ', 'Nhà cung cấp', 'Hiệu lực', 'Đơn giá']} rows={simpleRows(priceRows)}/>
  if (screen === 'priceProposals' || screen === 'priceReview' || screen === 'priceHistory') {
    const rows = proposalRows.filter(row => screen === 'priceProposals' || row[3] === (screen === 'priceReview' ? 'Chờ duyệt' : 'Đã duyệt'))
    return <Grid columns={['Mã đề xuất', 'Hàng hóa / Dịch vụ', 'Đơn giá đề xuất', 'Trạng thái']} rows={simpleRows(rows)}/>
  }
  if (screen === 'orders' || screen === 'orderCheck' || screen === 'orderReview' || screen === 'orderAnalysis') {
    const status = screen === 'orderCheck' ? 'Đang kiểm tra' : screen === 'orderReview' ? 'Chờ duyệt' : ''
    const rows = orderRows.filter(row => !status || row[3] === status)
    return <>
      {screen === 'orderAnalysis' && <section className="panel spend-panel"><h2>Tổng giá trị đơn mua mẫu</h2><p>{formatMoney(177_500_000)} · {rows.length} đơn hàng</p></section>}
      <Grid columns={['Mã PO', 'Nhà cung cấp', 'Ngày lập', 'Trạng thái', 'Giá trị']} rows={simpleRows(rows)}/>
    </>
  }
  if (screen === 'master') return <Grid columns={['Mã nhóm', 'Nhóm hàng', 'Số NCC']} rows={Object.entries(categories)
    .filter(([key, label]) => matches([key, label]))
    .map(([key, label]) => ({ id: key, cells: [key.toUpperCase(), label, vendors.filter(vendor => vendor.category === key).length] }))}/>
  if (screen === 'audit') {
    const events = vendors.flatMap(vendor => vendor.history.map(event => ({ vendor, event })))
      .sort((a, b) => b.event.date.localeCompare(a.event.date))
    return <Grid columns={['Ngày', 'Nhà cung cấp', 'Hành động', 'Nội dung']} rows={events
      .filter(({ vendor, event }) => matches([vendor.code, vendor.name, event.action, event.note]))
      .map(({ vendor, event }) => ({
        id: vendor.id + '-' + event.id,
        cells: [formatDate(event.date), vendorLink(vendor, 'history'), event.action, event.note || '—'],
      }))}/>
  }

  return <section className="panel form-panel settings-panel">
    <h2>Phiên demo VendorFlow</h2>
    <p>Chọn vai trò Mua hàng hoặc Duyệt hồ sơ ở thanh trên để mô phỏng từng bước duyệt.</p>
    <p>Các thay đổi được lưu trên trình duyệt hiện tại. Dùng dữ liệu mẫu khi thử thêm hồ sơ.</p>
    <button className="button" onClick={onReset}><CircleAlert size={15}/> Khôi phục dữ liệu mẫu <ArrowRight size={15}/></button>
  </section>
}
