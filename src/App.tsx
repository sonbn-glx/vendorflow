import { useState } from 'react'
import {
  Activity, AlertTriangle, ArrowRight, BarChart3, Bell, Building2, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleDollarSign, ClipboardCheck,
  Cloud, Command, Download, FileCheck2, Filter, Gauge, HelpCircle, LayoutDashboard,
  Menu, Moon, MoreHorizontal, PackageCheck, Plus, RefreshCw, Search, Settings,
  ShieldCheck, SlidersHorizontal, Sparkles, Sun, Truck, UserRound, X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis,
} from 'recharts'
import { activities, categorySpend, rfqs, spendTrend, suppliers as seedSuppliers } from './data/demo'
import { date, money } from './lib/format'
import { daysUntil } from './lib/risk'
import type { PageKey, RiskLevel, Supplier, SupplierCategory } from './types'

const navItems: { key: PageKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key:'dashboard', label:'Overview', icon:LayoutDashboard },
  { key:'suppliers', label:'Suppliers', icon:Building2 },
  { key:'sourcing', label:'Sourcing', icon:Zap },
  { key:'compliance', label:'Risk & compliance', icon:ShieldCheck },
  { key:'analytics', label:'Analytics', icon:BarChart3 },
]

const pageMeta: Record<PageKey, { eyebrow: string; title: string; sub: string }> = {
  dashboard:{ eyebrow:'Thursday · 03 December', title:'Good afternoon, Sơn', sub:"Here’s what needs your attention across procurement today." },
  suppliers:{ eyebrow:'Supplier master data', title:'Supplier network', sub:'Find, evaluate and manage every supplier relationship.' },
  sourcing:{ eyebrow:'Source-to-contract', title:'Sourcing workspace', sub:'Move opportunities from brief to award with a clear audit trail.' },
  compliance:{ eyebrow:'Third-party assurance', title:'Risk & compliance', sub:'Stay ahead of expiring documents, weak performance and exposure.' },
  analytics:{ eyebrow:'Procurement intelligence', title:'Performance analytics', sub:'See where spend goes and where the next savings opportunity lives.' },
  settings:{ eyebrow:'Workspace', title:'Settings', sub:'Configure the demo workspace and data preferences.' },
}

function loadSuppliers() {
  try {
    const saved = localStorage.getItem('vendorflow_suppliers')
    return saved ? JSON.parse(saved) as Supplier[] : seedSuppliers
  } catch { return seedSuppliers }
}

