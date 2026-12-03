import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownToLine, ArrowUpRight, Building2, ChevronRight, CircleCheck, Columns3, FlaskConical,
  Layers3, Menu, PanelLeftClose, PanelLeftOpen, PanelRight, Plus, Search, SlidersHorizontal, UserRound, X,
} from 'lucide-react'
import { demoVendors, loadVendors, vendorStorageKey } from './workspace/demo'
import {
  actionLabels, addHistory, categories, createVendor, demoDate, formatDate,
  matchesStage, missingItems, normalized, stages, transitionVendor, validationMessage,
} from './workspace/model'
import type { ProfileTab, StageFilter, Vendor, VendorAction } from './workspace/model'
import { captions, moduleFor, modules } from './workspace/navigation'
import type { Screen } from './workspace/navigation'
import { ModuleScreen } from './workspace/module-screen'
import { VendorProfile } from './workspace/profile'
import { FactBox, Lifecycle, VendorTable } from './workspace/vendor-list'
import type { SortKey } from './workspace/vendor-list'
import { exportVendors } from './workspace/csv'

const descriptions: Partial<Record<Screen, string>> = {
  vendors: 'Quản lý hồ sơ, tình trạng phê duyệt và rủi ro nhà cung cấp.',
  health: 'Điểm sức khỏe từ giao đúng hạn, chất lượng và tuân thủ.',
  tax: 'Cờ rủi ro trong danh sách mã số thuế mô phỏng.',
  expiry: 'Tài liệu quá hạn hoặc hết hạn trong 60 ngày kể từ kỳ dữ liệu mẫu.',
  rfq: 'Danh sách yêu cầu báo giá mẫu và tiến độ phản hồi.',
  prices: 'Bảng giá và điều kiện nguồn cung mẫu.',
  orders: 'Đơn mua hàng mẫu theo từng trạng thái xử lý.',
}

type Role = 'buyer' | 'reviewer'
const reviewerActions = new Set<VendorAction>(['approve', 'changes', 'stop', 'keep'])

