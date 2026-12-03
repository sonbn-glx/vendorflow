import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, CircleAlert, ClipboardCheck,
  CreditCard, FileText, History, Plus, Save, Trash2, Truck,
} from 'lucide-react'
import { actionLabels, availableActions, categories, documentKinds, formatDate, missingItems, profileTabs, stages } from './model'
import type { Contact, DocumentRecord, ProfileTab, Vendor, VendorAction } from './model'
import type { SupplierCategory } from '../types'
import { VendorMark } from './vendor-mark'

const tabIcons = { legal: FileText, contacts: Truck, finance: CreditCard, assessment: ClipboardCheck, history: History }

export function Status({ stage }: { stage: Vendor['stage'] }) {
  return <span className={'status status-' + stage}>{stages[stage]}</span>
}

export function VendorProfile({ initial, isNew, tab, onTab, onClose, onSave, onAction, canAct }: {
  initial: Vendor
  isNew: boolean
  tab: ProfileTab
  onTab: (tab: ProfileTab) => void
  onClose: () => void
  onSave: (vendor: Vendor) => string
  onAction: (action: VendorAction) => void
  canAct: (action: VendorAction) => boolean
}) {
  const [vendor, setVendor] = useState(initial)
  const [error, setError] = useState('')
  const [docKind, setDocKind] = useState<DocumentRecord['kind']>('Đăng ký doanh nghiệp')
  const [docExpires, setDocExpires] = useState('')
  const missing = missingItems(vendor)

  function update<K extends keyof Vendor>(key: K, value: Vendor[K]) {
    setVendor(current => ({ ...current, [key]: value }))
    setError('')
  }

  function updateContact(index: number, patch: Partial<Contact>) {
    update('contacts', vendor.contacts.map((contact, i) => i === index ? { ...contact, ...patch } : contact))
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(onSave({
      ...vendor,
      name: vendor.name.trim(),
      taxCode: vendor.taxCode.trim(),
      contacts: vendor.contacts.map(contact => ({ ...contact, email: contact.email.trim() })),
    }))
  }

  function addDocument() {
    update('documents', [...vendor.documents, {
      id: crypto.randomUUID(), kind: docKind, name: 'tai-lieu-demo-' + (vendor.documents.length + 1) + '.pdf',
      expires: docExpires,
    }])
    setDocExpires('')
  }

  return <>
    <nav className="breadcrumb" aria-label="Điều hướng hồ sơ">
      <button onClick={onClose}><ArrowLeft size={14} aria-hidden="true"/> Quay lại</button><ChevronRight size={14} aria-hidden="true"/>
      <span>{isNew ? 'Tạo nhà cung cấp' : initial.code}</span>
    </nav>
    <form className="profile-form" onSubmit={save}>
      <div className="page-heading profile-heading">
        <div className="heading-main">
          <VendorMark name={initial.name} category={initial.category} size="large"/>
          <div>
            <h1>{isNew ? 'Thêm nhà cung cấp' : initial.name}</h1>
            <div className="profile-meta"><span className="mono meta">{initial.code}</span><Status stage={vendor.stage}/></div>
          </div>
        </div>
        <div className="page-actions">
          {!isNew && availableActions(initial).map(action => <button type="button" className="button" key={action}
            disabled={vendor !== initial || !canAct(action)}
            title={vendor !== initial ? 'Lưu hồ sơ trước khi đổi trạng thái' : !canAct(action) ? 'Chọn đúng vai trò demo ở thanh trên' : undefined}
            onClick={() => onAction(action)}>{actionLabels[action]}</button>)}
          <button type="submit" className="button primary"><Save size={16}/> Lưu hồ sơ</button>
        </div>
      </div>
      {error && <p className="feedback error" role="alert">{error}</p>}
      {missing.length ? <details className="profile-check needs-info">
        <summary><CircleAlert size={17} aria-hidden="true"/><strong>Cần bổ sung {missing.length} mục trước khi duyệt</strong><ChevronDown size={16} className="check-chevron" aria-hidden="true"/></summary>
        <ul>{missing.map(field => <li key={field}>{field}</li>)}</ul>
      </details> : <div className="profile-check ready"><CheckCircle2 size={17} aria-hidden="true"/><strong>Đủ thông tin để duyệt</strong></div>}
      <nav className="tabs" aria-label="Nhóm thông tin hồ sơ">
        {(Object.keys(profileTabs) as ProfileTab[]).map(key => {
          const Icon = tabIcons[key]
          return <button type="button" key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => onTab(key)}><Icon size={16} aria-hidden="true"/>{profileTabs[key]}</button>
        })}
      </nav>

      {tab === 'legal' && <>
        <section className="panel form-panel">
          <h2><FileText size={17}/> Thông tin pháp lý</h2>
          <div className="field-grid">
            <label>Tên nhà cung cấp <span className="required">*</span><input value={vendor.name} onChange={event => update('name', event.target.value)}/></label>
            <label>Mã số thuế (demo)<input value={vendor.taxCode} placeholder="DEMO-TAX-…" onChange={event => update('taxCode', event.target.value)}/></label>
            <label>Mã NCC<input value={vendor.code} readOnly/></label>
            <label>Mã POS<input value={vendor.posCode} onChange={event => update('posCode', event.target.value)}/></label>
            <label>Tên trên POS<input value={vendor.posName} onChange={event => update('posName', event.target.value)}/></label>
            <label>Nhóm hàng<select value={vendor.category} onChange={event => update('category', event.target.value as SupplierCategory)}>
              {Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label>Loại NCC<select value={vendor.kind} onChange={event => update('kind', event.target.value as Vendor['kind'])}>
              <option>Hàng hóa</option><option>Dịch vụ</option>
            </select></label>
            <label>Phân khúc<select value={vendor.segment} onChange={event => update('segment', event.target.value as Vendor['segment'])}>
              <option>Hàng hóa &amp; vận hành</option><option>Truyền thông &amp; công nghệ</option>
            </select></label>
            <label>Số đăng ký doanh nghiệp<input value={vendor.registration} onChange={event => update('registration', event.target.value)}/></label>
            <label>Người đại diện<input value={vendor.representative} onChange={event => update('representative', event.target.value)}/></label>
            <label className="wide">Địa chỉ<input value={vendor.location} onChange={event => update('location', event.target.value)}/></label>
          </div>
        </section>
        <section className="panel form-panel">
          <h2><FileText size={17}/> Hồ sơ đính kèm</h2>
          <p>Chỉ tạo thông tin tài liệu mẫu trong trình duyệt.</p>
          <div className="data-scroll"><table className="data-grid"><thead><tr><th>Loại</th><th>Tên tài liệu mẫu</th><th>Ngày hết hạn</th><th>Thao tác</th></tr></thead>
            <tbody>{vendor.documents.map(doc => <tr key={doc.id}><td>{doc.kind}</td><td>{doc.name}</td><td>{formatDate(doc.expires)}</td>
              <td><button type="button" className="icon-only" aria-label={'Xóa ' + doc.name} onClick={() => update('documents', vendor.documents.filter(item => item.id !== doc.id))}><Trash2 size={15}/></button></td></tr>)}</tbody>
          </table></div>
          {vendor.documents.length === 0 && <p>Chưa có tài liệu.</p>}
          <div className="inline-fields">
            <label>Loại tài liệu<select value={docKind} onChange={event => setDocKind(event.target.value as DocumentRecord['kind'])}>{documentKinds.map(kind => <option key={kind}>{kind}</option>)}</select></label>
            <label>Hết hạn ngày<input type="date" value={docExpires} onChange={event => setDocExpires(event.target.value)}/></label>
            <button type="button" className="button" onClick={addDocument}><Plus size={15}/> Thêm tài liệu mẫu</button>
          </div>
        </section>
      </>}
      {tab === 'contacts' && <>
        <section className="panel form-panel">
          <h2>Người liên hệ</h2>
          {vendor.contacts.length === 0 && <p>Chưa có người liên hệ.</p>}
          {vendor.contacts.map((contact, index) => <div className="contact-fields" key={index}>
            <label>Tên liên hệ<input value={contact.name} onChange={event => updateContact(index, { name: event.target.value })}/></label>
            <label>Email liên hệ<input type="email" value={contact.email} placeholder="contact@example.com" onChange={event => updateContact(index, { email: event.target.value })}/></label>
            <label>Điện thoại<input type="tel" value={contact.phone} onChange={event => updateContact(index, { phone: event.target.value })}/></label>
            <label className="checkbox-field"><input type="checkbox" checked={contact.receivesPo} onChange={event => updateContact(index, { receivesPo: event.target.checked })}/> Nhận PO</label>
            <button type="button" className="icon-only" aria-label={'Xóa liên hệ ' + (index + 1)} onClick={() => update('contacts', vendor.contacts.filter((_, i) => i !== index))}><Trash2 size={16}/></button>
          </div>)}
          <button type="button" className="button" onClick={() => update('contacts', [...vendor.contacts, { name: '', email: '', phone: '', receivesPo: false }])}><Plus size={15}/> Thêm liên hệ</button>
        </section>
        <section className="panel form-panel"><h2>Điều kiện giao hàng</h2>
          <label>Địa điểm và khung giờ giao<textarea rows={3} value={vendor.delivery} onChange={event => update('delivery', event.target.value)}/></label>
        </section>
      </>}
      {tab === 'finance' && <section className="panel form-panel">
        <h2>Thông tin thanh toán</h2>
        <div className="field-grid">
          <label>Điều khoản thanh toán<select value={vendor.payment} onChange={event => update('payment', event.target.value)}>
            {['NET15', 'NET30', 'NET45', 'NET60'].map(term => <option key={term}>{term}</option>)}
          </select></label>
          <label>Tiền tệ<input readOnly value="VND"/></label>
          <label>Vốn điều lệ (₫)<input type="number" min="0" value={vendor.capital} onChange={event => update('capital', Math.max(0, Number(event.target.value)))}/></label>
          <label>Tổng mua từ đầu năm (₫)<input type="number" min="0" value={vendor.spend} onChange={event => update('spend', Math.max(0, Number(event.target.value)))}/></label>
        </div>
      </section>}
      {tab === 'assessment' && <section className="panel form-panel">
        <h2>Đánh giá nhà cung cấp &amp; đấu thầu</h2>
        <div className="field-grid">
          <label>Mã đánh giá NCC (SA)<input value={vendor.assessment} onChange={event => update('assessment', event.target.value)}/></label>
          <label>Kết quả đánh giá thầu (TE)<input value={vendor.tender} onChange={event => update('tender', event.target.value)}/></label>
          <label>Giao đúng hạn (%)<input type="number" min="0" max="100" value={vendor.deliveryScore} onChange={event => update('deliveryScore', Math.min(100, Math.max(0, Number(event.target.value))))}/></label>
          <label>Chất lượng (%)<input type="number" min="0" max="100" value={vendor.quality} onChange={event => update('quality', Math.min(100, Math.max(0, Number(event.target.value))))}/></label>
          <label>Tuân thủ (%)<input type="number" min="0" max="100" value={vendor.compliance} onChange={event => update('compliance', Math.min(100, Math.max(0, Number(event.target.value))))}/></label>
          <label className="checkbox-field"><input type="checkbox" checked={vendor.taxFlag} onChange={event => update('taxFlag', event.target.checked)}/> Gắn cờ rủi ro thuế demo</label>
        </div>
      </section>}
      {tab === 'history' && <section className="panel form-panel">
        <h2>Nhật ký hồ sơ</h2>
        {vendor.history.length ? <ul className="history">{vendor.history.map(event => <li key={event.id}><time>{formatDate(event.date)}</time><strong>{event.action}</strong><span>{event.note || '—'}</span></li>)}</ul> : <p>Nhật ký sẽ xuất hiện sau khi lưu hồ sơ.</p>}
      </section>}
    </form>
  </>
}