function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  const [supplierList, setSupplierList] = useState<Supplier[]>(loadSuppliers)
  const [selected, setSelected] = useState<Supplier | null>(null)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<'light'|'dark'>('light')
  const [navOpen, setNavOpen] = useState(false)
  const [noticesOpen, setNoticesOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [toast, setToast] = useState('')
  const meta = pageMeta[page]

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const changePage = (next: PageKey) => {
    setPage(next); setNavOpen(false); setQuery('')
  }

  const persistSuppliers = (next: Supplier[]) => {
    setSupplierList(next)
    localStorage.setItem('vendorflow_suppliers', JSON.stringify(next))
  }

  const exportCsv = () => {
    const rows = [['Code','Supplier','Category','Location','Status','Risk','Score','Annual spend'], ...supplierList.map(s => [s.code,s.name,s.category,s.location,s.status,s.risk,String(s.score),String(s.spend)])]
    const blob = new Blob([rows.map(row => row.map(v => `"${v.replaceAll('"','""')}"`).join(',')).join('\n')], { type:'text/csv;charset=utf-8' })
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(blob); anchor.download = 'vendorflow-suppliers.csv'; anchor.click()
    URL.revokeObjectURL(anchor.href); notify('Supplier data exported')
  }

  return (
    <div className="app" data-theme={theme}>
      <Sidebar page={page} onChange={changePage} open={navOpen} onClose={() => setNavOpen(false)} />
      <main className="main-shell">
        <header className="topbar">
          <button className="icon-button menu-button" aria-label="Open navigation" onClick={() => setNavOpen(true)}><Menu size={19}/></button>
          <div className="global-search">
            <Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} onFocus={() => page !== 'suppliers' && setPage('suppliers')} placeholder="Search suppliers, RFQs, documents…" aria-label="Global search"/>
            <span><Command size={12}/> K</span>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Toggle color theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
            <div className="relative">
              <button className="icon-button bell" aria-label="Notifications" onClick={() => setNoticesOpen(!noticesOpen)}><Bell size={18}/><i/></button>
              {noticesOpen && <NotificationPanel onClose={() => setNoticesOpen(false)} />}
            </div>
            <div className="profile"><div className="avatar">SN</div><div><strong>Sơn Nguyễn</strong><small>Procurement lead</small></div><ChevronDown size={15}/></div>
          </div>
        </header>

        <div className="page-wrap">
          <section className="page-heading">
            <div><span className="eyebrow">{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.sub}</p></div>
            <div className="heading-actions">
              {page === 'suppliers' && <button className="secondary-button" onClick={exportCsv}><Download size={16}/> Export</button>}
              {page !== 'settings' && <button className="primary-button" onClick={() => setAddOpen(true)}><Plus size={17}/> Add supplier</button>}
            </div>
          </section>

          {page === 'dashboard' && <Dashboard suppliers={supplierList} onSelect={setSelected} onPage={changePage}/>} 
          {page === 'suppliers' && <SuppliersPage suppliers={supplierList} query={query} setQuery={setQuery} onSelect={setSelected}/>} 
          {page === 'sourcing' && <SourcingPage notify={notify}/>} 
          {page === 'compliance' && <CompliancePage suppliers={supplierList} onSelect={setSelected}/>} 
          {page === 'analytics' && <AnalyticsPage suppliers={supplierList}/>} 
          {page === 'settings' && <SettingsPage onReset={() => { persistSuppliers(seedSuppliers); notify('Demo data restored') }} />}
        </div>
      </main>

      {selected && <SupplierDrawer supplier={selected} onClose={() => setSelected(null)} notify={notify}/>} 
      {addOpen && <AddSupplierModal onClose={() => setAddOpen(false)} onAdd={(supplier) => { persistSuppliers([supplier, ...supplierList]); setAddOpen(false); notify(`${supplier.name} added to onboarding`) }}/>} 
      {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    </div>
  )
}

function Sidebar({ page, onChange, open, onClose }: { page:PageKey; onChange:(p:PageKey)=>void; open:boolean; onClose:()=>void }) {
  return <>
    {open && <button className="nav-scrim" aria-label="Close navigation" onClick={onClose}/>} 
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><span>V</span></div><div><strong>VendorFlow</strong><small>Procurement OS</small></div><button className="nav-close" onClick={onClose}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-mark">AF</div><div><small>Workspace</small><strong>Atlas Foods</strong></div><ChevronDown size={15}/></div>
      <nav>
        <span className="nav-label">Workspace</span>
        {navItems.map(({key,label,icon:Icon}) => <button key={key} className={page === key ? 'active' : ''} onClick={() => onChange(key)}><Icon size={18}/><span>{label}</span>{key === 'compliance' && <b className="nav-count">3</b>}</button>)}
        <span className="nav-label second">Manage</span>
        <button className={page === 'settings' ? 'active' : ''} onClick={() => onChange('settings')}><Settings size={18}/><span>Settings</span></button>
      </nav>
      <div className="sidebar-upgrade"><Sparkles size={18}/><strong>Portfolio demo</strong><p>All companies and records are fictional.</p><button onClick={() => onChange('settings')}>About this project <ArrowRight size={14}/></button></div>
      <div className="sidebar-help"><HelpCircle size={17}/><span>Help & documentation</span></div>
    </aside>
  </>
}