function App() {
  const [vendors, setVendors] = useState(loadVendors)
  const [screen, setScreen] = useState<Screen>('vendors')
  const [navCollapsed, setNavCollapsed] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [flyoutId, setFlyoutId] = useState<string | null>(null)
  const [factOpen, setFactOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<StageFilter>('all')
  const [category, setCategory] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [showAllColumns, setShowAllColumns] = useState(false)
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: 'code', ascending: true })
  const [profile, setProfile] = useState<{ vendor: Vendor; isNew: boolean } | null>(null)
  const [tab, setTab] = useState<ProfileTab>('legal')
  const [choiceOpen, setChoiceOpen] = useState(false)
  const [role, setRole] = useState<Role>('buyer')
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null)

  const currentModule = moduleFor(screen)
  const flyout = modules.find(module => module.id === flyoutId)
  const search = normalized(query)
  const matching = vendors.filter(vendor => normalized([
    vendor.code, vendor.name, vendor.taxCode, vendor.posCode, categories[vendor.category], vendor.segment,
  ].join(' ')).includes(search) && (screen !== 'vendors' || !category || vendor.category === category))
  const visible = matching.filter(vendor => matchesStage(vendor.stage, stage))
    .sort((a, b) => a[sort.key].localeCompare(b[sort.key], 'vi', { numeric: true }) * (sort.ascending ? 1 : -1))
  const selected = visible.find(vendor => vendor.id === selectedId)
  const extraStage = ['prospective', 'inactive', 'rejected'].includes(stage) ? stage : ''
  const activeFilters = Number(Boolean(category)) + Number(Boolean(extraStage))
  const showTopSearch = !profile && !['vendors', 'overview', 'analytics', 'settings'].includes(screen)
  const profileId = profile?.vendor.id

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, profileId])

  useEffect(() => {
    function closeMenus(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setFlyoutId(null)
        setMobileMenu(false)
        setFiltersOpen(false)
      }
    }
    window.addEventListener('keydown', closeMenus)
    return () => window.removeEventListener('keydown', closeMenus)
  }, [])

  function changeScreen(next: Screen) {
    setScreen(next)
    setMobileMenu(false)
    setFlyoutId(null)
    setProfile(null)
    setQuery('')
    setFeedback(null)
  }

  function openVendor(id: string, nextTab: ProfileTab = 'legal') {
    const vendor = vendors.find(item => item.id === id)
    if (!vendor) return
    setSelectedId(id)
    setTab(nextTab)
    setProfile({ vendor, isNew: false })
    setFeedback(null)
  }

  function pickNew(type: 'candidate' | 'draft') {
    setProfile({ vendor: createVendor(type, vendors), isNew: true })
    setTab('legal')
    setChoiceOpen(false)
    setFeedback(null)
  }

  function persist(next: Vendor[], message: string) {
    try {
      localStorage.setItem(vendorStorageKey, JSON.stringify(next))
    } catch {
      setFeedback({ message: 'Không thể lưu trên trình duyệt. Hãy kiểm tra dung lượng hoặc quyền lưu trữ.', error: true })
      return false
    }
    setVendors(next)
    setFeedback({ message, error: false })
    return true
  }

  function saveProfile(vendor: Vendor) {
    const error = validationMessage(vendor, vendors)
    if (error) return error
    if (vendor.stage === 'pending' && missingItems(vendor).length) {
      return 'Hồ sơ đang chờ duyệt phải giữ đủ thông tin. Yêu cầu bổ sung để chuyển về trạng thái đang hoàn thiện.'
    }
    const isNew = profile?.isNew
    const updated = addHistory(vendor, isNew ? 'Tạo hồ sơ' : 'Cập nhật hồ sơ')
    const next = isNew ? [updated, ...vendors] : vendors.map(item => item.id === updated.id ? updated : item)
    if (persist(next, 'Đã lưu hồ sơ ' + vendor.code + '.')) {
      setProfile(null)
      setSelectedId(vendor.id)
      if (screen === 'vendors') setFactOpen(true)
      if (isNew) {
        setStage('all')
        setQuery('')
        setCategory('')
      }
    }
    return ''
  }

  function canAct(action: VendorAction) {
    return reviewerActions.has(action) ? role === 'reviewer' : role === 'buyer'
  }

  function runAction(vendor: Vendor, action: VendorAction) {
    if (!canAct(action)) return
    const current = vendors.find(item => item.id === vendor.id)
    if (!current) return
    const result = transitionVendor(current, action)
    if ('error' in result) {
      setFeedback({ message: result.error, error: true })
      return
    }
    const next = vendors.map(item => item.id === vendor.id ? result.vendor : item)
    if (persist(next, actionLabels[action] + ' · ' + vendor.code + ' · ' + stages[result.vendor.stage])) {
      if (profile) setProfile({ vendor: result.vendor, isNew: false })
      if (!matchesStage(result.vendor.stage, stage)) setStage('all')
    }
  }

  function resetDemo() {
    if (!window.confirm('Khôi phục dữ liệu mẫu? Các hồ sơ bạn đã sửa hoặc thêm trong phiên demo sẽ bị thay thế.')) return
    if (persist(demoVendors, 'Đã khôi phục dữ liệu mẫu.')) setSelectedId(null)
  }

  function clearFilters() {
    setCategory('')
    setStage('all')
    setQuery('')
  }

  return <div className="erp">
    <header className="erp-top">
      <button className="icon-only menu-mobile" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Mở điều hướng" aria-expanded={mobileMenu}><Menu size={20}/></button>
      <div className="brand-lockup">
        <span className="brand-symbol"><Layers3 size={20} strokeWidth={2.4} aria-hidden="true"/></span>
        <div className="brand-name"><strong>VendorFlow</strong><span>Mua hàng &amp; Nguồn cung</span></div>
      </div>
      {showTopSearch && <label className="top-search search-field"><Search size={17} aria-hidden="true"/><input type="search" aria-label="Tìm trong màn hình hiện tại"
        placeholder="Tìm trong màn hình hiện tại…" value={query} onChange={event => setQuery(event.target.value)}/></label>}
      <div className="top-tools">
        <span className="demo-tag"><FlaskConical size={14} aria-hidden="true"/> Dữ liệu demo</span>
        <label className="role-field"><UserRound size={15} aria-hidden="true"/><select aria-label="Vai trò demo" value={role} onChange={event => setRole(event.target.value as Role)}>
          <option value="buyer">Mua hàng</option><option value="reviewer">Duyệt hồ sơ</option>
        </select></label>
      </div>
    </header>
    <div className="erp-body">
      {mobileMenu && <button className="mobile-scrim" aria-label="Đóng điều hướng" onClick={() => setMobileMenu(false)}/>}
      <aside className={['nav-rail', navCollapsed ? 'collapsed' : '', mobileMenu ? 'mobile-open' : ''].join(' ')}>
        <div className="rail-head"><span>Không gian làm việc</span><button className="icon-only rail-toggle" aria-label={navCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'} onClick={() => { setNavCollapsed(!navCollapsed); setFlyoutId(null) }}>
          {navCollapsed ? <PanelLeftOpen size={16}/> : <PanelLeftClose size={16}/>}
        </button></div>
        <nav className="module-nav" aria-label="Phân hệ">
          {modules.map(({ id, label, icon: Icon, groups }, index) => {
            const expandable = Boolean(groups[0].title)
            const active = id === currentModule.id
            return <div key={id}>
              {([0, 2, 7].includes(index)) && <p className="rail-label">{index === 0 ? 'TRANG CHỦ' : index === 2 ? 'MUA HÀNG & NGUỒN CUNG' : 'NỀN TẢNG'}</p>}
              <button className={'module-link' + (active ? ' active' : '')} aria-label={label}
                aria-current={active && !expandable ? 'page' : undefined}
                aria-expanded={expandable ? flyoutId === id : undefined}
                title={navCollapsed ? label : undefined}
                onClick={() => expandable ? setFlyoutId(flyoutId === id ? null : id) : changeScreen(groups[0].items[0])}>
                <Icon size={17}/><span>{label}</span>{expandable && <ChevronRight size={14} className="module-chevron"/>}
              </button>
            </div>
          })}
        </nav>
        <div className="rail-footer"><span className="rail-footer-icon"><FlaskConical size={15} aria-hidden="true"/></span><div><strong>Kỳ dữ liệu demo</strong><span>{formatDate(demoDate)}</span></div></div>
      </aside>
      {flyout && <>
        <button className="fly-scrim" aria-label="Đóng menu" onClick={() => setFlyoutId(null)}/>
        <section className="module-flyout" aria-label={'Menu ' + flyout.label.toLowerCase()}>
          <header><span className="flyout-icon"><flyout.icon size={19} aria-hidden="true"/></span><h2>{flyout.label}</h2><button className="icon-only" aria-label="Đóng menu phân hệ" onClick={() => setFlyoutId(null)}><X size={18}/></button></header>
          <div className="fly-groups">{flyout.groups.map(group => <div key={group.title}>
            <h3>{group.title}</h3>
            {group.items.map(item => <button key={item} aria-current={item === screen ? 'page' : undefined} onClick={() => changeScreen(item)}>{captions[item]}<ChevronRight size={14}/></button>)}
          </div>)}</div>
        </section>
      </>}

      <main className="workspace">
        {feedback && <div className={'feedback' + (feedback.error ? ' error' : '')} role={feedback.error ? 'alert' : 'status'}>
          <span>{!feedback.error && <CircleCheck size={17} aria-hidden="true"/>}{feedback.message}</span><button className="icon-only" aria-label="Đóng thông báo" onClick={() => setFeedback(null)}><X size={16}/></button>
        </div>}
        {profile ? <VendorProfile key={profile.vendor.id + (profile.vendor.history[0]?.id ?? '')}
          initial={profile.vendor} isNew={profile.isNew} tab={tab} onTab={setTab}
          onSave={saveProfile} onClose={() => { setProfile(null); setFeedback(null) }}
          onAction={action => runAction(profile.vendor, action)} canAct={canAct}/>
          : <>
            <nav className="breadcrumb" aria-label="Đường dẫn"><span>Mua hàng &amp; Nguồn cung</span><ChevronRight size={13} aria-hidden="true"/><span aria-current="location">{currentModule.label}</span></nav>
            <div className={'page-heading' + (screen === 'vendors' ? ' supplier-heading' : '')}>
              <div className="heading-main">
                {screen === 'vendors' && <span className="heading-icon"><Building2 size={25} aria-hidden="true"/></span>}
                <div><h1>{captions[screen]}</h1>{descriptions[screen] && <p>{descriptions[screen]}</p>}</div>
              </div>
              {screen === 'vendors' && <button className="button primary add-vendor-button" onClick={() => setChoiceOpen(true)}><Plus size={17}/> Thêm NCC</button>}
            </div>
            {['vendors', 'health'].includes(screen) && <nav className="tabs" aria-label="Nhóm màn hình nhà cung cấp">
              <button aria-current={screen === 'vendors' ? 'page' : undefined} onClick={() => changeScreen('vendors')}>Hồ sơ &amp; vòng đời</button>
              <button aria-current={screen === 'health' ? 'page' : undefined} onClick={() => changeScreen('health')}>SRM – Sức khỏe NCC</button>
            </nav>}
            {screen === 'vendors' ? <>
              <Lifecycle vendors={matching} stage={stage} onStage={setStage}/>
              <section className="panel vendor-panel" aria-label="Bảng nhà cung cấp">
                <div className="table-toolbar">
                  <label className="search-field table-search"><Search size={17} aria-hidden="true"/>
                    <input type="search" aria-label="Tìm nhà cung cấp" placeholder="Tìm tên, mã NCC hoặc mã số thuế…" value={query} onChange={event => setQuery(event.target.value)}/>
                  </label>
                  <button className="button" aria-expanded={filtersOpen} aria-controls="vendor-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
                    <SlidersHorizontal size={16}/> Bộ lọc{activeFilters > 0 && <span className="filter-count">{activeFilters}</span>}
                  </button>
                  <div className="table-actions">
                    <button className="button column-toggle" title="Hiện mã NCC, mã POS, mã thuế và phân khúc" aria-label="Hiện đủ cột" aria-pressed={showAllColumns} onClick={() => setShowAllColumns(!showAllColumns)}>
                      <Columns3 size={16}/> <span>Cột</span>
                    </button>
                    <button className="button" aria-label="Xuất CSV" title="Xuất CSV" onClick={() => exportVendors(visible)} disabled={!visible.length}><ArrowDownToLine size={16}/> <span>Xuất CSV</span></button>
                    <button className="button detail-toggle" aria-label="Chi tiết" title="Mở panel chi tiết" aria-pressed={factOpen} onClick={() => setFactOpen(!factOpen)}><PanelRight size={16}/> <span>Chi tiết</span></button>
                  </div>
                </div>
                {filtersOpen && <div className="filter-bar" id="vendor-filters">
                  <label>Nhóm hàng<select value={category} onChange={event => setCategory(event.target.value)}>
                    <option value="">Tất cả nhóm</option>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select></label>
                  <label>Trạng thái khác<select value={extraStage} onChange={event => setStage((event.target.value || 'all') as StageFilter)}>
                    <option value="">Chọn trạng thái</option><option value="prospective">Đang đánh giá</option><option value="inactive">Tạm ngưng</option><option value="rejected">Đã loại</option>
                  </select></label>
                  <button className="button quiet" onClick={clearFilters}>Xóa bộ lọc</button>
                </div>}
                <VendorTable vendors={visible} selected={selected?.id ?? null} sort={sort}
                  total={vendors.length} expanded={showAllColumns} onClear={clearFilters}
                  onSort={key => setSort({ key, ascending: sort.key !== key || !sort.ascending })}
                  onSelect={id => { setSelectedId(id); setFactOpen(true); setFeedback(null) }} onOpen={openVendor}/>
              </section>
            </> : <ModuleScreen screen={screen} vendors={screen === 'audit' ? vendors : matching} query={query} onOpen={openVendor} onChange={changeScreen} onReset={resetDemo}/>}
          </>}
      </main>
      {screen === 'vendors' && !profile && factOpen && <>
        <button className="fact-scrim" aria-label="Đóng chi tiết nhà cung cấp" onClick={() => setFactOpen(false)}/>
        <FactBox vendor={selected} onClose={() => setFactOpen(false)}
          onOpen={() => { if (selected) openVendor(selected.id) }}
          onAction={action => { if (selected) runAction(selected, action) }} canAct={canAct}/>
      </>}
    </div>
    {choiceOpen && <CreateDialog onClose={() => setChoiceOpen(false)} onChoose={pickNew}/>}
  </div>
}

function CreateDialog({ onClose, onChoose }: { onClose: () => void; onChoose: (stage: 'candidate' | 'draft') => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="create-dialog" aria-labelledby="create-title" onCancel={event => {
    event.preventDefault()
    onClose()
  }}>
    <div className="dialog-head"><h2 id="create-title">Thêm nhà cung cấp</h2><button className="icon-only" aria-label="Đóng hộp thoại" onClick={onClose}><X size={18}/></button></div>
    <button className="choice" onClick={() => onChoose('candidate')}><span className="choice-icon"><Search size={19}/></span><span><strong>NCC tiềm năng</strong><small>Lưu để tìm nguồn và đánh giá trước khi mua hàng.</small></span><ArrowUpRight size={17}/></button>
    <button className="choice" onClick={() => onChoose('draft')}><span className="choice-icon"><Building2 size={19}/></span><span><strong>NCC mua hàng</strong><small>Hoàn thiện hồ sơ, gửi duyệt rồi đưa vào giao dịch.</small></span><ArrowUpRight size={17}/></button>
  </dialog>
}

export default App
