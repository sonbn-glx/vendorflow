import { ArrowDown, ArrowUp, ChevronRight, PanelRightClose, ShieldAlert, ShieldCheck } from 'lucide-react'
import {
  actionLabels, availableActions, categories, formatMoney, matchesStage, missingItems,
} from './model'
import type { StageFilter, Vendor, VendorAction } from './model'
import { Status } from './profile'

const stageCards: { key: StageFilter; label: string; sub: string }[] = [
  { key: 'all', label: 'Tất cả', sub: 'Toàn bộ nhà cung cấp' },
  { key: 'pending', label: 'Chờ duyệt', sub: 'Hồ sơ đã gửi' },
  { key: 'draft', label: 'Đang hoàn thiện', sub: 'Đang bổ sung thông tin' },
  { key: 'active', label: 'Đang giao dịch', sub: 'Đủ điều kiện mua hàng' },
  { key: 'sourcing', label: 'Đang tìm nguồn', sub: 'Tiềm năng / Đang đánh giá' },
]

export type SortKey = 'name' | 'code'

export function Lifecycle({ vendors, stage, onStage }: {
  vendors: Vendor[]
  stage: StageFilter
  onStage: (stage: StageFilter) => void
}) {
  return <>
    <div className="stage-grid" aria-label="Lọc vòng đời">
      {stageCards.map(card => <button className={'stage-card stage-' + card.key} key={card.key} aria-pressed={stage === card.key} onClick={() => onStage(card.key)}>
        <span>{card.label}</span>
        <strong>{vendors.filter(vendor => matchesStage(vendor.stage, card.key)).length}</strong>
        <small>{card.sub}</small>
      </button>)}
    </div>
    <div className="process-line" aria-label="Luồng phê duyệt">
      <span>Luồng hồ sơ</span><strong>Đang hoàn thiện</strong><ChevronRight size={14}/><strong>Chờ duyệt</strong><ChevronRight size={14}/><strong>Đang giao dịch</strong>
    </div>
  </>
}

export function VendorTable({ vendors, selected, sort, onSort, onSelect, onOpen }: {
  vendors: Vendor[]
  selected: string | null
  sort: { key: SortKey; ascending: boolean }
  onSort: (key: SortKey) => void
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}) {
  function sortHeader(key: SortKey, label: string) {
    const active = sort.key === key
    return <th scope="col" aria-sort={active ? sort.ascending ? 'ascending' : 'descending' : 'none'}>
      <button className="column-button" onClick={() => onSort(key)}>{label}
        {active && (sort.ascending ? <ArrowUp size={12}/> : <ArrowDown size={12}/>)}
      </button>
    </th>
  }

  return <>
    <div className="data-scroll">
      <table className="data-grid vendors-grid">
        <thead><tr>
          {sortHeader('code', 'Mã NCC')}{sortHeader('name', 'Tên nhà cung cấp')}
          <th scope="col">Mã POS</th><th scope="col">Trạng thái</th><th scope="col">Hồ sơ còn thiếu</th>
          <th scope="col">Mã số thuế</th><th scope="col">Nhóm hàng</th><th scope="col">Phân khúc</th>
          <th scope="col">Rủi ro</th>
        </tr></thead>
        <tbody>{vendors.map(vendor => {
          const chosen = vendor.id === selected
          const missing = missingItems(vendor).length
          return <tr key={vendor.id} className={chosen ? 'selected-row' : undefined}
            onClick={() => onSelect(vendor.id)} onDoubleClick={() => onOpen(vendor.id)}>
            <td><button className="record-code" aria-label={'Xem nhanh ' + vendor.name} aria-pressed={chosen} onClick={event => {
              event.stopPropagation()
              onSelect(vendor.id)
            }}>{vendor.code}</button></td>
            <td><button className="record-title" onClick={event => {
              event.stopPropagation()
              onOpen(vendor.id)
            }}>{vendor.name}</button></td>
            <td className="mono">{vendor.posCode || '—'}</td>
            <td><Status stage={vendor.stage}/></td>
            <td><span className={missing ? 'text-alert' : 'text-good'}>{missing}</span></td>
            <td className="mono">{vendor.taxCode || '—'}</td>
            <td>{categories[vendor.category]}</td><td>{vendor.segment}</td>
            <td>{vendor.taxFlag ? <span className="text-alert">Cờ thuế demo</span> : vendor.spend > vendor.capital ? <span className="text-alert">Mua vượt vốn</span> : '—'}</td>
          </tr>
        })}</tbody>
      </table>
    </div>
    {vendors.length ? <div className="grid-footer">{vendors.length} nhà cung cấp</div> : <p className="empty">Không có nhà cung cấp phù hợp với bộ lọc.</p>}
  </>
}

export function FactBox({ vendor, onClose, onOpen, onAction, canAct }: {
  vendor: Vendor | undefined
  onClose: () => void
  onOpen: () => void
  onAction: (action: VendorAction) => void
  canAct: (action: VendorAction) => boolean
}) {
  const missing = vendor ? missingItems(vendor) : []
  return <aside className="factbox" aria-label="Chi tiết nhà cung cấp">
    <div className="fact-heading"><strong>Chi tiết NCC</strong><button className="icon-only" aria-label="Đóng panel chi tiết" onClick={onClose}><PanelRightClose size={17}/></button></div>
    {!vendor ? <p className="fact-empty">Chọn một dòng trong danh sách để xem thông tin.</p> : <>
      <div className="fact-section">
        <span className="mono meta">{vendor.code}</span><h2>{vendor.name}</h2>
        <Status stage={vendor.stage}/>
        <button className="button fact-open" onClick={onOpen}>Mở hồ sơ <ChevronRight size={14}/></button>
      </div>
      <div className="fact-section">
        <h3>Rủi ro thuế</h3>
        <p className={vendor.taxFlag ? 'fact-risk text-alert' : 'fact-risk text-good'}>
          {vendor.taxFlag ? <ShieldAlert size={15}/> : <ShieldCheck size={15}/>}
          {vendor.taxFlag ? 'Có cờ trong dữ liệu mẫu' : 'Không có cờ trong dữ liệu mẫu'}
        </p>
      </div>
      <div className="fact-section">
        <h3>Đánh giá &amp; chứng từ</h3>
        <dl><div><dt>Đánh giá NCC</dt><dd>{vendor.assessment || '—'}</dd></div>
          <div><dt>Đánh giá thầu</dt><dd>{vendor.tender || '—'}</dd></div>
          <div><dt>Hồ sơ đính kèm</dt><dd>{vendor.documents.length}</dd></div>
          <div><dt>Mục chờ bổ sung</dt><dd>{missing.length}</dd></div></dl>
      </div>
      <div className="fact-section">
        <h3>Thông tin giao dịch</h3>
        <dl><div><dt>Phân khúc</dt><dd>{vendor.segment}</dd></div>
          <div><dt>Điều khoản</dt><dd>{vendor.payment}</dd></div>
          <div><dt>Mua từ đầu năm</dt><dd>{formatMoney(vendor.spend)}</dd></div></dl>
      </div>
      {availableActions(vendor).length > 0 && <div className="fact-section fact-actions">
        {availableActions(vendor).map(action => <button className="button" key={action} disabled={!canAct(action)}
          title={!canAct(action) ? 'Chọn đúng vai trò demo ở thanh trên' : undefined}
          onClick={() => onAction(action)}>{actionLabels[action]}</button>)}
      </div>}
    </>}
  </aside>
}