function Dashboard({ suppliers, onSelect, onPage }: { suppliers:Supplier[]; onSelect:(s:Supplier)=>void; onPage:(p:PageKey)=>void }) {
  const totalSpend = suppliers.reduce((sum,s) => sum + s.spend, 0)
  const active = suppliers.filter(s => s.status === 'Active').length
  const attention = suppliers.filter(s => s.risk !== 'Low').length
  return <div className="content-stack">
    <section className="metric-grid">
      <Metric icon={Building2} tone="violet" label="Active suppliers" value={String(active)} delta="+2 this month" trend="up"/>
      <Metric icon={CircleDollarSign} tone="cyan" label="Managed spend" value={money(totalSpend)} delta="68% under contract" trend="neutral"/>
      <Metric icon={Gauge} tone="green" label="Avg. performance" value={`${Math.round(suppliers.reduce((a,s)=>a+s.score,0)/suppliers.length)}%`} delta="+3.2% vs last quarter" trend="up"/>
      <Metric icon={AlertTriangle} tone="amber" label="Needs attention" value={String(attention)} delta="1 high-risk supplier" trend="down"/>
    </section>

    <section className="dashboard-grid charts-row">
      <article className="panel span-2">
        <PanelHead title="Spend & negotiated savings" subtitle="Last 6 months · billion VND"><button className="select-button">6 months <ChevronDown size={14}/></button></PanelHead>
        <div className="chart chart-large"><ResponsiveContainer width="100%" height="100%"><AreaChart data={spendTrend} margin={{top:8,right:6,left:-20,bottom:0}}><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#626cf1" stopOpacity={.28}/><stop offset="100%" stopColor="#626cf1" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} tickFormatter={v=>`${v}B`}/><ChartTooltip content={<SpendTooltip/>}/><Area type="monotone" dataKey="spend" stroke="#626cf1" strokeWidth={2.5} fill="url(#spendFill)"/><Line type="monotone" dataKey="saving" stroke="#14b8a6" strokeWidth={2}/></AreaChart></ResponsiveContainer></div>
        <div className="chart-legend"><span><i className="legend-dot violet"/>Spend</span><span><i className="legend-dot green"/>Savings</span></div>
      </article>
      <article className="panel">
        <PanelHead title="Spend by category" subtitle="Current annual run rate"><button className="icon-ghost"><MoreHorizontal size={18}/></button></PanelHead>
        <div className="donut-wrap"><div className="donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categorySpend} dataKey="value" innerRadius={56} outerRadius={78} paddingAngle={3} stroke="none">{categorySpend.map(item=><Cell key={item.name} fill={item.color}/>)}</Pie><ChartTooltip formatter={(v)=>`${v}B VND`}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>17.3B</strong><small>Total spend</small></div></div><div className="category-list">{categorySpend.map(item=><div key={item.name}><span><i style={{background:item.color}}/>{item.name}</span><strong>{item.value}B</strong></div>)}</div></div>
      </article>
    </section>

    <section className="dashboard-grid lower-row">
      <article className="panel span-2 table-panel">
        <PanelHead title="Supplier pulse" subtitle="Highest-priority relationships"><button className="text-button" onClick={() => onPage('suppliers')}>View all <ArrowRight size={14}/></button></PanelHead>
        <SupplierTable suppliers={suppliers.slice(0,5)} onSelect={onSelect} compact/>
      </article>
      <article className="panel activity-panel">
        <PanelHead title="Recent activity" subtitle="Across your workspace"><button className="icon-ghost"><MoreHorizontal size={18}/></button></PanelHead>
        <div className="activity-list">{activities.map((item,i)=><div className="activity-item" key={item.title}><div className={`activity-icon ${item.tone}`}>{i===0?<FileCheck2 size={15}/>:i===1?<Building2 size={15}/>:i===2?<AlertTriangle size={15}/>:<Zap size={15}/>}</div><div><strong>{item.title}</strong><p>{item.detail}</p><small>{item.time} ago</small></div></div>)}</div>
      </article>
    </section>
  </div>
}

