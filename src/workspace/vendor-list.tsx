import {
  ArrowDown, ArrowDownUp, ArrowUp, ArrowUpRight, Building2, Check, ChevronRight, ClipboardCheck,
  Clock3, FilePenLine, PanelRight, Search, SearchX, ShieldAlert, ShieldCheck, X,
} from 'lucide-react'
import {
  actionLabels, availableActions, categories, formatMoney, matchesStage, missingItems,
} from './model'
import type { StageFilter, Vendor, VendorAction } from './model'
import { Status } from './profile'
import { VendorMark } from './vendor-mark'

const stageCards: { key: StageFilter; label: string; icon: typeof Building2 }[] = [
  { key: 'all', label: 'Tất cả NCC', icon: Building2 },
  { key: 'pending', label: 'Chờ duyệt', icon: Clock3 },
  { key: 'draft', label: 'Đang hoàn thiện', icon: FilePenLine },
  { key: 'active', label: 'Đang giao dịch', icon: ClipboardCheck },
  { key: 'sourcing', label: 'Đang tìm nguồn', icon: Search },
]

export type SortKey = 'name' | 'code'

export function Lifecycle({ vendors, stage, onStage }: {
  vendors: Vendor[]
  stage: StageFilter
  onStage: (stage: StageFilter) => void
}) {
  return <div className="stage-grid lifecycle-grid" aria-label="Lọc vòng đời">
    {stageCards.map(({ key, label, icon: Icon }) => <button className={'stage-card stage-' + key} key={key} aria-pressed={stage === key} onClick={() => onStage(key)}>
      <span className="stage-icon"><Icon size={17} aria-hidden="true"/></span>
      <span className="stage-caption">{label}</span>
      <strong>{vendors.filter(vendor => matchesStage(vendor.stage, key)).length}</strong>
    </button>)}
  </div>
}

export function VendorTable({ vendors, selected, sort, total, expanded, onClear, onSort, onSelect, onOpen }: {
  vendors: Vendor[]
  selected: string | null
  sort: { key: SortKey; ascending: boolean }
  total: number
  expanded: boolean
  onClear: () => void
  onSort: (key: SortKey) => void
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}) {
  function sortHeader(key: SortKey, label: string) {
    const active = sort.key === key
    return <th scope="col" aria-sort={active ? sort.ascending ? 'ascending' : 'descending' : 'none'}>
      <button className="column-button" onClick={() => onSort(key)}>{label}
        {active ? (sort.ascending ? <ArrowUp size={12}/> : <ArrowDown size={12}/>) : <ArrowDownUp size={12} aria-hidden="true"/>}
      </button>
    </th>
  }

  return <>
    <div className="data-scroll" tabIndex={expanded ? 0 : undefined} role={expanded ? 'region' : undefined} aria-label={expanded ? 'Cuộn ngang để xem tất cả cột' : undefined}>
      <table className={'data-grid vendors-grid' + (expanded ? ' expanded-grid' : '')}>
        <thead><tr>
          {sortHeader('name', 'Nhà cung cấp')}
          <th scope="col">Trạng thái</th><th scope="col" className="col-category">Nhóm hàng</th>
          <th scope="col" className="col-checklist">Hồ sơ</th><th scope="col" className="col-risk">Rủi ro</th>
          {expanded && <>
            {sortHeader('code', 'Mã NCC')}
            <th scope="col">Mã POS</th><th scope="col">Mã số thuế</th><th scope="col">Phân khúc</th>
          </>}
          <th scope="col" className="col-preview"><span className="sr-only">Xem nhanh</span></th>
        </tr></thead>
        <tbody>{vendors.map(vendor => {
          const chosen = vendor.id === selected
          const missing = missingItems(vendor).length
          const risk = vendor.taxFlag ? 'Cờ thuế demo' : vendor.spend > vendor.capital ? 'Mua vượt vốn' : ''
          return <tr key={vendor.id} className={chosen ? 'selected-row' : undefined} onClick={() => onSelect(vendor.id)}>
            <td className="identity-cell">
              <div className="vendor-identity">
                <VendorMark name={vendor.name} category={vendor.category}/>
                <div>
                  <button className="record-title" onClick={event => {
                    event.stopPropagation()
                    onOpen(vendor.id)
                  }}>{vendor.name}</button>
                  <span className="record-code">{vendor.code}</span>
                </div>
              </div>
            </td>
            <td><Status stage={vendor.stage}/></td>
            <td className="col-category">{categories[vendor.category]}</td>
            <td className="col-checklist">{missing ? <span className="checklist-missing">Thiếu {missing} mục</span> : <span className="checklist-ready"><Check size={14} aria-hidden="true"/> Đầy đủ</span>}</td>
            <td className="col-risk">{risk ? <span className="risk-label" title={risk}><ShieldAlert size={14} aria-hidden="true"/><span>{risk}</span></span> : <span className="muted">—</span>}</td>
            {expanded && <>
              <td className="mono">{vendor.code}</td>
              <td className="mono">{vendor.posCode || '—'}</td>
              <td className="mono">{vendor.taxCode || '—'}</td>
              <td>{vendor.segment}</td>
            </>}
            <td className="col-preview"><button className="icon-only preview-button" aria-label={'Xem nhanh ' + vendor.name} title="Xem nhanh" aria-pressed={chosen} onClick={event => {
              event.stopPropagation()
              onSelect(vendor.id)
            }}><ChevronRight size={17}/></button></td>
          </tr>
        })}</tbody>
      </table>
    </div>
    {vendors.length ? <div className="grid-footer">Hiển thị <strong>{vendors.length}</strong> / <strong>{total}</strong> nhà cung cấp</div> :
      <div className="empty vendor-empty">
        <span className="empty-icon"><SearchX size={22} aria-hidden="true"/></span>
        <strong>Không tìm thấy nhà cung cấp</strong>
        <p>Thử từ khóa khác hoặc bỏ bộ lọc đang áp dụng.</p>
        <button className="button" onClick={onClear}>Xóa bộ lọc</button>
      </div>}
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
    <div className="fact-heading"><PanelRight size={17} aria-hidden="true"/><strong>Chi tiết nhà cung cấp</strong><button className="icon-only" aria-label="Đóng panel chi tiết" onClick={onClose}><X size={17}/></button></div>
    {!vendor ? <div className="fact-empty"><span className="empty-icon"><Building2 size={20}/></span><p>Chọn một dòng trong danh sách để xem thông tin.</p></div> : <>
      <div className="fact-section fact-identity">
        <VendorMark name={vendor.name} category={vendor.category} size="large"/>
        <h2>{vendor.name}</h2>
        <div className="fact-meta"><span className="mono meta">{vendor.code}</span><span>{categories[vendor.category]}</span></div>
        <Status stage={vendor.stage}/>
        <button className="button fact-open" onClick={onOpen}>Mở hồ sơ <ArrowUpRight size={15}/></button>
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
