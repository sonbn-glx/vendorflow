import type { Rfq, Supplier } from '../types'

export const suppliers: Supplier[] = [
  { id:'1', code:'VF-1001', name:'An Phúc Packaging', initials:'AP', category:'Packaging', location:'Bình Dương', owner:'Minh Anh', status:'Active', risk:'Low', score:92, spend:4_820_000_000, onTimeDelivery:97, qualityScore:94, compliance:100, taxCode:'3703124567', email:'hello@anphuc.example', phone:'028 7300 1188', contractEnd:'2027-04-30', tags:['Strategic','ISO 9001'] },
  { id:'2', code:'VF-1002', name:'CloudNova Systems', initials:'CN', category:'Technology', location:'TP. Hồ Chí Minh', owner:'Quang Huy', status:'Active', risk:'Low', score:88, spend:2_340_000_000, onTimeDelivery:95, qualityScore:91, compliance:96, taxCode:'0318123456', email:'sales@cloudnova.example', phone:'028 7101 2244', contractEnd:'2027-01-15', tags:['SaaS','SOC 2'] },
  { id:'3', code:'VF-1003', name:'Mekong Fresh Foods', initials:'MF', category:'Ingredients', location:'Cần Thơ', owner:'Thu Hà', status:'Review', risk:'Medium', score:74, spend:3_760_000_000, onTimeDelivery:82, qualityScore:86, compliance:78, taxCode:'1801743210', email:'supply@mekongfresh.example', phone:'0292 388 7711', contractEnd:'2026-12-28', tags:['HACCP','Cold chain'] },
  { id:'4', code:'VF-1004', name:'NorthStar Logistics', initials:'NS', category:'Logistics', location:'Hà Nội', owner:'Bảo Long', status:'At risk', risk:'High', score:58, spend:1_960_000_000, onTimeDelivery:68, qualityScore:72, compliance:64, taxCode:'0109987654', email:'ops@northstar.example', phone:'024 7308 6060', contractEnd:'2026-12-20', tags:['3PL'] },
  { id:'5', code:'VF-1005', name:'GreenWorks Services', initials:'GW', category:'Facilities', location:'Đà Nẵng', owner:'Lan Chi', status:'Active', risk:'Low', score:86, spend:1_180_000_000, onTimeDelivery:93, qualityScore:89, compliance:92, taxCode:'0402234567', email:'contact@greenworks.example', phone:'0236 388 9020', contractEnd:'2027-08-31', tags:['ESG','ISO 14001'] },
  { id:'6', code:'VF-1006', name:'VietPack Solutions', initials:'VS', category:'Packaging', location:'Long An', owner:'Minh Anh', status:'Onboarding', risk:'Medium', score:71, spend:0, onTimeDelivery:0, qualityScore:83, compliance:75, taxCode:'1102076543', email:'bd@vietpack.example', phone:'0272 377 5012', contractEnd:'2027-11-30', tags:['New supplier'] },
  { id:'7', code:'VF-1007', name:'BluePeak Digital', initials:'BD', category:'Technology', location:'TP. Hồ Chí Minh', owner:'Quang Huy', status:'Active', risk:'Low', score:90, spend:890_000_000, onTimeDelivery:98, qualityScore:92, compliance:94, taxCode:'0317456789', email:'team@bluepeak.example', phone:'028 6688 3300', contractEnd:'2027-06-15', tags:['Preferred'] },
  { id:'8', code:'VF-1008', name:'Red River Trading', initials:'RR', category:'Ingredients', location:'Hà Nội', owner:'Thu Hà', status:'Review', risk:'Medium', score:69, spend:2_120_000_000, onTimeDelivery:79, qualityScore:81, compliance:72, taxCode:'0110123987', email:'hello@redriver.example', phone:'024 7771 9090', contractEnd:'2027-02-28', tags:['Annual review'] },
]

export const rfqs: Rfq[] = [
  { id:'RFQ-2026-041', title:'Sustainable food packaging', category:'Packaging', due:'2026-12-08', invited:8, responses:5, budget:1_800_000_000, status:'Evaluation' },
  { id:'RFQ-2026-042', title:'Last-mile delivery — South', category:'Logistics', due:'2026-12-12', invited:6, responses:2, budget:2_400_000_000, status:'Open' },
  { id:'RFQ-2026-043', title:'Facility maintenance 2027', category:'Facilities', due:'2026-12-18', invited:5, responses:0, budget:980_000_000, status:'Draft' },
  { id:'RFQ-2026-039', title:'Cloud observability platform', category:'Technology', due:'2026-11-26', invited:7, responses:7, budget:720_000_000, status:'Awarded' },
]

export const spendTrend = [
  { month:'Jul', spend:2.1, saving:0.18 }, { month:'Aug', spend:2.4, saving:0.22 },
  { month:'Sep', spend:2.2, saving:0.31 }, { month:'Oct', spend:2.8, saving:0.28 },
  { month:'Nov', spend:3.0, saving:0.39 }, { month:'Dec', spend:2.7, saving:0.42 },
]

export const categorySpend = [
  { name:'Packaging', value:5.7, color:'#5b67f1' },
  { name:'Ingredients', value:5.2, color:'#14b8a6' },
  { name:'Technology', value:3.2, color:'#38bdf8' },
  { name:'Logistics', value:2.0, color:'#f59e0b' },
  { name:'Facilities', value:1.2, color:'#f472b6' },
]

export const activities = [
  { title:'Compliance review completed', detail:'An Phúc Packaging · 12 documents verified', time:'18 min', tone:'green' },
  { title:'New supplier submitted', detail:'VietPack Solutions entered onboarding', time:'1 hr', tone:'blue' },
  { title:'Delivery SLA fell below target', detail:'NorthStar Logistics · 68% on-time', time:'3 hr', tone:'red' },
  { title:'RFQ moved to evaluation', detail:'Sustainable food packaging · 5 responses', time:'Yesterday', tone:'violet' },
]