function SuppliersPage({ suppliers, query, setQuery, onSelect }: { suppliers:Supplier[]; query:string; setQuery:(v:string)=>void; onSelect:(s:Supplier)=>void }) {
  const [risk, setRisk] = useState<'All'|RiskLevel>('All')
  const filtered = suppliers.filter(s => `${s.name} ${s.code} ${s.category} ${s.location}`.toLowerCase().includes(query.toLowerCase()) && (risk === 'All' || s.risk === risk))
  return <div className="content-stack">
    <section className="stat-strip">
      <div><span>Total suppliers</span><strong>{suppliers.length}</strong><small>Across 5 categories</small></div>
      <div><span>In onboarding</span><strong>{suppliers.filter(s=>s.status==='Onboarding').length}</strong><small>2 actions pending</small></div>
      <div><span>Contracts expiring</span><strong>{suppliers.filter(s=>daysUntil(s.contractEnd)<60).length}</strong><small>Within 60 days</small></div>
      <div><span>Average score</span><strong>{Math.round(suppliers.reduce((a,s)=>a+s.score,0)/suppliers.length)}%</strong><small>Healthy portfolio</small></div>
    </section>
    <article className="panel table-panel suppliers-panel">
      <div className="table-tools"><div className="local-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search supplier network…"/></div><div className="segmented">{(['All','Low','Medium','High'] as const).map(item=><button key={item} className={risk===item?'active':''} onClick={()=>setRisk(item)}>{item}{item!=='All'&&' risk'}</button>)}</div><button className="filter-button"><SlidersHorizontal size={16}/> More filters</button></div>
      <SupplierTable suppliers={filtered} onSelect={onSelect}/>
      <div className="table-footer"><span>Showing {filtered.length} of {suppliers.length} suppliers</span><div><button disabled>Previous</button><button disabled>Next</button></div></div>
    </article>
  </div>
}

function SourcingPage({ notify }: { notify:(s:string)=>void }) {
  return <div className="content-stack">
    <section className="pipeline">{['Draft','Open','Evaluation','Awarded'].map((stage,index)=><div key={stage}><span>{stage}</span><strong>{rfqs.filter(r=>r.status===stage).length}</strong><i style={{width:`${[34,62,78,100][index]}%`}}/></div>)}</section>
    <article className="panel sourcing-panel">
      <PanelHead title="Active sourcing events" subtitle="Competitive events and decision status"><button className="primary-button small" onClick={()=>notify('RFQ draft created')}><Plus size={15}/> Create RFQ</button></PanelHead>
      <div className="rfq-grid">{rfqs.map(rfq=><article className="rfq-card" key={rfq.id}><div className="rfq-top"><StatusBadge value={rfq.status}/><button className="icon-ghost"><MoreHorizontal size={18}/></button></div><span className="rfq-id">{rfq.id}</span><h3>{rfq.title}</h3><p>{rfq.category}</p><div className="response-meter"><div><span>Responses</span><strong>{rfq.responses}/{rfq.invited}</strong></div><i><b style={{width:`${rfq.responses/rfq.invited*100}%`}}/></i></div><div className="rfq-meta"><span><CalendarDays size={14}/>{date(rfq.due)}</span><strong>{money(rfq.budget)}</strong></div><button className="rfq-action" onClick={()=>notify(`Opened ${rfq.id}`)}>Open workspace <ArrowRight size={14}/></button></article>)}</div>
    </article>
    <section className="insight-banner"><div className="insight-icon"><Sparkles size={21}/></div><div><span className="eyebrow">Opportunity insight</span><h3>Consolidating packaging demand could unlock 8–12% savings.</h3><p>Three business units plan similar purchases in the next 90 days.</p></div><button onClick={()=>notify('Opportunity added to sourcing pipeline')}>Create opportunity <ArrowRight size={15}/></button></section>
  </div>
}

function CompliancePage({ suppliers, onSelect }: { suppliers:Supplier[]; onSelect:(s:Supplier)=>void }) {
  const high = suppliers.filter(s=>s.risk==='High')
  const medium = suppliers.filter(s=>s.risk==='Medium')
  return <div className="content-stack">
    <section className="risk-hero">
      <div className="risk-score"><div className="score-ring"><strong>84</strong><span>/100</span></div><div><span className="eyebrow">Portfolio health</span><h2>Good, with 3 actions due</h2><p>Your overall risk posture improved 4 points this quarter.</p></div></div>
      <div className="risk-breakdown"><div><i className="low"/><span>Low risk</span><strong>{suppliers.filter(s=>s.risk==='Low').length}</strong></div><div><i className="medium"/><span>Medium risk</span><strong>{medium.length}</strong></div><div><i className="high"/><span>High risk</span><strong>{high.length}</strong></div></div>
    </section>
    <section className="dashboard-grid compliance-grid">
      <article className="panel span-2 table-panel"><PanelHead title="Action queue" subtitle="Prioritized by business impact"><button className="filter-button"><Filter size={15}/> Filter</button></PanelHead><div className="action-list">{[...high,...medium].map((s,index)=><button key={s.id} onClick={()=>onSelect(s)}><div className={`priority ${s.risk.toLowerCase()}`}>{index+1}</div><div><strong>{s.name}</strong><p>{s.risk==='High'?'Delivery SLA below threshold':'Compliance evidence needs review'}</p></div><StatusBadge value={s.risk}/><span className="owner-chip">{s.owner.split(' ').slice(-1)[0]}</span><ChevronRight size={16}/></button>)}</div></article>
      <article className="panel"><PanelHead title="Control coverage" subtitle="Required evidence status"/><div className="control-list">{[['Business registration',100],['Tax verification',100],['Quality certification',88],['ESG questionnaire',63],['Data protection',75]].map(([label,value])=><div key={label as string}><div><span>{label}</span><strong>{value}%</strong></div><i><b style={{width:`${value}%`}}/></i></div>)}</div></article>
    </section>
    <article className="panel expiry-panel"><PanelHead title="Upcoming contract milestones" subtitle="Next 90 days"/><div className="expiry-list">{suppliers.slice().sort((a,b)=>a.contractEnd.localeCompare(b.contractEnd)).slice(0,4).map(s=><button key={s.id} onClick={()=>onSelect(s)}><CalendarDays size={17}/><div><strong>{s.name}</strong><span>{s.category}</span></div><span>{date(s.contractEnd)}</span><b>{daysUntil(s.contractEnd)} days</b></button>)}</div></article>
  </div>
}

function AnalyticsPage({ suppliers }: { suppliers:Supplier[] }) {
  const scoreData = suppliers.map(s=>({name:s.initials, score:s.score, delivery:s.onTimeDelivery||null}))
  return <div className="content-stack">
    <section className="metric-grid analytics-metrics"><Metric icon={CircleDollarSign} tone="violet" label="Addressable spend" value="17.3B ₫" delta="+9.4% year over year" trend="up"/><Metric icon={Sparkles} tone="green" label="Savings realized" value="1.8B ₫" delta="72% of annual target" trend="up"/><Metric icon={PackageCheck} tone="cyan" label="Spend under contract" value="68%" delta="Goal: 80%" trend="neutral"/><Metric icon={Truck} tone="amber" label="On-time delivery" value="87%" delta="2 points below goal" trend="down"/></section>
    <section className="dashboard-grid analytics-grid">
      <article className="panel span-2"><PanelHead title="Supplier performance benchmark" subtitle="Composite score and on-time delivery"/><div className="chart analytics-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={scoreData} margin={{top:10,right:10,left:-15,bottom:0}}><CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--chart-grid)"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis domain={[0,100]} axisLine={false} tickLine={false}/><ChartTooltip/><Bar dataKey="score" fill="#626cf1" radius={[6,6,0,0]}/><Bar dataKey="delivery" fill="#5eead4" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></article>
      <article className="panel"><PanelHead title="Savings pipeline" subtitle="By initiative stage"/><div className="funnel"><div style={{width:'100%'}}><span>Identified</span><strong>2.4B ₫</strong></div><div style={{width:'83%'}}><span>Validated</span><strong>1.9B ₫</strong></div><div style={{width:'65%'}}><span>Negotiating</span><strong>1.3B ₫</strong></div><div style={{width:'46%'}}><span>Realized</span><strong>0.9B ₫</strong></div></div></article>
    </section>
    <article className="panel"><PanelHead title="What the data says" subtitle="Auto-generated portfolio observations"/><div className="insight-cards"><div><TrendingIcon tone="violet"/><span>Concentration</span><strong>Top 3 suppliers represent 63% of spend.</strong><p>Consider a dual-source strategy for packaging and ingredients.</p></div><div><TrendingIcon tone="green"/><span>Performance</span><strong>Preferred suppliers outperform the network by 11 points.</strong><p>Extend the preferred program to the Technology category.</p></div><div><TrendingIcon tone="amber"/><span>Exposure</span><strong>1.96B ₫ is tied to a high-risk logistics partner.</strong><p>Launch a corrective action plan before the next renewal.</p></div></div></article>
  </div>
}

function SettingsPage({ onReset }: { onReset:()=>void }) {
  return <div className="settings-grid">
    <aside className="settings-nav"><button className="active"><Building2 size={16}/> Workspace</button><button><UserRound size={16}/> Profile</button><button><Bell size={16}/> Notifications</button><button><ShieldCheck size={16}/> Security</button></aside>
    <article className="panel settings-card"><div className="settings-title"><div><h2>Demo workspace</h2><p>Portfolio-safe configuration for the public showcase.</p></div><span className="demo-chip"><Cloud size={14}/> Local demo</span></div><div className="settings-section"><label>Workspace name</label><input value="Atlas Foods" readOnly/><small>A fictional company created for this demonstration.</small></div><div className="settings-section two"><div><label>Currency</label><select defaultValue="VND"><option>VND — Vietnamese đồng</option></select></div><div><label>Locale</label><select defaultValue="en"><option>English (Vietnam)</option><option>Tiếng Việt</option></select></div></div><div className="settings-section"><label>Data mode</label><div className="mode-card active"><div><Check size={16}/></div><span><strong>Local demo data</strong><small>Works instantly. Changes stay in this browser.</small></span></div><div className="mode-card disabled"><div><Cloud size={16}/></div><span><strong>Supabase workspace</strong><small>Architecture-ready · connection disabled in public demo.</small></span></div></div><div className="settings-footer"><button className="danger-button" onClick={onReset}><RefreshCw size={15}/> Reset demo data</button><button className="primary-button">Save preferences</button></div></article>
    <article className="panel about-card"><div className="about-icon">VF</div><h3>VendorFlow v1.0</h3><p>Designed and engineered as a procurement portfolio project. All records are fictional.</p><div><span>React + TypeScript</span><span>Vite</span><span>Recharts</span><span>Vitest</span></div><a href="https://github.com" target="_blank" rel="noreferrer">View source <ArrowRight size={14}/></a></article>
  </div>
}

function SupplierTable({ suppliers, onSelect, compact=false }: { suppliers:Supplier[]; onSelect:(s:Supplier)=>void; compact?:boolean }) {
  if (!suppliers.length) return <div className="empty-state"><Search size={26}/><h3>No suppliers found</h3><p>Try a different name, category or risk filter.</p></div>
  return <div className="table-scroll"><table className="supplier-table"><thead><tr><th>Supplier</th><th>Category</th>{!compact&&<th>Owner</th>}<th>Status</th><th>Risk</th><th>Score</th><th>Annual spend</th><th/></tr></thead><tbody>{suppliers.map(s=><tr key={s.id} onClick={()=>onSelect(s)}><td><div className={`supplier-logo risk-${s.risk.toLowerCase()}`}>{s.initials}</div><div><strong>{s.name}</strong><small>{s.code} · {s.location}</small></div></td><td>{s.category}</td>{!compact&&<td><span className="owner-cell"><i>{s.owner.split(' ').map(p=>p[0]).slice(-2).join('')}</i>{s.owner}</span></td>}<td><StatusBadge value={s.status}/></td><td><RiskBadge risk={s.risk}/></td><td><div className="score-cell"><strong>{s.score}</strong><i><b style={{width:`${s.score}%`}}/></i></div></td><td><strong>{s.spend ? money(s.spend) : '—'}</strong></td><td><ChevronRight size={16}/></td></tr>)}</tbody></table></div>
}

function SupplierDrawer({ supplier:s, onClose, notify }: { supplier:Supplier; onClose:()=>void; notify:(s:string)=>void }) {
  return <div className="drawer-layer"><button className="drawer-scrim" aria-label="Close supplier details" onClick={onClose}/><aside className="drawer"><div className="drawer-head"><span>Supplier profile</span><button className="icon-button" onClick={onClose}><X size={18}/></button></div><div className="supplier-hero"><div className={`supplier-logo xl risk-${s.risk.toLowerCase()}`}>{s.initials}</div><div><span className="eyebrow">{s.code}</span><h2>{s.name}</h2><p>{s.category} · {s.location}</p></div><button className="icon-ghost"><MoreHorizontal size={19}/></button></div><div className="drawer-badges"><StatusBadge value={s.status}/><RiskBadge risk={s.risk}/>{s.tags.map(tag=><span className="plain-chip" key={tag}>{tag}</span>)}</div><div className="profile-score"><div><strong>{s.score}</strong><span>/100</span></div><div><h4>Supplier health score</h4><p>{s.score>=80?'Strong, stable relationship':'Requires active monitoring'}</p><i><b style={{width:`${s.score}%`}}/></i></div></div><div className="drawer-section"><h3>Performance</h3><div className="kpi-trio"><MiniKpi label="On-time delivery" value={s.onTimeDelivery} empty={!s.onTimeDelivery}/><MiniKpi label="Quality" value={s.qualityScore}/><MiniKpi label="Compliance" value={s.compliance}/></div></div><div className="drawer-section"><h3>Company details</h3><dl><div><dt>Tax code</dt><dd>{s.taxCode}</dd></div><div><dt>Relationship owner</dt><dd>{s.owner}</dd></div><div><dt>Email</dt><dd>{s.email}</dd></div><div><dt>Phone</dt><dd>{s.phone}</dd></div><div><dt>Contract ends</dt><dd>{date(s.contractEnd)}</dd></div><div><dt>Annual spend</dt><dd>{s.spend?money(s.spend):'Not available'}</dd></div></dl></div><div className="drawer-section"><h3>Recent note</h3><div className="note"><div className="avatar small">MA</div><div><strong>Quarterly business review</strong><p>Performance discussed with the supplier. Follow up on the sustainability evidence before renewal.</p><small>Minh Anh · 2 days ago</small></div></div></div><div className="drawer-footer"><button className="secondary-button" onClick={()=>notify('Review task created')}><ClipboardCheck size={16}/> Create review</button><button className="primary-button" onClick={()=>notify('Profile ready to edit')}>Edit profile</button></div></aside></div>
}

function AddSupplierModal({ onClose, onAdd }: { onClose:()=>void; onAdd:(s:Supplier)=>void }) {
  const [name,setName]=useState(''); const [category,setCategory]=useState<SupplierCategory>('Packaging'); const [location,setLocation]=useState('TP. Hồ Chí Minh'); const [email,setEmail]=useState('')
  const submit = (e: React.FormEvent) => { e.preventDefault(); if(!name.trim()) return; const parts=name.trim().split(/\s+/); onAdd({ id:crypto.randomUUID(), code:`VF-${String(Date.now()).slice(-4)}`, name:name.trim(), initials:parts.map(p=>p[0]).join('').slice(0,2).toUpperCase(), category, location, owner:'Sơn Nguyễn', status:'Onboarding', risk:'Medium', score:70, spend:0, onTimeDelivery:0, qualityScore:70, compliance:70, taxCode:'Pending verification', email:email||'Pending', phone:'Pending', contractEnd:'2027-12-31', tags:['New supplier'] }) }
  return <div className="modal-layer"><button className="modal-scrim" onClick={onClose} aria-label="Close modal"/><form className="modal" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">New relationship</span><h2>Add a supplier</h2><p>Start with the basics. Compliance and banking details come next.</p></div><button type="button" className="icon-button" onClick={onClose}><X size={18}/></button></div><div className="form-grid"><label className="full">Company name<input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Lotus Packaging" required/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value as SupplierCategory)}>{['Packaging','Technology','Ingredients','Logistics','Facilities'].map(x=><option key={x}>{x}</option>)}</select></label><label>Location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="City or province"/></label><label className="full">Primary contact email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@company.com"/></label></div><div className="onboarding-note"><ShieldCheck size={18}/><div><strong>Onboarding workflow included</strong><p>The new supplier starts in a review queue with a medium-risk placeholder score.</p></div></div><div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">Add to onboarding <ArrowRight size={16}/></button></div></form></div>
}

function NotificationPanel({ onClose }: { onClose:()=>void }) { return <div className="notification-panel"><div><h3>Notifications</h3><button onClick={onClose}><X size={16}/></button></div><p><span className="notice-icon red"><AlertTriangle size={15}/></span><span><strong>Supplier requires attention</strong><small>NorthStar Logistics missed its delivery SLA.</small></span></p><p><span className="notice-icon green"><FileCheck2 size={15}/></span><span><strong>Review completed</strong><small>An Phúc Packaging passed all controls.</small></span></p><p><span className="notice-icon blue"><CalendarDays size={15}/></span><span><strong>Contract renewal</strong><small>Mekong Fresh Foods expires in 25 days.</small></span></p><button className="notification-all">View notification center</button></div> }

function Metric({ icon:Icon, tone, label, value, delta, trend }: { icon:typeof Building2; tone:string; label:string; value:string; delta:string; trend:string }) { return <article className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={19}/></div><span>{label}</span><strong>{value}</strong><small className={trend}>{trend==='up'?'↗ ':trend==='down'?'↘ ':''}{delta}</small></article> }
function PanelHead({ title, subtitle, children }: { title:string; subtitle?:string; children?:React.ReactNode }) { return <header className="panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{children}</header> }
function RiskBadge({ risk }: { risk:RiskLevel }) { return <span className={`risk-badge ${risk.toLowerCase()}`}><i/>{risk}</span> }
function StatusBadge({ value }: { value:string }) { const cls=value.toLowerCase().replaceAll(' ','-'); return <span className={`status-badge ${cls}`}>{value}</span> }
function MiniKpi({ label, value, empty=false }: { label:string; value:number; empty?:boolean }) { return <div><span>{label}</span><strong>{empty?'—':`${value}%`}</strong><i><b style={{width:`${value}%`}}/></i></div> }
function TrendingIcon({ tone }: { tone:string }) { return <div className={`trending-icon ${tone}`}><Activity size={18}/></div> }
function SpendTooltip({ active, payload, label }: { active?:boolean; payload?:Array<{name:string;value:number;color:string}>; label?:string }) { if(!active||!payload?.length)return null; return <div className="chart-tooltip"><strong>{label}</strong>{payload.map(item=><span key={item.name}><i style={{background:item.color}}/>{item.name}: {item.value}B ₫</span>)}</div> }

export default App
