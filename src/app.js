// QMC accounts app (moved from the single-page artifact). Started by main.js after sign-in.
export function startApp(){

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const r2=n=>Math.round((n||0)*100)/100;
const money=n=>{n=r2(n);return (n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})};
const pm=n=>{n=r2(n);return (n<0?'-':'')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})};
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayISO=()=>iso(new Date());
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const longDate=s=>{const d=pd(s);return `${WD[d.getDay()]}, ${MN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`};
const shortDate=s=>{const d=pd(s);return `${pad(d.getDate())} ${MN[d.getMonth()].slice(0,3)} ${d.getFullYear()}`};
const ymName=ym=>{const[y,m]=ym.split('-');return `${MN[m-1]} ${y}`};
const days=ym=>{const[y,m]=ym.split('-').map(Number);const n=new Date(y,m,0).getDate();return Array.from({length:n},(_,i)=>`${ym}-${pad(i+1)}`)};
const prevYm=ym=>{const[y,m]=ym.split('-').map(Number);const d=new Date(y,m-2,1);return `${d.getFullYear()}-${pad(d.getMonth()+1)}`};
const monthEnd=ym=>days(ym).pop();
const fyStart=s=>s.slice(0,4)+'-01-01';
const parse=s=>{s=String(s??'').replace(/,/g,'').trim();if(!s)return 0;let t=0;for(const p of s.replace(/-/g,'+-').split('+')){const q=p.trim();if(q===''||q==='-')continue;const v=Number(q);if(!isFinite(v))return null;t+=v}return r2(t)};
const timeOf=t=>{const d=new Date(t);return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
function words(n){
  n=Math.round(Math.abs(n));if(!n)return 'Zero';
  const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const two=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');
  const three=x=>(x>=100?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?two(x%100):'');
  const parts=[];const cr=Math.floor(n/1e7);n%=1e7;const lk=Math.floor(n/1e5);n%=1e5;const th=Math.floor(n/1e3);n%=1e3;
  if(cr)parts.push(three(cr)+' Crore');if(lk)parts.push(two(lk)+' Lakh');if(th)parts.push(two(th)+' Thousand');if(n)parts.push(three(n));
  return parts.join(' ');
}

/* ---------- defaults ---------- */
const DEF_I=[['Sales Dr Imran Qadir',0],['Dr Imran OPD online',1],['Oladoc',1],['Surgries Income',0],['Surgery sale Online',1],['QMC Hospital Sales',0],['QMC Hospital online',1],['Lab Testing',0],['Lab Online',1],['Uroloflometery',0],['Uroloflometery Online',1],['Retrograde X-Ray',0],['X-Ray / online',1],['BCG / Mitonyain',0],['Short Admission',0],['Friday Camp Dr Afaq',0]];
const DEF_E=['Loan','Advance / Salary / OT','Advertise Budget','Anesthetic Fee','Building / Repair','Donation','Drawing (Dr Imran sb Exp)','DR Share / online','Dr Mubashar OT Share','EOBI','Expense (if other any)','Electrical / Labour','Entertainment Expense','Equipment / Repair','Fuel / Parcel Ride Expense','Garbage / Waste','General Items','Hospital Equipment','Hospital Linen & Bedding','Information Technology','Internet Bill / Mob Bill','Janitorial Expense','Lab Expense','Lab share online','Laundry','OT Expense','OT Share Staff','Patient share online / pkg pharmacy','Pharmacy Sale Share','Pharmacy Loan','Plumber / Carpenter','Retrograde','Stationary','Taxes','Utility Bill','Vehicles','Water','X-Ray'];
const ONLINE_E=new Set(['DR Share / online','Lab share online','Patient share online / pkg pharmacy']);
const NAME_MAP={'Loan':'loanpay','Pharmacy Loan':'pharmloan','Drawing (Dr Imran sb Exp)':'drawings','Hospital Equipment':'fa_equip'};
const defHeads=()=>({income:DEF_I.map(([n,o],i)=>({id:'i'+(i+1),name:n,on:o})),expense:DEF_E.map((n,i)=>({id:'e'+(i+1),name:n,on:ONLINE_E.has(n)?1:0}))});
const GROUPS={asset:['Cash & bank','Receivables','Inventory & stores','Prepayments & deposits','Fixed assets','Other assets'],liability:['Payables','Accrued & statutory','Loans','Other liabilities'],equity:['Capital'],income:['Patient services income','Diagnostics income','Pharmacy & other sales','Other income'],expense:['Cost of services','Staff cost','Operating expenses','Other expenses']};
const G2T={};for(const[t,gs]of Object.entries(GROUPS))gs.forEach(g=>G2T[g]=t);
const DEF_COA=[
 ['cash','1001','Cash in Hand','Cash & bank'],['bank1','1010','Bank – Main Account','Cash & bank'],['wallet','1020','JazzCash / Easypaisa','Cash & bank'],
 ['recv_panel','1101','Receivable – Panel / Insurance','Receivables'],['adv_staff','1150','Staff Advances','Receivables'],['loan_staff','1151','Staff Loans','Receivables'],
 ['fa_equip','1201','Hospital Equipment','Fixed assets',10],['fa_build','1202','Building','Fixed assets',5],['fa_furn','1203','Furniture & Fixtures','Fixed assets',10],['fa_it','1204','Computers & IT Equipment','Fixed assets',25],['fa_veh','1205','Vehicles','Fixed assets',15],['accdep','1290','Accumulated Depreciation','Fixed assets'],
 ['pay_dr','2001','Doctor Shares Payable','Payables'],['pay_sup','2002','Suppliers Payable','Payables'],['pay_sal','2003','Salaries Payable','Payables'],['sec_dep','2004','Staff Security Deposits','Payables'],['eobi_pay','2005','EOBI Payable','Payables'],
 ['loanpay','2101','Loans Payable','Loans'],['pharmloan','2102','Pharmacy Loan','Loans'],
 ['capital','3001','Capital – Dr Imran Qadir','Capital'],['drawings','3101','Drawings – Dr Imran Qadir','Capital'],['retained','3901','Retained Earnings','Capital'],
 ['salexp','5801','Salaries & Wages','Other expenses'],['depexp','5901','Depreciation Expense','Other expenses'],['cashdiff','5902','Cash Short / Excess','Other expenses'],['otherinc','4901','Other Income','Other income'],['fineinc','4902','Staff Fines','Other income'],
 ['bank2','1011','Bank – Secondary Account','Cash & bank'],
 ['bank_pay','1012','Bank – Payroll Account','Cash & bank'],
 ['bank_doc','1013','Bank – Doctors Share Account','Cash & bank'],
 ['cash_opd','1021','Cash – OPD Counter','Cash & bank'],
 ['cash_er','1022','Cash – Emergency Counter','Cash & bank'],
 ['cash_ipd','1023','Cash – IPD / Admission Counter','Cash & bank'],
 ['cash_pharm','1024','Cash – Pharmacy Counter','Cash & bank'],
 ['cash_lab','1025','Cash – Lab & Radiology Counter','Cash & bank'],
 ['petty','1030','Petty Cash','Cash & bank'],
 ['chq_hand','1040','Cheques in Hand (post-dated)','Cash & bank'],
 ['pos_clear','1050','Card / POS Settlement Clearing','Cash & bank'],
 ['recv_pat','1102','Receivable – Patients (credit bills)','Receivables'],
 ['recv_corp','1103','Receivable – Corporate / Employer Panels','Receivables'],
 ['recv_govt','1104','Receivable – Government Schemes (Sehat Card etc.)','Receivables'],
 ['recv_dr','1105','Receivable – Doctors','Receivables'],
 ['recv_other','1106','Receivable – Others','Receivables'],
 ['unbilled','1107','Unbilled Revenue – Admitted Patients (running IPD bills)','Receivables'],
 ['inv_pharm','1401','Inventory – Pharmacy Medicines','Inventory & stores'],
 ['inv_surg','1402','Inventory – Surgical Items & Disposables','Inventory & stores'],
 ['inv_lab','1403','Inventory – Pathology Lab Reagents & Chemicals','Inventory & stores'],
 ['inv_rad','1404','Inventory – Radiology Films, Contrast & Consumables','Inventory & stores'],
 ['inv_ot','1405','Inventory – OT Consumables, Sutures & Implants','Inventory & stores'],
 ['inv_linen','1406','Inventory – Linen & Uniforms','Inventory & stores'],
 ['inv_stat','1407','Inventory – Stationery & Printing','Inventory & stores'],
 ['inv_house','1408','Inventory – Housekeeping & Cleaning','Inventory & stores'],
 ['inv_kitchen','1409','Inventory – Kitchen / Patient Diet','Inventory & stores'],
 ['inv_gas','1410','Inventory – Oxygen & Medical Gas Cylinders','Inventory & stores'],
 ['inv_spare','1411','Inventory – Spare Parts & Maintenance Items','Inventory & stores'],
 ['prep_rent','1501','Prepaid Rent','Prepayments & deposits'],
 ['prep_ins','1502','Prepaid Insurance','Prepayments & deposits'],
 ['dep_util','1503','Security Deposits Paid (electricity, gas, rent)','Prepayments & deposits'],
 ['adv_sup','1504','Advances to Suppliers','Prepayments & deposits'],
 ['adv_tax','1505','Advance Income Tax / Withholding Tax Receivable','Prepayments & deposits'],
 ['stax_in','1506','Sales Tax Receivable (input tax)','Prepayments & deposits'],
 ['prep_other','1507','Other Prepayments','Prepayments & deposits'],
 ['fa_land','1206','Land','Fixed assets'],
 ['fa_lab','1207','Pathology Lab Equipment & Analyzers','Fixed assets',10],
 ['fa_rad','1208','Radiology Equipment (X-ray, Ultrasound, CT, ECG)','Fixed assets',10],
 ['fa_ot','1209','OT Equipment & Surgical Instruments','Fixed assets',15],
 ['fa_ward','1210','Ward, ICU & Patient Equipment (beds, monitors, ventilators)','Fixed assets',10],
 ['fa_gen','1211','Generator & Electrical Installations','Fixed assets',10],
 ['fa_ac','1212','Air Conditioners, Solar & Cooling','Fixed assets',10],
 ['fa_office','1213','Office Equipment','Fixed assets',10],
 ['fa_lease','1214','Leasehold Improvements','Fixed assets',10],
 ['fa_cwip','1215','Capital Work in Progress','Fixed assets'],
 ['fa_soft','1216','Software & Website (intangible)','Fixed assets',25],
 ['fa_amb','1217','Ambulance','Fixed assets',15],
 ['oa_prelim','1301','Preliminary & Pre-operating Expenses','Other assets'],
 ['oa_ltdep','1302','Long-term Deposits','Other assets'],
 ['oa_other','1303','Other Assets','Other assets'],
 ['pay_pharm','2006','Suppliers – Pharmacy / Medicines','Payables'],
 ['pay_lab','2007','Suppliers – Lab, Radiology & OT Consumables','Payables'],
 ['pay_capex','2008','Creditors – Equipment & Capital Purchases','Payables'],
 ['pat_adv','2009','Patient Advance Deposits (admission deposits)','Payables'],
 ['pay_other','2010','Other Payables','Payables'],
 ['pay_refund','2011','Patient Refunds Payable','Payables'],
 ['acc_exp','2051','Accrued Expenses','Accrued & statutory'],
 ['acc_util','2052','Utilities Payable','Accrued & statutory'],
 ['acc_rent','2053','Rent Payable','Accrued & statutory'],
 ['wht_sal','2054','Income Tax Withheld from Salaries','Accrued & statutory'],
 ['wht_sup','2055','Withholding Tax Payable (suppliers / doctors)','Accrued & statutory'],
 ['stax_out','2056','Sales Tax Payable (output tax)','Accrued & statutory'],
 ['pessi','2057','PESSI / Social Security Payable','Accrued & statutory'],
 ['acc_bonus','2058','Staff Bonus Payable','Accrued & statutory'],
 ['acc_grat','2059','Gratuity & Leave Encashment Provision','Accrued & statutory'],
 ['tax_prov','2060','Provision for Income Tax','Accrued & statutory'],
 ['zakat_pay','2061','Zakat / Charity Payable','Accrued & statutory'],
 ['bank_loan','2103','Bank Loan / Running Finance','Loans'],
 ['lease_liab','2104','Equipment Lease / Financing Liability','Loans'],
 ['dir_loan','2105','Loan from Director / Owner','Loans'],
 ['other_loan','2106','Loans from Others','Loans'],
 ['capital2','3002','Additional Capital Introduced','Capital'],
 ['capital_p','3003','Partner Capital','Capital'],
 ['draw2','3102','Drawings – Personal Expenses Paid by Hospital','Capital'],
 ['owner_cur','3201','Owner Current Account','Capital'],
 ['reval','3301','Revaluation Reserve','Capital'],
 ['inc_opd','4101','OPD Consultation Fees','Patient services income'],
 ['inc_er','4102','Emergency / Casualty Income','Patient services income'],
 ['inc_bed','4103','IPD Room / Bed Charges','Patient services income'],
 ['inc_nurse','4104','IPD Nursing, Procedures & Dressing','Patient services income'],
 ['inc_ot','4105','Operation Theatre Charges','Patient services income'],
 ['inc_surg','4106','Surgeon & Anaesthesia Fees','Patient services income'],
 ['inc_del','4107','Delivery / Maternity Charges','Patient services income'],
 ['inc_icu','4108','ICU / HDU Charges','Patient services income'],
 ['inc_amb','4109','Ambulance Charges','Patient services income'],
 ['inc_physio','4110','Physiotherapy & Other Services','Patient services income'],
 ['inc_disc','4120','Discounts Allowed to Patients (contra)','Patient services income'],
 ['inc_ref','4121','Refunds to Patients (contra)','Patient services income'],
 ['inc_path','4201','Pathology Lab Income','Diagnostics income'],
 ['inc_collect','4202','Pathology – Collection Centre / Outside Samples','Diagnostics income'],
 ['inc_xray','4203','Radiology – X-ray','Diagnostics income'],
 ['inc_us','4204','Radiology – Ultrasound','Diagnostics income'],
 ['inc_ct','4205','Radiology – CT Scan / MRI','Diagnostics income'],
 ['inc_ecg','4206','ECG, Echo & Other Diagnostics','Diagnostics income'],
 ['inc_pharm','4301','Pharmacy Sales','Pharmacy & other sales'],
 ['inc_pharm_ret','4302','Pharmacy Sales Returns (contra)','Pharmacy & other sales'],
 ['inc_canteen','4303','Canteen / Parking / Rent Income','Pharmacy & other sales'],
 ['inc_int','4903','Interest / Profit on Bank Deposits','Other income'],
 ['inc_gain','4904','Gain on Sale of Assets','Other income'],
 ['inc_misc','4905','Miscellaneous Income','Other income'],
 ['cos_pharm','5101','Cost of Medicines Sold / Consumed','Cost of services'],
 ['cos_surg','5102','Surgical Items & Disposables Consumed','Cost of services'],
 ['cos_lab','5103','Lab Reagents & Chemicals Consumed','Cost of services'],
 ['cos_rad','5104','Radiology Films & Contrast Consumed','Cost of services'],
 ['cos_ot','5105','OT Consumables & Implants Consumed','Cost of services'],
 ['cos_drshare','5106','Doctor / Consultant Share','Cost of services'],
 ['cos_surgfee','5107','Surgeon & Anaesthetist Fees Paid','Cost of services'],
 ['cos_outlab','5108','Outside Lab / Referral Charges','Cost of services'],
 ['cos_gas','5109','Oxygen & Medical Gases','Cost of services'],
 ['cos_diet','5110','Patient Diet & Kitchen','Cost of services'],
 ['cos_linen','5111','Linen & Laundry','Cost of services'],
 ['cos_waste','5112','Medical Waste Disposal','Cost of services'],
 ['cos_expiry','5113','Expired / Damaged Stock Written Off','Cost of services'],
 ['cos_adj','5114','Stock Adjustments (shortage / excess)','Cost of services'],
 ['stf_bonus','5201','Staff Bonus & Allowances','Staff cost'],
 ['stf_eobi','5202','Employer EOBI / Social Security Contribution','Staff cost'],
 ['stf_welfare','5203','Staff Welfare & Refreshments','Staff cost'],
 ['stf_uniform','5204','Staff Uniforms','Staff cost'],
 ['stf_train','5205','Recruitment & Training','Staff cost'],
 ['stf_grat','5206','Gratuity & Leave Expense','Staff cost'],
 ['stf_med','5207','Staff Medical Expense','Staff cost'],
 ['op_elec','5301','Electricity','Operating expenses'],
 ['op_gas','5302','Gas','Operating expenses'],
 ['op_water','5303','Water','Operating expenses'],
 ['op_tel','5304','Telephone & Internet','Operating expenses'],
 ['op_genfuel','5305','Generator Fuel & Running','Operating expenses'],
 ['op_rent','5306','Rent','Operating expenses'],
 ['op_rm_bld','5307','Repairs & Maintenance – Building','Operating expenses'],
 ['op_rm_med','5308','Repairs & Maintenance – Medical Equipment','Operating expenses'],
 ['op_rm_lab','5309','Repairs & Maintenance – Lab & Radiology Equipment','Operating expenses'],
 ['op_rm_ot','5310','OT Instruments Repair & Sterilization','Operating expenses'],
 ['op_amc','5311','AMC / Service Contracts','Operating expenses'],
 ['op_clean','5312','Cleaning & Housekeeping','Operating expenses'],
 ['op_guard','5313','Security Guards','Operating expenses'],
 ['op_print','5314','Printing & Stationery','Operating expenses'],
 ['op_post','5315','Postage & Courier','Operating expenses'],
 ['op_veh','5316','Vehicle & Ambulance Running','Operating expenses'],
 ['op_travel','5317','Travelling & Conveyance','Operating expenses'],
 ['op_adv','5318','Advertisement & Marketing','Operating expenses'],
 ['op_legal','5319','Legal & Professional Fees','Operating expenses'],
 ['op_audit','5320','Audit & Accounting Fees','Operating expenses'],
 ['op_licence','5321','Licences, Registration & Renewals (PHC, PNC, DRAP)','Operating expenses'],
 ['op_ins','5322','Insurance','Operating expenses'],
 ['op_it','5323','Software & IT Subscriptions','Operating expenses'],
 ['op_donate','5324','Donations & Charity','Operating expenses'],
 ['op_ent','5325','Entertainment','Operating expenses'],
 ['op_taxes','5326','Property Tax & Local Rates','Operating expenses'],
 ['op_misc','5327','Miscellaneous Expenses','Operating expenses'],
 ['ex_bank','5810','Bank Charges','Other expenses'],
 ['ex_markup','5811','Markup / Interest Expense','Other expenses'],
 ['ex_loss','5812','Loss on Disposal of Assets','Other expenses'],
 ['ex_bad','5813','Bad Debts Written Off','Other expenses'],
 ['ex_tax','5814','Income Tax Expense','Other expenses'],
 ['ex_zakat','5815','Zakat','Other expenses'],
 ['ex_penalty','5816','Fines & Penalties','Other expenses']
].map(([id,code,name,group,rate])=>({id,code,name,group,type:G2T[group],...(rate?{rate}:{})}));
const SYS_ACC=['cash','retained','accdep','depexp','salexp','cashdiff','adv_staff','loan_staff','sec_dep','eobi_pay','fineinc'];
const defCOA=()=>({accounts:DEF_COA.map(a=>({...a})),start:'2026-12-01',org:'Qadir Medical Complex',addr:''});
const DEN=[5000,1000,500,100,50,20,10,5,2,1];

let H=defHeads(),C=defCOA(),E={},M={},J={},CL={},ST={},PR={},AV={},AU={},DR={},HRD={};
let BK={chq:{list:[]},rec:{cleared:{},stmt:{}},bud:{}};
let db=null,local=false,ready=false,usr=null;
let role={admin:true,write:true,id:null,name:''};
let month='',date='',view='home';
const dirty=new Set();

/* ---------- storage ---------- */
const LS='qmc-closing-v1';
const lsLoad=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(o){H=o.H||H;E=o.E||{};DR=o.DR||{};M=o.M||{};C={...defCOA(),...(o.C||{})};for(const a of DEF_COA)if(!C.accounts.some(x=>x.id===a.id))C.accounts.push({...a});J=o.J||{};CL=o.CL||{};ST=o.ST||{};PR=o.PR||{};AV=o.AV||{};AU=o.AU||{};HRD=o.HRD||{};BK=normBK(o.BK)}}catch(e){}};
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify({H,E,M,C,J,CL,ST,PR,AV,AU,DR,BK,HRD}))}catch(e){status('Could not save in this browser')}};
const chains={};
function write(path,data){
  bump();
  if(local){lsSave();return Promise.resolve()}
  if(!db)return Promise.resolve();
  const run=()=>data?db.doc(path).set(data):db.doc(path).delete();
  chains[path]=(chains[path]||Promise.resolve()).catch(()=>{}).then(run).then(()=>status('All changes saved'),e=>{status(e&&e.code==='quota_exceeded'?'Storage full — not saved':e&&e.code==='invalid_argument'?'Aap ko ye badalne ki ijazat nahi':'Could not save — check connection');throw e});
  return chains[path];
}
function status(t){$('status').textContent=t;if(/could not|not saved|storage full|ijazat/i.test(t||''))try{toast(t,'bad')}catch(e){}}
function audit(action,detail){
  const d=todayISO(),ev={t:Date.now(),u:role.id||'',a:action,x:String(detail).slice(0,300)};
  const doc=AU[d]||{d,ev:[]};AU[d]={d,ev:[...doc.ev,ev].slice(-800)};
  if(local){lsSave();return}
  if(!db)return;
  const ref=db.doc('audit/'+d);
  chains['audit']=(chains['audit']||Promise.resolve()).catch(()=>{}).then(async()=>{const s=await ref.get();const cur=s.exists?[...(s.data().ev||[])]:[];cur.push(ev);await ref.set({d,ev:cur.slice(-800)})}).catch(()=>{});
}

/* ---------- accounts & posting engine ---------- */
let memo={};
const bump=()=>{memo={}};
const headById=(k,id)=>H[k==='i'?'income':'expense'].find(h=>h.id===id);
const headAcc=h=>h.acc||NAME_MAP[h.name]||('H'+h.id);
const headMoney=h=>h.money||(h.on?'bank1':'cash');
const isOnline=h=>headMoney(h)!=='cash';
const isEmpH=(k,h)=>k==='e'&&!!h&&(h.emp!=null?!!h.emp:/advance/i.test(h.name||''));
const isDrw=h=>h.drw!=null?!!h.drw:/hospital\s*(sales?|online)|all\s*doctors/i.test(h.name||'');
const drName=id=>id==='other'?'Other / no doctor':(DR[id]?.name||'(doctor)');
function drEarn(from,to){
  const out={};
  for(const[d,en]of Object.entries(E)){if(d<from||d>to)continue;for(const[hid,br]of Object.entries(en.dr||{})){for(const[did,v]of Object.entries(br||{})){const a=+v||0;if(!a)continue;const o=out[did]??={total:0,byHead:{},byDay:{},days:new Set()};o.total+=a;o.byHead[hid]=(o.byHead[hid]||0)+a;o.byDay[d]=(o.byDay[d]||0)+a;o.days.add(d)}}}
  return out;
}
const headNo=(k,i)=>k==='i'?i+1:101+i;
function accounts(){
  if(memo.acc)return memo.acc;
  const list=C.accounts.map(a=>({...a}));
  H.income.forEach((h,i)=>{if(headAcc(h)==='H'+h.id)list.push({id:'H'+h.id,code:String(4001+i),name:h.name,type:'income',group:'Income',head:1,off:h.off})});
  H.expense.forEach((h,i)=>{if(headAcc(h)==='H'+h.id)list.push({id:'H'+h.id,code:String(5001+i),name:h.name,type:'expense',group:'Expenses',head:1,off:h.off})});
  const map={};list.forEach(a=>map[a.id]=a);memo.acc=list;memo.map=map;return list;
}
const acc=id=>{accounts();return memo.map[id]||{id,code:'?',name:'(account '+id+')',type:'asset',group:'Other assets'}};
const isPL=a=>a.type==='income'||a.type==='expense';
const crNormal=a=>a.type==='liability'||a.type==='equity'||a.type==='income';
const opening=id=>{const a=C.accounts.find(x=>x.id===id);return a?+a.ob||0:0};
const staffName=id=>ST[id]?.name||'(staff)';
const ATT_ORDER=['P','A','L','H','S','T','E','O','X','-'];
const ATT_L={P:'Present',A:'Absent',L:'Paid leave',H:'Half day',S:'Short leave',T:'Late coming',E:'Early left',O:'Off / holiday',X:'Extra day','-':'Not marked'};
const SK_L={adv:'Advance diya',loan:'Loan diya',secin:'Security jama (cash)',secref:'Security wapas'};
const payRules=()=>({sandwich:C.payRules?.sandwich!==0,late:C.payRules?.late!==0});
/* paid days from an attendance string. Half day / short leave = half day cut; every 2 late / early = 1 short leave;
   Saturday + Monday leave (A or L) = Sunday (Off) also counts as leave (sandwich) */
function attPay(str,dim,ym){
  const c=attCounts(str,dim),R=payRules();let paid=c.P+c.L+c.O+c.H*0.5+c.S*0.5+c.T+c.E;
  const lateN=c.T+c.E,lateShort=R.late?Math.floor(lateN/2):0;paid-=lateShort*0.5;
  let sand=0;if(R.sandwich&&ym){for(let i=0;i<dim;i++){if((str||'')[i]!=='O')continue;if(new Date(+ym.slice(0,4),+ym.slice(5,7)-1,i+1).getDay()!==0)continue;const a=(str||'')[i-1],b=(str||'')[i+1];if(i>0&&i<dim-1&&'AL'.includes(a||'-')&&'AL'.includes(b||'-')&&a&&b)sand++}}
  paid-=sand;
  return{c,paid:Math.max(0,paid),halfCut:c.H+c.S,lateN,lateShort,sand}}
function attCounts(str,dim){const c={P:0,A:0,L:0,H:0,S:0,T:0,E:0,O:0,X:0,blank:0};for(let i=0;i<dim;i++){const ch=(str||'')[i]||'-';if(ch in c)c[ch]++;else c.blank++}return c}
/* employee balances; exceptYm leaves that month's payroll out */
function staffBal(sid,exceptYm,uptoDate){
  const s=ST[sid]||{};let adv=+s.openAdv||0,loan=+s.openLoan||0,sec=+s.openSec||0;
  for(const v of Object.values(AV)){if(v.staff!==sid)continue;if(uptoDate&&v.date>uptoDate)continue;const a=+v.amount||0,k=v.kind||'adv';if(k==='adv')adv+=a;else if(k==='loan')loan+=a;else if(k==='secin')sec+=a;else if(k==='secref')sec-=a}
  for(const[ym,p]of Object.entries(PR)){if(!p.posted||ym===exceptYm)continue;if(uptoDate&&monthEnd(ym)>uptoDate)continue;const r=p.rows?.[sid];if(!r)continue;adv-=+r.adv||0;loan-=+r.loan||0;sec+=(+r.sec||0)-(+r.secRet||0)}
  return{adv:r2(adv),loan:r2(loan),sec:r2(sec)};
}
/* balances of one employee for one month: pichla (opening) + is mahine (given) - katauti (cut) = naya */
function staffMonth(sid,ym){
  const s=ST[sid]||{},start=ym+'-01',end=monthEnd(ym);
  const o={adv:+s.openAdv||0,loan:+s.openLoan||0,sec:+s.openSec||0},g={adv:0,loan:0,secIn:0,secOut:0};
  for(const v of Object.values(AV)){if(v.staff!==sid||!v.date||v.date>end)continue;const a=+v.amount||0,k=v.kind||'adv',pre=v.date<start;
    if(k==='adv'){if(pre)o.adv+=a;else g.adv+=a}else if(k==='loan'){if(pre)o.loan+=a;else g.loan+=a}
    else if(k==='secin'){if(pre)o.sec+=a;else g.secIn+=a}else if(k==='secref'){if(pre)o.sec-=a;else g.secOut+=a}}
  for(const[m,p]of Object.entries(PR)){if(!p.posted||m>=ym)continue;const r=p.rows?.[sid];if(!r)continue;o.adv-=+r.adv||0;o.loan-=+r.loan||0;o.sec+=(+r.sec||0)-(+r.secRet||0)}
  ['adv','loan','sec'].forEach(k=>o[k]=r2(o[k]));
  return{open:o,given:g,avail:{adv:r2(o.adv+g.adv),loan:r2(o.loan+g.loan),sec:r2(o.sec+g.secIn-g.secOut)}};
}
function prCalc(ym){
  const p=PR[ym]||{rows:{},att:{}};const dim=days(ym).length,me=monthEnd(ym),rows=[],D=(p.posted&&!p.cap30)?dim:Math.min(dim,30);
  const inMonth=s=>!s.off&&(!s.join||s.join<=me)&&(!s.left||s.left>=ym+'-01');
  Object.values(ST).filter(s=>inMonth(s)||p.rows?.[s.id]).sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})||a.name.localeCompare(b.name)).forEach(s=>{
    const r=p.rows?.[s.id]||{};const basic=r.basic!=null?+r.basic:+s.salary||0,perDay=basic/D;
    const att=p.att?.[s.id];let cnt=attCounts(att,dim),paidDays,earned,legacy=false,lv={halfCut:0,lateN:0,lateShort:0,sand:0};
    if(!att&&r.absent!=null){legacy=true;paidDays=dim-(+r.absent||0);earned=r2(basic-basic/30*(+r.absent||0))}
    else{const ap=attPay(att,dim,ym);lv=ap;paidDays=Math.min(ap.paid,D);earned=r2(perDay*paidDays)}
    const paidManual=r.paidDays!=null;if(paidManual){paidDays=+r.paidDays||0;earned=r2(perDay*paidDays);legacy=false}
    const extraDays=r.extraDays!=null?+r.extraDays:(legacy?0:cnt.X),extraAmt=r2(perDay*extraDays);
    const otRate=r.otRate!=null?+r.otRate:(+s.otRate||r2(perDay/8)),otRateSrc=r.otRate!=null?'sheet':(+s.otRate?'emp':'auto'),otHours=+r.otHours||0;
    const otAmt=r.otHours==null&&r.ot!=null?+r.ot:r2(otHours*otRate);
    const bonus=+r.bonus||0,mb=staffMonth(s.id,ym),bal=mb.avail;
    const dv=(k,v)=>r[k]!=null?+r[k]:r2(v);
    const gross=r2(earned+extraAmt+otAmt+bonus),aA=r2(Math.max(0,bal.adv)),aL=r2(Math.max(0,Math.min(+s.loanInst||0,bal.loan))),aS=r2(Math.max(0,Math.min(+s.secPct>0?gross*(+s.secPct)/100:(+s.secMonthly||0),s.secTarget?(+s.secTarget-bal.sec):Infinity)));
    const adv=dv('adv',aA),loan=dv('loan',aL),sec=dv('sec',aS),secRet=+r.secRet||0,via=r.via||p.via||'cash';
    const fine=+r.fine||0,other=+r.other||0,eobi=r.eobi!=null?+r.eobi:(p.posted?0:r2(+s.eobi||0));
    const ded=r2(adv+loan+sec+fine+other+eobi),net=r2(gross-ded+secRet),aE=p.posted?0:r2(+s.eobi||0);
    rows.push({otRateSrc,lv,s,eobi,tk:{loan:mb.given.loan,adv:mb.given.adv,sec:r2(mb.given.secIn-mb.given.secOut)},basic,perDay,cnt,paidDays,earned,extraDays,extraAmt,otHours,otRate,otAmt,bonus,adv,loan,sec,secRet,via,man:{eobi:r.eobi!=null,loan:r.loan!=null,adv:r.adv!=null,sec:r.sec!=null},auto:{eobi:aE,loan:aL,adv:aA,sec:aS},fine,other,gross,ded,net,bal,mb,legacy,paidManual,extraManual:r.extraDays!=null,unmarked:legacy?0:cnt.blank,dim:D,
      after:{adv:r2(bal.adv-adv),loan:r2(bal.loan-loan),sec:r2(bal.sec+sec-secRet)}});
  });
  const t=k=>r2(rows.reduce((x,r)=>x+(+r[k]||0),0));
  const T={rows,p,dim};['basic','earned','extraAmt','otAmt','bonus','gross','adv','loan','sec','secRet','fine','other','eobi','ded','net','otHours','extraDays','paidDays'].forEach(k=>T[k]=t(k));
  T.byVia={};rows.forEach(r=>{T.byVia[r.via]=r2((T.byVia[r.via]||0)+r.net)});
  return T;
}
/* transactions: one per business event, each with balanced lines */
function txns(){
  if(memo.T)return memo.T;
  const T=[];
  for(const[d,en]of Object.entries(E))for(const k of['i','e'])for(const[id,v]of Object.entries(en[k]||{})){
    const h=headById(k,id);if(!h||!+v)continue;const a=headAcc(h),m=headMoney(h),nt=ntText(en,k,id);
    T.push({d,type:k,ref:k+':'+id,desc:h.name+(nt?' · '+nt:''),amt:+v,lines:k==='i'?[{a:m,dr:+v,cr:0},{a,dr:0,cr:+v}]:[{a,dr:+v,cr:0},{a:m,dr:0,cr:+v}]});
  }
  for(const j of Object.values(J)){const ls=(j.lines||[]).filter(l=>l.a&&(+l.dr||+l.cr)).map(l=>({a:l.a,dr:+l.dr||0,cr:+l.cr||0}));if(ls.length)T.push({d:j.date,type:'jv',ref:j.id,no:j.no,desc:j.narr||'',amt:r2(ls.reduce((t,l)=>t+l.dr,0)),lines:ls})}
  for(const s of Object.values(ST)){const a=+s.openSec;if(a>0)T.push({d:(s.join&&s.join>C.start)?s.join:C.start,type:'adv',ref:'opensec:'+s.id,desc:`Opening security held – ${s.name}`,amt:a,lines:[{a:'retained',dr:a,cr:0},{a:'sec_dep',dr:0,cr:a}]})}
  for(const v of Object.values(AV)){const a=+v.amount;if(!a)continue;const k=v.kind||'adv',via=v.via||'cash';const L={adv:[{a:'adv_staff',dr:a,cr:0},{a:via,dr:0,cr:a}],loan:[{a:'loan_staff',dr:a,cr:0},{a:via,dr:0,cr:a}],secin:[{a:via,dr:a,cr:0},{a:'sec_dep',dr:0,cr:a}],secref:[{a:'sec_dep',dr:a,cr:0},{a:via,dr:0,cr:a}]}[k];if(L)T.push({d:v.date,type:'adv',ref:v.id,desc:`${SK_L[k]} – ${staffName(v.staff)}${v.note?' · '+v.note:''}`,amt:a,lines:L})}
  for(const[ym,p]of Object.entries(PR)){if(!p.posted)continue;const c=prCalc(ym);const exp=r2(c.gross-c.other);if(!exp)continue;const ls=[{a:'salexp',dr:exp,cr:0}];if(c.secRet)ls.push({a:'sec_dep',dr:c.secRet,cr:0});[['adv_staff',c.adv],['loan_staff',c.loan],['sec_dep',c.sec],['eobi_pay',c.eobi],['fineinc',c.fine],...Object.entries(c.byVia)].forEach(([a,v])=>{if(v)ls.push({a,dr:0,cr:v})});T.push({d:monthEnd(ym),type:'pay',ref:ym,no:'PAY-'+ym,desc:'Salaries '+ymName(ym),amt:exp,lines:ls})}
  for(const c of Object.values(CL)){const df=r2(+c.diff||0);if(c.post&&df)T.push({d:c.date,type:'close',ref:c.date,desc:df<0?'Cash short on day close':'Cash excess on day close',amt:Math.abs(df),lines:df<0?[{a:'cashdiff',dr:-df,cr:0},{a:'cash',dr:0,cr:-df}]:[{a:'cash',dr:df,cr:0},{a:'cashdiff',dr:0,cr:df}]})}
  T.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);
  memo.T=T;return T;
}
function postings(){
  if(memo.P)return memo.P;
  const P=[];
  for(const t of txns())t.lines.forEach(l=>{const others=t.lines.filter(x=>x!==l&&((l.dr&&x.cr)||(l.cr&&x.dr)));P.push({d:t.d,a:l.a,dr:l.dr,cr:l.cr,src:t.type,no:t.no,t:t.desc,ca:others.length===1?others[0].a:''})});
  memo.P=P;return P;
}
function bal(id,from,to,withOpening){let s=withOpening?opening(id):0;for(const p of postings())if(p.a===id&&(!from||p.d>=from)&&(!to||p.d<=to))s+=p.dr-p.cr;return r2(s)}
const balTo=(id,to)=>bal(id,null,to,true);
function profit(from,to){let s=0;for(const p of postings()){if((from&&p.d<from)||(to&&p.d>to))continue;if(isPL(acc(p.a)))s+=p.cr-p.dr}return r2(s)}
function totalsByAcc(from,to,withOpening){const t={};if(withOpening)C.accounts.forEach(a=>{if(+a.ob)t[a.id]=+a.ob});for(const p of postings()){if((from&&p.d<from)||(to&&p.d>to))continue;t[p.a]=(t[p.a]||0)+p.dr-p.cr}return t}
const sortAcc=(a,b)=>String(a.code).localeCompare(String(b.code),undefined,{numeric:true});
const typeOrder={asset:1,liability:2,equity:3,income:4,expense:5};
const TL={asset:'Asset',liability:'Liability',equity:'Capital',income:'Income',expense:'Expense'};
function accOptions(sel,filter){
  const list=accounts().filter(a=>(!a.off||a.id===sel)&&(!filter||filter(a))).sort((a,b)=>typeOrder[a.type]-typeOrder[b.type]||sortAcc(a,b));
  const lab={asset:'Assets',liability:'Liabilities',equity:'Capital / equity',income:'Income',expense:'Expenses'};
  let out='',cur='';
  for(const a of list){if(a.type!==cur){if(cur)out+='</optgroup>';cur=a.type;out+=`<optgroup label="${lab[cur]}">`}out+=`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.code)} · ${esc(a.name)}${a.number?' · '+esc(maskNo(a.number)):''}</option>`}
  return out+(cur?'</optgroup>':'');
}
const moneyAccs=a=>a.group==='Cash & bank';
const moneyList=()=>C.accounts.filter(a=>a.group==='Cash & bank'&&!a.off);
const isLocked=d=>!!CL[d];
const canWrite=()=>ready&&role.write;

/* ---------- day figures ---------- */
function dayFigures(d){
  const en=E[d]||{i:{},e:{}};let ci=0,ai=0,ae=0,ce=0;
  H.income.forEach(h=>{const v=+(en.i?.[h.id])||0;ai+=v;if(!isOnline(h))ci+=v});
  H.expense.forEach(h=>{const v=+(en.e?.[h.id])||0;ae+=v;if(!isOnline(h))ce+=v});
  return{ci,oi:ai-ci,ai,ae,ce,cih:balTo('cash',addDays(d,-1)),cl:balTo('cash',d)};
}

/* ---------- fast head combobox ---------- */
let sel='',lbItems=[],lbIx=0;
function headItems(q){
  q=q.trim().toLowerCase();const out=[];
  const add=(k,list)=>list.forEach((h,i)=>{if(h.off)return;const no=headNo(k,i);const name=h.name.toLowerCase();
    let score=-1;if(!q)score=1;else if(String(no)===q)score=100;else if(String(no).startsWith(q)&&/^\d+$/.test(q))score=50;else{const ws=q.split(/\s+/);if(ws.every(w=>name.includes(w)))score=name.startsWith(q)?30:10+(name.split(/[\s/()-]+/).some(t=>t.startsWith(ws[0]))?5:0)}
    if(score>=0)out.push({k,h,no,score})});
  add('i',H.income);add('e',H.expense);
  return q?out.sort((a,b)=>b.score-a.score||a.no-b.no):out;
}
function openLb(){
  const q=$('headQ').value;lbItems=headItems(q);lbIx=0;
  if(!lbItems.length){$('headLb').innerHTML='<li class="gh">Koi head nahi mila</li>';$('headLb').hidden=false;$('headQ').setAttribute('aria-expanded','true');return}
  const en=E[date]||{};let html='',last='';
  lbItems.forEach((x,i)=>{if(!q.trim()&&x.k!==last){last=x.k;html+=`<li class="gh" role="presentation">${x.k==='i'?'Income':'Expenses'}</li>`}
    const cur=+(en[x.k]?.[x.h.id])||0;
    html+=`<li role="option" id="lb${i}" data-i="${i}" aria-selected="${i===lbIx}"><code>${x.no}</code><span>${esc(x.h.name)} ${q.trim()?`<span class="kind ${x.k}">${x.k==='i'?'Income':'Expense'}</span>`:''}${isOnline(x.h)?' <small>online</small>':''}</span><small>${cur?money(cur):''}</small></li>`});
  $('headLb').innerHTML=html;$('headLb').hidden=false;$('headQ').setAttribute('aria-expanded','true');lbMark();
}
function lbMark(){$('headLb').querySelectorAll('[role=option]').forEach(li=>li.setAttribute('aria-selected',+li.dataset.i===lbIx));const cur=$('lb'+lbIx);if(cur){cur.scrollIntoView({block:'nearest'});$('headQ').setAttribute('aria-activedescendant','lb'+lbIx)}}
function closeLb(){$('headLb').hidden=true;$('headQ').setAttribute('aria-expanded','false')}
function pickHead(x,focusAmt=true){
  sel=x.k+':'+x.h.id;$('headQ').value=`${x.no} · ${x.h.name}`;closeLb();headInfo();
  const cur=+(E[date]?.[x.k]?.[x.h.id])||0;const dw=x.k==='i'&&isDrw(x.h),mul=multiOn()&&!dw;edLine=-1;if(cur&&!mul&&!$('amt').value)$('amt').value=cur.toLocaleString('en-US');$('narr').value=mul?'':ntText(E[date],x.k,x.h.id);headInfo();
  if(x.k==='i'&&isDrw(x.h)){openDrPanel();return}
  closeDrPanel();
  if(focusAmt){$('amt').focus();$('amt').select()}
}
function openDrPanel(){
  const[k,id]=sel.split(':');const h=headById(k,id);if(!h)return;
  const br=E[date]?.dr?.[id]||{};const cur=+(E[date]?.i?.[id])||0;
  const list=Object.values(DR).filter(x=>!x.off||br[x.id]).sort((a,b)=>a.name.localeCompare(b.name));
  const other=+br.other||(!Object.keys(br).length&&cur?cur:0);
  $('drPTitle').textContent='Doctor-wise detail · '+h.name;
  $('drRows').innerHTML=(list.length?'':'<p class="hint" style="grid-column:1/-1;margin:0">Abhi doctors list khali hai — <a href="#doctors">Doctors</a> page par doctors add karein.</p>')+list.map(x=>`<label><span>${esc(x.name)}${x.spec?`<span class="drs">${esc(x.spec)}</span>`:''}</span><input data-drid="${esc(x.id)}" inputmode="decimal" value="${br[x.id]?Number(br[x.id]).toLocaleString('en-US'):''}" aria-label="${esc(x.name)}"></label>`).join('')+`<label><span>Other / no doctor</span><input data-drid="other" inputmode="decimal" value="${other?Number(other).toLocaleString('en-US'):''}" aria-label="Other"></label>`;
  $('drPanel').hidden=false;$('amt').readOnly=true;$('calcBtn').disabled=true;drTotal();
  const f=$('drRows').querySelector('input');f&&f.focus();
}
function closeDrPanel(){$('drPanel').hidden=true;$('amt').readOnly=false;$('calcBtn').disabled=!canWrite()||isLocked(date)}
function drCollect(){const br={};let bad=false;$('drRows').querySelectorAll('input').forEach(i=>{const v=parse(i.value);i.classList.toggle('bad',v===null);if(v===null)bad=true;else if(v)br[i.dataset.drid]=v});return bad?null:br}
function drTotal(){const br=drCollect()||{};const t=r2(Object.values(br).reduce((a,b)=>a+b,0));$('drTot').textContent=money(t);$('amt').value=t?t.toLocaleString('en-US'):'';return t}
function drSave(){
  const br=drCollect();if(!br)return;const[k,id]=sel.split(':');const v=r2(Object.values(br).reduce((a,b)=>a+b,0));
  setEntry(date,k,id,v,br,$('narr').value);closeDrPanel();$('amt').value='';const nm=headById(k,id)?.name;setSel('');$('headQ').focus();
  $('headInfo').textContent=`${nm}: ${v?money(v)+' saved ('+Object.keys(br).length+' doctor entries)':'removed'}`;toast(`${nm}: ${v?money(v)+' saved':'removed'}`,'good');
}
var edLine=-1;
const multiOn=()=>!!$('multi')?.checked;
function setSel(v){
  sel=v;edLine=-1;if(!v){$('headQ').value='';$('narr').value='';closeDrPanel();headInfo();return}
  {const[pk,pid]=v.split(':');$('narr').value=(pk==='i'&&isDrw(headById(pk,pid)))?ntText(E[date],pk,pid):''}
  const[k,id]=v.split(':');const list=H[k==='i'?'income':'expense'];const i=list.findIndex(h=>h.id===id);if(i<0)return;
  $('headQ').value=`${headNo(k,i)} · ${list[i].name}`;headInfo();
  if(k==='i'&&isDrw(list[i]))openDrPanel();else closeDrPanel();
}

/* ---------- daily entry ---------- */
function advRows(k){
  if(k!=='e')return '';const lk=isLocked(date)||!canWrite();
  return Object.values(AV).filter(v=>v.src==='entry'&&v.date===date&&(v.kind||'adv')==='adv').sort((a,b)=>String(a.id).localeCompare(String(b.id))).map(v=>{const hh=v.hid?headById('e',v.hid):null;return `<li><span>${esc(hh?.name||'Staff advance')}<em class="tag">Advance</em><span class="drs">${esc(staffName(v.staff))}${v.note&&v.note!==hh?.name?' · '+esc(v.note):''} — employee account</span></span><b>${money(v.amount)}</b><i></i><button type="button" data-avdel="${esc(v.id)}" aria-label="Delete advance"${lk?' disabled':''}>✕</button></li>`}).join('')}
function listHTML(k){
  const en=E[date]?.[k]||{},hs=H[k==='i'?'income':'expense'].filter(h=>en[h.id]);
  const ar=advRows(k);
  if(!hs.length)return ar||'<li class="none">No entries yet</li>';
  const lk=isLocked(date)||!canWrite();
  const brs=E[date]?.dr||{},nts=E[date]?.nt||{},lns=E[date]?.ln||{};
  let run=0;const dfg=dayFigures(date);
  const out=hs.map(h=>{const nk=k+':'+h.id,L=lns[nk],ei=esc(h.id);run=r2(run+(+en[h.id]||0));
    let r=`<li><span>${esc(h.name)}${isOnline(h)?`<em class="tag">${esc(acc(headMoney(h)).name)}</em>`:''}${k==='i'&&brs[h.id]?`<span class="drs">${Object.entries(brs[h.id]).sort((p,q)=>(+q[1]||0)-(+p[1]||0)).map(([x,a])=>esc(drName(x))+' '+money(a)).join(' · ')}</span>`:''}${!L&&nts[nk]?`<span class="drs nar">${esc(nts[nk])}</span>`:''}${L?`<span class="drs nar">${L.length} entries</span>`:''}<span class="drs run">Running total ${money(run)}</span></span><b>${money(en[h.id])}</b><button type="button" data-rcpt="${k}:${ei}" aria-label="${k==='i'?'Receipt':'Payment voucher'} PDF">PDF</button>${L?'<i></i>':`<button type="button" data-ed="${k}:${ei}"${lk?' disabled':''}>Edit</button>`}<button type="button" data-del="${k}:${ei}" aria-label="Delete all"${lk?' disabled':''}>✕</button></li>`;
    if(L)r+=L.map((x,i)=>`<li class="sub"><span>${i+1}. ${x.nt?esc(x.nt):'—'}</span><b>${money(x.v)}</b><i></i><button type="button" data-edl="${k}:${ei}:${i}"${lk?' disabled':''}>Edit</button><button type="button" data-dell="${k}:${ei}:${i}" aria-label="Delete entry"${lk?' disabled':''}>✕</button></li>`).join('');
    return r}).join('');
  const foot=k==='i'?`<li class="foot"><span>Opening cash in hand</span><b>${money(dfg.cih)}</b></li><li class="foot"><span>Total income (cash + online)</span><b>${money(dfg.ai)}</b></li><li class="foot big"><span>Opening cash + cash income</span><b>${money(r2(dfg.cih+dfg.ci))}</b></li>`:`<li class="foot big"><span>Total expenses</span><b>${money(dfg.ae)}</b></li>`;
  return out+ar+foot;
}
function fillForm(){
  if(!date)return;
  $('incList').innerHTML=listHTML('i');$('expList').innerHTML=listHTML('e');
  const lk=isLocked(date),dis=!canWrite()||lk;
  ['headQ','amt','narr','multi','addBtn','calcBtn','clearDay','empSel'].forEach(i=>$(i).disabled=dis);
  const d=pd(date);$('dayname').textContent=`${WD[d.getDay()]} · ${ymName(date.slice(0,7))}`;
  $('date').value=date;
  const c=CL[date];
  $('lockText').innerHTML=lk?`<b>Din band hai</b> · counted ${money(c.counted)}${+c.diff?` · farq <span class="${c.diff<0?'neg':''}">${money(c.diff)}</span>`:''}${c.note?' · '+esc(c.note):''}${role.admin?'':' · reopen sirf owner kar sakta hai'}`:(role.write?'Din khula hai — entries ho sakti hain.':'Aap sirf dekh sakte hain.');
  $('closeBtn').textContent=lk?'Reopen day':'Close day';
  $('closeBtn').disabled=!ready||(lk?!role.admin:!role.write);
  headInfo();updateKpis();
}
function updateKpis(){
  const r=dayFigures(date);
  $('k-cih').textContent=money(r.cih);$('k-ci').textContent=money(r.ci);$('k-oi').textContent=money(r.oi);
  $('k-ex').textContent=money(r.ae);$('k-cl').textContent=money(r.cl);
  $('incTot').textContent=money(r.ai);$('expTot').textContent=money(r.ae);
  $('incSplit').innerHTML=`<span class="sp o">Opening cash <b>${money(r.cih)}</b></span><span class="sp c">Cash income <b>${money(r.ci)}</b></span><span class="sp">Online / bank <b>${money(r.oi)}</b></span>`;
  $('expSplit').innerHTML=`<span class="sp c">Cash in hand <b>${money(r.ce)}</b></span><span class="sp">Online / bank <b>${money(r.ae-r.ce)}</b></span>`;
  const banks=moneyList().filter(a=>a.id!=='cash');
  $('k-bank').textContent=banks.length?'Bank & wallets: '+money(banks.reduce((t,a)=>t+balTo(a.id,date),0)):'';
}
function empUpdate(){
  const w=$('empWrap');if(!w)return;const[k,id]=(sel||':').split(':'),h=sel?headById(k,id):null,on=!!h&&isEmpH(k,h);w.hidden=!on;if(!on)return;
  const cur=$('empSel').value,act=Object.values(ST).filter(s=>!s.off&&s.status!=='left').sort((a,b)=>a.name.localeCompare(b.name));
  $('empSel').innerHTML='<option value="">— Chunein —</option><option value="n">Normal expense (employee nahi)</option>'+act.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}${s.code?' · '+esc(s.code):''}</option>`).join('');
  if([...$('empSel').options].some(o=>o.value===cur))$('empSel').value=cur;
}
const isSgy=h=>!!h&&(h.sgy!=null?!!h.sgy:/surger/i.test(h.name||''));
function sgFill(){
  const w=$('sgWrap');if(!w)return;const h=sel&&sel.startsWith('i:')?headById('i',sel.slice(2)):null;
  if(!h||!isSgy(h)){w.hidden=true;return}
  w.hidden=false;const list=(C.surgeries||[]).slice().sort((a,b)=>a.localeCompare(b)),cur=$('narr').value.trim(),s=$('sgSel');
  s.innerHTML='<option value="">— Surgery name chunein —</option>'+list.map(n=>`<option value="${esc(n)}"${n===cur?' selected':''}>${esc(n)}</option>`).join('')+'<option value="__new">＋ Naya surgery name…</option>';
  s.disabled=!canWrite()||isLocked(date);
}
function headInfo(){
  empUpdate();sgFill();
  if(!sel){$('addBtn').textContent='Add';return}
  const[k,id]=sel.split(':'),cur=+(E[date]?.[k]?.[id])||0,h=headById(k,id);if(!h)return;
  const dw=k==='i'&&isDrw(h),mul=multiOn()&&!dw;
  $('addBtn').textContent=edLine>=0?'Update':mul?'Add':cur?'Update':'Add';
  const a=acc(headAcc(h)),m=acc(headMoney(h));
  $('headInfo').textContent=(k==='i'?`Dr ${m.name} · Cr ${a.name}`:`Dr ${a.name} · Cr ${m.name}`)+(edLine>=0?` · entry ${edLine+1} badal rahi hai`:cur?(mul?` · is din is head mein pehle se ${money(cur)} hai, nayi entry us mein jama hogi`:` · is din pehle se ${money(cur)} hai, naya amount us ki jagah aayega`):'');
}
const getLines=(d,k,id)=>{const e=E[d],nk=k+':'+id;if(e?.ln?.[nk]?.length>1)return e.ln[nk].map(x=>({v:+x.v,nt:x.nt||''}));const v=+(e?.[k]?.[id])||0;return v?[{v,nt:e?.nt?.[nk]||''}]:[]};
const ntText=(en,k,id)=>{const nk=k+':'+id;return en?.ln?.[nk]?.length>1?en.ln[nk].map(x=>x.nt).filter(Boolean).join('; '):(en?.nt?.[nk]||'')};
function setLines(d,k,id,arr,br){
  arr=arr.map(x=>({v:+x.v||0,nt:String(x.nt||'').trim().slice(0,200)})).filter(x=>x.v);
  const v=r2(arr.reduce((s,x)=>s+x.v,0));
  return arr.length>1?setEntry(d,k,id,v,br,'',arr):setEntry(d,k,id,v,br,arr[0]?.nt||'',[]);
}
function setEntry(d,k,id,v,br,nt,ln){
  if(isLocked(d)){status('Ye din band hai');return}
  const old=+(E[d]?.[k]?.[id])||0;const oldBr=JSON.stringify(E[d]?.dr?.[id]||null);
  const nk=k+':'+id,oldNt=E[d]?.nt?.[nk]||'',newNt=nt===undefined?oldNt:(v?String(nt).trim().slice(0,200):'');
  const oldLn=E[d]?.ln?.[nk]||null;const newLn=!v?null:ln===undefined?(oldLn&&old===v?oldLn:null):(ln.length>1?ln:null);
  if(old===v&&newNt===oldNt&&JSON.stringify(newLn)===JSON.stringify(oldLn)&&(br===undefined||JSON.stringify(v?br:null)===oldBr))return;
  const en=E[d]?{i:{...E[d].i},e:{...E[d].e},dr:{...(E[d].dr||{})},nt:{...(E[d].nt||{})},ln:{...(E[d].ln||{})}}:{i:{},e:{},dr:{},nt:{},ln:{}};
  if(v)en[k][id]=v;else delete en[k][id];
  if(v&&newNt&&!newLn)en.nt[nk]=newNt;else delete en.nt[nk];
  if(newLn)en.ln[nk]=newLn;else delete en.ln[nk];
  if(k==='i'){if(v&&br&&Object.keys(br).length)en.dr[id]=br;else if(!v||br!==undefined)delete en.dr[id]}
  if(!Object.keys(en.i).length&&!Object.keys(en.e).length)delete E[d];else E[d]=en;
  dirty.add(d);status('Saving…');bump();fillForm();renderSheet();
  audit(v?(old?'Entry changed':'Entry added'):'Entry deleted',`${d} · ${headById(k,id)?.name}: ${old?money(old)+' → ':''}${v?money(v):'removed'}${v&&br?' ('+Object.entries(br).sort((p,q)=>(+q[1]||0)-(+p[1]||0)).map(([x,a])=>drName(x)+' '+money(a)).join(', ')+')':''}${newLn?' · '+newLn.length+' entries':''}${newNt?' · '+newNt:''}`);
  return flush(d);
}
function flush(d){
  if(!dirty.has(d))return Promise.resolve();
  const en=E[d];
  return write('entries/'+d,en?{date:d,i:en.i,e:en.e,dr:en.dr||{},nt:en.nt||{},ln:en.ln||{},t:Date.now()}:null).then(()=>{dirty.delete(d);if(local)status('Saved in this browser')},()=>{});
}
function setDate(d){date=d;const ym=d.slice(0,7);if(ym!==month){month=ym;$('month').value=ym;renderSheet()}if(sel)headInfo();fillForm();if(!$('drPanel').hidden)openDrPanel();snap()}
function renderSheet(){
  if(!month)return;
  $('sheetTitle').textContent=ymName(month);
  const t=todayISO();
  const rows=days(month).map(d=>({d,has:!!E[d],...dayFigures(d)}));
  $('sheet').tBodies[0].innerHTML=rows.map(x=>`<tr class="${x.has?'':'empty'}"><td><button data-go="${x.d}">${esc(longDate(x.d))}</button></td><td>${money(x.cih)}</td><td>${x.ci?money(x.ci):''}</td><td>${x.oi?money(x.oi):''}</td><td>${x.ai?money(x.ai):''}</td><td>${x.ae?money(x.ae):''}</td><td>${money(x.cl)}</td><td>${CL[x.d]?'Closed':(x.has&&x.d<t?'<span class="neg">Open</span>':'')}</td></tr>`).join('');
  const s=k=>rows.reduce((t,x)=>t+x[k],0);
  $('sheet').tFoot.innerHTML=`<tr><td>Month total</td><td>${money(rows[0].cih)}</td><td>${money(s('ci'))}</td><td>${money(s('oi'))}</td><td>${money(s('ai'))}</td><td>${money(s('ae'))}</td><td>${money(rows[rows.length-1].cl)}</td><td></td></tr>`;
}

/* ---------- day close ---------- */
function openClose(){
  if(isLocked(date)){
    if(!role.admin)return;
    if(!$('closeBtn').dataset.c){$('closeBtn').dataset.c=1;$('closeBtn').textContent='Tap again to reopen';setTimeout(()=>{delete $('closeBtn').dataset.c;fillForm()},4000);return}
    delete $('closeBtn').dataset.c;
    const c=CL[date];delete CL[date];write('close/'+date,null);audit('Day reopened',`${date} (counted ${money(c.counted)}, diff ${money(c.diff)})`);bump();renderAll();return;
  }
  $('cdTitle').textContent='Close day · '+shortDate(date);
  $('den').innerHTML=DEN.map(v=>`<span>Rs ${v.toLocaleString('en-US')}</span><input inputmode="numeric" data-den="${v}" aria-label="Count of Rs ${v}" placeholder="0"><b id="dn${v}">0</b>`).join('');
  $('cdNote').value='';cdCalc();$('closeDlg').hidden=false;$('den').querySelector('input').focus();
}
function cdCalc(){
  let t=0;$('den').querySelectorAll('input').forEach(i=>{const n=Math.max(0,Math.floor(+i.value||0));const v=n*+i.dataset.den;t+=v;$('dn'+i.dataset.den).textContent=money(v)});
  const sys=balTo('cash',date),df=r2(t-sys);
  $('cdSys').textContent=money(sys);$('cdCnt').textContent=money(t);$('cdDiff').textContent=money(df);$('cdDiff').className=df<0?'neg':'';
  return{t,sys,df};
}
function doClose(){
  const{t,sys,df}=cdCalc();const den={};$('den').querySelectorAll('input').forEach(i=>{if(+i.value)den[i.dataset.den]=Math.floor(+i.value)});
  const doc={date,den,counted:t,system:sys,diff:df,post:$('cdPost').checked&&!!df,note:$('cdNote').value.trim(),by:role.id||'',t:Date.now()};
  CL[date]=doc;write('close/'+date,doc);audit('Day closed',`${date} · system ${money(sys)} · counted ${money(t)}${df?' · diff '+money(df):''}`);
  $('closeDlg').hidden=true;bump();renderAll();$('closeBtn').focus();
}

/* ---------- calculator ---------- */
let tape=[],centry='';
const cTot=()=>tape.reduce((t,x)=>t+x,0);
function cDraw(){
  $('tape').innerHTML=tape.length?tape.map((x,i)=>`<li class="${x<0?'neg':''}"><span>${x<0?'− ':'+ '}${Math.abs(x).toLocaleString('en-US')}</span><button type="button" data-rm="${i}" aria-label="Remove">✕</button></li>`).join(''):'<li class="none">Values yahan jama hongi</li>';
  $('tape').scrollTop=1e6;$('cEntry').textContent=centry||'0';$('cTotal').textContent=money(cTot());
}
function cPush(sign){const v=Number(centry);if(centry&&isFinite(v)&&v)tape.push(sign*v);centry='';cDraw()}
function cKey(k){
  if(/^\d+$/.test(k)){if(centry.replace('.','').length<12)centry=(centry==='0'?'':centry)+k}
  else if(k==='.'){if(!centry.includes('.'))centry=(centry||'0')+'.'}
  else if(k==='back')centry=centry.slice(0,-1);
  else if(k==='C'){centry?centry='':tape=[]}
  else if(k==='+')return cPush(1);
  else if(k==='-')return cPush(-1);
  cDraw();
}
function cOpen(){if($('calcBtn').disabled)return;const v=parse($('amt').value);tape=v?[v]:[];centry='';cDraw();$('calc').hidden=false;$('cUse').focus()}
function cClose(){$('calc').hidden=true;$('amt').focus()}
function cUse(){cPush(1);const t=r2(cTot());$('amt').value=t?t.toLocaleString('en-US'):'';$('amt').classList.remove('bad');$('calc').hidden=true;$('addBtn').focus()}

/* ---------- journal vouchers ---------- */
let jv=null;
const TPL=[
 ['Cash bank mein jama kiya',[['bank1','dr'],['cash','cr']]],['Bank se cash nikala',[['cash','dr'],['bank1','cr']]],
 ['Capital daala (bank)',[['bank1','dr'],['capital','cr']]],['Loan mila (bank)',[['bank1','dr'],['loanpay','cr']]],['Loan wapas kiya (bank)',[['loanpay','dr'],['bank1','cr']]],
 ['Asset khareeda (bank)',[['fa_equip','dr'],['bank1','cr']]],['Asset udhaar khareeda (supplier)',[['fa_equip','dr'],['pay_sup','cr']]],['Supplier ko adaigi (bank)',[['pay_sup','dr'],['bank1','cr']]],
 ['Doctor share payable banaya',[['','dr'],['pay_dr','cr']]],['Doctor share ki adaigi (cash)',[['pay_dr','dr'],['cash','cr']]],
 ['Panel / insurance ka bill',[['recv_panel','dr'],['','cr']]],['Panel / insurance se wasooli (bank)',[['bank1','dr'],['recv_panel','cr']]],
 ['Drawing (bank)',[['drawings','dr'],['bank1','cr']]]
];
function jvNew(tpl){jv={id:'',date:date||todayISO(),narr:tpl?tpl[0]:'',lines:tpl?tpl[1].map(([a])=>({a,dr:'',cr:''})):[{a:'',dr:'',cr:''},{a:'',dr:'',cr:''}]};drawJv();snap()}
function drawJv(){
  $('jvTitle').textContent=jv.id?`Edit ${jv.no||'voucher'}`:'New journal voucher';
  $('jvDate').value=jv.date;$('jvNarr').value=jv.narr;
  $('jvLines').tBodies[0].innerHTML=jv.lines.map((l,i)=>`<tr><td class="l"><select data-jl="${i}" data-f="a" aria-label="Account" style="width:100%;min-width:220px"><option value="">— Account —</option>${accOptions(l.a)}</select></td><td><input data-jl="${i}" data-f="dr" inputmode="decimal" aria-label="Debit" value="${esc(l.dr)}" style="width:130px;text-align:right"></td><td><input data-jl="${i}" data-f="cr" inputmode="decimal" aria-label="Credit" value="${esc(l.cr)}" style="width:130px;text-align:right"></td><td><button type="button" data-jrm="${i}" aria-label="Remove line">✕</button></td></tr>`).join('');
  const dis=!canWrite();['jvAdd','jvSave','jvDate','jvNarr','jvTpl'].forEach(i=>$(i).disabled=dis);
  jvTotals();
}
function jvTotals(){let d=0,c=0;jv.lines.forEach(l=>{d+=parse(l.dr)||0;c+=parse(l.cr)||0});const diff=r2(d-c);$('jvLines').tFoot.innerHTML=`<tr><td>Total${diff?` · <span class="neg">difference ${money(Math.abs(diff))}</span>`:''}</td><td>${money(d)}</td><td>${money(c)}</td><td></td></tr>`;return{d,c,diff}}
function jvSave(){
  const msg=t=>{$('jvMsg').textContent=t};
  const lines=jv.lines.map(l=>({a:l.a,dr:parse(l.dr),cr:parse(l.cr)})).filter(l=>l.a&&(l.dr||l.cr));
  if(jv.lines.some(l=>parse(l.dr)===null||parse(l.cr)===null))return msg('Amount sahi likhein.');
  if(lines.length<2)return msg('Kam az kam do lines (account aur amount) chahiye.');
  if(lines.some(l=>l.dr&&l.cr))return msg('Ek line mein Dr ya Cr, dono nahi.');
  const t=jvTotals();if(t.diff)return msg('Dr aur Cr barabar nahi — farq '+money(Math.abs(t.diff)));
  if(!jv.date)return msg('Date chunein.');
  if(isLocked(jv.date))return msg(`${shortDate(jv.date)} band hai — pehle reopen karein.`);
  if(jv.id&&J[jv.id]&&isLocked(J[jv.id].date))return msg('Is voucher ka din band hai.');
  let id=jv.id,no=jv.no;
  if(!id){id='jv'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const y=jv.date.slice(0,4);const n=Object.values(J).filter(x=>x.date?.startsWith(y)&&/^JV-/.test(x.no||'')).length+1;no=`JV-${y}-${String(n).padStart(3,'0')}`}
  const doc={id,no,date:jv.date,narr:jv.narr.trim(),lines,t:Date.now(),by:role.id||'',...(jv.tag?{tag:jv.tag}:{})};
  const isNew=!jv.id;J[id]=doc;write('jv/'+id,doc);audit(isNew?'Voucher added':'Voucher changed',`${no} · ${shortDate(doc.date)} · ${money(t.d)} · ${doc.narr}`);
  msg(`${no} saved`);jvNew();renderView();
}

/* ---------- payroll ---------- */
let prYm='',prBusy=false,prTab='sheet',empEdit=null,attTimer=0;
function renderPayroll(){if(prBusy)return;prBusy=true;try{renderPayroll_()}finally{prBusy=false}}
function renderPayroll_(){
  if(isHr()){prTab='emp';document.querySelectorAll('.ptabs,#prNote,#v-payroll .vh .foot').forEach(e=>e.hidden=true)}
  if(!prYm)prYm=month;$('prMonth').value=prYm;$('prHead').textContent='Payroll · '+ymName(prYm);
  document.querySelectorAll('[data-pt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.pt===prTab));
  document.querySelectorAll('[data-pp]').forEach(d=>d.hidden=d.dataset.pp!==prTab);
  $('prVia').innerHTML=accOptions(PR[prYm]?.via||'cash',moneyAccs)+`<option value="pay_sal"${PR[prYm]?.via==='pay_sal'?' selected':''}>Salaries Payable (baad mein adaigi)</option>`;
  const c=prCalc(prYm),posted=!!c.p.posted;
  $('prVia').disabled=!payOk()||!ready||posted;
  const unm=c.rows.filter(r=>r.unmarked).length;
  $('prNote').innerHTML=posted?`<div class="note ok">Posted on ${shortDate(monthEnd(prYm))}: Dr Salaries &amp; Wages ${money(c.gross-c.other)}${c.adv?` · Cr Staff Advances ${money(c.adv)}`:''}${c.loan?` · Cr Staff Loans ${money(c.loan)}`:''}${c.sec?` · Cr Security Deposits ${money(c.sec)}`:''}${c.eobi?` · Cr EOBI Payable ${money(c.eobi)}`:''}${c.fine?` · Cr Staff Fines ${money(c.fine)}`:''} ${c.secRet?` · Dr Security Deposits ${money(c.secRet)}`:''} · Cr ${Object.entries(c.byVia).filter(([,v])=>v).map(([a,v])=>esc(acc(a).name)+' '+money(v)).join(' + ')}. Badlaav ke liye pehle Unpost karein.</div>`:
    (unm?`<div class="note">${unm} employee${unm>1?'s':''} ki haazri mukammal nahi — <button data-pt="att" style="min-height:32px">Attendance</button> mein khali din mark karein.</div>`:'')+(Object.keys(ST).length?'':'<div class="note info">Pehle "Employees" tab mein staff add karein.</div>');
  if(prTab==='sheet')renderPrSheet(c);if(prTab==='att')renderAtt(c);if(prTab==='emp')renderEmp();if(prTab==='loan')renderLoans();if(prTab==='stmt')renderStmt();
}
const moneyAccsList=()=>accounts().filter(a=>!a.off&&moneyAccs(a)).sort(sortAcc);
function renderPrSheet(c){
  const posted=!!c.p.posted,ed=payOk()&&ready&&!posted;
  const inpP=r=>`<input class="${r.paidManual?'man':''}" data-pr="${esc(r.s.id)}" data-f="paidDays" inputmode="decimal" value="${r.paidManual?esc(r.paidDays):''}" placeholder="manual"${ed?'':' disabled'} aria-label="Paid days manual ${esc(r.s.name)}" title="Type days to override the attendance count">`;
  const inp=(r,f,v,tip)=>`<input data-pr="${esc(r.s.id)}" data-f="${f}" inputmode="decimal" value="${v?esc(v):''}"${ed?'':' disabled'} aria-label="${f} ${esc(r.s.name)}"${tip?` title="${esc(tip)}"`:''}>`;
  const dI=(r,f,tip)=>{const man=r.man[f],val=r[f],au=r.auto[f];return `<input class="${man?'man':''}" data-pr="${esc(r.s.id)}" data-f="${f}" inputmode="decimal" value="${(man||posted)?(val||(man?'0':'')):''}" placeholder="${au?money(au):''}" title="${man?'Manual entry. Clear the box to return to the automatic amount.':'Automatic'+(au?': '+money(au):'')+'. Type an amount to override.'}"${ed?'':' disabled'} aria-label="${f} ${esc(r.s.name)}">`};
  const q=($('prQ')?.value||'').trim().toLowerCase();
  const shown=q?c.rows.filter(r=>[r.s.name,r.s.code,r.s.des,r.s.dept].join(' ').toLowerCase().includes(q)):c.rows;
  const mt=v=>v?money(v):'',bl=v=>v?(v<0?`<b class="neg">${money(v)}</b>`:money(v)):'';
  const vopts=moneyAccsList().map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')+'<option value="pay_sal">Salaries payable (pay later)</option>';
  const viaSel=r=>`<select class="${r.via!==(c.p.via||'cash')?'man':''}" data-pr="${esc(r.s.id)}" data-f="via"${ed?'':' disabled'} aria-label="Paid from ${esc(r.s.name)}">${vopts.replace(`value="${esc(r.via)}"`,`value="${esc(r.via)}" selected`)}</select>`;
  const chips=[['Employees',c.rows.length],['Gross',money(c.gross)],['EOBI',money(c.eobi)],['Loan returned',money(c.loan)],['Advance deducted',money(c.adv)],['Security deducted',money(c.sec)],...(c.secRet?[['Security refunded',money(c.secRet)]]:[]),['Total deductions',money(c.ded)],['Net payable',money(c.net),'net']];
  $('prSum').innerHTML=chips.map(([l,v,k])=>`<div${k?` class="${k}"`:''}><b>${v}</b><span>${l}</span></div>`).join('')+Object.entries(c.byVia).filter(([,v])=>v).map(([a,v])=>`<div class="via"><b>${money(v)}</b><span>Paid from ${esc(acc(a).name)}</span></div>`).join('');
  $('prT').tBodies[0].innerHTML=shown.map(r=>`<tr><td class="l nm"><b>${esc(r.s.name)}</b><span class="pdays">${esc(r.s.des||'')}${r.s.code?' · '+esc(r.s.code):''}</span></td><td>${money(r.basic)}</td><td class="pdc"><div class="pdr"><b>${r.legacy?money(r.paidDays):`${r.paidDays}/${r.dim}`}</b>${inpP(r)}</div><span class="pdays">${r.legacy?'(purana hisaab)':`<i class="cP">P${r.cnt.P}</i> <i class="cA">A${r.cnt.A}</i> <i>L${r.cnt.L}</i> <i>H${r.cnt.H}</i>${r.cnt.S?` <i>S${r.cnt.S}</i>`:''}${r.lv.lateN?` <i title="${r.lv.lateN} late / early = ${r.lv.lateShort} short leave">T/E${r.lv.lateN}</i>`:''}${r.lv.sand?` <i class="cA" title="Saturday + Monday leave: Sunday counted as leave">Sand${r.lv.sand}</i>`:''} <i>O${r.cnt.O}</i>${r.unmarked?` <span class="neg">${r.unmarked} blank</span>`:''}`}</span></td><td>${money(r.earned)}</td><td>${inp(r,'extraDays',r.extraDays,'Rate '+money(r.perDay)+' per day'+(!r.legacy&&r.cnt.X&&!r.extraManual?' · counted from attendance':''))}${r.extraAmt?`<span class="pdays">${money(r.extraAmt)}</span>`:''}</td><td>${inp(r,'otHours',r.otHours,'Rate '+money(r.otRate)+' per hour')}</td><td>${r.otAmt?money(r.otAmt):''}${r.otHours?`<span class="pdays" title="${r.otRateSrc==='sheet'?'Rate typed in this sheet row':r.otRateSrc==='emp'?'Fixed OT rate saved in the employee record':'Automatic: basic ÷ days ÷ 8'}">@ ${money(r.otRate)}/hr${r.otRateSrc==='auto'?'':' ⚠'}</span>`:''}</td><td>${inp(r,'bonus',r.bonus)}</td><td><b>${money(r.gross)}</b></td><td class="sep">${dI(r,'eobi')}</td><td class="sep tk">${mt(r.tk.loan)}</td><td>${dI(r,'loan')}</td><td class="bal">${bl(r.after.loan)}</td><td class="sep tk">${mt(r.tk.adv)}</td><td>${dI(r,'adv')}</td><td class="bal">${bl(r.after.adv)}</td><td class="sep tk">${mt(r.tk.sec)}</td><td>${dI(r,'sec')}</td><td>${inp(r,'secRet',r.secRet,'Security returned to the employee with this salary')}</td><td class="bal">${bl(r.after.sec)}</td><td class="sep">${inp(r,'fine',r.fine)}</td><td>${inp(r,'other',r.other)}</td><td>${r.ded?money(r.ded):''}</td><td><b class="${r.net<0?'neg':''}">${money(r.net)}</b></td><td class="via">${viaSel(r)}</td></tr>`).join('')||`<tr><td colspan="25" class="empty">No employees${q?' match your search':''}.</td></tr>`;
  const S=f=>money(c.rows.reduce((t,r)=>t+f(r),0));
  $('prT').tFoot.innerHTML=`<tr><td>Total (${c.rows.length})</td><td>${money(c.basic)}</td><td></td><td>${money(c.earned)}</td><td>${money(c.extraAmt)}</td><td>${c.otHours||''}</td><td>${money(c.otAmt)}</td><td>${money(c.bonus)}</td><td>${money(c.gross)}</td><td>${money(c.eobi)}</td><td>${S(r=>r.tk.loan)}</td><td>${money(c.loan)}</td><td>${S(r=>r.after.loan)}</td><td>${S(r=>r.tk.adv)}</td><td>${money(c.adv)}</td><td>${S(r=>r.after.adv)}</td><td>${S(r=>r.tk.sec)}</td><td>${money(c.sec)}</td><td>${money(c.secRet)}</td><td>${S(r=>r.after.sec)}</td><td>${money(c.fine)}</td><td>${money(c.other)}</td><td>${money(c.ded)}</td><td>${money(c.net)}</td><td></td></tr>`;
  $('prPost').textContent=posted?'Unpost (edit)':'Post payroll';$('prPost').disabled=!payOk()||!ready||isLocked(monthEnd(prYm));
  {const fx=Object.values(ST).filter(s=>+s.otRate>0&&inMonthSt(s));const b=$('prOtFix');b.hidden=!fx.length||posted;b.textContent=`OT rate: ${fx.length} employee(s) have a fixed rate saved → reset to auto`;b.title=fx.slice(0,6).map(s=>s.name+' '+money(s.otRate)+'/hr').join(', ')}
  $('prAuto').disabled=!ed;$('prViaAll').disabled=!ed;
  {const can=payOk()&&ready&&!isLocked(monthEnd(prYm));$('prPostTop').hidden=posted;$('prUnpostTop').hidden=!posted;$('prPostTop').disabled=$('prUnpostTop').disabled=!can;$('prStat').className='pill '+(posted?'ok':'draft');$('prStat').textContent=posted?'Salary posted':'Draft (not posted)'}
}
const balTip=(o,g)=>`pichla ${money(o)}${g?(g>0?' + ':' − ')+money(Math.abs(g)):''}`;
function renderAtt(c){
  const ym=prYm,dim=c.dim,ed=canWrite()&&!c.p.posted,ds=days(ym);
  const head=`<thead><tr><th class="nm">Employee</th>${ds.map((d,i)=>{const w=pd(d).getDay();return `<th class="${w===0?'sun':''}">${i+1}<br>${WD[w][0]}</th>`}).join('')}<th>P</th><th>A</th><th>L</th><th>H</th><th>S</th><th>T</th><th>E</th><th>O</th><th>X</th><th title="Sundays counted as leave (Saturday + Monday leave)">Sand.</th><th>Paid</th></tr></thead>`;
  const body=c.rows.map(r=>{const a=(c.p.att?.[r.s.id]||'').padEnd(dim,'-');return `<tr data-ar="${esc(r.s.id)}"><td class="nm">${esc(r.s.name)}</td>${[...a.slice(0,dim)].map((ch,i)=>`<td><button class="ac ${ch==='-'?'':ch}" data-as="${esc(r.s.id)}" data-d="${i}" aria-label="${esc(r.s.name)} day ${i+1}: ${ATT_L[ch]||ch}"${ed?'':' disabled'}>${ch==='-'?'':ch}</button></td>`).join('')}${attTot(a,dim)}</tr>`}).join('');
  $('attT').innerHTML=head+'<tbody>'+(body||`<tr><td class="nm empty" colspan="${dim+13}">Koi active employee nahi.</td></tr>`)+'</tbody>';
  $('attFill').disabled=!ed;const R=payRules();if($('ruleSand')){$('ruleSand').checked=R.sandwich;$('ruleLate').checked=R.late;$('ruleSand').disabled=$('ruleLate').disabled=!ed}
}
function attTot(a,dim){const ap=attPay(a,dim,prYm),c=ap.c;return ['P','A','L','H','S','T','E','O','X'].map(k=>`<td data-t="${k}">${c[k]||''}</td>`).join('')+`<td data-t="sand">${ap.sand||''}</td><td data-t="paid" title="${ap.lateShort?ap.lateN+' late/early = '+ap.lateShort+' short leave. ':''}${ap.sand?ap.sand+' sandwich Sunday. ':''}"><b>${ap.paid}</b></td>`}
function attSet(sid,d,ch){
  const p=PR[prYm]||{ym:prYm,rows:{},att:{}};if(p.posted)return;const dim=days(prYm).length;
  const a=[...(p.att?.[sid]||'').padEnd(dim,'-')];a[d]=ch;const att={...(p.att||{}),[sid]:a.join('').replace(/-+$/,'')};
  PR[prYm]={...p,att};bump();
  const b=document.querySelector(`[data-as="${CSS.escape(sid)}"][data-d="${d}"]`);if(b){b.className='ac '+(ch==='-'?'':ch);b.textContent=ch==='-'?'':ch;b.setAttribute('aria-label',`${staffName(sid)} day ${d+1}: ${ATT_L[ch]}`)}
  const tr=document.querySelector(`[data-ar="${CSS.escape(sid)}"]`);if(tr){tr.querySelectorAll('[data-t]').forEach(x=>x.remove());tr.insertAdjacentHTML('beforeend',attTot(att[sid].padEnd(dim,'-'),dim))}
  clearTimeout(attTimer);attTimer=setTimeout(()=>{savePayroll();$('attMsg').textContent='Saved'},600);$('attMsg').textContent='Saving…';
}
/* ---- hospital assets issued to employees (stored inside the employee record: staff.assets) ---- */
const astAll=sid=>{const a=ST[sid]&&ST[sid].assets;return Array.isArray(a)?a:[]};
const astPend=sid=>astAll(sid).filter(a=>!a.ret);
const astRecov=sid=>r2(astAll(sid).reduce((t,a)=>t+(a.ret?(+a.recover||0):0),0));
const AST_C={good:'Good',damaged:'Damaged',lost:'Lost'};
let astSid=null,astRetId=null;
function astSave(s,what,detail){ST[s.id]=s;write('staff/'+s.id,s);audit(what,`${s.code?s.code+' ':''}${s.name} · ${detail}`);bump();renderPayroll();astDraw()}
function astDraw(){
  const s=ST[astSid];if(!s){$('astDlg').hidden=true;return}
  const L=astAll(s.id),P=L.filter(a=>!a.ret),tot=r2(L.reduce((t,a)=>t+(+a.value||0),0)),pv=r2(P.reduce((t,a)=>t+(+a.value||0),0)),w=empOk()&&ready;
  $('astTitle').textContent=`Hospital assets — ${s.name}${s.code?' ('+s.code+')':''}`;
  $('astSum').innerHTML=L.length?`<b>${L.length}</b> item(s) issued · total value <b>Rs ${money(tot)}</b> · not yet returned: <b class="${P.length?'astp':'astok'}">${P.length}</b>${P.length?` (Rs ${money(pv)})`:''}${P.length&&s.status==='left'?' — final settlement is blocked until these are returned':''}`:'No assets issued to this employee yet.';
  $('astT').tBodies[0].innerHTML=L.map((a,i)=>`<tr><td>${i+1}</td><td class="l"><b>${esc(a.item||'')}</b></td><td class="l">${esc(a.model||'')}</td><td class="l">${esc(a.serial||'')}</td><td class="l">${esc(a.detail||'')}</td><td>${a.value?money(a.value):''}</td><td>${a.issued?esc(shortDate(a.issued)):''}</td><td class="l">${a.ret?`<span class="astok">Returned ${esc(shortDate(a.ret))}</span>${a.retCond&&a.retCond!=='good'?` <span class="astp">${AST_C[a.retCond]||''}${a.recover?' · recover Rs '+money(a.recover):''}</span>`:''}${a.retNote?`<span class="pdays">${esc(a.retNote)}</span>`:''}`:'<span class="astp">With employee</span>'}</td><td>${w?(a.ret?`<button type="button" data-astu="${esc(a.id)}">Undo return</button>`:`<button type="button" data-astr="${esc(a.id)}">Mark returned</button> <button type="button" class="danger" data-astd="${esc(a.id)}">Delete</button>`):''}</td></tr>`).join('')||'<tr><td colspan="9" class="empty">No assets yet.</td></tr>';
  $('astF').hidden=!w;if(!w)$('astRet').hidden=true;
}
function openAst(id){
  if(!ST[id])return;astSid=id;astRetId=null;$('astRet').hidden=true;$('astMsg').textContent='';$('astF').reset();$('astF').elements.issued.value=todayISO();
  astDraw();$('astDlg').hidden=false;
}
function astAdd(e){
  e.preventDefault();const f=$('astF'),m=$('astMsg');if(!empOk()||!ready||!ST[astSid])return;
  const g=k=>f.elements[k].value.trim(),item=g('prod');if(!item){m.textContent='Item / product name is required.';f.elements.prod.focus();return}
  let val=0;if(g('value')!==''){val=parse(g('value'));if(val===null||val<0){m.textContent='Value must be a number.';f.elements.value.focus();return}}
  const a={id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),item,issued:g('issued')||todayISO()};
  for(const k of ['model','serial','detail']){if(g(k))a[k]=g(k)}if(val)a.value=val;
  const s={...ST[astSid],assets:[...astAll(astSid),a]};m.textContent='';
  astSave(s,'Asset issued',`${item}${a.model?' '+a.model:''}${a.serial?' #'+a.serial:''} · value ${money(val)}`);
  f.reset();f.elements.issued.value=todayISO();f.elements.prod.focus();
}
function astRetCond(){const a=astAll(astSid).find(x=>x.id===astRetId);if(!a)return;const c=$('astRCond').value,r=$('astRRec');r.disabled=c==='good';r.value=c==='lost'?(a.value||''):'';}
function astClick(e){
  const t=e.target,r=t.closest('[data-astr]'),d=t.closest('[data-astd]'),u=t.closest('[data-astu]');if(!empOk()||!ready)return;
  if(r){astRetId=r.dataset.astr;const a=astAll(astSid).find(x=>x.id===astRetId);if(!a)return;$('astRet').hidden=false;$('astRTitle').textContent=`Return: ${a.item}${a.model?' '+a.model:''}`;$('astRDate').value=todayISO();$('astRCond').value='good';$('astRNote').value='';astRetCond();$('astRet').scrollIntoView({block:'nearest'})}
  if(d){if(d.dataset.c){const s={...ST[astSid],assets:astAll(astSid).filter(x=>x.id!==d.dataset.astd)};const a=astAll(astSid).find(x=>x.id===d.dataset.astd);astSave(s,'Asset deleted',`${a?a.item:''}`)}else{d.dataset.c=1;d.textContent='Sure?';setTimeout(()=>{if(d.isConnected){delete d.dataset.c;d.textContent='Delete'}},4000)}}
  if(u){const a=astAll(astSid).find(x=>x.id===u.dataset.astu);if(!a)return;if(u.dataset.c){const n={...a};delete n.ret;delete n.retCond;delete n.recover;delete n.retNote;astSave({...ST[astSid],assets:astAll(astSid).map(x=>x.id===a.id?n:x)},'Asset return undone',a.item)}else{u.dataset.c=1;u.textContent='Sure?';setTimeout(()=>{if(u.isConnected){delete u.dataset.c;u.textContent='Undo return'}},4000)}}
}
function astRetDo(){
  const m=$('astMsg'),a=astAll(astSid).find(x=>x.id===astRetId);if(!a||!empOk()||!ready)return;
  const dt=$('astRDate').value,c=$('astRCond').value;if(!dt){m.textContent='Return date is required.';return}
  if(a.issued&&dt<a.issued){m.textContent='Return date cannot be before the issue date.';return}
  let rec=0;if(c!=='good'&&$('astRRec').value.trim()!==''){rec=parse($('astRRec').value);if(rec===null||rec<0){m.textContent='Recovery amount must be a number.';return}}
  const n={...a,ret:dt,retCond:c,recover:c==='good'?0:rec};const note=$('astRNote').value.trim();if(note)n.retNote=note;else delete n.retNote;
  m.textContent='';astRetId=null;$('astRet').hidden=true;
  astSave({...ST[astSid],assets:astAll(astSid).map(x=>x.id===a.id?n:x)},'Asset returned',`${a.item} · ${AST_C[c]}${n.recover?' · recover '+money(n.recover):''}`);
}
const astClr=sid=>{const L=sid?astAll(sid):[];if(!L.length)return[];const P=L.filter(a=>!a.ret);return[Hd('Hospital assets issued'),{t:'table',head:['Item','Model','Serial / tag','Value (Rs)','Returned'],rows:L.map(a=>[a.item||'',a.model||'',a.serial||'',a.value?pm(+a.value):'-',a.ret?'Yes · '+hrD(a.ret)+(a.retCond&&a.retCond!=='good'?' ('+(AST_C[a.retCond]||'')+')':''):'No'])},P_(P.length?`${P.length} item(s) not yet returned. Final settlement cannot be prepared until all assets are returned.`:'All hospital assets have been returned.',{b:1})]};
function astFnfBlock(){const p=hrEmpId&&hrTpl(hrT).id==='fnf'?astPend(hrEmpId):[];return p}
function renderEmp(){
  const showLeft=$('empShowLeft').checked,ad=empOk()&&ready;
  const list=Object.values(ST).filter(s=>showLeft||(!s.off&&s.status!=='left')).sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})||a.name.localeCompare(b.name));
  $('empT').tBodies[0].innerHTML=list.map(s=>{const b=staffBal(s.id);return `<tr${s.status==='left'||s.off?' class="empty"':''}><td>${esc(s.code||'')}</td><td class="l"><b>${esc(s.name)}</b>${s.father?`<span class="pdays">s/o ${esc(s.father)}</span>`:''}${s.cnic?`<span class="pdays">CNIC ${esc(s.cnic)}</span>`:''}</td><td class="l">${esc(s.des||'')}</td><td class="l">${esc(s.dept||'')}</td><td class="l">${esc(s.phone||'')}</td><td>${money(s.salary)}</td><td>${s.join?esc(shortDate(s.join)):''}${s.status==='left'?`<span class="pdays">Left ${s.left?esc(shortDate(s.left)):''}</span>`:''}</td><td class="l"><span class="bals">${b.adv?`<span>Adv ${money(b.adv)}</span>`:''}${b.loan?`<span>Loan ${money(b.loan)}</span>`:''}${b.sec?`<span>Security ${money(b.sec)}</span>`:''}${astPend(s.id).length?`<span class="astp">Assets ${astPend(s.id).length} · Rs ${money(astPend(s.id).reduce((t,a)=>t+(+a.value||0),0))}</span>`:''}</span></td><td><button data-emped="${esc(s.id)}"${ad?'':' disabled'}>Edit</button> <button data-empas="${esc(s.id)}">Assets${astAll(s.id).length?' ('+astAll(s.id).length+')':''}</button> <button data-empst="${esc(s.id)}">Statement</button>${payOk()?` <button data-empdel="${esc(s.id)}" class="danger">Delete</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="9" class="empty">Abhi koi employee nahi — "+ Naya employee" dabayein.</td></tr>';
  $('empNew').disabled=!ad;$('empXlPick').disabled=!ad;
}
const EMP_NUM=['salary','otRate','eobi','loanInst','secPct','secMonthly','secTarget','openAdv','openLoan','openSec'];
function openEmp(id){
  empEdit=id||null;const s=id?ST[id]:{status:'active',join:todayISO()};const f=$('empF');if(!f.dataset.gt){f.dataset.gt=1;f.elements.gender.addEventListener('change',empSyncTitle)}
  $('empTitle').textContent=id?'Edit · '+s.name:'Naya employee';$('empMsg').textContent='';{const b=$('empDel');b.hidden=!(id&&payOk());delete b.dataset.c;b.textContent='Delete employee'}
  [...f.elements].forEach(el=>{if(!el.name)return;const v=s[el.name];el.value=v==null?'':(EMP_NUM.includes(el.name)&&v!==''?Number(v).toLocaleString('en-US'):v)});
  empSyncTitle();if(s.title)f.elements.title.value=s.title;empPick('des',EMP_DES,s.des||'');empPick('dept',EMP_DEPT,s.dept||'');if(!f.elements.code.value)f.elements.code.value=nextEmpCode();$('empDlg').hidden=false;f.elements.name.focus();
}
const EMP_DES=['Accountant','Cashier','Cleaner','Coordinator','Doctor','Driver','Lab Technician','Nurse','Pharmacist','Receptionist','Security Guard','Ward Boy','Ward Girl'];
const EMP_DEPT=['Accounts','Admin','Emergency','HR','Housekeeping','IPD','Lab','OPD','OT','Pharmacy','Radiology','Reception','Ward'];
function empRecode(){
  const b=$('empRecode');if(!empOk()||!ready)return;
  const list=Object.values(ST).filter(s=>/^QMC-(\d+)$/i.test(String(s.code||'').trim()));
  if(!list.length){toast?.('No employee code starts with QMC-','good');return}
  if(!b.dataset.c){b.dataset.c=1;b.dataset.t=b.textContent;b.textContent=`Confirm: change ${list.length} code(s)`;setTimeout(()=>{if(b.isConnected&&b.dataset.c){delete b.dataset.c;b.textContent=b.dataset.t}},5000);return}
  delete b.dataset.c;b.textContent=b.dataset.t;
  const taken=new Set(Object.values(ST).map(s=>String(s.code||'').trim().toUpperCase()));let n=0,skip=[];
  list.forEach(s=>{const nc=String(s.code).trim().replace(/^QMC-/i,'EMP-');if(taken.has(nc.toUpperCase())){skip.push(s.code);return}taken.add(nc.toUpperCase());const d={...s,code:nc};ST[s.id]=d;write('staff/'+s.id,d);n++});
  audit('Employee codes changed',`${n} code(s) QMC- to EMP-`);bump();renderPayroll();
  toast?.(`${n} employee code(s) changed to EMP-…${skip.length?` · skipped (EMP code already exists): ${skip.join(', ')}`:''}`,skip.length?'bad':'good');
}

/* ---- Data check: scans every employee and payroll entry ---- */
function dataCheck(){
  const L=[],add=(sev,s,msg,fix)=>L.push({sev,sid:s?.id,who:s?((s.code?s.code+' · ':'')+s.name):'General',msg,fix});
  const act=Object.values(ST).filter(s=>!s.off),td=todayISO();
  const norm=v=>String(v||'').trim().replace(/\s+/g,' ');
  const dig=v=>String(v||'').replace(/\D/g,'');
  const cnt=(f)=>{const m={};act.forEach(s=>{const k=f(s);if(k)(m[k]=m[k]||[]).push(s)});return m};
  const dupC=cnt(s=>norm(s.code).toUpperCase()),dupI=cnt(s=>dig(s.cnic).length===13?dig(s.cnic):''),dupN=cnt(s=>s.name?(norm(s.name)+'|'+norm(s.father)).toUpperCase():'');
  act.forEach(s=>{
    if(!norm(s.name))add('err',s,'Name is empty');
    else if(s.name!==norm(s.name)||s.name===s.name.toLowerCase()&&/[a-z]/.test(s.name))add('warn',s,`Name has extra spaces or all lowercase: "${s.name}"`,'name');
    if(!(+s.salary>0))add('err',s,'Basic salary is zero or missing');
    if(!norm(s.code))add('err',s,'Employee code is missing');
    else{if(dupC[norm(s.code).toUpperCase()].length>1)add('err',s,`Employee code ${s.code} is used by ${dupC[norm(s.code).toUpperCase()].length} employees`);
      if(s.code!==norm(s.code).toUpperCase())add('warn',s,`Code "${s.code}" is not upper case / has spaces`,'code')}
    if(s.cnic){if(dig(s.cnic).length!==13)add('err',s,`CNIC "${s.cnic}" is not 13 digits`);else if(dupI[dig(s.cnic)].length>1)add('err',s,`CNIC ${s.cnic} is used by ${dupI[dig(s.cnic)].length} employees`)}
    else add('warn',s,'CNIC is missing');
    if(s.phone&&(dig(s.phone).length<10||dig(s.phone).length>13))add('warn',s,`Phone "${s.phone}" looks wrong`);
    if(s.name&&s.father&&dupN[(norm(s.name)+'|'+norm(s.father)).toUpperCase()]?.length>1)add('err',s,'Same name and father name appears twice (duplicate employee?)');
    if(!s.join)add('warn',s,'Joining date is missing');else if(s.join>td)add('warn',s,`Joining date ${s.join} is in the future`);
    if(s.status==='left'&&!s.left)add('err',s,'Status is Left but leaving date is empty');
    if(s.left&&s.join&&s.left<s.join)add('err',s,`Leaving date ${s.left} is before joining date ${s.join}`);
    if(s.status!=='left'&&s.left)add('warn',s,'Has a leaving date but status is not Left');
    if(s.gender==='Male'&&/^(Miss|Mrs\.|Ms\.)$/.test(s.title||''))add('err',s,`Gender Male but title "${s.title}"`);
    if(s.gender==='Female'&&s.title==='Mr.')add('err',s,'Gender Female but title "Mr."');
    if(s.gender==='Male'&&!s.title)add('warn',s,'Title is missing (Male → Mr.)','title');
    if(!s.gender)add('warn',s,'Gender is not set');
    if(+s.otRate>0)add('warn',s,`Fixed OT rate ${money(s.otRate)}/hr is saved (automatic would be ${money(r2((+s.salary||0)/30/8))}/hr)`,'otrate');
    ['openAdv','openLoan','openSec','eobi','loanInst','secMonthly','secTarget','secPct'].forEach(k=>{if(s[k]!=null&&+s[k]<0)add('err',s,`${k} is negative`)});
    if(+s.secPct>100)add('err',s,'Security % is above 100');
    if(+s.eobi>+s.salary)add('err',s,'EOBI is more than the salary');
    const b=staffBal(s.id);
    if(b.adv<-0.5)add('err',s,`Advance balance is negative (${money(b.adv)}): more recovered than given`);
    if(b.loan<-0.5)add('err',s,`Loan balance is negative (${money(b.loan)}): more recovered than given`);
    if(b.sec<-0.5)add('err',s,`Security held is negative (${money(b.sec)})`);
    if(+s.secTarget>0&&b.sec>+s.secTarget+0.5)add('warn',s,`Security held ${money(b.sec)} is above its target ${money(s.secTarget)}`);
    if(+s.loanInst>0&&b.loan>0&&+s.loanInst>b.loan+0.5)add('warn',s,`Loan installment ${money(s.loanInst)} is more than the loan balance ${money(b.loan)}`);
    if(s.status==='left'&&(b.adv>0.5||b.loan>0.5))add('warn',s,`Left, but still owes advance ${money(Math.max(0,b.adv))} / loan ${money(Math.max(0,b.loan))}`);
    (s.assets||[]).forEach(a=>{if(!norm(a.item||a.prod))add('warn',s,'An asset row has no product name');if(a.ret&&a.issued&&a.ret<a.issued)add('err',s,`Asset "${a.item}" returned before it was issued`)});
  });
  Object.values(AV).forEach(v=>{if(!ST[v.staff])add('err',null,`Advance/loan/security entry ${v.date||''} ${money(v.amount)} belongs to a deleted employee`);else if(!(+v.amount>0))add('err',ST[v.staff],`Entry of ${v.date||''} has zero or invalid amount`);else if(v.date&&v.date>td)add('warn',ST[v.staff],`Entry dated in the future (${v.date}, ${money(v.amount)})`)});
  const c=prCalc(prYm);
  if(!c.p.posted)c.rows.forEach(r=>{if(r.legacy)return;if(r.unmarked===r.dim&&!r.paidManual)add('warn',r.s,`Attendance not marked for ${ymName(prYm)}`);else if(r.unmarked>0&&!r.paidManual)add('warn',r.s,`${r.unmarked} day(s) not marked in ${ymName(prYm)}`);if(r.net<0)add('err',r.s,`Net pay is negative in ${ymName(prYm)} (${money(r.net)})`)});
  Object.keys(PR).filter(ym=>PR[ym].posted&&ym!==prYm).sort().forEach(ym=>{prCalc(ym).rows.forEach(r=>{if(r.net<0)add('err',r.s,`Posted ${ymName(ym)}: net pay is negative (${money(r.net)})`);if(!ST[r.s.id])add('err',null,`Posted ${ymName(ym)} has a payroll row for a deleted employee`)})});
  return L;
}
function dcFix(sid,kind){
  const s=ST[sid];if(!s)return 0;const d={...s};
  if(kind==='name')d.name=String(s.name).trim().replace(/\s+/g,' ').split(' ').map(w=>w===w.toLowerCase()||w===w.toUpperCase()?w.charAt(0).toUpperCase()+w.slice(1).toLowerCase():w).join(' ');
  else if(kind==='code')d.code=String(s.code).trim().replace(/\s+/g,'').toUpperCase();
  else if(kind==='title')d.title='Mr.';
  else if(kind==='otrate')delete d.otRate;
  else return 0;
  ST[sid]=d;write('staff/'+sid,d);return 1;
}
function renderCheck(){
  const L=dataCheck(),box=$('dcBox'),err=L.filter(x=>x.sev==='err').length,warn=L.length-err,fixable=L.filter(x=>x.fix).length;
  box.hidden=false;
  box.innerHTML=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><b>Data check</b> · ${Object.values(ST).filter(s=>!s.off).length} employees · <span class="neg"><b>${err}</b> errors</span> · <b>${warn}</b> warnings${fixable?` <button type="button" id="dcAll" class="primary">Fix ${fixable} safe issue(s)</button>`:''} <button type="button" id="dcClose">Close</button></div>${L.length?`<div class="tw" style="max-height:340px;overflow:auto"><table class="t"><thead><tr><th>Level</th><th class="l">Employee</th><th class="l">Problem</th><th></th></tr></thead><tbody>${L.map((x,i)=>`<tr><td><b class="${x.sev==='err'?'neg':''}">${x.sev==='err'?'Error':'Warning'}</b></td><td class="l">${esc(x.who)}</td><td class="l">${esc(x.msg)}</td><td>${x.fix?`<button type="button" data-dcfix="${i}">Fix</button>`:''}</td></tr>`).join('')}</tbody></table></div><p class="hint">Errors and warnings without a Fix button need a decision by you: open the employee and correct it. "Safe" fixes only tidy spelling/format, set Mr. for Male, or clear a saved OT rate; nothing else is changed.</p>`:'<p>No problems found.</p>'}`;
  box._L=L;
}

const inMonthSt=s=>!s.off&&!s.left;
function empOtAuto(ev){
  const b=ev?.currentTarget||$('empOtAuto');if(!empOk()||!ready)return;
  const list=Object.values(ST).filter(s=>+s.otRate>0);
  if(!list.length){toast?.('No employee has a saved OT rate. All use basic ÷ days ÷ 8.','good');return}
  if(!b.dataset.c){b.dataset.c=1;b.dataset.t=b.textContent;b.textContent=`Confirm: clear OT rate of ${list.length} employee(s)`;setTimeout(()=>{if(b.isConnected&&b.dataset.c){delete b.dataset.c;b.textContent=b.dataset.t}},5000);return}
  delete b.dataset.c;b.textContent=b.dataset.t;
  list.forEach(s=>{const d={...s};delete d.otRate;ST[s.id]=d;write('staff/'+s.id,d)});
  audit('OT rates reset',`${list.length} employee(s): OT rate now basic ÷ days in month ÷ 8 (x1)`);bump();renderPayroll();
  toast?.(`OT rate cleared for ${list.length} employee(s). Now basic ÷ days ÷ 8 (x1).`,'good');
}
function nextEmpCode(){
  let best=null;
  Object.values(ST).forEach(s=>{const m=/^(.*?)(\d+)$/.exec(String(s.code||'').trim());if(!m)return;const n=parseInt(m[2],10);if(!best||n>best.n)best={p:m[1],n,w:m[2].length}});
  if(!best)return 'EMP-001';
  return best.p.replace(/^QMC-$/i,'EMP-')+String(best.n+1).padStart(best.w,'0');
}
function empPick(name,presets,cur){
  const sel=document.querySelector(`#empF select[name=${name}]`),box=$(name+'New');
  const seen=new Map();[...(cur?[cur]:[]),...Object.values(ST).map(s=>String(s[name]||'').trim()).filter(Boolean),...presets].forEach(v=>{const k=v.toLowerCase();if(!seen.has(k))seen.set(k,v)});
  const opts=[...seen.values()].sort((a,b)=>a.localeCompare(b));
  sel.innerHTML='<option value="">— Select —</option>'+opts.map(v=>`<option>${esc(v)}</option>`).join('')+'<option value="__new">+ Add new…</option>';
  sel.value=cur||'';box.hidden=true;box.value='';
  if(!sel.dataset.b){sel.dataset.b=1;sel.addEventListener('change',()=>{box.hidden=sel.value!=='__new';if(!box.hidden)box.focus()})}
}
function empRefs(id){let pm=0;Object.values(PR).forEach(p=>{if(p&&p.rows&&p.rows[id])pm++});const av=Object.values(AV).filter(v=>v.staff===id).length,hr=Object.values(HRD).filter(r=>r.staff===id).length;return{pm,av,hr}}
function delEmp(id,btn){
  if(!payOk()){toast?.('Employee delete karne ki ijazat nahi','bad');return}
  const s=ST[id];if(!s)return;
  if(!btn.dataset.c){
    const r=empRefs(id),bits=[];if(r.pm)bits.push(r.pm+' month payroll');if(r.av)bits.push(r.av+' advance/loan entries');if(r.hr)bits.push(r.hr+' HR letters');if(astAll(id).length)bits.push(astAll(id).length+' asset(s)');
    btn.dataset.c=1;btn.dataset.t=btn.textContent;btn.textContent='Confirm delete';
    const m=$('empMsg');if(m&&!$('empDlg').hidden)m.textContent=bits.length?`${s.name} ka ${bits.join(', ')} ka record mojood hai. Delete se employee list se hat jayega. Job chhorne wale ke liye delete ke bajaye Edit mein Status badlein. Dobara dabayein to delete ho jayega.`:`${s.name} delete ho jayega. Dobara dabayein to confirm hoga.`;
    setTimeout(()=>{if(btn.isConnected&&btn.dataset.c){delete btn.dataset.c;btn.textContent=btn.dataset.t||'Delete'}},5000);return}
  delete ST[id];write('staff/'+id,null);audit('Employee deleted',`${s.code?s.code+' ':''}${s.name} · basic ${money(s.salary)}`);
  $('empDlg').hidden=true;bump();renderPayroll();toast?.(`${s.name} deleted`,'good');
}
function saveEmp(e){
  e.preventDefault();const f=$('empF'),o={};
  for(const el of f.elements){if(!el.name)continue;const v=el.value.trim();if(EMP_NUM.includes(el.name)){if(v===''){continue}const n=parse(v);if(n===null){$('empMsg').textContent=`"${el.closest('label').firstChild.textContent.trim()}" sahi number nahi.`;el.focus();return}o[el.name]=n}else if(v)o[el.name]=v}
  for(const k of ['des','dept']){if(f.elements[k].value==='__new'){const t=$(k+'New').value.trim().replace(/\s+/g,' ');if(t)o[k]=t;else delete o[k]}}
  if(!o.name){$('empMsg').textContent='Naam zaroori hai.';return}
  if(!o.salary&&o.salary!==0){$('empMsg').textContent='Basic salary likhein.';return}
  if(o.cnic&&!/^\d{5}-?\d{7}-?\d$/.test(o.cnic)){$('empMsg').textContent='CNIC 13 hindsay hona chahiye (35202-1234567-1).';return}
  if(o.status==='left'&&!o.left)o.left=todayISO();if(o.status!=='left')delete o.left;
  const id=empEdit||'s'+Date.now().toString(36);const old=ST[id];const doc={...o,id,...(old?.off?{off:old.off}:{}),...(old?.assets?{assets:old.assets}:{})};
  ST[id]=doc;write('staff/'+id,doc);audit(old?'Employee changed':'Employee added',`${doc.code?doc.code+' ':''}${doc.name} · basic ${money(doc.salary)}`);
  $('empDlg').hidden=true;bump();renderPayroll();toast?.(`${doc.name} saved`,'good');
  if(doc.status==='left'&&astPend(id).length)setTimeout(()=>toast?.(`${astPend(id).length} hospital asset(s) not returned yet — final settlement is blocked until they are returned`,'bad'),600);
}
function renderLoans(){
  {const T0=txns();let cr=0,dr=0;T0.forEach(t=>t.lines.forEach(l=>{if(l.a==='sec_dep'){cr+=l.cr;dr+=l.dr}}));const held=Object.values(ST).reduce((t,s)=>t+staffBal(s.id).sec,0),a=acc('sec_dep');
   const el=$('secAcc');if(el)el.innerHTML=`<b>${esc(a.code)} · ${esc(a.name)}</b> (liability account, always active): deposits ${money(cr)} − returned ${money(dr)} = <b>${money(r2(cr-dr+(+a.ob||0)))}</b> in the ledger · employees' security held: <b>${money(r2(held))}</b>${Math.abs(r2(cr-dr+(+a.ob||0))-r2(held))>0.5?' · <span class="neg">does not match: check the account opening balance</span>':' · matches'}`}
  const act=Object.values(ST).filter(s=>!s.off&&s.status!=='left').sort((a,b)=>a.name.localeCompare(b.name));
  const cur=$('avStaff').value;$('avStaff').innerHTML=act.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');if(cur)$('avStaff').value=cur;
  const via=$('avVia').value||'cash';$('avVia').innerHTML=accOptions(via,moneyAccs);if(!$('avDate').value)$('avDate').value=todayISO();
  ['avKind','avStaff','avDate','avAmt','avVia','avNote','avAdd'].forEach(i=>$(i).disabled=!canWrite());
  {const c=prCalc(prYm);$('regHead').textContent=`Mahana balance register · ${ymName(prYm)}${c.p.posted?' (posted)':' (draft — salary post hone par pakka)'}`;
    const rs=c.rows.filter(r=>r.mb.open.adv||r.mb.open.loan||r.mb.open.sec||r.mb.given.adv||r.mb.given.loan||r.mb.given.secIn||r.mb.given.secOut||r.adv||r.loan||r.sec);
    const S={};const add=(k,v)=>S[k]=(S[k]||0)+v;const cell=v=>`<td>${v?money(v):'–'}</td>`;
    const body=rs.map(r=>{const m=r.mb,v=[m.open.adv,m.given.adv,r.adv,r.after.adv,m.open.loan,m.given.loan,r.loan,r.after.loan,m.open.sec,m.given.secIn-m.given.secOut,r.sec,r.after.sec];v.forEach((x,i)=>add(i,x));return `<tr><td class="l">${esc(r.s.name)}</td>${v.map((x,i)=>i%4===3?`<td><b>${money(x)}</b></td>`:cell(x)).join('')}</tr>`}).join('');
    $('regT').innerHTML=`<thead><tr><th class="l" rowspan="2">Employee</th><th colspan="4" style="text-align:center">Advance</th><th colspan="4" style="text-align:center">Loan</th><th colspan="4" style="text-align:center">Security</th></tr><tr>${'<th>Pichla</th><th>+ Diya</th><th>− Katauti</th><th>Naya</th>'.repeat(2)}<th>Pichla</th><th>+ Jama / − wapas</th><th>+ Salary se</th><th>Naya</th></tr></thead><tbody>${body||'<tr><td colspan="13" class="empty">Is mahine koi loan, advance ya security nahi.</td></tr>'}</tbody>${rs.length?`<tfoot><tr><td>Total</td>${Array.from({length:12},(_,i)=>`<td>${money(S[i]||0)}</td>`).join('')}</tr></tfoot>`:''}`;}
  const all=Object.values(ST).sort((a,b)=>a.name.localeCompare(b.name));let T={adv:0,loan:0,sec:0};
  $('balT').tBodies[0].innerHTML=all.map(s=>{const b=staffBal(s.id);if(!b.adv&&!b.loan&&!b.sec)return '';T.adv+=b.adv;T.loan+=b.loan;T.sec+=b.sec;return `<tr><td class="l">${esc(s.name)}${s.status==='left'?' <span class="hint">(left)</span>':''}</td><td>${money(b.adv)}</td><td>${money(b.loan)}</td><td>${s.loanInst?money(s.loanInst):''}</td><td>${money(b.sec)}</td><td><button data-empst="${esc(s.id)}">Statement</button></td></tr>`}).join('')||'<tr><td colspan="6" class="empty">Koi baqi balance nahi.</td></tr>';
  $('balT').tFoot.innerHTML=`<tr><td>Total</td><td>${money(T.adv)}</td><td>${money(T.loan)}</td><td></td><td>${money(T.sec)}</td><td></td></tr>`;
  $('avH').tBodies[0].innerHTML=Object.values(AV).sort((a,b)=>a.date<b.date?1:-1).map(v=>`<tr><td>${esc(shortDate(v.date))}</td><td class="l">${esc(staffName(v.staff))}</td><td class="l">${SK_L[v.kind||'adv']}</td><td class="l">${esc(acc(v.via||'cash').name)}</td><td class="l">${esc(v.note||'')}</td><td>${money(v.amount)}</td><td><button data-avdel="${esc(v.id)}"${role.admin&&!isLocked(v.date)?'':' disabled'}>✕</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">Abhi koi len-den nahi.</td></tr>';
}
function stmtRows(sid,from,to){
  const s=ST[sid];if(!s)return{rows:[],s};const ev=[],ord={open:0,adv:1,loan:1,secin:1,secref:1,asset:2,hr:3,pay:4};
  if(s.openAdv||s.openLoan||s.openSec)ev.push({d:s.join||'',k:'open',type:'Opening',t:'Opening balance (brought in at joining)',adv:+s.openAdv||0,loan:+s.openLoan||0,sec:+s.openSec||0});
  Object.values(AV).filter(v=>v.staff===sid).forEach(v=>{const a=+v.amount||0,k=v.kind||'adv';ev.push({d:v.date,k,type:k==='adv'?'Advance':k==='loan'?'Loan':'Security',t:SK_L[k]+(v.via?' · via '+acc(v.via).name:'')+(v.note?' · '+v.note:''),adv:k==='adv'?a:0,loan:k==='loan'?a:0,sec:k==='secin'?a:k==='secref'?-a:0,amt:a})});
  Object.keys(PR).filter(ym=>PR[ym].posted&&PR[ym].rows?.[sid]).forEach(ym=>{const r=prCalc(ym).rows.find(x=>x.s.id===sid);if(!r)return;const parts=[r.eobi&&`EOBI ${money(r.eobi)}`,r.loan&&`loan ${money(r.loan)}`,r.adv&&`advance ${money(r.adv)}`,r.sec&&`security ${money(r.sec)}`,r.fine&&`fine ${money(r.fine)}`,r.other&&`other ${money(r.other)}`].filter(Boolean),at=(()=>{const a=PR[ym].att?.[sid];if(!a)return '';const c=attCounts(a,days(ym).length);return ` · P ${c.P} A ${c.A} L ${c.L}${c.H?' H '+c.H:''}`})();ev.push({d:monthEnd(ym),k:'pay',type:'Salary',t:`Salary ${ymName(ym)} · ${r.paidDays}${r.legacy?'':'/'+r.dim} days${at}${r.otAmt?` · OT ${money(r.otAmt)}`:''}${+r.bonus?` · bonus ${money(r.bonus)}`:''}${parts.length?' · deducted: '+parts.join(', '):''}${r.secRet?' · security refunded '+money(r.secRet):''}${r.via&&r.via!=='cash'?' · paid from '+acc(r.via).name:''}`,gross:r.gross,ded:r.ded,net:r.net,adv:-r.adv,loan:-r.loan,sec:r.sec-(r.secRet||0),sal:{secRet:+r.secRet||0,eobi:+r.eobi||0,loan:+r.loan||0,adv:+r.adv||0,sec:+r.sec||0,fine:+r.fine||0,other:+r.other||0}})});
  astAll(sid).forEach(a=>{const nm=`${a.item||''}${a.model?' '+a.model:''}${a.serial?' #'+a.serial:''}`;if(a.issued)ev.push({d:a.issued,k:'asset',type:'Asset',t:`Asset issued: ${nm}${a.value?' · value Rs '+money(a.value):''}`});if(a.ret)ev.push({d:a.ret,k:'asset',type:'Asset',t:`Asset returned: ${nm} · ${AST_C[a.retCond]||'Good'}${a.recover?' · recover Rs '+money(a.recover):''}${a.retNote?' · '+a.retNote:''}`})});
  Object.values(HRD).filter(r=>r.staff===sid).forEach(r=>{ev.push({d:r.date||'',k:'hr',type:'HR',t:`${hrTpl(r.type).n} · ${r.no||''}`})});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(ord[a.k]||0)-(ord[b.k]||0));
  let A=0,L=0,S=0;const f=from||'',t2=to||'9999-12-31',all=ev.map(e=>{A=r2(A+(e.adv||0));L=r2(L+(e.loan||0));S=r2(S+(e.sec||0));return{...e,A,L,S}});
  const before=all.filter(e=>f&&e.d<f),rows=all.filter(e=>(!f||e.d>=f)&&e.d<=t2);
  const lb=before[before.length-1],open=lb?{A:lb.A,L:lb.L,S:lb.S}:{A:0,L:0,S:0};
  const tot={gross:0,ded:0,net:0,eobi:0,loan:0,adv:0,sec:0,fine:0,other:0,months:0,advGiven:0,loanGiven:0,secIn:0,secOut:0};
  rows.forEach(e=>{if(e.k==='pay'){tot.months++;tot.gross+=e.gross||0;tot.ded+=e.ded||0;tot.net+=e.net||0;for(const k of ['eobi','loan','adv','sec','fine','other'])tot[k]+=e.sal[k];tot.secOut+=e.sal.secRet||0}else if(e.k==='adv')tot.advGiven+=e.amt;else if(e.k==='loan')tot.loanGiven+=e.amt;else if(e.k==='secin')tot.secIn+=e.amt;else if(e.k==='secref')tot.secOut+=e.amt});
  for(const k in tot)tot[k]=r2(tot[k]);
  const last=rows[rows.length-1],close=last?{A:last.A,L:last.L,S:last.S}:open;
  return{s,rows,open,close,tot,from:f,to:to||''};
}
const stPer=()=>({from:$('stFrom').value||'',to:$('stTo').value||''});
const stPerTxt=(f,t)=>f||t?`${f?shortDate(f):'start'} to ${t?shortDate(t):'today'}`:'All time';
function stmtTable(d){
  const rows=[];
  if(d.from)rows.push({d:d.from,type:'',t:'Balance brought forward',A:d.open.A,L:d.open.L,S:d.open.S,bf:1});
  d.rows.forEach(e=>rows.push(e));
  return rows;
}
function renderStmt(){
  const cur=$('stSel').value;$('stSel').innerHTML=Object.values(ST).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${esc(s.id)}">${esc(s.name)}${s.status==='left'?' (left)':''}</option>`).join('');if(cur&&ST[cur])$('stSel').value=cur;
  const pr=stPer(),d=stmtRows($('stSel').value,pr.from,pr.to),s=d.s;if(!s){$('stHead').innerHTML='';$('stT').tBodies[0].innerHTML='<tr><td colspan="9" class="empty">No employee yet.</td></tr>';return}
  const T=d.tot,P=astPend(s.id),chip=(l,v,c)=>`<div><span>${l}</span><b style="font-size:17px${c?';color:'+c:''}">${v}</b></div>`;
  $('stHead').innerHTML=`<div class="big3" style="margin-bottom:10px"><div><span>${esc(s.des||'Employee')}${s.dept?' · '+esc(s.dept):''}${s.code?' · '+esc(s.code):''}</span><b style="font-size:22px">${esc(s.name)}</b><span>Basic Rs ${money(s.salary)}${s.join?' · joined '+esc(shortDate(s.join)):''}${s.status==='left'?' · left '+(s.left?esc(shortDate(s.left)):''):''}${s.cnic?' · CNIC '+esc(s.cnic):''}${s.phone?' · '+esc(s.phone):''}</span></div><div><span>Period: ${esc(stPerTxt(d.from,d.to))}</span><b>Net paid ${money(T.net)}</b><span>${T.months} salary month(s) · gross ${money(T.gross)} · deductions ${money(T.ded)}</span></div><div><span>Balance at end of period</span><b style="font-size:18px">Adv ${money(d.close.A)} · Loan ${money(d.close.L)} · Sec ${money(d.close.S)}</b>${P.length?`<span class="astp">${P.length} asset(s) not returned (Rs ${money(P.reduce((t,a)=>t+(+a.value||0),0))})</span>`:''}</div></div>
<div class="big3" style="margin-bottom:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${chip('EOBI deducted',money(T.eobi))}${chip('Loan given / deducted',money(T.loanGiven)+' / '+money(T.loan))}${chip('Advance given / deducted',money(T.advGiven)+' / '+money(T.adv))}${chip('Security taken / returned',money(T.sec+T.secIn)+' / '+money(T.secOut))}${chip('Fine + other',money(T.fine+T.other))}</div>`;
  const tr=stmtTable(d);
  $('stT').tBodies[0].innerHTML=tr.map(x=>`<tr${x.bf?' style="font-weight:700;background:var(--mist)"':''}><td>${x.d?esc(shortDate(x.d)):''}</td><td class="l">${esc(x.type||'')}</td><td class="l">${esc(x.t)}</td><td>${x.gross?money(x.gross):''}</td><td>${x.ded?money(x.ded):''}</td><td>${x.net?money(x.net):''}</td><td>${money(x.A)}</td><td>${money(x.L)}</td><td>${money(x.S)}</td></tr>`).join('')+(d.rows.length?`<tr style="font-weight:700"><td></td><td></td><td class="l">Total for period · closing balance</td><td>${money(T.gross)}</td><td>${money(T.ded)}</td><td>${money(T.net)}</td><td>${money(d.close.A)}</td><td>${money(d.close.L)}</td><td>${money(d.close.S)}</td></tr>`:`<tr><td colspan="9" class="empty">No transactions in this period.</td></tr>`);
}
function savePayroll(){const p=PR[prYm]||{ym:prYm,rows:{}};write('payroll/'+prYm,{ym:prYm,rows:p.rows||{},att:p.att||{},via:p.via||'cash',posted:!!p.posted,cap30:p.cap30?1:0,t:Date.now()})}

/* ---------- periods & reports ---------- */
const P={from:'',to:''};
function setPeriod(k){
  const t=todayISO(),y=+t.slice(0,4);
  if(k==='today'){P.from=t;P.to=t}else if(k==='ytd'){P.from=y+'-01-01';P.to=t}else if(k==='month'){P.from=t.slice(0,8)+'01';P.to=t}else if(k==='last'){P.from=(y-1)+'-01-01';P.to=(y-1)+'-12-31'}
  $('pFrom').value=P.from;$('pTo').value=P.to;renderView();snap();
}
const perText=()=>`${shortDate(P.from)} – ${shortDate(P.to)}`;
function renderJvList(){
  const list=Object.values(J).filter(j=>!j.vt&&j.date>=P.from&&j.date<=P.to).sort((a,b)=>a.date<b.date?1:-1);
  $('jvList').tBodies[0].innerHTML=list.length?list.map(j=>{const amt=(j.lines||[]).reduce((t,l)=>t+(+l.dr||0),0),lk=isLocked(j.date);return `<tr><td>${esc(shortDate(j.date))}${lk?' <span class="hint">· closed</span>':''}</td><td>${esc(j.no||'')}</td><td class="l">${esc(j.narr||'')}</td><td class="l">${(j.lines||[]).map(l=>`${+l.dr?'Dr':'Cr'} ${esc(acc(l.a).name)}`).join('<br>')}</td><td>${money(amt)}</td><td><button data-jpdf="${esc(j.id)}">PDF</button> <button data-jed="${esc(j.id)}"${lk||!canWrite()?' disabled':''}>Edit</button> <button data-jdel="${esc(j.id)}"${lk||!role.admin?' disabled':''}>Delete</button></td></tr>`}).join(''):'<tr><td colspan="6" class="empty">Is period mein koi voucher nahi.</td></tr>';
}
const side=v=>v===0?'':(v>0?' Dr':' Cr');
function ledgerRows(id,from,to){
  const a=acc(id);const ob=isPL(a)?bal(id,fyStart(from),addDays(from,-1),false):balTo(id,addDays(from,-1));
  let run=ob,td=0,tc=0;const rows=postings().filter(p=>p.a===id&&p.d>=from&&p.d<=to).map(p=>{run=r2(run+p.dr-p.cr);td+=p.dr;tc+=p.cr;const other=p.ca?acc(p.ca).name:'';return{...p,run,part:(p.no?p.no+' ':'')+(other?(p.dr?'To ':'By ')+other:'')+(p.t&&p.t!==other?' · '+p.t:'')}});
  return{a,ob,rows,td:r2(td),tc:r2(tc),close:run};
}
function renderLedger(){
  const s=$('ledAcc');const cur=s.value||'cash';s.innerHTML=accOptions(cur);s.value=cur;
  const L=ledgerRows(cur,P.from,P.to);
  $('ledSub').textContent=`${L.a.code} · ${L.a.name}${bankLine(L.a)?' · '+bankLine(L.a):''} · ${perText()}`;
  $('ledT').tBodies[0].innerHTML=`<tr class="sub"><td>${esc(shortDate(P.from))}</td><td class="l">Opening balance b/f</td><td></td><td></td><td>${money(Math.abs(L.ob))}${side(L.ob)}</td></tr>`+(L.rows.map(p=>`<tr><td>${esc(shortDate(p.d))}</td><td class="l">${esc(p.part)}</td><td>${p.dr?money(p.dr):''}</td><td>${p.cr?money(p.cr):''}</td><td>${money(Math.abs(p.run))}${side(p.run)}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">Is period mein koi entry nahi.</td></tr>');
  $('ledT').tFoot.innerHTML=`<tr><td></td><td class="l">Closing balance c/f</td><td>${money(L.td)}</td><td>${money(L.tc)}</td><td>${money(Math.abs(L.close))}${side(L.close)}</td></tr>`;
}
function trial(){
  const to=P.to,fy=fyStart(to),bsT=totalsByAcc(null,to,true),plT=totalsByAcc(fy,to,false),prior=profit(null,addDays(fy,-1)),rows=[];
  accounts().slice().sort((a,b)=>typeOrder[a.type]-typeOrder[b.type]||sortAcc(a,b)).forEach(a=>{let v=isPL(a)?(plT[a.id]||0):(bsT[a.id]||0);if(a.id==='retained')v-=prior;v=r2(v);if(v)rows.push({a,v})});
  const dr=r2(rows.reduce((t,x)=>t+(x.v>0?x.v:0),0)),cr=r2(rows.reduce((t,x)=>t+(x.v<0?-x.v:0),0));
  return{rows,dr,cr};
}
function renderTrial(){
  const t=trial();
  $('tbSub').textContent=`As at ${shortDate(P.to)} · income & expenses for ${P.to.slice(0,4)} to date`;
  $('tbT').tBodies[0].innerHTML=t.rows.map(x=>`<tr><td>${esc(x.a.code)}</td><td class="l">${esc(x.a.name)}</td><td class="l">${TL[x.a.type]}</td><td>${x.v>0?money(x.v):''}</td><td>${x.v<0?money(-x.v):''}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">Abhi koi balance nahi.</td></tr>';
  $('tbT').tFoot.innerHTML=`<tr><td></td><td class="l">Total</td><td></td><td>${money(t.dr)}</td><td>${money(t.cr)}</td></tr>`;
  const d=r2(t.dr-t.cr);
  $('tbNote').innerHTML=d?`<div class="note">Trial balance barabar nahi: farq ${money(Math.abs(d))}. Ye opening balances ke farq se hai — Setup mein opening balances check karein.</div>`:'<div class="note ok">Trial balance barabar hai.</div>';
}
function pnl(from,to){
  const T=totalsByAcc(from,to,false),inc=[],exp=[];
  accounts().forEach(a=>{const v=r2(T[a.id]||0);if(!v)return;if(a.type==='income')inc.push({a,v:-v});if(a.type==='expense')exp.push({a,v})});
  inc.sort((x,y)=>y.v-x.v);exp.sort((x,y)=>y.v-x.v);
  const ti=r2(inc.reduce((t,x)=>t+x.v,0)),te=r2(exp.reduce((t,x)=>t+x.v,0));
  return{inc,exp,ti,te,net:r2(ti-te)};
}
function renderPnl(){
  const p=pnl(P.from,P.to);$('plSub').textContent=perText();
  $('plI').textContent=money(p.ti);$('plE').textContent=money(p.te);$('plN').textContent=money(Math.abs(p.net));$('plNl').textContent=p.net<0?'Net loss':'Net profit';
  const sec=(t,l,tot)=>`<tr class="grp"><td colspan="2">${t}</td></tr>`+(l.map(x=>`<tr><td class="l">${esc(x.a.name)}</td><td>${money(x.v)}</td></tr>`).join('')||'<tr><td class="l empty">—</td><td></td></tr>')+`<tr class="tot"><td class="l">Total ${t.toLowerCase()}</td><td>${money(tot)}</td></tr>`;
  $('plT').tBodies[0].innerHTML=sec('Income',p.inc,p.ti)+sec('Expenses',p.exp,p.te)+`<tr class="tot"><td class="l">${p.net<0?'Net loss':'Net profit'}</td><td class="${p.net<0?'neg':''}">${money(p.net)}</td></tr>`;
}
function bsheet(to){
  const fy=fyStart(to),T=totalsByAcc(null,to,true),prior=profit(null,addDays(fy,-1)),cur=profit(fy,to),g={};
  const add=(sec,grp,name,v)=>{(g[sec]??={})[grp]??=[];g[sec][grp].push({name,v:r2(v)})};
  accounts().slice().sort(sortAcc).forEach(a=>{const v=r2(T[a.id]||0);
    if(a.type==='asset'&&v)add('Assets',a.group||'Other assets',a.name,v);
    if(a.type==='liability'&&v)add('Liabilities',a.group||'Other liabilities',a.name,-v);
    if(a.type==='equity'){if(a.id==='retained'){const re=r2(-v+prior);if(re)add('Equity','Capital','Retained earnings (prior years)',re)}else if(v)add('Equity','Capital',a.name+(v>0?' (less)':''),-v)}});
  if(cur)add('Equity','Capital',cur<0?`Net loss ${to.slice(0,4)} to date`:`Net profit ${to.slice(0,4)} to date`,cur);
  const sum=s=>r2(Object.values(g[s]||{}).flat().reduce((t,x)=>t+x.v,0));
  return{g,A:sum('Assets'),L:sum('Liabilities'),E:sum('Equity')};
}
function renderBs(){
  const b=bsheet(P.to);$('bsSub').textContent=`As at ${shortDate(P.to)}`;
  $('bsA').textContent=money(b.A);$('bsL').textContent=money(b.L);$('bsE').textContent=money(b.E);
  const sec=(s,label)=>{const grps=b.g[s]||{};let h=`<tr class="grp"><td colspan="2">${label}</td></tr>`;
    for(const[gn,items]of Object.entries(grps)){if(s!=='Equity')h+=`<tr class="sub"><td class="l" colspan="2">${esc(gn)}</td></tr>`;h+=items.map(x=>`<tr><td class="l" style="padding-left:24px">${esc(x.name)}</td><td class="${x.v<0?'neg':''}">${money(x.v)}</td></tr>`).join('');if(s!=='Equity'&&items.length>1)h+=`<tr><td class="l" style="padding-left:24px"><i>Total ${esc(gn.toLowerCase())}</i></td><td><i>${money(items.reduce((t,x)=>t+x.v,0))}</i></td></tr>`}return h};
  $('bsT').tBodies[0].innerHTML=sec('Assets','Assets')+`<tr class="tot"><td class="l">Total assets</td><td>${money(b.A)}</td></tr>`+sec('Liabilities','Liabilities')+`<tr class="tot"><td class="l">Total liabilities</td><td>${money(b.L)}</td></tr>`+sec('Equity',"Owner's equity")+`<tr class="tot"><td class="l">Total equity</td><td>${money(b.E)}</td></tr><tr class="tot"><td class="l">Total liabilities &amp; equity</td><td>${money(b.L+b.E)}</td></tr>`;
  const d=r2(b.A-b.L-b.E);
  $('bsNote').innerHTML=d?`<div class="note">Balance sheet barabar nahi: farq ${money(Math.abs(d))}. Opening balances Dr aur Cr barabar karein (Setup).</div>`:'<div class="note ok">Assets = Liabilities + Equity ✓</div>';
}
function cashflow(from,to){
  const ms=new Set(moneyList().map(a=>a.id)),C2=C.accounts.filter(a=>a.group==='Cash & bank').map(a=>a.id);
  const open=r2(C2.reduce((t,id)=>t+balTo(id,addDays(from,-1)),0)),close=r2(C2.reduce((t,id)=>t+balTo(id,to),0));
  const inn={},out={};
  for(const t of txns()){if(t.d<from||t.d>to)continue;
    const mon=t.lines.filter(l=>C2.includes(l.a)),oth=t.lines.filter(l=>!C2.includes(l.a));
    const net=r2(mon.reduce((s,l)=>s+l.dr-l.cr,0));if(!net)continue;
    const label=oth.length===1?acc(oth[0].a).name:(oth.length?t.desc:'Transfers between cash & bank');
    if(net>0)inn[label]=(inn[label]||0)+net;else out[label]=(out[label]||0)-net;
  }
  void ms;
  const toL=o=>Object.entries(o).map(([k,v])=>({k,v:r2(v)})).sort((a,b)=>b.v-a.v);
  const I=toL(inn),O=toL(out),ti=r2(I.reduce((t,x)=>t+x.v,0)),to_=r2(O.reduce((t,x)=>t+x.v,0));
  return{open,close,I,O,ti,to:to_};
}
function renderReports(){
  const c=cashflow(P.from,P.to);
  $('cfSub').textContent='Cash, bank aur wallets · '+perText();
  $('cfO').textContent=money(c.open);$('cfN').textContent=money(c.ti-c.to);$('cfC').textContent=money(c.close);
  const sec=(t,l,tot)=>`<tr class="grp"><td colspan="2">${t}</td></tr>`+(l.map(x=>`<tr><td class="l">${esc(x.k)}</td><td>${money(x.v)}</td></tr>`).join('')||'<tr><td class="l empty">—</td><td></td></tr>')+`<tr class="tot"><td class="l">Total ${t.toLowerCase()}</td><td>${money(tot)}</td></tr>`;
  $('cfT').tBodies[0].innerHTML=`<tr class="sub"><td class="l">Opening cash &amp; bank</td><td>${money(c.open)}</td></tr>`+sec('Money received',c.I,c.ti)+sec('Money paid',c.O,c.to)+`<tr class="tot"><td class="l">Closing cash &amp; bank</td><td>${money(c.close)}</td></tr>`;
  if(!$('cmpYear').value)$('cmpYear').value=P.to.slice(0,4);
  const cm=compare($('cmpYear').value);
  $('cmpHead').textContent='Month-wise comparison · '+cm.y;
  const row=(name,arr,cls)=>`<tr class="${cls||''}"><td class="l">${esc(name)}</td>${arr.map(v=>`<td>${v?money(v):''}</td>`).join('')}<td><b>${money(arr.reduce((t,v)=>t+v,0))}</b></td></tr>`;
  $('cmpT').innerHTML=`<thead><tr><th class="l">Head</th>${MN.map(m=>`<th>${m.slice(0,3)}</th>`).join('')}<th>Total</th></tr></thead><tbody><tr class="grp"><td colspan="14">Income</td></tr>${cm.inc.map(x=>row(x.name,x.m)).join('')}${row('Total income',cm.ti,'tot')}<tr class="grp"><td colspan="14">Expenses</td></tr>${cm.exp.map(x=>row(x.name,x.m)).join('')}${row('Total expenses',cm.te,'tot')}${row('Net (income − expenses)',cm.ti.map((v,i)=>v-cm.te[i]),'tot')}</tbody>`;
}
function compare(y){
  y=String(y||todayISO().slice(0,4));const inc=[],exp=[];
  const mk=(k,list,out)=>list.forEach(h=>{const m=Array(12).fill(0);for(const[d,en]of Object.entries(E)){if(!d.startsWith(y))continue;const v=+(en[k]?.[h.id])||0;if(v)m[+d.slice(5,7)-1]+=v}if(m.some(Boolean))out.push({name:h.name,m:m.map(r2)})});
  mk('i',H.income,inc);mk('e',H.expense,exp);
  const sum=l=>Array.from({length:12},(_,i)=>r2(l.reduce((t,x)=>t+x.m[i],0)));
  return{y,inc,exp,ti:sum(inc),te:sum(exp)};
}
const TYPE_L={i:'Income',e:'Expense',jv:'Journal',adv:'Staff loan / advance',pay:'Payroll',close:'Cash short/excess'};
function renderSearch(){
  const q=$('sq').value.trim().toLowerCase(),mn=parse($('sMin').value),mx=parse($('sMax').value),ty=$('sType').value;
  const res=txns().filter(t=>{if(t.d<P.from||t.d>P.to)return false;if(ty&&t.type!==ty)return false;if(mn&&t.amt<mn)return false;if(mx&&t.amt>mx)return false;
    if(!q)return true;const hay=[t.desc,t.no||'',TYPE_L[t.type],...t.lines.map(l=>acc(l.a).name),String(t.amt),money(t.amt)].join(' ').toLowerCase();return q.split(/\s+/).every(w=>hay.includes(w))}).reverse();
  $('sCount').textContent=`${res.length} result${res.length===1?'':'s'} · ${perText()}${res.length>300?' · pehle 300 dikhaye':''} · total ${money(res.reduce((t,x)=>t+x.amt,0))}`;
  $('sT').tBodies[0].innerHTML=res.slice(0,300).map(t=>`<tr><td>${esc(shortDate(t.d))}</td><td class="l">${TYPE_L[t.type]}${t.no?' · '+esc(t.no):''}</td><td class="l">${esc(t.desc)}</td><td class="l">${t.lines.map(l=>`${l.dr?'Dr':'Cr'} ${esc(acc(l.a).name)}`).join('<br>')}</td><td>${money(t.amt)}</td><td>${t.type==='i'||t.type==='e'?`<button data-sgo="${t.d}">Open</button>`:t.type==='jv'?`<button data-jpdf="${esc(t.ref)}">PDF</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Kuch nahi mila.</td></tr>';
}
function faRows(y){const end=y+'-12-31';return C.accounts.filter(a=>a.group==='Fixed assets'&&a.id!=='accdep'&&!a.off).sort(sortAcc).map(a=>{const cost=balTo(a.id,end),rate=+a.rate||0;return{a,cost,rate,dep:r2(cost*rate/100)}}).filter(x=>x.cost)}
function renderAssets(){
  const y=P.to.slice(0,4),rows=faRows(y),end=y+'-12-31';$('faHead').textContent=`Fixed assets · ${y}`;
  const ad=-balTo('accdep',end),tot=rows.reduce((t,x)=>t+x.cost,0),td=rows.reduce((t,x)=>t+x.dep,0);
  $('faT').tBodies[0].innerHTML=rows.map(x=>`<tr><td class="l">${esc(x.a.name)}</td><td>${money(x.cost)}</td><td>${x.rate}</td><td>${money(x.dep)}</td><td></td><td></td></tr>`).join('');
  $('faT').tFoot.innerHTML=`<tr><td>Total</td><td>${money(tot)}</td><td></td><td>${money(td)}</td><td>${money(ad)}</td><td>${money(tot-ad)}</td></tr>`;
  const done=J['dep-'+y];
  $('faPost').textContent=(done?`Depreciation ${y} dobara post karein`:`Depreciation ${y} post karein`)+` (${money(td)})`;
  $('faPost').disabled=!payOk()||!ready||isLocked(end);
  $('faMsg').textContent=done?`${done.no} already posted: ${money(done.lines[0]?.dr)}. Dobara post karne se purana replace hoga.`:'31 December ko JV banega: Dr Depreciation Expense, Cr Accumulated Depreciation.';
}

/* ---------- dashboard ---------- */
const shortRs=v=>{const a=Math.abs(v),s=v<0?'−':'';return a>=1e7?s+r2(a/1e7)+' cr':a>=1e5?s+(Math.round(a/1e4)/10)+' lac':a>=1e3?s+(Math.round(a/100)/10)+'k':s+Math.round(a)};
const niceMax=v=>{if(v<=0)return 1;const p=10**Math.floor(Math.log10(v)),n=v/p;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p};
const DCH=new Map();
const dro=new ResizeObserver(es=>es.forEach(e=>{const f=DCH.get(e.target);if(f)f()}));
function chartInto(el,fn){DCH.set(el,()=>{el.innerHTML=fn(el.clientWidth||600)});if(!el._obs){el._obs=1;dro.observe(el)}el.innerHTML=fn(el.clientWidth||600)}
/* grouped bars + optional lines on one Rs axis */
function barLineSVG(W,{labels,bars,lines=[],H=260,tip}){
  const L=54,Rr=8,T=10,B=26,iw=Math.max(10,W-L-Rr),ih=H-T-B,n=labels.length;
  const all=[...bars.flatMap(s=>s.values),...lines.flatMap(s=>s.values)];const mx=niceMax(Math.max(1,...all)),mn=Math.min(0,...all);const lo=mn<0?-niceMax(-mn):0;
  const y=v=>T+ih*(1-(v-lo)/(mx-lo)),gw=iw/n,bw=Math.max(2,Math.min(26,(gw*0.72-2*(bars.length-1))/Math.max(1,bars.length)));
  let g='';for(let i=0;i<=4;i++){const v=lo+(mx-lo)*i/4,yy=y(v);g+=`<line class="grid" x1="${L}" x2="${W-Rr}" y1="${yy}" y2="${yy}"/><text x="${L-8}" y="${yy+4}" text-anchor="end">${shortRs(v)}</text>`}
  if(lo<0)g+=`<line x1="${L}" x2="${W-Rr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--mute)"/>`;
  const step=Math.ceil(n/Math.max(1,Math.floor(iw/46)));
  let bx='',lb='',hz='';
  labels.forEach((l,i)=>{const cx=L+gw*i+gw/2,x0=cx-(bw*bars.length+2*(bars.length-1))/2;
    bars.forEach((s,j)=>{const v=s.values[i]||0;if(!v)return;const yt=y(Math.max(0,v)),yb=y(Math.min(0,v)),h=Math.max(1,yb-yt),x=x0+j*(bw+2),r=Math.min(4,bw/2,h);
      bx+=v>=0?`<path d="M${x},${yb}V${yt+r}q0,-${r} ${r},-${r}h${bw-2*r}q${r},0 ${r},${r}V${yb}Z" fill="${s.color}"/>`:`<rect x="${x}" y="${yt}" width="${bw}" height="${h}" fill="${s.color}"/>`});
    if(i%step===0)lb+=`<text x="${cx}" y="${H-8}" text-anchor="middle">${esc(l)}</text>`;
    hz+=`<g class="hz"><line class="xh" x1="${cx}" x2="${cx}" y1="${T}" y2="${T+ih}"/><rect x="${L+gw*i}" y="${T}" width="${gw}" height="${ih}" data-tip="${esc(tip(i))}"/></g>`});
  let ln='';lines.forEach(s=>{const pts=s.values.map((v,i)=>v==null?null:[L+gw*i+gw/2,y(v)]).filter(Boolean);if(pts.length<2)return;ln+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+(s.dots?pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.color}" stroke="var(--card)" stroke-width="2"/>`).join(''):'')});
  return `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Chart">${g}${bx}${ln}${lb}${hz}</svg>`;
}
function sparkSVG(vals,color){const n=vals.length,mx=Math.max(1,...vals),mn=Math.min(0,...vals),W=200,H=38;if(n<2)return '';const pts=vals.map((v,i)=>[i*(W/(n-1)),H-3-(H-6)*(v-mn)/((mx-mn)||1)]);
  return `<svg class="sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M0,${H} L${pts.map(p=>p.join(',')).join(' L')} L${W},${H}Z" fill="${color}" opacity=".12"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
const delta=(cur,prev,good=1)=>{if(!prev&&!cur)return '';if(!prev)return `<span class="${good>0?'up':'dn'}">naya</span>`;const p=Math.round((cur-prev)/Math.abs(prev)*100);if(!p)return '<span>barabar</span>';const better=(p>0)===(good>0);return `<span class="${better?'up':'dn'}">${p>0?'▲':'▼'} ${Math.abs(p)}%</span>`};
const KI={inc:'M3 17l6-6 4 4 8-8M15 7h6v6',exp:'M3 7l6 6 4-4 8 8M15 17h6v-6',cash:'M3 7h18v10H3zM12 12m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',bank:'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',prof:'M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.6 5 3.3 5 1.4 5 3.4-2.2 3.3-5 3.3-5-1.3-5-3.3',cal:'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4'};
function renderHome0(){
  const t=todayISO(),ym=t.slice(0,7),y=t.slice(0,4),f=dayFigures(t),fy=dayFigures(addDays(t,-1));
  const h=new Date().getHours();$('dHello').textContent=(h<12?'Subah bakhair':h<17?'Assalam-o-Alaikum':'Shaam bakhair')+(appUserName()?', '+appUserName():'');
  $('dTitle').textContent=longDate(t);$('dSync').textContent=CL[t]?'Aaj ka din band ✓':'Aaj ka din khula hai';
  /* last 14 days series */
  const d14=Array.from({length:14},(_,i)=>addDays(t,i-13)),inc14=d14.map(d=>dayFigures(d).ai),exp14=d14.map(d=>dayFigures(d).ae),cash14=d14.map(d=>balTo('cash',d));
  const banks=moneyList().filter(a=>a.id!=='cash'),bankNow=r2(banks.reduce((s,a)=>s+balTo(a.id,t),0)),bank14=d14.map(d=>banks.reduce((s,a)=>s+balTo(a.id,d),0));
  /* month to date vs same days last month */
  const pm_=prevYm(ym),dom=+t.slice(8,10),pmEnd=`${pm_}-${pad(Math.min(dom,days(pm_).length))}`;
  const p=pnl(ym+'-01',t),pp=pnl(pm_+'-01',pmEnd),py=pnl(y+'-01-01',t),pyl=pnl((y-1)+'-01-01',(y-1)+t.slice(4));
  const margin=p.ti?Math.round(p.net/p.ti*100):0;
  const K=[
    ['inc','Aaj ki aamdani',money(f.ai),f.ai?`${delta(f.ai,fy.ai)} kal ke muqable · cash ${shortRs(f.ci)} · online ${shortRs(f.oi)}`:`Aaj abhi entry nahi · kal ${shortRs(fy.ai)}`,sparkSVG(inc14,'#fff'),1],
    ['exp','Aaj ka kharcha',money(f.ae),f.ae?`${delta(f.ae,fy.ae,-1)} kal ke muqable`:`Aaj abhi kharcha nahi · kal ${shortRs(fy.ae)}`,sparkSVG(exp14,'var(--s2)')],
    ['cash','Cash in hand',money(f.cl),CL[t]?'Din band — gina hua cash':'14 din ka rujhaan',sparkSVG(cash14,'var(--g)')],
    ['bank','Bank & wallets',money(bankNow),`${banks.length} accounts`,sparkSVG(bank14,'var(--s1)')],
    ['cal',ymName(ym)+' aamdani',money(p.ti),`${delta(p.ti,pp.ti)} pichle mahine (${dom} din) se`,''],
    ['exp','Is mahine kharcha',money(p.te),`${delta(p.te,pp.te,-1)} pichle mahine (${dom} din) se`,''],
    ['prof','Is mahine munafa',money(p.net),`Margin ${margin}% · ${delta(p.net,pp.net)}`,''],
    ['prof',`Munafa ${y} (ab tak)`,money(py.net),`${delta(py.net,pyl.net)} pichle saal isi waqt se`,'']];
  $('kpis').innerHTML=K.map(([i,l,v,d,sp,hl])=>`<div class="kc${hl?' hl':''}"><span class="l">${esc(l)}</span><b class="v">${v}</b><span class="ki">${svgI(KI[i])}</span><span class="d">${d}</span>${sp}</div>`).join('');
  /* alerts */
  const open=Object.keys(E).filter(d=>d<t&&d>=addDays(t,-45)&&!CL[d]).sort();
  const al=[];if(open.length)al.push(`${open.length} pichle din abhi band nahi hue: ${open.slice(-6).map(d=>`<button data-sgo="${d}">${esc(shortDate(d))}</button>`).join(' ')}`);
  const tb=trial();if(r2(tb.dr-tb.cr))al.push('Opening balances barabar nahi — <a href="#setup">Setup</a> dekhein.');
  $('dAlerts').innerHTML=al.length?`<div class="note" style="margin-top:16px">${al.join('<br>')}</div>`:'';
  /* 12 months */
  const ms=[];for(let i=11;i>=0;i--){const d=new Date(+y,+t.slice(5,7)-1-i,1);ms.push(`${d.getFullYear()}-${pad(d.getMonth()+1)}`)}
  const md=ms.map(m=>{const x=pnl(m+'-01',monthEnd(m));return{m,i:x.ti,e:x.te,n:x.net}});
  chartInto($('cMonths'),W=>barLineSVG(W,{labels:md.map(d=>MN[+d.m.slice(5)-1].slice(0,3)),bars:[{color:'var(--s1)',values:md.map(d=>d.i)},{color:'var(--s2)',values:md.map(d=>d.e)}],lines:[{color:'var(--ink)',values:md.map(d=>d.n),dots:1}],H:270,tip:i=>`${ymName(md[i].m)}\nAamdani: ${money(md[i].i)}\nKharcha: ${money(md[i].e)}\nMunafa: ${money(md[i].n)}`}));
  $('mtab').innerHTML=`<thead><tr><th>Month</th><th>Aamdani</th><th>Kharcha</th><th>Munafa</th></tr></thead><tbody>${md.map(d=>`<tr><td>${esc(ymName(d.m))}</td><td>${money(d.i)}</td><td>${money(d.e)}</td><td>${money(d.n)}</td></tr>`).join('')}</tbody>`;
  /* 30 days */
  const d30=Array.from({length:30},(_,i)=>addDays(t,i-29)),i30=d30.map(d=>dayFigures(d).ai),avg=i30.map((_,i)=>i<6?null:r2(i30.slice(i-6,i+1).reduce((a,b)=>a+b,0)/7));
  chartInto($('cDays'),W=>barLineSVG(W,{labels:d30.map(d=>String(+d.slice(8))),bars:[{color:'var(--s1)',values:i30}],lines:[{color:'var(--s2)',values:avg}],H:220,tip:i=>`${longDate(d30[i])}\nAamdani: ${money(i30[i])}${avg[i]!=null?`\n7 din ausat: ${money(avg[i])}`:''}`}));
  /* cash position */
  const pos=moneyList().map(a=>({n:a.name+(a.number?' ·'+maskNo(a.number).replace('••••',' ••'):''),v:balTo(a.id,t)})).filter(x=>x.v||x.n==='Cash in Hand');const tot=pos.reduce((s,x)=>s+x.v,0),pmx=Math.max(1,...pos.map(x=>Math.abs(x.v)));
  $('cashSub').textContent=`Kul ${money(tot)} · cash, bank aur wallets`;
  $('cashPos').innerHTML=pos.map((x,i)=>`<div class="hb" data-tip="${esc(x.n)}: ${money(x.v)}"><span>${esc(x.n)}</span><div class="bar" style="width:${Math.abs(x.v)/pmx*100}%;background:${['var(--g)','var(--s1)','var(--s2)'][i%3]}"></div><b>${money(x.v)}</b></div>`).join('');
  const ci=p.ti?r2(Object.entries(E).filter(([d])=>d.startsWith(ym)).reduce((s,[d])=>s+dayFigures(d).ci,0)):0,oi=r2(p.ti?Object.entries(E).filter(([d])=>d.startsWith(ym)).reduce((s,[d])=>s+dayFigures(d).oi,0):0),st=ci+oi||1;
  $('splitSub').textContent=ymName(ym);
  $('splitBox').innerHTML=ci+oi?`<div class="split"><i style="width:${ci/st*100}%;background:var(--g)" data-tip="Cash: ${money(ci)}"></i><i style="width:${oi/st*100}%;background:var(--s1)" data-tip="Online: ${money(oi)}"></i></div><div class="kv"><span><i class="sw" style="background:var(--g)"></i>Cash</span><b>${money(ci)} · ${Math.round(ci/st*100)}%</b><span><i class="sw" style="background:var(--s1)"></i>Online (bank / wallet)</span><b>${money(oi)} · ${Math.round(oi/st*100)}%</b></div>`:'<p class="hint">Is mahine abhi aamdani nahi.</p>';
  /* breakdowns */
  const top=(k,list,col,cap)=>{const tt=list.map(h=>{let v=0;for(const[d,en]of Object.entries(E))if(d.startsWith(ym))v+=+(en[k]?.[h.id])||0;return{n:h.name,v}}).filter(x=>x.v).sort((a,b)=>b.v-a.v);const sum=tt.reduce((s,x)=>s+x.v,0);let show=tt.slice(0,cap);if(tt.length>cap)show.push({n:`Baqi ${tt.length-cap} heads`,v:tt.slice(cap).reduce((s,x)=>s+x.v,0),o:1});const m=Math.max(1,...show.map(x=>x.v));
    return show.map(x=>`<div class="hb" data-tip="${esc(x.n)}: ${money(x.v)} (${Math.round(x.v/sum*100)}%)"><span>${esc(x.n)}</span><div class="bar" style="width:${Math.max(2,x.v/m*100)}%;background:${x.o?'var(--mute)':col}"></div><b>${shortRs(x.v)}<small>${Math.round(x.v/sum*100)}%</small></b></div>`).join('')||'<p class="hint">Is mahine abhi kuch nahi.</p>'};
  $('tiSub').textContent=$('teSub').textContent=ymName(ym);
  $('topI').innerHTML=top('i',H.income,'var(--s1)',7);$('topE').innerHTML=top('e',H.expense,'var(--s2)',8);
  {const ER=drEarn(ym+'-01',monthEnd(ym));const tt=Object.entries(ER).map(([id,x])=>({n:drName(id),v:x.total,dd:x.days.size})).sort((a,b)=>b.v-a.v).slice(0,8);const m=Math.max(1,...tt.map(x=>x.v));$('tdSub').textContent=ymName(ym)+' · '+drHeads().map(h=>h.name).join(' + ');
    $('topD').innerHTML=tt.map(x=>`<div class="hb" data-tip="${esc(x.n)}: ${money(x.v)} · ${x.dd} din"><span>${esc(x.n)}</span><div class="bar" style="width:${Math.max(2,x.v/m*100)}%;background:var(--g)"></div><b>${shortRs(x.v)}<small>${x.dd}d</small></b></div>`).join('')||'<p class="hint">Is mahine abhi doctor-wise entry nahi. <a href="#doctors">Doctors</a> add karein.</p>'}
  const rec=txns().slice(-10).reverse();
  $('recent').tBodies[0].innerHTML=rec.map(x=>`<tr><td>${esc(shortDate(x.d))}</td><td class="l">${esc(x.desc)} <span class="hint">· ${TYPE_L[x.type]}</span></td><td class="${x.type==='i'?'':'neg'}">${x.type==='i'?'+':'−'} ${money(x.amt)}</td></tr>`).join('')||'<tr><td class="empty">Abhi koi entry nahi.</td></tr>';
}
const appUserName=()=>{try{return typeof appUser!=='undefined'&&appUser?appUser.name.split(' ')[0]:''}catch(e){return ''}};
/* ---------- activity ---------- */
async function renderActivity(){
  const d=$('acDay').value||todayISO();$('acDay').value=d;
  const ev=[...(AU[d]?.ev||[])].reverse();
  let names={};if(usr&&!local){const ids=[...new Set(ev.map(e=>e.u).filter(Boolean))];if(ids.length)names=await usr.profiles(ids)}
  $('acT').tBodies[0].innerHTML=ev.map(e=>`<tr><td>${timeOf(e.t)}</td><td class="l">${esc(e.u?(names[e.u]?.name||'Someone'):(local?'This browser':'—'))}</td><td class="l">${esc(e.a)}</td><td class="l">${esc(e.x)}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">Is din koi activity nahi.</td></tr>';
}

/* ---------- setup ---------- */
let suBusy=false;
function renderSetup(){if(suBusy)return;suBusy=true;try{renderSetup_()}finally{suBusy=false}}
function renderSetup_(){
  const ro=!role.admin||!ready;
  $('setupRO').innerHTML=role.admin?'':'<div class="note info">Aap ye settings sirf dekh sakte hain. Badlaav owner ya editor karega.</div>';
  $('orgName').value=C.org||'';$('orgAddr').value=C.addr||'';$('bStart').value=C.start||'';
  const grpOpts=s=>Object.entries(GROUPS).map(([t,gs])=>`<optgroup label="${TL[t]}">${gs.map(g=>`<option${g===s?' selected':''}>${g}</option>`).join('')}</optgroup>`).join('');
  $('coaT').tBodies[0].innerHTML=C.accounts.slice().sort(sortAcc).map(a=>{const ob=+a.ob||0,pl=isPL(a),cr=ob<0||(!ob&&crNormal(a));return `<tr${a.off?' class="empty"':''}><td><input data-ca="${esc(a.id)}" data-f="code" value="${esc(a.code)}" style="width:80px" aria-label="Code"></td><td class="l"><input data-ca="${esc(a.id)}" data-f="name" value="${esc(a.name)}" style="min-width:200px" aria-label="Name">${bankLine(a)?`<span class="bk">${esc(bankLine(a))}</span>`:''}</td><td class="l">${TL[a.type]}</td><td class="l"><select data-ca="${esc(a.id)}" data-f="group" aria-label="Group"${SYS_ACC.includes(a.id)?' disabled':''}>${grpOpts(a.group)}</select></td><td>${pl?'':`<input data-ca="${esc(a.id)}" data-f="ob" inputmode="decimal" value="${ob?Math.abs(ob).toLocaleString('en-US'):''}" style="width:130px;text-align:right" aria-label="Opening">`}</td><td>${pl?'':`<select data-ca="${esc(a.id)}" data-f="side" aria-label="Dr or Cr"><option value="dr"${cr?'':' selected'}>Dr</option><option value="cr"${cr?' selected':''}>Cr</option></select>`}</td><td>${a.group==='Fixed assets'&&a.id!=='accdep'?`<input data-ca="${esc(a.id)}" data-f="rate" inputmode="decimal" value="${esc(a.rate??'')}" style="width:64px;text-align:right" aria-label="Depreciation rate">`:''}</td><td style="white-space:nowrap"><button data-caed="${esc(a.id)}">Edit</button> ${SYS_ACC.includes(a.id)?'':`<button data-chide="${esc(a.id)}">${a.off?'Show':'Hide'}</button>`}</td></tr>`}).join('');
  const d=r2(C.accounts.reduce((t,a)=>t+(+a.ob||0),0)),dr=C.accounts.reduce((t,a)=>t+Math.max(0,+a.ob||0),0),cr=C.accounts.reduce((t,a)=>t+Math.max(0,-(+a.ob||0)),0);
  $('obNote').innerHTML=d?`<div class="note">Opening Dr ${money(dr)} · Cr ${money(cr)} · farq ${money(Math.abs(d))}. Farq aam taur par Capital mein daala jata hai.</div>`:`<div class="note ok">Opening balances barabar hain (Dr ${money(dr)} = Cr ${money(cr)}).</div>`;
  $('naGroup').innerHTML=grpOpts('Cash & bank');
  const hrow=(h,k,i)=>`<tr${h.off?' class="empty"':''}><td>${headNo(k==='income'?'i':'e',i)}</td><td class="l"><input data-hk="${k}" data-hid="${esc(h.id)}" data-f="name" value="${esc(h.name)}" style="min-width:200px" aria-label="Head name"></td><td class="l"><select data-hk="${k}" data-hid="${esc(h.id)}" data-f="acc" style="min-width:220px" aria-label="Posts to account"><option value="">Own account (${esc(h.name)})</option>${accOptions(h.acc||NAME_MAP[h.name]||'',a=>!a.head)}</select></td><td class="l"><select data-hk="${k}" data-hid="${esc(h.id)}" data-f="money" aria-label="Received or paid via">${accOptions(headMoney(h),moneyAccs)}</select></td><td>${k==='income'?`<input type="checkbox" data-hk="${k}" data-hid="${esc(h.id)}" data-f="drw" aria-label="Doctor-wise"${isDrw(h)?' checked':''} style="min-height:auto;width:20px;height:20px">`:`<input type="checkbox" data-hk="${k}" data-hid="${esc(h.id)}" data-f="emp" aria-label="Staff advance head" title="Staff advance head"${isEmpH('e',h)?' checked':''} style="min-height:auto;width:20px;height:20px">`}</td><td><button data-hhide="${k}:${esc(h.id)}">${h.off?'Show':'Hide'}</button></td></tr>`;
  $('hdT').tBodies[0].innerHTML=`<tr class="grp"><td colspan="6">Income heads</td></tr>`+H.income.map((h,i)=>hrow(h,'income',i)).join('')+`<tr class="grp"><td colspan="6">Expense heads</td></tr>`+H.expense.map((h,i)=>hrow(h,'expense',i)).join('');
  $('v-setup').querySelectorAll('input:not(#pvMonth):not([data-pid]),select,button').forEach(e=>{if(!e.closest('#pwForm,#usersBox'))e.disabled=ro});$('dbDown').disabled=!ready;$('dbFile').disabled=ro;
  renderPrev();
  $('prevList').querySelectorAll('input').forEach(e=>e.disabled=ro);
}
const autoPrev=ym=>{const p=prevYm(ym),t={};Object.entries(E).forEach(([d,en])=>{if(!d.startsWith(p))return;for(const k of['i','e'])for(const[id,v]of Object.entries(en[k]||{}))t[id]=(t[id]||0)+(+v||0)});return t};
function renderPrev(){
  const ym=$('pvMonth').value||month;$('prevTitle').textContent=`Previous month detail · ${ymName(ym)}`;
  const ap=autoPrev(ym),pv=M[ym]?.prev||{};
  const list=[...H.income.filter(h=>!h.off).map(h=>[h,'Income']),...H.expense.filter(h=>!h.off).map(h=>[h,'Expense'])];
  $('prevList').innerHTML=list.map(([h,t])=>`<div class="prev"><label for="p-${esc(h.id)}">${esc(h.name)} <span class="hint">· ${t}</span></label><input type="text" inputmode="decimal" id="p-${esc(h.id)}" data-pid="${esc(h.id)}" value="${pv[h.id]!=null?Number(pv[h.id]).toLocaleString('en-US'):''}" placeholder="${ap[h.id]?money(ap[h.id]):''}"></div>`).join('');
}
const saveCOA=()=>write('config/coa',{accounts:C.accounts,start:C.start||'',org:C.org||'',addr:C.addr||'',payRules:C.payRules||{},surgeries:C.surgeries||[]});
const saveHeads=()=>write('config/heads',{income:H.income,expense:H.expense});

/* ---------- PDF ---------- */
const GREEN=[37,99,235];
const trAny=x=>{const T=window.__tr;if(!T||window.__lang?.()==='ur')return x;if(typeof x==='string')return T(x);if(Array.isArray(x))return x.map(trAny);if(x&&typeof x==='object'&&typeof x.content==='string')return{...x,content:T(x.content)};return x};
function pdfDoc(title,sub,o={}){
  const{jsPDF}=window.jspdf;const doc=o.doc||new jsPDF({unit:'pt',format:'a4',orientation:o.landscape?'landscape':'portrait'});if(o.doc)doc.addPage('a4',o.landscape?'landscape':'portrait');const W=doc.internal.pageSize.getWidth();
  doc._t=title;doc._org=C.org||'Qadir Medical Complex';
  if(!doc._w){doc._w=1;const _t=doc.text.bind(doc),_s=doc.splitTextToSize.bind(doc);doc.text=(t,...a)=>_t(trAny(t),...a);doc.splitTextToSize=(t,...a)=>_s(trAny(t),...a)}
  doc.setFillColor(...GREEN);doc.rect(0,0,W,6,'F');
  let lx=40;if(BRAND.logo&&BRAND.w&&BRAND.h){try{const lh=34,lw=Math.min(90,lh*BRAND.w/BRAND.h);doc.addImage(BRAND.logo,BRAND.logo.startsWith('data:image/jpeg')?'JPEG':'PNG',40,14,lw,lh);lx=40+lw+10}catch(e){}}
  doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text(C.org||'Qadir Medical Complex',lx,44);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(90);if(C.addr)doc.text(C.addr,lx,58);
  doc.setTextColor(0);doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text(title,W-40,44,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(sub,W-40,60,{align:'right'});
  doc.setDrawColor(200);doc.line(40,70,W-40,70);
  return{doc,W,y:86};
}
const PNUM=/^[−-]?\(?[\d,]+(\.\d+)?\)?(\s?(Dr|Cr|%|din))?$/;
const tbl=(doc,y,head,body,opt={})=>{
  head=trAny(head);body=trAny(body);opt={...opt};const kinds=opt.kinds||[];delete opt.kinds;
  const cs={};head.forEach((h,c)=>{const vals=body.map(r=>{const v=r[c];return v&&typeof v==='object'?v.content:v}).filter(v=>v!==''&&v!=null);if(c&&vals.length&&vals.filter(v=>PNUM.test(String(v).trim())).length/vals.length>=.6)cs[c]={halign:'right'}});
  const colStyles={...cs,...(opt.columnStyles||{})};delete opt.columnStyles;
  doc.autoTable({startY:y,head:[head],body,theme:'grid',styles:{fontSize:9,cellPadding:4,lineColor:[210,215,212],lineWidth:.4},headStyles:{fillColor:GREEN,textColor:255,fontStyle:'bold'},alternateRowStyles:{fillColor:[246,250,247]},columnStyles:colStyles,margin:{left:40,right:40,top:doc._run?48:40,bottom:44},
    didParseCell:d=>{if(d.section==='head'&&colStyles[d.column.index]?.halign==='right')d.cell.styles.halign='right';
      if(d.section==='body'){const k=kinds[d.row.index];if(k==='grp'){d.cell.styles.fillColor=[225,245,235];d.cell.styles.fontStyle='bold'}else if(k==='tot'){d.cell.styles.fontStyle='bold';d.cell.styles.fillColor=[236,240,237]}}},
    ...opt});
  return doc.lastAutoTable.finalY+14};
function signs(doc,W,y,labels=['Prepared by','Checked by','Approved by']){
  if(y>doc.internal.pageSize.getHeight()-100){doc.addPage();y=60}
  y+=40;const w=(W-80)/labels.length;doc.setFontSize(9);doc.setTextColor(60);
  labels.forEach((l,i)=>{const x=40+i*w;doc.line(x+8,y,x+w-16,y);doc.text(l,x+8,y+12)});
  doc.setTextColor(0);
}
const curUser=()=>{try{return(typeof appUser!=='undefined'&&appUser&&appUser.name)||(role&&role.name)||''}catch(e){return ''}};
const REPV=['rephub','analysis','doctors','ledger','trial','pnl','balance','reports'];
function repUserFoot(){const n=curUser();REPV.forEach(v=>{const s=$('v-'+v);if(!s)return;let f=s.querySelector(':scope>.rUser');if(!f){f=document.createElement('div');f.className='rUser';s.appendChild(f)}
  f.innerHTML=n?`<b>Viewed by</b> <span>${esc(n)}</span> · <span>${new Date().toLocaleString('en-GB')}</span>`:''})}
async function savePdf(doc,name){
  {const n=doc.getNumberOfPages(),W=doc.internal.pageSize.getWidth(),Hh=doc.internal.pageSize.getHeight(),now=new Date().toLocaleString('en-GB');
    for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(130);doc.text('Generated '+now+' · QMC accounts'+(curUser()?' · '+trAny('Saved by')+': '+curUser():''),40,Hh-22);doc.text(`Page ${i} of ${n}`,W-40,Hh-22,{align:'right'});
      if(i>1&&doc._run){doc.text((doc._org||'')+' · '+(doc._t||''),40,26);doc.setDrawColor(225);doc.line(40,32,W-40,32)}}
    doc.setTextColor(0)}
  const blob=doc.output('blob');
  const dl=window.claude?await window.claude.use('downloads'):null;
  if(dl){try{await dl.save({filename:name,data:blob});status('PDF saved')}catch(e){status(e?.code==='declined'?'Download cancelled':e?.code==='host_unavailable'?'Is app mein download nahi — browser mein kholein':'Download not available here')}return}
  if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();return}
  status('Download is not available in this view');
}
const pdfReady=()=>{if(!window.jspdf?.jsPDF||!window.jspdf.jsPDF.API?.autoTable){status('PDF library is still loading — try again shortly');return false}return true};
function pdfReceipt(k,id){
  if(!pdfReady())return;const h=headById(k,id),v=+(E[date]?.[k]?.[id])||0;if(!h||!v)return;
  const no=`${k==='i'?'CR':'PV'}-${date.replace(/-/g,'')}-${headNo(k,H[k==='i'?'income':'expense'].indexOf(h))}`;
  const{doc,W,y}=pdfDoc(k==='i'?'CASH RECEIPT':'PAYMENT VOUCHER',`No. ${no} · ${shortDate(date)}`);
  const a=acc(headAcc(h)),m=acc(headMoney(h));
  let yy=tbl(doc,y,['Particulars','Account','Amount (Rs)'],[[h.name,k==='i'?`Dr ${m.name} / Cr ${a.name}`:`Dr ${a.name} / Cr ${m.name}`,pm(v)]],{columnStyles:{2:{halign:'right'}}});
  doc.setFontSize(10);doc.text(`Amount in words: Rupees ${words(v)} only`,40,yy);yy+=16;
  doc.text(`${k==='i'?'Received in':'Paid from'}: ${m.name}`,40,yy);
  {const L=E[date]?.ln?.[k+':'+id],nt=E[date]?.nt?.[k+':'+id];if(L?.length>1){L.forEach((x,i)=>{yy+=14;doc.text(`${i+1}) ${pm(x.v)}${x.nt?' - '+x.nt:''}`,40,yy,{maxWidth:W-80})});yy+=2}else if(nt){yy+=16;const ls=doc.splitTextToSize('Narration: '+nt,W-80);doc.text(ls,40,yy);yy+=(ls.length-1)*12}}
  signs(doc,W,yy+10,k==='i'?['Received by','Cashier','Approved by']:['Prepared by','Paid by','Receiver signature']);
  savePdf(doc,`${no}.pdf`);
}
function pdfDay(d){
  if(!pdfReady())return;
  const en=E[d]||{i:{},e:{}},f=dayFigures(d),c=CL[d],nn=(k,id)=>{const L=en.ln?.[k+':'+id];return L?.length>1?'\n'+L.map((x,i)=>`${i+1}) ${pm(x.v)}${x.nt?' - '+x.nt:''}`).join('\n'):(en.nt?.[k+':'+id]?'\n'+en.nt[k+':'+id]:'')};
  const{doc,W,y}=pdfDoc('DAILY CASH VOUCHER',longDate(d)+(c?' · CLOSED':''));
  const rI=H.income.filter(h=>+en.i?.[h.id]).map((h,i)=>[i+1,h.name+nn('i',h.id),acc(headMoney(h)).name,pm(en.i[h.id])]);
  const rE=H.expense.filter(h=>+en.e?.[h.id]).map((h,i)=>[i+1,h.name+nn('e',h.id),acc(headMoney(h)).name,pm(en.e[h.id])]);
  const cs={columnStyles:{0:{cellWidth:28},3:{halign:'right'}}};
  doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('Receipts',40,y);
  let yy=tbl(doc,y+6,['#','Head','Received in','Amount'],[...rI,[{content:'Total receipts',colSpan:3,styles:{fontStyle:'bold'}},{content:pm(f.ai),styles:{fontStyle:'bold',halign:'right'}}]],cs);
  {const dr=Object.entries(en.dr||{}).flatMap(([hid,br])=>Object.entries(br||{}).map(([did,v])=>[headById('i',hid)?.name||'',drName(did),pm(v)]));if(dr.length){doc.text('Doctor-wise detail',40,yy);yy=tbl(doc,yy+6,['Head','Doctor','Amount'],dr,{columnStyles:{2:{halign:'right'}}})}}
  doc.text('Payments',40,yy);
  yy=tbl(doc,yy+6,['#','Head','Paid from','Amount'],[...rE,[{content:'Total payments',colSpan:3,styles:{fontStyle:'bold'}},{content:pm(f.ae),styles:{fontStyle:'bold',halign:'right'}}]],cs);
  const other=r2(f.cl-(f.cih+f.ci-f.ce));
  const sm=[['Opening cash in hand',pm(f.cih)],['Add: cash receipts',pm(f.ci)],['Less: cash payments',pm(f.ce)]];
  if(other)sm.push(['Other cash movements (vouchers, advances)',pm(other)]);
  sm.push([{content:'Closing cash in hand',styles:{fontStyle:'bold'}},{content:pm(f.cl),styles:{fontStyle:'bold'}}]);
  if(f.oi)sm.push(['Online receipts (bank / wallets)',pm(f.oi)]);
  doc.text('Cash summary',40,yy);
  yy=tbl(doc,yy+6,['Particulars','Rs'],sm,{columnStyles:{1:{halign:'right'}},tableWidth:300});
  const jvs=txns().filter(t=>t.d===d&&t.type!=='i'&&t.type!=='e');
  if(jvs.length){doc.text('Vouchers & other entries',40,yy);yy=tbl(doc,yy+6,['Ref','Description','Amount'],jvs.map(t=>[t.no||TYPE_L[t.type],t.desc,pm(t.amt)]),{columnStyles:{2:{halign:'right'}}})}
  if(c){doc.text('Cash count at close',40,yy);const rows=DEN.filter(v=>c.den?.[v]).map(v=>[`Rs ${v}`,c.den[v],pm(v*c.den[v])]);rows.push([{content:'Counted',colSpan:2},pm(c.counted)],[{content:'System cash',colSpan:2},pm(c.system)],[{content:'Difference',colSpan:2},pm(c.diff)]);yy=tbl(doc,yy+6,['Note','Count','Amount'],rows,{columnStyles:{1:{halign:'right'},2:{halign:'right'}},tableWidth:300})}
  signs(doc,W,yy);savePdf(doc,`QMC Day Voucher ${d}.pdf`);
}
function pdfJv(id){
  if(!pdfReady())return;const j=J[id];if(!j)return;
  const{doc,W,y}=pdfDoc('JOURNAL VOUCHER',`No. ${j.no||''} · ${shortDate(j.date)}`);
  const amt=r2((j.lines||[]).reduce((t,l)=>t+(+l.dr||0),0));
  let yy=tbl(doc,y,['Code','Account','Debit','Credit'],[...j.lines.map(l=>[acc(l.a).code,acc(l.a).name,+l.dr?pm(l.dr):'',+l.cr?pm(l.cr):'']),[{content:'Total',colSpan:2,styles:{fontStyle:'bold'}},{content:pm(amt),styles:{fontStyle:'bold'}},{content:pm(amt),styles:{fontStyle:'bold'}}]],{columnStyles:{0:{cellWidth:50},2:{halign:'right'},3:{halign:'right'}}});
  doc.setFontSize(10);doc.text('Narration: '+(j.narr||'-'),40,yy,{maxWidth:W-80});yy+=28;doc.text(`Amount in words: Rupees ${words(amt)} only`,40,yy,{maxWidth:W-80});
  signs(doc,W,yy);savePdf(doc,`${j.no||'Journal voucher'}.pdf`);
}
function slipBox(doc,W,r,y0,via){
  const s=r.s,L=26,Wd=W-2*L,a=r.after,m=r.mb,G=6;
  const P={styles:{fontSize:8.5,cellPadding:3,lineWidth:.3},margin:{left:L,right:L,top:20,bottom:30},tableWidth:Wd};
  doc.setFillColor(...GREEN);doc.rect(L,y0,Wd,3,'F');
  let lx=L;if(BRAND.logo&&BRAND.w&&BRAND.h){try{const lh=22,lw=Math.min(60,lh*BRAND.w/BRAND.h);doc.addImage(BRAND.logo,BRAND.logo.startsWith('data:image/jpeg')?'JPEG':'PNG',L,y0+7,lw,lh);lx=L+lw+8}catch(e){}}
  doc.setTextColor(0);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(C.org||'Qadir Medical Complex',lx,y0+20);
  doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(90);if(C.addr)doc.text(C.addr,lx,y0+30);
  doc.setTextColor(0);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('SALARY SLIP',W-L,y0+19,{align:'right'});doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.text(ymName(prYm),W-L,y0+30,{align:'right'});
  doc.setDrawColor(190);doc.line(L,y0+35,W-L,y0+35);
  let yy=tbl(doc,y0+39,['Name','Code','Designation','Department','CNIC','Joined'],[[s.name,s.code||'-',s.des||'-',s.dept||'-',s.cnic||'-',s.join?shortDate(s.join):'-']],{...P,theme:'plain',headStyles:{fontStyle:'bold',fillColor:[238,243,240],textColor:60},alternateRowStyles:{fillColor:255}})-G-8;
  if(!r.legacy)yy=tbl(doc,yy,['Present','Absent','Paid leave','Half day','Short leave','Late / early','Sandwich','Off','Extra day','Paid days'],[[r.cnt.P,r.cnt.A,r.cnt.L,r.cnt.H,r.cnt.S,r.cnt.T+r.cnt.E,r.lv.sand,r.cnt.O,r.cnt.X,`${r.paidDays} / ${r.dim}`]],{...P,styles:{...P.styles,halign:'center'},columnStyles:{}})-G-8;
  const Z=v=>v?pm(v):'-';
  const E=[['Basic salary (monthly)',pm(r.basic)],[`Earned (${r.paidDays}${r.legacy?'':' / '+r.dim} days)`,pm(r.earned)],[`Extra days (${r.extraDays})`,Z(r.extraAmt)],[`Overtime (${r.otHours} hrs x ${pm(r.otRate)})`,Z(r.otAmt)],['Bonus / allowance',Z(r.bonus)],['',''],[{content:'Gross salary',styles:{fontStyle:'bold'}},{content:pm(r.gross),styles:{fontStyle:'bold'}}]];
  const D=[['EOBI',Z(r.eobi)],['Loan installment',Z(r.loan)],['Advance recovery',Z(r.adv)],['Security deduction',Z(r.sec)],['Fine',Z(r.fine)],['Other',Z(r.other)],[{content:'Total deductions',styles:{fontStyle:'bold'}},{content:pm(r.ded),styles:{fontStyle:'bold'}}]];
  yy=tbl(doc,yy,['Earnings','Rs','Deductions','Rs'],E.map((e,i)=>[...e,...D[i]]),{...P,columnStyles:{1:{halign:'right'},3:{halign:'right'},2:{cellWidth:150}}})-G-8;
  const bold=v=>({content:pm(v),styles:{fontStyle:'bold'}});
  yy=tbl(doc,yy,['Account','Opening','Taken this month','Deducted this month','Balance'],[['Loan',pm(m.open.loan),Z(r.tk.loan),Z(r.loan),bold(a.loan)],['Advance',pm(m.open.adv),Z(r.tk.adv),Z(r.adv),bold(a.adv)],['Security held',pm(m.open.sec),Z(r.tk.sec)+(r.tk.sec?' (deposit)':''),Z(r.sec),bold(a.sec)]],{...P,columnStyles:{1:{halign:'right'},2:{halign:'right'},3:{halign:'right'},4:{halign:'right'}}})-G-6;
  doc.setFont('helvetica','bold');doc.setFontSize(12.5);doc.setTextColor(0);doc.text(`Net pay: Rs ${pm(r.net)}`,L,yy+10);
  doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text(`Rupees ${words(r.net)} only · Paid via ${via}`+(r.secRet?` · includes security refund Rs ${pm(r.secRet)}`:''),L,yy+23);
  const sy=Math.max(yy+38,y0+358);doc.setDrawColor(120);doc.setFontSize(7.5);doc.setTextColor(60);
  const w3=Wd/3;['Employee signature','Accountant','Approved by'].forEach((l,i)=>{const x=L+i*w3;doc.line(x+6,sy,x+w3-18,sy);doc.text(l,x+6,sy+9)});doc.setTextColor(0);
}
function pdfSalary(slips){
  if(!pdfReady())return;const c=prCalc(prYm);if(!c.rows.length){$('prMsg').textContent='Pehle staff add karein.';return}
  const via=acc(c.p.via||'cash').name;
  if(!slips){
    const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4',orientation:'landscape'});const W=doc.internal.pageSize.getWidth();
    doc._t='Salary Sheet';doc._org=C.org||'Qadir Medical Complex';
    if(!doc._w){doc._w=1;const _t=doc.text.bind(doc),_s=doc.splitTextToSize.bind(doc);doc.text=(t,...a)=>_t(trAny(t),...a);doc.splitTextToSize=(t,...a)=>_s(trAny(t),...a)}
    doc.setFillColor(...GREEN);doc.rect(0,0,W,6,'F');
    doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(C.org||'Qadir Medical Complex',28,32);doc.setFontSize(11);doc.text(`Salary Sheet – ${ymName(prYm)}${c.p.posted?'':' (DRAFT)'}`,W-28,32,{align:'right'});
    doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(90);doc.text(`${c.rows.length} employees · Gross Rs ${pm(c.gross)} · Deductions Rs ${pm(c.ded)} · Net Rs ${pm(c.net)}`,28,45);doc.setTextColor(0);
    const R=x=>x?pm(x):'',al=r=>r.extraAmt+r.otAmt+r.bonus;
    const yy=tbl(doc,54,['#','Name','Designation','Basic','Days','Earned','OT / extra / bonus','Gross','EOBI','Loan','Advance','Security','Fine / other','Total ded.','Net pay','Paid from','Signature'],[...c.rows.map((r,i)=>[i+1,r.s.name,r.s.des||'',pm(r.basic),r.legacy?r.paidDays:`${r.paidDays}/${r.dim}`,pm(r.earned),R(al(r)),pm(r.gross),R(r.eobi),R(r.loan),R(r.adv),R(r.sec),R(r.fine+r.other),R(r.ded),{content:pm(r.net),styles:{fontStyle:'bold'}},acc(r.via).name,'']),[{content:'Total',colSpan:3,styles:{fontStyle:'bold'}},pm(c.basic),'',pm(c.earned),R(c.extraAmt+c.otAmt+c.bonus),pm(c.gross),R(c.eobi),R(c.loan),R(c.adv),R(c.sec),R(c.fine+c.other),R(c.ded),{content:pm(c.net),styles:{fontStyle:'bold'}},'','']],{styles:{fontSize:7,cellPadding:2.5,minCellHeight:18},margin:{left:28,right:28,top:40,bottom:40},columnStyles:{0:{cellWidth:18},1:{cellWidth:92},2:{cellWidth:70},15:{cellWidth:50},16:{cellWidth:62}},kinds:[...c.rows.map(()=>''),'tot']});
    doc.setFontSize(8.5);doc.text(`Paid via: ${Object.entries(c.byVia).filter(([,v])=>v).map(([a,v])=>acc(a).name+' Rs '+pm(v)).join(' · ')} · Net payable Rupees ${words(c.net)} only`,28,yy);
    const bal=c.rows.filter(r=>r.mb.open.loan||r.tk.loan||r.loan||r.after.loan||r.mb.open.adv||r.tk.adv||r.adv||r.after.adv||r.mb.open.sec||r.tk.sec||r.sec||r.after.sec);
    if(bal.length){
      const{doc:d2}=pdfDoc('Loan / Advance / Security',ymName(prYm),{doc,landscape:true});
      const T=(f)=>R(bal.reduce((t,r)=>t+f(r),0));
      tbl(d2,86,['#','Employee','Loan opening','Loan taken','Loan deducted','Loan balance','Adv. opening','Adv. taken','Adv. deducted','Adv. balance','Sec. held','Sec. deposit','Sec. deducted','Sec. balance'],[...bal.map((r,i)=>[i+1,r.s.name,R(r.mb.open.loan),R(r.tk.loan),R(r.loan),R(r.after.loan),R(r.mb.open.adv),R(r.tk.adv),R(r.adv),R(r.after.adv),R(r.mb.open.sec),R(r.tk.sec),R(r.sec),R(r.after.sec)]),[{content:'Total',colSpan:2},T(r=>r.mb.open.loan),T(r=>r.tk.loan),T(r=>r.loan),T(r=>r.after.loan),T(r=>r.mb.open.adv),T(r=>r.tk.adv),T(r=>r.adv),T(r=>r.after.adv),T(r=>r.mb.open.sec),T(r=>r.tk.sec),T(r=>r.sec),T(r=>r.after.sec)]],{styles:{fontSize:7.5,cellPadding:3},kinds:[...bal.map(()=>''),'tot'],margin:{left:28,right:28,top:40,bottom:40},columnStyles:{0:{cellWidth:20},1:{cellWidth:110}}});
    }
    signs(doc,W,doc.lastAutoTable?.finalY||yy,['Prepared by','Checked by','Approved by']);savePdf(doc,`QMC Salary Sheet ${prYm}.pdf`);return;
  }
  const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4'});const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
  doc._t='Salary Slips';doc._org=C.org||'Qadir Medical Complex';
  if(!doc._w){doc._w=1;const _t=doc.text.bind(doc),_s=doc.splitTextToSize.bind(doc);doc.text=(t,...a)=>_t(trAny(t),...a);doc.splitTextToSize=(t,...a)=>_s(trAny(t),...a)}
  c.rows.forEach((r,i)=>{
    const slot=i%2;if(i&&!slot)doc.addPage();
    slipBox(doc,W,r,slot?H/2+4:14,acc(r.via).name);
    if(!slot){doc.setDrawColor(150);doc.setLineDashPattern([4,3],0);doc.line(14,H/2,W-14,H/2);doc.setLineDashPattern([],0)}
  });
  savePdf(doc,`QMC Salary Slips ${prYm}.pdf`);
}
function stmtXlsx(){
  if(!xlsReady())return;const pr=stPer(),d=stmtRows($('stSel').value,pr.from,pr.to),s=d.s;if(!s)return;
  const rows=stmtTable(d).map(x=>x.bf?{kind:'grp',cells:[x.d?shortDate(x.d):'',x.type,x.t,'','','',x.A,x.L,x.S]}:[x.d?shortDate(x.d):'',x.type||'',x.t,x.gross||'',x.ded||'',x.net||'',x.A,x.L,x.S]);
  rows.push({kind:'tot',cells:['','','Total for period / closing balance',d.tot.gross,d.tot.ded,d.tot.net,d.close.A,d.close.L,d.close.S]});
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,tableSheet('Employee Statement',`${C.org||'QMC'} · ${s.name}${s.code?' ('+s.code+')':''} · ${stPerTxt(d.from,d.to)}`,['Date','Type','Particulars','Gross','Deductions','Net paid','Advance balance','Loan balance','Security held'],rows,[12,10,70,12,12,12,14,14,14]),'Statement');
  saveBook(wb,`QMC Statement ${s.name.replace(/[^\w ]/g,'')} ${pr.from||'all'} to ${pr.to||'today'}.xlsx`);
}
function pdfStmt(){
  if(!pdfReady())return;const pr=stPer(),d=stmtRows($('stSel').value,pr.from,pr.to),s=d.s;if(!s)return;
  const{doc,W,y}=pdfDoc('EMPLOYEE STATEMENT',stPerTxt(d.from,d.to),{landscape:true});const T=d.tot;
  doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text(`${s.name}${s.code?' ('+s.code+')':''}`,40,y);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.text(`${s.des||''}${s.dept?' · '+s.dept:''}${s.cnic?' · CNIC '+s.cnic:''}${s.phone?' · '+s.phone:''} · Basic Rs ${pm(s.salary)}${s.join?' · Joined '+shortDate(s.join):''}${s.status==='left'?' · Left '+(s.left?shortDate(s.left):''):''}`,40,y+14);
  const sum=tbl(doc,y+24,['Salary months','Gross','Deductions','Net paid','EOBI','Loan given / deducted','Advance given / deducted','Security taken / returned','Closing: Adv / Loan / Sec'],[[String(T.months),pm(T.gross),pm(T.ded),pm(T.net),pm(T.eobi),pm(T.loanGiven)+' / '+pm(T.loan),pm(T.advGiven)+' / '+pm(T.adv),pm(T.sec+T.secIn)+' / '+pm(T.secOut),pm(d.close.A)+' / '+pm(d.close.L)+' / '+pm(d.close.S)]],{styles:{fontSize:8,cellPadding:3,halign:'center'}});
  const tr=stmtTable(d),body=tr.map(x=>[x.d?shortDate(x.d):'',x.type||'',x.t,x.gross?pm(x.gross):'',x.ded?pm(x.ded):'',x.net?pm(x.net):'',pm(x.A),pm(x.L),pm(x.S)]);
  if(d.rows.length)body.push(['','','Total for period · closing balance',pm(T.gross),pm(T.ded),pm(T.net),pm(d.close.A),pm(d.close.L),pm(d.close.S)]);
  const kinds={};if(d.rows.length)kinds[body.length-1]='tot';tr.forEach((x,i)=>{if(x.bf)kinds[i]='grp'});
  const yy=tbl(doc,sum+10,['Date','Type','Particulars','Gross','Deductions','Net paid','Advance','Loan','Security'],body,{kinds,styles:{fontSize:7.5,cellPadding:2.5},columnStyles:{0:{cellWidth:52},1:{cellWidth:46},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'},7:{halign:'right'},8:{halign:'right'}}});
  signs(doc,W,yy,['Employee signature','Accountant','Approved by']);savePdf(doc,`QMC Statement ${s.name}.pdf`);
}

/* ---------- Excel ---------- */
const bd={style:'thin',color:{rgb:'A6A6A6'}},BR={top:bd,bottom:bd,left:bd,right:bd};
const NUM='#,##0;[Red]-#,##0';
function monthSheet(ym){
  const X=XLSX,A=(r,c)=>X.utils.encode_cell({r,c});
  const ds=days(ym),rows=ds.map(d=>({d,en:E[d]||{i:{},e:{}},...dayFigures(d)}));
  const tot={};rows.forEach(x=>{for(const k of['i','e'])for(const[id,v]of Object.entries(x.en[k]||{}))tot[id]=(tot[id]||0)+(+v||0)});
  const inc=H.income.filter(h=>!h.off||tot[h.id]),exp=H.expense.filter(h=>!h.off||tot[h.id]);
  const nI=inc.length,nE=exp.length,cI0=2,cCT=cI0+nI,cAT=cCT+1,cE0=cAT+1,cTA=cE0+nE;
  const R0=4,last=R0+ds.length-1,pv=M[ym]?.prev||{},ap=autoPrev(ym),ws={};
  const put=(r,c,cell)=>{ws[A(r,c)]=cell};const blank={t:'s',v:'',s:{border:BR}};
  const[y,m]=ym.split('-');
  put(0,0,{t:'s',v:`Monthly Closing ${MN[m-1]} - ${y}`,s:{font:{bold:true,sz:14}}});
  put(0,cI0,{t:'s',v:'Income',s:{font:{sz:20,color:{rgb:'9C5700'}},alignment:{horizontal:'center'}}});
  put(0,cE0,{t:'s',v:'Expenses',s:{font:{sz:20,color:{rgb:'008A3E'}},alignment:{horizontal:'center'}}});
  put(1,0,{t:'s',v:'Previous Month Detail',s:{font:{bold:true,italic:true},border:BR}});
  put(2,0,{t:'s',v:`Total On Top ${MN[m-1]} ${y}`,s:{font:{bold:true,italic:true},border:BR,fill:{fgColor:{rgb:'BFBFBF'}}}});
  const hs={font:{bold:true,italic:true},alignment:{wrapText:true,horizontal:'center',vertical:'center'},border:BR,fill:{fgColor:{rgb:'D9D9D9'}}};
  const heads=['Date','Cash in hand',...inc.map(h=>h.name),'Total till date (Cash)','Total till date (All income)',...exp.map(h=>h.name),'Total Amount'];
  heads.forEach((t,c)=>put(3,c,{t:'s',v:t,s:hs}));
  const vs={numFmt:NUM,border:BR,font:{bold:true}};put(1,1,blank);
  inc.forEach((h,i)=>{const v=pv[h.id]!=null?+pv[h.id]:(ap[h.id]||0);put(1,cI0+i,v?{t:'n',v,s:vs}:blank)});
  exp.forEach((h,i)=>{const v=pv[h.id]!=null?+pv[h.id]:(ap[h.id]||0);put(1,cE0+i,v?{t:'n',v,s:vs}:blank)});
  const cashInc=rr=>inc.map((h,i)=>isOnline(h)?null:A(rr,cI0+i)).filter(Boolean);
  const cashExp=rr=>{const on=exp.map((h,i)=>isOnline(h)?A(rr,cE0+i):null).filter(Boolean);return nE?`SUM(${A(rr,cE0)}:${A(rr,cTA-1)})${on.map(x=>'-'+x).join('')}`:'0'};
  rows.forEach((x,k)=>{
    const rr=R0+k,cs={numFmt:NUM,border:BR};
    put(rr,0,{t:'s',v:longDate(x.d),s:{font:{italic:true},alignment:{horizontal:'right'},border:BR}});
    if(k===0)put(rr,1,{t:'n',v:x.cih,s:cs});
    else{const p=rows[k-1];const adj=r2(p.cl-(p.cih+p.ci-p.ce));put(rr,1,{t:'n',v:x.cih,f:`${A(rr-1,cCT)}-(${cashExp(rr-1)})${adj?(adj>0?'+':'')+adj:''}`,s:cs})}
    inc.forEach((h,i)=>{const v=+(x.en.i?.[h.id])||0;put(rr,cI0+i,v?{t:'n',v,s:cs}:blank)});
    exp.forEach((h,i)=>{const v=+(x.en.e?.[h.id])||0;put(rr,cE0+i,v?{t:'n',v,s:cs}:blank)});
    const ts={numFmt:NUM,border:BR,font:{bold:true},fill:{fgColor:{rgb:'D9D9D9'}}};
    put(rr,cCT,{t:'n',v:x.cih+x.ci,f:[A(rr,1),...cashInc(rr)].join('+'),s:ts});
    put(rr,cAT,{t:'n',v:x.ai,f:nI?`SUM(${A(rr,cI0)}:${A(rr,cCT-1)})`:'0',s:ts});
    put(rr,cTA,{t:'n',v:x.ae,f:nE?`SUM(${A(rr,cE0)}:${A(rr,cTA-1)})`:'0',s:ts});
  });
  const tfs={numFmt:NUM,border:BR,font:{bold:true},fill:{fgColor:{rgb:'BFBFBF'}}};
  put(2,1,{t:'s',v:'',s:{border:BR,fill:{fgColor:{rgb:'BFBFBF'}}}});
  for(let c=cI0;c<=cTA;c++){let v=0;for(let r=R0;r<=last;r++){const cell=ws[A(r,c)];if(cell&&cell.t==='n')v+=cell.v}put(2,c,{t:'n',v,f:`SUM(${A(R0,c)}:${A(last,c)})`,s:tfs})}
  ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:last,c:cTA}});
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:1}},{s:{r:0,c:cI0},e:{r:0,c:cAT}},{s:{r:0,c:cE0},e:{r:0,c:cTA}}];
  ws['!cols']=heads.map((_,c)=>({wch:c===0?28:c===1?12:13}));ws['!rows']=[{hpt:28},{},{},{hpt:48}];
  return ws;
}
function tableSheet(title,sub,header,rows,widths){
  title=trAny(title);sub=trAny(sub);header=trAny(header);rows=rows.map(r=>r&&r.cells?{...r,cells:trAny(r.cells)}:trAny(r));
  const X=XLSX,ws={},A=(r,c)=>X.utils.encode_cell({r,c});
  ws[A(0,0)]={t:'s',v:title,s:{font:{bold:true,sz:16}}};ws[A(1,0)]={t:'s',v:sub,s:{font:{italic:true,color:{rgb:'5A6168'}}}};
  header.forEach((h,c)=>ws[A(3,c)]={t:'s',v:h,s:{font:{bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'2563EB'}},border:BR,alignment:{horizontal:c?'center':'left',vertical:'center',wrapText:true}}});
  rows.forEach((row,i)=>{const r=4+i,kind=row.kind||'';(row.cells||row).forEach((v,c)=>{const s={border:BR};if(kind==='grp'){s.font={bold:true};s.fill={fgColor:{rgb:'EAF1FD'}}}if(kind==='tot'){s.font={bold:true};s.border={...BR,top:{style:'medium',color:{rgb:'000000'}}}}if(typeof v==='number'){s.numFmt=NUM;ws[A(r,c)]={t:'n',v:r2(v),s}}else ws[A(r,c)]={t:'s',v:v??'',s}})});
  const lr=4+Math.max(rows.length,1);ws[A(lr+1,0)]={t:'s',v:'Generated '+new Date().toLocaleString('en-GB')+' · QMC accounts'+(curUser()?' · '+trAny('Saved by')+': '+curUser():''),s:{font:{italic:true,sz:9,color:{rgb:'8A9096'}}}};
  ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:lr+1,c:header.length-1}});ws['!cols']=widths.map(w=>({wch:w}));ws['!rows']=[{hpt:24},{},{},{hpt:22}];ws['!autofilter']={ref:X.utils.encode_range({s:{r:3,c:0},e:{r:3+Math.max(rows.length,1),c:header.length-1}})};ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:Math.max(header.length-1,1)}},{s:{r:1,c:0},e:{r:1,c:Math.max(header.length-1,1)}}];return ws;
}
function accountsBook(){
  const X=XLSX,wb=X.utils.book_new(),per=`${shortDate(P.from)} to ${shortDate(P.to)}`,org=C.org||'QMC';
  const t=trial();
  X.utils.book_append_sheet(wb,tableSheet('Trial Balance',`${org} · as at ${shortDate(P.to)}`,['Code','Account','Type','Debit','Credit'],[...t.rows.map(x=>[x.a.code,x.a.name,TL[x.a.type],x.v>0?x.v:'',x.v<0?-x.v:'']),{kind:'tot',cells:['','Total','',t.dr,t.cr]}],[8,38,12,16,16]),'Trial Balance');
  const p=pnl(P.from,P.to);
  X.utils.book_append_sheet(wb,tableSheet('Profit & Loss Account',`${org} · ${per}`,['Particulars','Amount'],[{kind:'grp',cells:['Income','']},...p.inc.map(x=>[x.a.name,x.v]),{kind:'tot',cells:['Total income',p.ti]},{kind:'grp',cells:['Expenses','']},...p.exp.map(x=>[x.a.name,x.v]),{kind:'tot',cells:['Total expenses',p.te]},{kind:'tot',cells:[p.net<0?'Net loss':'Net profit',p.net]}],[44,18]),'Profit & Loss');
  const b=bsheet(P.to),br=[];
  for(const[s,lab]of[['Assets','Assets'],['Liabilities','Liabilities'],['Equity',"Owner's equity"]]){br.push({kind:'grp',cells:[lab,'']});for(const[gn,items]of Object.entries(b.g[s]||{})){if(s!=='Equity')br.push([gn,'']);items.forEach(x=>br.push(['    '+x.name,x.v]))}br.push({kind:'tot',cells:['Total '+lab.toLowerCase(),s==='Assets'?b.A:s==='Liabilities'?b.L:b.E]})}
  br.push({kind:'tot',cells:['Total liabilities & equity',b.L+b.E]});
  X.utils.book_append_sheet(wb,tableSheet('Balance Sheet',`${org} · as at ${shortDate(P.to)}`,['Particulars','Amount'],br,[46,18]),'Balance Sheet');
  const cf=cashflow(P.from,P.to);
  X.utils.book_append_sheet(wb,tableSheet('Cash Flow',`${org} · ${per} · cash, bank & wallets`,['Particulars','Amount'],[['Opening cash & bank',cf.open],{kind:'grp',cells:['Money received','']},...cf.I.map(x=>[x.k,x.v]),{kind:'tot',cells:['Total received',cf.ti]},{kind:'grp',cells:['Money paid','']},...cf.O.map(x=>[x.k,x.v]),{kind:'tot',cells:['Total paid',cf.to]},{kind:'tot',cells:['Closing cash & bank',cf.close]}],[44,18]),'Cash Flow');
  const cm=compare(P.to.slice(0,4));
  X.utils.book_append_sheet(wb,tableSheet('Month-wise Comparison',`${org} · ${cm.y}`,['Head',...MN.map(m=>m.slice(0,3)),'Total'],[{kind:'grp',cells:['Income']},...cm.inc.map(x=>[x.name,...x.m,x.m.reduce((a,b)=>a+b,0)]),{kind:'tot',cells:['Total income',...cm.ti,cm.ti.reduce((a,b)=>a+b,0)]},{kind:'grp',cells:['Expenses']},...cm.exp.map(x=>[x.name,...x.m,x.m.reduce((a,b)=>a+b,0)]),{kind:'tot',cells:['Total expenses',...cm.te,cm.te.reduce((a,b)=>a+b,0)]}],[34,...Array(13).fill(11)]),'Comparison');
  const jr=txns().filter(x=>x.d>=P.from&&x.d<=P.to).flatMap(x=>x.lines.map(l=>[shortDate(x.d),x.no||TYPE_L[x.type],acc(l.a).code,acc(l.a).name,x.desc,l.dr||'',l.cr||'']));
  X.utils.book_append_sheet(wb,tableSheet('Journal / Day Book',`${org} · ${per}`,['Date','Voucher','Code','Account','Narration / head','Debit','Credit'],jr,[13,14,8,32,32,14,14]),'Journal');
  const lr=[];
  accounts().slice().sort((a,b)=>typeOrder[a.type]-typeOrder[b.type]||sortAcc(a,b)).forEach(a=>{const L=ledgerRows(a.id,P.from,P.to);if(!L.rows.length&&!L.ob)return;lr.push({kind:'grp',cells:[`${a.code} · ${a.name}`,'','','','']});lr.push(['','Opening balance','','',L.ob]);L.rows.forEach(x=>lr.push([shortDate(x.d),x.part,x.dr||'',x.cr||'',x.run]));lr.push({kind:'tot',cells:['','Closing balance',L.td,L.tc,L.close]})});
  X.utils.book_append_sheet(wb,tableSheet('General Ledger',`${org} · ${per} · balance: + Dr / − Cr`,['Date','Particulars','Debit','Credit','Balance'],lr,[13,52,14,14,16]),'Ledgers');
  const fy=P.to.slice(0,4),fr=faRows(fy);
  X.utils.book_append_sheet(wb,tableSheet('Fixed Assets',`${org} · ${fy}`,['Asset','Cost','Rate %','Depreciation for year'],[...fr.map(x=>[x.a.name,x.cost,x.rate,x.dep]),{kind:'tot',cells:['Total',fr.reduce((t,x)=>t+x.cost,0),'',fr.reduce((t,x)=>t+x.dep,0)]}],[34,16,10,20]),'Fixed Assets');
  const pr=Object.keys(PR).filter(ym=>ym>=P.from.slice(0,7)&&ym<=P.to.slice(0,7)).sort().flatMap(ym=>{const c=prCalc(ym);return[{kind:'grp',cells:[ymName(ym)+(PR[ym].posted?'':' (draft)'),...Array(15).fill('')]},...c.rows.map(r=>[r.s.name,r.s.des||'',r.paidDays,r.earned,r.extraAmt,r.otAmt,r.bonus,r.gross,r.loan,r.adv,r.sec,r.fine,r.other,r.eobi,r.net,r.after.sec]),{kind:'tot',cells:['Total','',c.paidDays,c.earned,c.extraAmt,c.otAmt,c.bonus,c.gross,c.loan,c.adv,c.sec,c.fine,c.other,c.eobi,c.net,'']}]});
  X.utils.book_append_sheet(wb,tableSheet('Payroll',`${org} · ${per}`,['Name','Designation','Paid days','Earned','Extra days','Overtime','Bonus','Gross','Loan','Advance','Security','Fine','Other','EOBI','Net pay','Security held'],pr,[24,16,10,12,10,10,10,12,10,10,10,9,9,9,12,12]),'Payroll');
  const reg=Object.keys(PR).filter(ym=>ym>=P.from.slice(0,7)&&ym<=P.to.slice(0,7)).sort().flatMap(ym=>{const rs=prCalc(ym).rows;return[{kind:'grp',cells:[ymName(ym)+(PR[ym].posted?'':' (draft)'),...Array(12).fill('')]},...rs.map(r=>{const m=r.mb;return[r.s.name,m.open.adv,m.given.adv,r.adv,r.after.adv,m.open.loan,m.given.loan,r.loan,r.after.loan,m.open.sec,m.given.secIn-m.given.secOut,r.sec,r.after.sec]})]});
  X.utils.book_append_sheet(wb,tableSheet('Monthly Balance Register',`${org} · ${per} · pichla + diya − katauti = naya`,['Employee','Adv pichla','Adv diya','Adv katauti','Adv naya','Loan pichla','Loan diya','Loan katauti','Loan naya','Sec pichla','Sec jama/wapas','Sec salary se','Sec naya'],reg,[22,11,11,11,11,11,11,11,11,11,13,12,11]),'Balance Register');
  const sb=Object.values(ST).map(s=>{const b=staffBal(s.id);return[s.code||'',s.name,s.des||'',s.dept||'',s.status==='left'?'Left':'Active',+s.salary||0,b.adv,b.loan,b.sec]});
  X.utils.book_append_sheet(wb,tableSheet('Employee Balances',`${org} · as of ${shortDate(todayISO())}`,['Code','Name','Designation','Department','Status','Basic','Advance due','Loan due','Security held'],sb,[10,24,16,14,9,12,12,12,12]),'Employee Balances');
  const clo=Object.values(CL).filter(c=>c.date>=P.from&&c.date<=P.to).sort((a,b)=>a.date<b.date?-1:1).map(c=>[shortDate(c.date),c.system,c.counted,c.diff,c.note||'']);
  X.utils.book_append_sheet(wb,tableSheet('Day Closings',`${org} · ${per}`,['Date','System cash','Counted','Difference','Note'],clo,[13,16,16,14,30]),'Day Closings');
  doctorSheets(wb);
  X.utils.book_append_sheet(wb,tableSheet('Chart of Accounts & Opening Balances',`${org} · books start ${C.start?shortDate(C.start):''}`,['Code','Account','Type','Group','Opening Dr','Opening Cr','Bank','Account title','Account #','IBAN','Branch'],C.accounts.map(a=>[a.code,a.name,TL[a.type],a.group,+a.ob>0?+a.ob:'',+a.ob<0?-a.ob:'',a.bankName||'',a.title||'',a.number||'',a.iban||'',[a.branch,a.branchCode].filter(Boolean).join(' / ')]),[8,32,12,16,13,13,18,22,20,30,20]),'Chart of Accounts');
  const yms=[];for(let d=P.from.slice(0,7);d<=P.to.slice(0,7);){yms.push(d);const[y,m]=d.split('-').map(Number);const n=new Date(y,m,1);d=`${n.getFullYear()}-${pad(n.getMonth()+1)}`}
  yms.filter(ym=>Object.keys(E).some(k=>k.startsWith(ym))).forEach(ym=>X.utils.book_append_sheet(wb,monthSheet(ym),ymName(ym).slice(0,31)));
  return wb;
}
async function saveBook(wb,name){
  for(const d of [...dirty])await flush(d);
  const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  const blob=new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const dl=window.claude?await window.claude.use('downloads'):null;
  if(dl){try{await dl.save({filename:name,data:blob});status('Excel file saved')}catch(e){status(e?.code==='declined'?'Download cancelled':e?.code==='host_unavailable'?'Is app mein download nahi — browser mein kholein':'Download not available here')}return}
  if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();return}
  status('Download is not available in this view');
}
const xlsReady=()=>{if(typeof XLSX==='undefined'){status('Excel library abhi load ho rahi hai — thori der baad try karein');return false}return true};

/* ================= EXTRAS: vouchers, banking, analysis, budgets, smart graphics ================= */
const normBK=o=>({chq:{list:Array.isArray(o?.chq?.list)?o.chq.list.map(x=>({...x})):[]},rec:{cleared:{...(o?.rec?.cleared||{})},stmt:{...(o?.rec?.stmt||{})}},bud:{...(o||{}).bud}});
const saveChq=()=>write('books/cheques',BK.chq);
const saveRec=()=>write('books/recon',BK.rec);
const saveBud=()=>write('config/budget',BK.bud);
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const VT={pay:['PV','Payment voucher'],rcv:['RV','Receipt voucher'],bpv:['BPV','Bank payment voucher'],brv:['BRV','Bank receipt voucher'],contra:['CV','Contra voucher']};
const isRcvT=t=>t==='rcv'||t==='brv',isPayT=t=>t==='pay'||t==='bpv',isBankT=t=>t==='brv'||t==='bpv';
const bankOpts=sel=>moneyList().filter(a=>a.id!=='cash').map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.number?' · '+esc(maskNo(a.number)):''}</option>`).join('');
const isBankAcc=id=>{const a=C.accounts.find(x=>x.id===id);return !!a&&a.group==='Cash & bank'&&id!=='cash'};
const moneyOpts=sel=>moneyList().map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.number?' · '+esc(maskNo(a.number)):''}</option>`).join('');
const todayYm=()=>todayISO().slice(0,7);

/* ---------- vouchers ---------- */
let vt='pay',vs=null;
function vNew(type){vt=type||vt;vs={id:'',no:'',date:date||todayISO(),a1:isBankT(vt)?(moneyList().find(a=>a.id!=='cash')?.id||''):'cash',a2:'',party:'',amt:'',chq:'',chqDate:'',narr:''};vDraw()}
function vNextNo(type,d){const y=d.slice(0,4),p=VT[type][0],re=new RegExp('^'+p+'-'+y+'-(\\d+)$');let m=0;for(const j of Object.values(J)){const x=re.exec(j.no||'');if(x)m=Math.max(m,+x[1])}return `${p}-${y}-${String(m+1).padStart(3,'0')}`}
function vDraw(){
  if(!vs)vNew();
  const t=vt,L={pay:['Paid from (cash / bank)','Paid to (expense / payable / asset account)'],rcv:['Received in (cash / bank)','Received from (income / receivable / capital account)'],bpv:['Paid from (bank account)','Paid to (expense / payable / asset account)'],brv:['Received in (bank account)','Received from (income / receivable / capital account)'],contra:['Transfer from','Transfer to']}[t];
  document.querySelectorAll('#vTabs [data-vt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.vt===t?'true':'false'));
  $('vTitle').textContent=vs.id?`Edit ${vs.no}`:VT[t][1];
  const a2opts=t==='contra'?moneyOpts(vs.a2):accOptions(vs.a2,a=>a.group!=='Cash & bank');
  const bank=isBankAcc(vs.a1)||isBankT(t);
  $('vf').innerHTML=`<div class="vgrid">
    <label for="vDate">Date<input type="date" id="vDate" value="${esc(vs.date)}"></label>
    <label for="vNo">Voucher no.<input id="vNo" value="${esc(vs.no||vNextNo(t,vs.date))}" readonly></label>
    <label for="vA1">${L[0]}<select id="vA1">${isBankT(t)?bankOpts(vs.a1):moneyOpts(vs.a1)}</select></label>
    <label for="vA2">${L[1]}<select id="vA2"><option value="">— Account chunein —</option>${a2opts}</select></label>
    ${t==='contra'?'':`<label for="vParty">${isPayT(t)?'Payee (kis ko diya)':'Payer (kis se mila)'}<input id="vParty" value="${esc(vs.party)}" placeholder="Naam"></label>`}
    <label for="vAmt">Amount (Rs)<input id="vAmt" inputmode="decimal" value="${esc(vs.amt)}" placeholder="0"><span class="words" id="vWords"></span></label>
    <div class="full vgrid" id="vChqRow" ${bank?'':'hidden'}>
      <label for="vChq">Cheque / transfer ref. no. <span class="hint">(register mein khud add hoga)</span><input id="vChq" value="${esc(vs.chq)}"></label>
      <label for="vChqDate">Cheque date<input type="date" id="vChqDate" value="${esc(vs.chqDate)}"></label>
    </div>
    <label class="full" for="vNarr">Narration<input id="vNarr" value="${esc(vs.narr)}" placeholder="Ye voucher kis liye hai"></label>
  </div>
  <div class="foot" style="margin-top:14px">
    <button type="submit" class="primary" id="vSave">Save voucher</button>
    <button type="button" id="vSavePdf">Save &amp; PDF</button>
    <button type="button" id="vNew">New / clear</button>
    <span class="hint" id="vMsg" role="status"></span>
  </div>`;
  $('vA1').value=vs.a1;$('vA2').value=vs.a2;
  const dis=!canWrite();$('vf').querySelectorAll('input:not([readonly]),select,button').forEach(x=>{if(x.id!=='vNew')x.disabled=dis});
  vWords();
}
function vRead(){
  if(!vs)return;
  const g=id=>$(id)?$(id).value:'';
  vs.date=g('vDate');vs.a1=g('vA1');vs.a2=g('vA2');vs.party=g('vParty');vs.amt=g('vAmt');vs.chq=g('vChq');vs.chqDate=g('vChqDate');vs.narr=g('vNarr');
}
function vWords(){const v=parse($('vAmt')?.value);$('vWords').textContent=v?`Rupees ${words(v)} only`:''}
function vSave(print){
  const msg=t=>{$('vMsg').textContent=t;return false};
  if(!canWrite())return msg('Aap ko likhne ki ijazat nahi.');
  vRead();const amt=parse(vs.amt),t=vt;
  if(!vs.date)return msg('Date chunein.');
  if(!vs.a1)return msg(isBankT(t)?'Pehle Setup mein bank account add karein, phir chunein.':'Cash / bank account chunein.');
  if(isBankT(t)&&!isBankAcc(vs.a1))return msg('Bank account chunein.');
  if(!vs.a2)return msg(t==='contra'?'Doosra account chunein.':'Account chunein.');
  if(vs.a1===vs.a2)return msg('Dono account ek jaise nahi ho sakte.');
  if(!amt||amt<=0)return msg('Amount sahi likhein.');
  if(isLocked(vs.date))return msg(`${shortDate(vs.date)} band hai — pehle reopen karein.`);
  const old=vs.id?J[vs.id]:null;if(old&&isLocked(old.date))return msg('Is voucher ka din band hai.');
  const id=vs.id||newId('jv'),no=old?.no||vNextNo(t,vs.date);
  const nm=vs.party.trim()||acc(vs.a2).name;
  const narr=vs.narr.trim()||(isPayT(t)?`Paid to ${nm}`:isRcvT(t)?`Received from ${nm}`:`Transfer ${acc(vs.a1).name} → ${acc(vs.a2).name}`);
  const lines=isRcvT(t)?[{a:vs.a1,dr:amt,cr:0},{a:vs.a2,dr:0,cr:amt}]:[{a:vs.a2,dr:amt,cr:0},{a:vs.a1,dr:0,cr:amt}];
  const doc={id,no,date:vs.date,narr,lines,t:Date.now(),by:role.id||'',vt:t,party:vs.party.trim(),from:vs.a1,to:vs.a2,...(vs.chq.trim()&&isBankAcc(vs.a1)?{chq:vs.chq.trim(),chqDate:vs.chqDate||vs.date}:{})};
  const isNew=!vs.id;J[id]=doc;write('jv/'+id,doc);
  /* cheque register link */
  const list=BK.chq.list,ix=list.findIndex(x=>x.vch===id);
  if(doc.chq){const row={id:ix>=0?list[ix].id:newId('ch'),vch:id,type:isRcvT(t)?'received':'issued',no:doc.chq,date:doc.chqDate,bank:vs.a1,party:vs.party.trim()||acc(vs.a2).name,amount:amt,status:ix>=0?list[ix].status:'pending',...(ix>=0&&list[ix].clearedOn?{clearedOn:list[ix].clearedOn}:{}),note:narr};if(ix>=0)list[ix]=row;else list.push(row);saveChq()}
  else if(ix>=0){list.splice(ix,1);saveChq()}
  audit(isNew?'Voucher added':'Voucher changed',`${no} · ${shortDate(doc.date)} · ${money(amt)} · ${narr}`);
  toast(`${no} saved — ${money(amt)}`,'good');
  const keep=vt;vs=null;vNew(keep);bump();renderView();
  if(print)pdfVoucher(id);
  return true;
}
function pdfVoucher(id){
  if(!pdfReady())return;const j=J[id];if(!j)return;
  const t=j.vt||'pay',amt=r2((j.lines||[]).reduce((s,l)=>s+(+l.dr||0),0));
  const{doc,W,y}=pdfDoc(VT[t]?VT[t][1].toUpperCase():'VOUCHER',`No. ${j.no||''} · ${shortDate(j.date)}`);
  let yy=tbl(doc,y,['Code','Account','Debit','Credit'],[...j.lines.map(l=>[acc(l.a).code,acc(l.a).name,+l.dr?pm(l.dr):'',+l.cr?pm(l.cr):'']),[{content:'Total',colSpan:2,styles:{fontStyle:'bold'}},{content:pm(amt),styles:{fontStyle:'bold'}},{content:pm(amt),styles:{fontStyle:'bold'}}]],{columnStyles:{0:{cellWidth:50},2:{halign:'right'},3:{halign:'right'}}});
  doc.setFontSize(10);
  if(j.party){doc.text(`${isRcvT(t)?'Received from':'Paid to'}: ${j.party}`,40,yy);yy+=16}
  if(j.chq){doc.text(`Cheque / ref. no.: ${j.chq}   Date: ${shortDate(j.chqDate||j.date)}   Bank: ${acc(j.from).name}`,40,yy,{maxWidth:W-80});yy+=16}
  doc.text('Narration: '+(j.narr||'-'),40,yy,{maxWidth:W-80});yy+=20;
  doc.text(`Amount in words: Rupees ${words(amt)} only`,40,yy,{maxWidth:W-80});
  signs(doc,W,yy,isRcvT(t)?[isBankT(t)?'Prepared by':'Received by',isBankT(t)?'Accounts officer':'Cashier','Approved by']:isPayT(t)?['Prepared by','Approved by','Receiver signature']:['Prepared by','Checked by','Approved by']);
  savePdf(doc,`${j.no||'Voucher'}.pdf`);
}
function renderVouchers(){
  const f=$('vFilter').value,q=$('vQ').value.trim().toLowerCase();
  const list=Object.values(J).filter(j=>j.vt&&j.date>=P.from&&j.date<=P.to&&(!f||j.vt===f)&&(!q||[j.no,j.narr,j.party,j.chq].join(' ').toLowerCase().includes(q))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.no||'')>(a.no||'')?1:-1);
  const sum=t=>r2(Object.values(J).filter(j=>j.vt===t&&j.date>=P.from&&j.date<=P.to).reduce((s,j)=>s+(j.lines||[]).reduce((x,l)=>x+(+l.dr||0),0),0)),cnt=t=>Object.values(J).filter(j=>j.vt===t&&j.date>=P.from&&j.date<=P.to).length;
  $('vSub').textContent=perText();
  $('vStats').innerHTML=[['pay','Payments','var(--s2)'],['rcv','Receipts','var(--s1)'],['bpv','Bank payments','var(--s2)'],['brv','Bank receipts','var(--s1)'],['contra','Transfers','var(--g)']].map(([t,l,c])=>`<div class="stat" style="border-top:3px solid ${c}"><span>${l}</span><b>${money(sum(t))}</b><small>${cnt(t)} vouchers</small></div>`).join('');
  $('vList').tBodies[0].innerHTML=list.map(j=>{const amt=(j.lines||[]).reduce((s,l)=>s+(+l.dr||0),0),lk=isLocked(j.date);
    return `<tr><td>${esc(shortDate(j.date))}${lk?' <span class="hint">· closed</span>':''}</td><td>${esc(j.no||'')}</td><td class="l"><span class="pill ${j.vt}">${esc((VT[j.vt]||['',''])[1].replace(' voucher',''))}</span></td><td class="l">${j.party?`<b>${esc(j.party)}</b><br>`:''}<span class="dim">${esc(j.narr||'')}</span></td><td class="l">${(j.lines||[]).map(l=>`${+l.dr?'Dr':'Cr'} ${esc(acc(l.a).name)}`).join('<br>')}</td><td>${j.chq?esc(j.chq):''}</td><td>${money(amt)}</td><td><button data-vpdf="${esc(j.id)}">PDF</button> <button data-vedit="${esc(j.id)}"${lk||!canWrite()?' disabled':''}>Edit</button> <button data-vdel="${esc(j.id)}"${lk||!role.admin?' disabled':''}>Delete</button></td></tr>`}).join('')||'<tr><td colspan="8" class="empty">Is period mein koi voucher nahi.</td></tr>';
}

/* ---------- banking: reconciliation + cheque register ---------- */
let bkTab='rec',bkAcc='',bkShowCleared=false,cqType='',cqStatus='pending';
function reconRows(id,to){
  const rows=[];
  for(const t of txns()){if(t.d>to)continue;for(const l of t.lines){if(l.a!==id)continue;rows.push({key:`${t.d}|${t.type}|${t.ref||t.no||''}|${l.dr?'D'+l.dr:'C'+l.cr}`,d:t.d,no:t.no||'',type:t.type,desc:t.desc,dr:+l.dr||0,cr:+l.cr||0})}}
  return rows;
}
function reconCalc(id,to){
  const cl=BK.rec.cleared[id]||{},rows=reconRows(id,to);
  const book=balTo(id,to);
  let udr=0,ucr=0;rows.forEach(r=>{if(!cl[r.key]){udr+=r.dr;ucr+=r.cr}});
  udr=r2(udr);ucr=r2(ucr);
  return{rows,cl,book,udr,ucr,expect:r2(book-udr+ucr)};
}
function renderBanking(force){
  if(!force&&document.activeElement?.closest('#bkBody')&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
  document.querySelectorAll('#bkTabs [data-bt]').forEach(b=>b.setAttribute('aria-selected',b.dataset.bt===bkTab?'true':'false'));
  $('bkBody').innerHTML=bkTab==='rec'?bkRecHTML():bkChqHTML();
}
function bkRecHTML(){
  const banks=moneyList().filter(a=>a.id!=='cash');
  if(!banks.length)return '<div class="note">Pehle Setup → Chart of accounts mein bank account add karein.</div>';
  if(!banks.some(a=>a.id===bkAcc))bkAcc=banks[0].id;
  const st=BK.rec.stmt[bkAcc]||{},to=st.date||todayISO(),stBal=st.bal==null?'':String(st.bal);
  const R=reconCalc(bkAcc,to),a=acc(bkAcc),has=st.bal!=null&&st.bal!=='',diff=has?r2(+st.bal-R.expect):null;
  const shown=R.rows.filter(r=>bkShowCleared||!R.cl[r.key]);
  const ui=(R.rows.length-R.rows.filter(r=>R.cl[r.key]).length);
  const dis=!canWrite()?' disabled':'';
  return `<div class="box"><h3>Reconciliation statement</h3><p>Bank statement ka closing balance likhein, phir statement mein jo entries aa chuki hain unhein tick karein. Baqi (tick nahi) entries "uncleared" ginti hain.</p>
  <div class="vgrid">
    <label for="rcAcc">Bank account<select id="rcAcc">${banks.map(b=>`<option value="${esc(b.id)}"${b.id===bkAcc?' selected':''}>${esc(b.name)}${b.number?' · '+esc(maskNo(b.number)):''}</option>`).join('')}</select></label>
    <label for="rcDate">Statement date<input type="date" id="rcDate" value="${esc(to)}"${dis}></label>
    <label for="rcBal">Statement closing balance (Rs)<input id="rcBal" inputmode="decimal" value="${esc(stBal)}" placeholder="Bank statement ka aakhri balance"${dis}></label>
  </div>
  <div class="stats">
    <div class="stat"><span>Hamari books ka balance</span><b>${money(R.book)}</b><small>${esc(a.name)} · ${esc(shortDate(to))}</small></div>
    <div class="stat"><span>− Deposits abhi bank mein nahi</span><b>${money(R.udr)}</b><small>Books mein jama, statement mein nahi</small></div>
    <div class="stat"><span>+ Payments abhi clear nahi</span><b>${money(R.ucr)}</b><small>Books mein nikle, statement mein nahi</small></div>
    <div class="stat" style="border-top:3px solid var(--g)"><span>Statement ka mutawaqqa balance</span><b>${money(R.expect)}</b><small>Books ± uncleared</small></div>
  </div>
  ${has?(diff===0?'<div class="note ok">Reconciled ✓ — statement aur books barabar hain.</div>':`<div class="note">Farq: ${money(Math.abs(diff))} ${diff>0?'(statement ka balance zyada hai)':'(statement ka balance kam hai)'}. Koi entry tick karna reh gayi hai, ya bank charges / markup books mein nahi aaye — wo Payment / Receipt voucher se darj karein.</div>`):'<div class="note info">Statement ka closing balance likhein taake farq nazar aaye.</div>'}
  <div class="foot" style="margin:6px 0 10px"><label class="foot" style="gap:6px"><input type="checkbox" id="rcShowC"${bkShowCleared?' checked':''}> Clear ho chuki entries bhi dikhayen</label>
    <button type="button" id="rcAll"${dis}>Sab tick</button><button type="button" id="rcNone"${dis}>Sab untick</button><button type="button" id="rcPdf">PDF</button><button type="button" id="rcXls">Excel</button><span class="hint">${ui} uncleared · ${R.rows.length} kul</span></div>
  <div class="scroll"><table id="rcT"><thead><tr><th style="width:44px">✓</th><th>Date</th><th class="l">Voucher / detail</th><th>Deposit (Dr)</th><th>Payment (Cr)</th></tr></thead><tbody>${shown.map(r=>`<tr><td><input type="checkbox" data-rc="${esc(r.key)}"${R.cl[r.key]?' checked':''}${dis} aria-label="Cleared"></td><td>${esc(shortDate(r.d))}</td><td class="l">${esc((r.no?r.no+' · ':'')+r.desc)}</td><td>${r.dr?money(r.dr):''}</td><td>${r.cr?money(r.cr):''}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">Koi uncleared entry nahi.</td></tr>'}</tbody></table></div></div>`;
}
function pdfRecon(){
  if(!pdfReady())return;const st=BK.rec.stmt[bkAcc]||{},to=st.date||todayISO(),R=reconCalc(bkAcc,to),a=acc(bkAcc);
  const{doc,W,y}=pdfDoc('BANK RECONCILIATION',`${a.name} · as at ${shortDate(to)}`);
  let yy=tbl(doc,y,['Particulars','Amount (Rs)'],[['Balance as per books',pm(R.book)],['Less: deposits not yet credited by bank',pm(R.udr)],['Add: payments not yet cleared by bank',pm(R.ucr)],[{content:'Balance as per bank (expected)',styles:{fontStyle:'bold'}},{content:pm(R.expect),styles:{fontStyle:'bold'}}],['Balance as per bank statement',st.bal==null||st.bal===''?'—':pm(+st.bal)],['Difference',st.bal==null||st.bal===''?'—':pm(r2(+st.bal-R.expect))]],{columnStyles:{1:{halign:'right'}}});
  const un=R.rows.filter(r=>!R.cl[r.key]);
  if(un.length)yy=tbl(doc,yy,['Date','Uncleared item','Deposit','Payment'],un.map(r=>[shortDate(r.d),(r.no?r.no+' · ':'')+r.desc,r.dr?pm(r.dr):'',r.cr?pm(r.cr):'']),{columnStyles:{2:{halign:'right'},3:{halign:'right'}}});
  signs(doc,W,yy);savePdf(doc,`Bank reconciliation ${a.name} ${to}.pdf`);
}
function chqInfo(){
  const t=todayISO(),L=BK.chq.list;const pend=L.filter(x=>x.status==='pending');
  const sum=a=>r2(a.reduce((s,x)=>s+(+x.amount||0),0));
  return{iss:pend.filter(x=>x.type==='issued'),rec:pend.filter(x=>x.type==='received'),post:pend.filter(x=>x.date>t),stale:pend.filter(x=>x.date<addDays(t,-90)),bad:L.filter(x=>x.status==='bounced'),sum};
}
function bkChqHTML(){
  const I=chqInfo(),dis=!canWrite()?' disabled':'';
  let list=BK.chq.list.filter(x=>(!cqType||x.type===cqType)&&(!cqStatus||x.status===cqStatus)).sort((a,b)=>a.date<b.date?1:-1);
  const bnk=moneyList().filter(a=>a.id!=='cash');
  return `<div class="stats">
    <div class="stat" style="border-top:3px solid var(--s2)"><span>Issued — abhi clear nahi</span><b>${money(I.sum(I.iss))}</b><small>${I.iss.length} cheques</small></div>
    <div class="stat" style="border-top:3px solid var(--s1)"><span>Received — abhi deposit / clear nahi</span><b>${money(I.sum(I.rec))}</b><small>${I.rec.length} cheques</small></div>
    <div class="stat"><span>Post-dated (aage ki date)</span><b>${I.post.length}</b><small>${money(I.sum(I.post))}</small></div>
    <div class="stat"><span>90 din se purane pending</span><b>${I.stale.length}</b><small>${money(I.sum(I.stale))}</small></div>
    <div class="stat"><span>Bounced</span><b>${I.bad.length}</b><small>${money(I.sum(I.bad))}</small></div></div>
  <div class="box"><h3>Naya cheque register mein</h3><p>Payment / Receipt voucher mein cheque number likhne se ye khud add ho jata hai. Yahan sirf wo cheque likhein jo voucher ke baghair hain (maslan post-dated cheque mila).</p>
  <div class="vgrid">
    <label for="cqTypeN">Qisam<select id="cqTypeN"><option value="issued">Issued (humne diya)</option><option value="received">Received (hamein mila)</option></select></label>
    <label for="cqNo">Cheque no.<input id="cqNo"></label>
    <label for="cqDate">Cheque date<input type="date" id="cqDate" value="${todayISO()}"></label>
    <label for="cqBank">Bank account<select id="cqBank">${bnk.map(b=>`<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('')}</select></label>
    <label for="cqParty">Party<input id="cqParty"></label>
    <label for="cqAmt">Amount<input id="cqAmt" inputmode="decimal"></label>
    <label class="full" for="cqNote">Note<input id="cqNote"></label>
  </div><div class="foot" style="margin-top:12px"><button type="button" class="primary" id="cqAdd"${dis}>Register mein add karein</button><span class="hint" id="cqMsg"></span></div></div>
  <div class="foot" style="margin:8px 0">
    <label class="lab" for="cqF1">Qisam<select id="cqF1"><option value="">Sab</option><option value="issued"${cqType==='issued'?' selected':''}>Issued</option><option value="received"${cqType==='received'?' selected':''}>Received</option></select></label>
    <label class="lab" for="cqF2">Status<select id="cqF2"><option value="">Sab</option>${['pending','cleared','bounced','cancelled'].map(s=>`<option value="${s}"${cqStatus===s?' selected':''}>${s[0].toUpperCase()+s.slice(1)}</option>`).join('')}</select></label>
    <span class="hint">${list.length} cheques</span></div>
  <div class="scroll"><table id="cqT"><thead><tr><th>Date</th><th>Cheque no.</th><th class="l">Qisam</th><th class="l">Party / bank</th><th>Amount</th><th class="l">Status</th><th></th></tr></thead><tbody>${list.map(x=>{const st=x.status;return `<tr><td>${esc(shortDate(x.date))}${x.status==='pending'&&x.date>todayISO()?' <span class="hint">· post-dated</span>':''}</td><td>${esc(x.no)}</td><td class="l"><span class="pill ${x.type==='issued'?'pay':'rcv'}">${x.type==='issued'?'Issued':'Received'}</span></td><td class="l"><b>${esc(x.party||'')}</b><br><span class="dim">${esc(acc(x.bank).name)}${x.note?' · '+esc(x.note):''}</span></td><td>${money(x.amount)}</td><td class="l"><span class="pill ${st==='pending'?'pending':st==='cleared'?'':'bad'}">${st[0].toUpperCase()+st.slice(1)}</span>${x.clearedOn?`<br><span class="hint">${esc(shortDate(x.clearedOn))}</span>`:''}</td><td>${st==='pending'?`<button data-cs="${esc(x.id)}:cleared"${dis}>Cleared</button> <button data-cs="${esc(x.id)}:bounced"${dis}>Bounced</button> <button data-cs="${esc(x.id)}:cancelled"${dis}>Cancel</button>`:`<button data-cs="${esc(x.id)}:pending"${dis}>Reopen</button>`}${x.vch?'':` <button data-cdel="${esc(x.id)}"${!role.admin?' disabled':''}>Delete</button>`}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty">Koi cheque nahi.</td></tr>'}</tbody></table></div>
  <p class="hint">Bounced cheque ka hisaab theek karne ke liye Payment / Receipt voucher ya Journal se ulta entry karein — register sirf status rakhta hai.</p>`;
}

/* ---------- smart graphics helpers ---------- */
const PAL=['var(--g)','var(--s1)','var(--s2)','#8b5cf6','#e0b01c','#16a3b8','#d6458a','#6b7a72'];
function donutSVG(items,center){
  const tot=items.reduce((s,x)=>s+x.v,0)||1,R=70,CIRC=2*Math.PI*R;let off=0;
  const arcs=items.map(x=>{const len=Math.max(0,x.v/tot*CIRC-(items.length>1?2.5:0));const s=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="${x.c}" stroke-width="26" stroke-dasharray="${len} ${CIRC-len}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)" data-tip="${esc(x.n)}\n${money(x.v)} · ${Math.round(x.v/tot*100)}%"/>`;off+=x.v/tot*CIRC;return s}).join('');
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Donut chart"><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--line)" stroke-width="26"/>${arcs}<text x="100" y="98" text-anchor="middle">${esc(center[0])}</text><text class="s" x="100" y="116" text-anchor="middle">${esc(center[1]||'')}</text></svg>`;
}
function donutBlock(items,centerTop,centerSub){
  const tot=items.reduce((s,x)=>s+x.v,0);
  if(!tot)return '<p class="hint">Is period mein abhi kuch nahi.</p>';
  return `<div class="donutw">${donutSVG(items,[centerTop,centerSub])}<div class="kv">${items.map(x=>`<span><i class="sw" style="background:${x.c}"></i>${esc(x.n)}</span><b>${shortRs(x.v)} · ${Math.round(x.v/tot*100)}%</b>`).join('')}</div></div>`;
}
function topItems(list,cap){
  const s=list.filter(x=>x.v>0).sort((a,b)=>b.v-a.v),top=s.slice(0,cap).map((x,i)=>({n:x.n,v:x.v,c:PAL[i%PAL.length]}));
  if(s.length>cap)top.push({n:`Baqi ${s.length-cap}`,v:r2(s.slice(cap).reduce((t,x)=>t+x.v,0)),c:'var(--mute)'});
  return top;
}
function gaugeSVG({v,min=0,max=100,zones,text,sub}){
  const cx=100,cy=92,r=70,f=Math.max(0,Math.min(1,(v-min)/((max-min)||1)));
  const pt=(a,rad)=>[cx+rad*Math.cos(a),cy-rad*Math.sin(a)];
  const arc=(f0,f1,rad)=>{const p0=pt(Math.PI*(1-f0),rad),p1=pt(Math.PI*(1-f1),rad);return `M${p0[0].toFixed(1)},${p0[1].toFixed(1)}A${rad},${rad} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`};
  const col=(zones.find(z=>v<=z.to)||zones[zones.length-1]).c;
  const bands=zones.map((z,i)=>{const lo=i?zones[i-1].to:min,hi=Math.min(z.to,max);if(hi<=lo)return '';return `<path d="${arc((lo-min)/(max-min),(hi-min)/(max-min),r+13)}" fill="none" stroke="${z.c}" stroke-width="4" opacity=".45"/>`}).join('');
  const kn=pt(Math.PI*(1-f),r);
  return `<svg viewBox="0 0 200 118" role="img" aria-label="${esc(text)}">${bands}<path d="${arc(0,1,r)}" fill="none" stroke="var(--line)" stroke-width="13" stroke-linecap="round"/>${f>0.004?`<path d="${arc(0,f,r)}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"/>`:''}<circle cx="${kn[0].toFixed(1)}" cy="${kn[1].toFixed(1)}" r="6.5" fill="var(--card)" stroke="${col}" stroke-width="3"/><text x="100" y="88" text-anchor="middle" style="font:600 24px 'Space Grotesk',sans-serif;fill:var(--ink)">${esc(text)}</text><text x="100" y="108" text-anchor="middle" style="font:12px Inter,sans-serif;fill:var(--mute)">${esc(sub||'')}</text></svg>`;
}
function gaugeCard(title,o,note){return `<div class="gcard"><h4>${esc(title)}</h4>${gaugeSVG(o)}<p>${note}</p></div>`}
function waterfallSVG(W,steps){
  const L=8,Rr=8,T=24,B=44,ih=210,H=T+ih+B,n=steps.length,gw=(W-L-Rr)/n,bw=Math.min(54,gw*.66);
  let run=0;const bars=steps.map(s=>{let a,b;if(s.total){a=0;b=s.v;run=s.v}else{a=run;b=run+s.v;run=b}return{...s,lo:Math.min(a,b),hi:Math.max(a,b),end:run}});
  const mx=Math.max(1,...bars.map(b=>b.hi)),mn=Math.min(0,...bars.map(b=>b.lo)),y=v=>T+ih*(1-(v-mn)/((mx-mn)||1));
  let g='';
  bars.forEach((b,i)=>{const x=L+gw*i+(gw-bw)/2,y1=y(b.hi),y2=y(b.lo),h=Math.max(2,y2-y1);
    g+=`<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${b.c}" data-tip="${esc(b.n)}\n${money(b.v)}"/>`;
    if(i<n-1){const yy=y(b.end);g+=`<line x1="${(x+bw).toFixed(1)}" x2="${(x+gw).toFixed(1)}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="var(--mute)" stroke-dasharray="3 3" opacity=".6"/>`}
    g+=`<text class="v" x="${(x+bw/2).toFixed(1)}" y="${(y1-6).toFixed(1)}" text-anchor="middle">${b.total?'':(b.v<0?'−':'+')}${shortRs(Math.abs(b.v))}</text>`;
    const lab=b.n.length>11?b.n.slice(0,10)+'…':b.n;g+=`<text x="${(x+bw/2).toFixed(1)}" y="${T+ih+18}" text-anchor="middle">${esc(lab)}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Waterfall chart" class="wf">${g}</svg>`;
}
function heatSVG(W,series,from){
  /* series: {date:value}; 26 weeks ending this week (Mon-first) */
  const weeks=26,left=26,top=18,gap=3,cs=Math.max(8,Math.min(22,(W-left-4)/weeks-gap)),H=top+7*(cs+gap)+4;
  const end=pd(todayISO());const dow=(end.getDay()+6)%7;const start=new Date(end);start.setDate(end.getDate()-dow-(weeks-1)*7);
  const vals=[];for(let w=0;w<weeks;w++)for(let d=0;d<7;d++){const x=new Date(start);x.setDate(start.getDate()+w*7+d);const k=iso(x);if(k<=todayISO())vals.push(series[k]||0)}
  const nz=vals.filter(v=>v>0).sort((a,b)=>a-b),q=p=>nz.length?nz[Math.min(nz.length-1,Math.floor(p*nz.length))]:0,th=[q(.25),q(.5),q(.75)];
  let g='',ml='',lastM=-1;
  for(let w=0;w<weeks;w++){for(let d=0;d<7;d++){const x=new Date(start);x.setDate(start.getDate()+w*7+d);const k=iso(x);if(k>todayISO())continue;const v=series[k]||0,lv=!v?0:v<=th[0]?1:v<=th[1]?2:v<=th[2]?3:4,cx=left+w*(cs+gap),cy=top+d*(cs+gap);
      g+=`<rect x="${cx}" y="${cy}" width="${cs}" height="${cs}" rx="3" fill="${lv?'var(--g)':'var(--line)'}" opacity="${lv?[0,.25,.5,.75,1][lv]:.55}" data-tip="${esc(shortDate(k))}${CL[k]?' · band':''}\n${v?money(v):'Entry nahi'}"/>`;
      if(d===0&&x.getMonth()!==lastM&&cx<W-30){lastM=x.getMonth();ml+=`<text x="${cx}" y="11">${MN[x.getMonth()].slice(0,3)}</text>`}}}
  const dl=['Mon','','Wed','','Fri','','Sun'].map((t,i)=>t?`<text x="0" y="${top+i*(cs+gap)+cs-1}">${t}</text>`:'').join('');
  return `<svg viewBox="0 0 ${W} ${H}" height="${H}" class="heat" role="img" aria-label="Daily income calendar">${ml}${dl}${g}</svg>`;
}

/* ---------- analysis: books, ratios, budget ---------- */
let anTab='cash',anAcc='all',budYm='';
const NR=(rows,k)=>rows.map(r=>({kind:k||'',cells:r}));
function anCash(){
  const ids=anAcc==='all'?moneyList().map(a=>a.id):[anAcc];
  let ob=0,rows=[],td=0,tc=0;
  ids.forEach(id=>{const L=ledgerRows(id,P.from,P.to);ob+=L.ob;L.rows.forEach(r=>rows.push({...r,an:acc(id).name}))});
  rows.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  let run=r2(ob);const out=[{kind:'sub',cells:[shortDate(P.from),'Opening balance b/f','','',run]}];
  rows.forEach(r=>{run=r2(run+r.dr-r.cr);td+=r.dr;tc+=r.cr;out.push({cells:[shortDate(r.d),(ids.length>1?r.an+' · ':'')+(r.no?r.no+' ':'')+(r.t||''),r.dr||'',r.cr||'',run]})});
  out.push({kind:'tot',cells:['','Closing balance c/f / totals',r2(td),r2(tc),run]});
  /* chart: receipts vs payments by day (or month if long) */
  const long=rows.length&&daysBetween(P.from,P.to)>62,key=d=>long?d.slice(0,7):d,m=new Map();
  rows.forEach(r=>{const k=key(r.d),o=m.get(k)||{r:0,p:0};o.r+=r.dr;o.p+=r.cr;m.set(k,o)});
  const ks=[...m.keys()].sort(),bal=[];let b2=r2(ob);const cum=new Map();
  ks.forEach(k=>{const o=m.get(k);b2=r2(b2+o.r-o.p);cum.set(k,b2)});
  const chart=ks.length>1?`<div class="card2" style="margin-bottom:14px"><div class="ch"><div><h3>Receipts, payments aur balance</h3><p>${long?'Mahine ke hisaab se':'Din ke hisaab se'}</p></div><div class="legend"><span><i style="background:var(--s1)"></i>Receipts</span><span><i style="background:var(--s2)"></i>Payments</span><span><i class="ln" style="background:var(--ink)"></i>Balance</span></div></div><div class="chart" id="anChart"></div></div>`:'';
  const draw=()=>{const el=$('anChart');if(!el)return;chartInto(el,W=>barLineSVG(W,{labels:ks.map(k=>long?MN[+k.slice(5)-1].slice(0,3):String(+k.slice(8))),bars:[{color:'var(--s1)',values:ks.map(k=>r2(m.get(k).r))},{color:'var(--s2)',values:ks.map(k=>r2(m.get(k).p))}],lines:[{color:'var(--ink)',values:ks.map(k=>cum.get(k))}],H:230,tip:i=>`${long?ymName(ks[i]):shortDate(ks[i])}\nReceipts: ${money(m.get(ks[i]).r)}\nPayments: ${money(m.get(ks[i]).p)}\nBalance: ${money(cum.get(ks[i]))}`}))};
  const ctl=`<div class="foot" style="margin-bottom:10px"><label class="lab" for="anAcc">Account<select id="anAcc"><option value="all">Sab cash &amp; bank</option>${moneyList().map(a=>`<option value="${esc(a.id)}"${a.id===anAcc?' selected':''}>${esc(a.name)}</option>`).join('')}</select></label></div>`;
  return{title:'Cash & bank book',sub:(anAcc==='all'?'All cash & bank accounts':acc(anAcc).name)+' · '+perText(),head:['Date','Particulars','Receipts (Dr)','Payments (Cr)','Balance'],rows:out,widths:[14,60,16,16,16],pre:ctl+chart,post:draw};
}
function daysBetween(a,b){return Math.round((pd(b)-pd(a))/864e5)+1}
function anDay(){
  const list=txns().filter(t=>t.d>=P.from&&t.d<=P.to),out=[];let cur='',dd=0;
  const close=()=>{if(cur)out.push({kind:'tot',cells:['','','Day total','',r2(dd)]})};
  for(const t of list){if(t.d!==cur){close();cur=t.d;dd=0;out.push({kind:'grp',cells:[longDate(t.d)]})}dd+=t.amt;
    out.push({cells:[shortDate(t.d),(TYPE_L[t.type]||t.type)+(t.no?' · '+t.no:'')+' — '+t.desc,t.lines.filter(l=>l.dr).map(l=>acc(l.a).name).join(', '),t.lines.filter(l=>l.cr).map(l=>acc(l.a).name).join(', '),t.amt]})}
  close();
  return{title:'Day book',sub:`${list.length} transactions · ${perText()}`,head:['Date','Voucher / particulars','Debit account','Credit account','Amount'],rows:out,widths:[14,56,30,30,16],lim:900};
}
function anRP(){
  const c=cashflow(P.from,P.to),L=[['To opening balance',c.open],...c.I.map(x=>['To '+x.k,x.v])],Rr=[...c.O.map(x=>['By '+x.k,x.v]),['By closing balance',c.close]];
  const n=Math.max(L.length,Rr.length),out=[];
  for(let i=0;i<n;i++)out.push({cells:[L[i]?.[0]||'',L[i]?.[1]??'',Rr[i]?.[0]||'',Rr[i]?.[1]??'']});
  const tl=r2(c.open+c.ti),tr=r2(c.to+c.close);out.push({kind:'tot',cells:['Total receipts',tl,'Total payments',tr]});
  const dI=topItems(c.I.map(x=>({n:x.k,v:x.v})),6),dO=topItems(c.O.map(x=>({n:x.k,v:x.v})),6);
  return{title:'Receipts & payments account',sub:'Cash & bank · '+perText(),head:['Receipts','Amount','Payments','Amount'],rows:out,widths:[40,16,40,16],pre:`<div class="two" style="margin-bottom:14px"><div class="card2"><div class="ch"><h3>Paisa kahan se aaya</h3></div>${donutBlock(dI,shortRs(c.ti),'received')}</div><div class="card2"><div class="ch"><h3>Paisa kahan gaya</h3></div>${donutBlock(dO,shortRs(c.to),'paid')}</div></div>`};
}
function ratioData(){
  const p=pnl(P.from,P.to),b=bsheet(P.to),nd=daysBetween(P.from,P.to),T=totalsByAcc(P.from,P.to,false);
  const sal=r2(T.salexp||0),grp=g=>r2(Object.entries(b.g.Assets||{}).filter(([k])=>g.includes(k)).flatMap(([,v])=>v).reduce((s,x)=>s+x.v,0)),cur=grp(['Cash & bank','Receivables','Inventory & stores','Prepayments & deposits','Other assets']),cashb=grp(['Cash & bank']);
  const cl=r2(Object.entries(b.g.Liabilities||{}).filter(([k])=>['Payables','Accrued & statutory','Other liabilities'].includes(k)).flatMap(([,v])=>v).reduce((s,x)=>s+x.v,0));
  const dExp=p.te/nd;
  return{p,b,nd,sal,cur,cashb,cl,margin:p.ti?p.net/p.ti*100:0,expR:p.ti?p.te/p.ti*100:0,salP:p.ti?sal/p.ti*100:0,avgI:p.ti/nd,bep:dExp,cover:dExp>0?cashb/dExp:null,curR:cl>0?cur/cl:null,debt:b.A?b.L/b.A*100:0};
}
function anRatio(){
  const d=ratioData(),Z=(a,b)=>[{to:a,c:'var(--red)'},{to:b,c:'var(--warn)'},{to:1e9,c:'var(--g)'}],ZI=(a,b)=>[{to:a,c:'var(--g)'},{to:b,c:'var(--warn)'},{to:1e9,c:'var(--red)'}];
  const rows=[
    ['Net profit margin',d.margin.toFixed(1)+'%','Aamdani mein se kitna munafa bacha. 10% se upar achha.'],
    ['Expense ratio',d.expR.toFixed(1)+'%','Har 100 rupay ki aamdani par kharcha.'],
    ['Salaries & wages / aamdani',d.salP.toFixed(1)+'%','Staff ki tankhwah ka hissa. Aam tor par 40-50% se neeche behtar.'],
    ['Ausat rozana aamdani',money(d.avgI),'Is period ke har din ka ausat.'],
    ['Break-even rozana aamdani',money(d.bep),'Rozana itni aamdani se kharcha poora hota hai.'],
    ['Cash & bank kitne din ka kharcha utha sakta hai',d.cover==null?'—':d.cover.toFixed(1)+' din','Cash + bank ÷ ausat rozana kharcha.'],
    ['Current ratio',d.curR==null?'—':d.curR.toFixed(2),'Short-term assets ÷ short-term liabilities. 1.5 se upar mazboot.'],
    ['Debt ratio (liabilities / assets)',d.debt.toFixed(1)+'%','Assets ka kitna hissa qarz par khada hai.']
  ].map(r=>({cells:r}));
  const gauges=`<div class="gauges">${gaugeCard('Net profit margin',{v:d.margin,min:-20,max:50,zones:Z(0,10),text:d.margin.toFixed(1)+'%',sub:'target 10%+'},d.margin>=10?'Sehatmand munafa':d.margin>=0?'Munafa kam hai':'Nuqsan chal raha hai')}
    ${gaugeCard('Staff kharcha / aamdani',{v:d.salP,min:0,max:100,zones:ZI(45,60),text:d.salP.toFixed(1)+'%',sub:'kam behtar'},d.salP<=45?'Qabu mein':d.salP<=60?'Thora zyada':'Bohat zyada')}
    ${gaugeCard('Cash cover',{v:d.cover==null?0:d.cover,min:0,max:60,zones:Z(7,15),text:d.cover==null?'—':Math.round(d.cover)+' din',sub:'cash ÷ rozana kharcha'},d.cover==null?'Kharcha nahi':d.cover>=15?'Mehfooz':d.cover>=7?'Dhyan dein':'Cash kam hai')}
    ${gaugeCard('Current ratio',{v:d.curR==null?3:Math.min(d.curR,3),min:0,max:3,zones:Z(1,1.5),text:d.curR==null?'∞':d.curR.toFixed(2),sub:'1.5 se upar achha'},d.curR==null?'Koi short-term qarz nahi':d.curR>=1.5?'Mazboot':d.curR>=1?'Theek':'Qarz ada karna mushkil')}</div>`;
  const inc=topItems(d.p.inc.map(x=>({n:x.a.name,v:x.v})),6),exp=topItems(d.p.exp.map(x=>({n:x.a.name,v:x.v})),6);
  const pre=gauges+`<div class="two" style="margin-bottom:14px"><div class="card2"><div class="ch"><h3>Aamdani ka mix</h3></div>${donutBlock(inc,shortRs(d.p.ti),'aamdani')}</div><div class="card2"><div class="ch"><h3>Kharche ka mix</h3></div>${donutBlock(exp,shortRs(d.p.te),'kharcha')}</div></div>`;
  return{title:'Ratios & financial health',sub:perText()+' · balance sheet as at '+shortDate(P.to),head:['Ratio','Value','Matlab'],rows,widths:[44,18,70],pre};
}
/* budget */
const budYear=()=>(budYm||P.to.slice(0,7)).slice(0,4);
const budOf=(y,key)=>+((BK.bud[y]||{})[key])||0;
function actualHead(k,id,from,to){let v=0;for(const[d,en]of Object.entries(E)){if(d>=from&&d<=to)v+=+(en[k]?.[id])||0}return r2(v)}
function anBudget(){
  if(!budYm)budYm=P.to.slice(0,7);
  const ym=budYm,y=ym.slice(0,4),mi=+ym.slice(5),m0=ym+'-01',m1=monthEnd(ym),y0=y+'-01-01',admin=role.admin&&canWrite();
  const heads=[...H.income.filter(h=>!h.off).map(h=>['i',h]),...H.expense.filter(h=>!h.off).map(h=>['e',h])];
  const rows=[],html=[];let T={i:{b:0,a:0,yb:0,ya:0},e:{b:0,a:0,yb:0,ya:0}};
  const bar=(pct,good)=>`<span class="pb"><i style="width:${Math.min(100,Math.max(0,pct))}%;background:${good?'var(--g)':pct>100?'var(--red)':'var(--warn)'}"></i></span>`;
  const sect=(k,label)=>{
    html.push(`<tr class="grp"><td colspan="8">${label}</td></tr>`);rows.push({kind:'grp',cells:[label]});
    heads.filter(x=>x[0]===k).forEach(([_,h])=>{const key=k+':'+h.id,b=budOf(y,key),a=actualHead(k,h.id,m0,m1),ya=actualHead(k,h.id,y0,m1),yb=r2(b*mi);if(!b&&!a&&!ya)return;
      const v=k==='i'?r2(a-b):r2(b-a),pct=b?a/b*100:(a?999:0),ok=k==='i'?a>=b:a<=b;
      T[k].b+=b;T[k].a+=a;T[k].yb+=yb;T[k].ya+=ya;
      html.push(`<tr><td class="l">${esc(h.name)}</td><td>${admin?`<input class="rowin" data-bud="${key}" inputmode="decimal" value="${b||''}" aria-label="Monthly budget ${esc(h.name)}">`:money(b)}</td><td>${money(a)}</td><td class="${v<0?'neg':''}">${b?money(v):''}</td><td>${b?`${bar(pct,ok)} <small>${Math.round(pct)}%</small>`:''}</td><td>${money(yb)}</td><td>${money(ya)}</td><td class="${(k==='i'?ya-yb:yb-ya)<0?'neg':''}">${yb?money(k==='i'?r2(ya-yb):r2(yb-ya)):''}</td></tr>`);
      rows.push({cells:[h.name,b,a,b?v:'',b?Math.round(pct)+'%':'',yb,ya,yb?(k==='i'?r2(ya-yb):r2(yb-ya)):'']})});
    const t=T[k],v=k==='i'?r2(t.a-t.b):r2(t.b-t.a);
    html.push(`<tr class="tot"><td class="l">Total ${label.toLowerCase()}</td><td>${money(t.b)}</td><td>${money(t.a)}</td><td class="${v<0?'neg':''}">${t.b?money(v):''}</td><td>${t.b?Math.round(t.a/t.b*100)+'%':''}</td><td>${money(t.yb)}</td><td>${money(t.ya)}</td><td></td></tr>`);
    rows.push({kind:'tot',cells:['Total '+label.toLowerCase(),t.b,t.a,t.b?v:'',t.b?Math.round(t.a/t.b*100)+'%':'',t.yb,t.ya,'']});
  };
  sect('i','Income');sect('e','Expenses');
  const nb=r2(T.i.b-T.e.b),na=r2(T.i.a-T.e.a);
  html.push(`<tr class="tot"><td class="l">Net (income − expenses)</td><td>${money(nb)}</td><td>${money(na)}</td><td class="${na-nb<0?'neg':''}">${money(r2(na-nb))}</td><td></td><td>${money(r2(T.i.yb-T.e.yb))}</td><td>${money(r2(T.i.ya-T.e.ya))}</td><td></td></tr>`);
  rows.push({kind:'tot',cells:['Net (income − expenses)',nb,na,r2(na-nb),'',r2(T.i.yb-T.e.yb),r2(T.i.ya-T.e.ya),'']});
  const hasB=T.i.b||T.e.b;
  const ip=T.i.b?T.i.a/T.i.b*100:0,ep=T.e.b?T.e.a/T.e.b*100:0;
  const gauges=hasB?`<div class="gauges">${gaugeCard('Income target',{v:ip,min:0,max:150,zones:[{to:70,c:'var(--red)'},{to:95,c:'var(--warn)'},{to:1e9,c:'var(--g)'}],text:Math.round(ip)+'%',sub:ymName(ym)},`Budget ${shortRs(T.i.b)} · actual ${shortRs(T.i.a)}`)}${gaugeCard('Kharcha budget istemal',{v:ep,min:0,max:150,zones:[{to:90,c:'var(--g)'},{to:100,c:'var(--warn)'},{to:1e9,c:'var(--red)'}],text:Math.round(ep)+'%',sub:ymName(ym)},`Budget ${shortRs(T.e.b)} · actual ${shortRs(T.e.a)}`)}</div>`:'<div class="note info">Har head ke samne mahana budget likhein (sirf admin). Phir actual ke saath muqabla aur gauges yahan nazar ayenge.</div>';
  const ctl=`<div class="foot" style="margin-bottom:10px"><label class="lab" for="budYm">Mahina<input type="month" id="budYm" value="${esc(ym)}"></label>${admin?'<button type="button" id="budFill">Pichle 12 mahine ke ausat se bharein</button><button type="button" id="budClear">Is saal ka budget saaf</button>':'<span class="hint">Budget sirf admin badal sakta hai.</span>'}</div>`;
  const table=`<div class="scroll"><table id="budT"><thead><tr><th class="l">Head</th><th>Monthly budget</th><th>${esc(MN[mi-1].slice(0,3))} actual</th><th>Variance</th><th>Istemal</th><th>YTD budget</th><th>YTD actual</th><th>YTD variance</th></tr></thead><tbody>${html.join('')}</tbody></table></div><p class="hint">Variance: income mein actual − budget, kharche mein budget − actual. Positive = achha. YTD budget = mahana budget × mahine ginti.</p>`;
  return{title:'Budget vs actual',sub:`${ymName(ym)} · year to date`,head:['Head','Monthly budget',MN[mi-1].slice(0,3)+' actual','Variance','Used','YTD budget','YTD actual','YTD variance'],rows,widths:[34,16,16,16,10,16,16,16],pre:ctl+gauges,html:table};
}
function anData(){return{cash:anCash,day:anDay,rp:anRP,ratio:anRatio,budget:anBudget}[anTab]()}
const cellHTML=(v,i)=>typeof v==='number'?`<td>${money(v)}</td>`:`<td${i===0||i>=1&&typeof v==='string'&&!/^[−\-]?[\d,.]+%?$/.test(v)?' class="l"':''}>${esc(v)}</td>`;
function renderAnalysis(force){
  document.querySelectorAll('#anTabs [data-at]').forEach(b=>b.setAttribute('aria-selected',b.dataset.at===anTab?'true':'false'));
  if(!force&&document.activeElement?.closest('#anBody')&&/INPUT|SELECT/.test(document.activeElement.tagName)&&document.activeElement.id!=='anAcc')return;
  const D=anData();$('anSub').textContent=D.sub;
  let tbl='';
  if(D.html)tbl=D.html;
  else{const lim=D.lim||5000,rs=D.rows.slice(0,lim);tbl=`<div class="scroll"><table><thead><tr>${D.head.map((h,i)=>`<th${i<(anTab==='ratio'?1:anTab==='rp'?1:2)?' class="l"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rs.map(r=>r.kind==='grp'?`<tr class="grp"><td colspan="${D.head.length}">${esc(r.cells[0])}</td></tr>`:`<tr class="${r.kind||''}">${r.cells.map((v,i)=>cellHTML(v,i)).join('')}</tr>`).join('')||`<tr><td colspan="${D.head.length}" class="empty">Is period mein kuch nahi.</td></tr>`}</tbody></table></div>${D.rows.length>lim?`<p class="hint">Pehle ${lim} rows dikhayi gayi — poora Excel / PDF mein hai.</p>`:''}`}
  $('anBody').innerHTML=(D.pre||'')+tbl;
  D.post&&D.post();
}
function anExportRows(D){return D.rows.map(r=>({kind:r.kind==='sub'?'':r.kind,cells:r.cells.map(v=>v===''?'':v)}))}
function anExcel(){
  if(!xlsReady())return;const D=anData(),wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,tableSheet(D.title,`${C.org||'QMC'} · ${D.sub}`,D.head,anExportRows(D),D.widths),D.title.slice(0,30).replace(/[\\/?*[\]:]/g,''));
  saveBook(wb,`${D.title} ${P.from} to ${P.to}.xlsx`);
}
function anPdf(){
  if(!pdfReady())return;const D=anData(),{doc,W,y}=pdfDoc(D.title.toUpperCase(),D.sub);
  const body=D.rows.map(r=>r.kind==='grp'?[{content:r.cells[0],colSpan:D.head.length,styles:{fontStyle:'bold',fillColor:[234,250,242]}}]:r.cells.map((v,i)=>{const t=typeof v==='number'?pm(v):String(v??''),st={};if(r.kind==='tot')st.fontStyle='bold';if(typeof v==='number'||/^[−\-]?[\d,.]+%?$/.test(t))st.halign='right';return{content:t,styles:st}}));
  const yy=tbl(doc,y,D.head,body,{styles:{fontSize:8,cellPadding:3}});signs(doc,W,yy);savePdf(doc,`${D.title} ${P.from} to ${P.to}.pdf`);
}

/* ---------- dashboard: smart graphics ---------- */
function renderHomeX(){
  const t=todayISO(),ym=t.slice(0,7),m0=ym+'-01',p=pnl(m0,t),d=ratioDash(t,p);
  const cEl=$('dxtra');if(!cEl)return;
  const inc=Object.fromEntries(Object.keys(E).map(k=>[k,dayFigures(k).ai]));
  const expItems=topItems(p.exp.map(x=>({n:x.a.name,v:x.v})),6);
  const exp5=p.exp.slice(0,5),rest=r2(p.exp.slice(5).reduce((s,x)=>s+x.v,0));
  const steps=[{n:'Aamdani',v:p.ti,total:1,c:'var(--s1)'},...exp5.map((x,i)=>({n:x.a.name,v:-x.v,c:'var(--s2)'})),...(rest?[{n:'Baqi kharche',v:-rest,c:'var(--mute)'}]:[]),{n:p.net<0?'Nuqsan':'Munafa',v:p.net,total:1,c:p.net<0?'var(--red)':'var(--g)'}];
  const Z=(a,b)=>[{to:a,c:'var(--red)'},{to:b,c:'var(--warn)'},{to:1e9,c:'var(--g)'}],ZI=(a,b)=>[{to:a,c:'var(--g)'},{to:b,c:'var(--warn)'},{to:1e9,c:'var(--red)'}];
  const bud=(BK.bud[ym.slice(0,4)]||{}),hasBud=Object.keys(bud).some(k=>k[0]==='e'&&+bud[k]);
  let eb=0,ea=0;if(hasBud)for(const h of H.expense){eb+=budOf(ym.slice(0,4),'e:'+h.id);ea+=actualHead('e',h.id,m0,t)}
  const g=[gaugeCard('Is mahine ka margin',{v:d.margin,min:-20,max:50,zones:Z(0,10),text:d.margin.toFixed(1)+'%',sub:'munafa / aamdani'},d.margin>=10?'Sehatmand':d.margin>=0?'Kam munafa':'Nuqsan'),
    gaugeCard('Staff kharcha',{v:d.salP,min:0,max:100,zones:ZI(45,60),text:d.salP.toFixed(0)+'%',sub:'tankhwah / aamdani'},d.salP<=45?'Qabu mein':d.salP<=60?'Thora zyada':'Bohat zyada'),
    gaugeCard('Cash cover',{v:d.cover==null?0:d.cover,min:0,max:60,zones:Z(7,15),text:d.cover==null?'—':Math.round(d.cover)+' din',sub:'cash+bank ÷ rozana kharcha'},d.cover==null?'Kharcha ka data nahi':d.cover>=15?'Mehfooz':d.cover>=7?'Dhyan dein':'Cash kam')];
  if(hasBud){const ep=eb?ea/eb*100:0;g.push(gaugeCard('Kharcha budget',{v:ep,min:0,max:150,zones:ZI(90,100),text:Math.round(ep)+'%',sub:'mahana budget istemal'},`${shortRs(ea)} / ${shortRs(eb)}`))}
  const I=chqInfo(),nChq=I.iss.length+I.rec.length;
  cEl.innerHTML=`<div class="dg even"><div class="card2"><div class="ch"><div><h3>Kharche ka nakshah</h3><p>${esc(ymName(ym))} — kahan paisa gaya</p></div></div>${donutBlock(expItems,shortRs(p.te),'kharcha')}</div>
    <div class="card2"><div class="ch"><div><h3>Munafa ka safar</h3><p>${esc(ymName(ym))} — aamdani se kharche ghat kar munafa</p></div></div><div class="chart" id="cWf"></div></div></div>
    <div class="card2" style="margin-top:16px"><div class="ch"><div><h3>Aamdani calendar — 26 hafte</h3><p>Har dibba ek din; jitna gehra, utni zyada aamdani</p></div><div class="legend"><span>Kam</span><span><i style="background:var(--g);opacity:.25"></i></span><span><i style="background:var(--g);opacity:.5"></i></span><span><i style="background:var(--g);opacity:.75"></i></span><span><i style="background:var(--g)"></i></span><span>Zyada</span></div></div><div class="chart" id="cHeat"></div></div>
    <div class="card2" style="margin-top:16px"><div class="ch"><div><h3>Sehat ke ishaaray</h3><p>${esc(ymName(ym))} ke hisaab se${nChq?` · ${nChq} cheque pending`:''}</p></div><a href="#analysis" class="hint">Poori tafseel →</a></div><div class="gauges" style="margin-bottom:0">${g.join('')}</div></div>`;
  chartInto($('cWf'),W=>waterfallSVG(W,steps));
  chartInto($('cHeat'),W=>heatSVG(W,inc));
}
function ratioDash(t,p){
  const ym=t.slice(0,7),nd=+t.slice(8),T=totalsByAcc(ym+'-01',t,false),sal=r2(T.salexp||0);
  const cb=moneyList().reduce((s,a)=>s+balTo(a.id,t),0),e30=pnl(addDays(t,-29),t).te/30;
  return{margin:p.ti?p.net/p.ti*100:0,salP:p.ti?sal/p.ti*100:0,cover:e30>0?cb/e30:null,nd};
}

/* ---------- wiring ---------- */
$('vTabs').addEventListener('click',e=>{const b=e.target.closest('[data-vt]');if(b){vRead();const keep={date:vs?.date};vt=b.dataset.vt;vs=null;vNew(vt);if(keep.date){vs.date=keep.date;vDraw()}}});
$('vf').addEventListener('submit',e=>{e.preventDefault();vSave(false)});
$('vf').addEventListener('click',e=>{if(e.target.id==='vSavePdf')vSave(true);if(e.target.id==='vNew')vNew(vt)});
$('vf').addEventListener('input',e=>{if(e.target.id==='vAmt')vWords()});
$('vf').addEventListener('change',e=>{
  if(['vA1','vDate'].includes(e.target.id)){vRead();if(e.target.id==='vA1')$('vChqRow').hidden=!isBankAcc(vs.a1);if(!vs.id)$('vNo').value=vNextNo(vt,vs.date)}
});
$('vFilter').addEventListener('change',renderVouchers);$('vQ').addEventListener('input',renderVouchers);
$('bkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(b){bkTab=b.dataset.bt;renderBanking(1)}});
$('anTabs').addEventListener('click',e=>{const b=e.target.closest('[data-at]');if(b){anTab=b.dataset.at;renderAnalysis(1)}});
$('anXls').onclick=anExcel;$('anPdf').onclick=anPdf;
$('bkBody').addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='rcAcc'){bkAcc=t.value;renderBanking(1);return}
  if(t.id==='rcDate'){const s=BK.rec.stmt[bkAcc]||{};BK.rec.stmt[bkAcc]={...s,date:t.value};saveRec();renderBanking(1);return}
  if(t.id==='rcBal'){const v=t.value.trim()===''?null:parse(t.value);const s=BK.rec.stmt[bkAcc]||{};BK.rec.stmt[bkAcc]={...s,bal:v,date:s.date||todayISO()};saveRec();renderBanking(1);return}
  if(t.id==='rcShowC'){bkShowCleared=t.checked;renderBanking(1);return}
  if(t.dataset.rc){const c=BK.rec.cleared[bkAcc]||(BK.rec.cleared[bkAcc]={});if(t.checked)c[t.dataset.rc]=1;else delete c[t.dataset.rc];saveRec();renderBanking(1);return}
  if(t.id==='cqF1'){cqType=t.value;renderBanking(1)}if(t.id==='cqF2'){cqStatus=t.value;renderBanking(1)}
});
$('bkBody').addEventListener('click',e=>{
  const t=e.target;
  if(t.id==='rcAll'||t.id==='rcNone'){const to=(BK.rec.stmt[bkAcc]||{}).date||todayISO(),R=reconCalc(bkAcc,to),c=BK.rec.cleared[bkAcc]||(BK.rec.cleared[bkAcc]={});R.rows.forEach(r=>{if(t.id==='rcAll')c[r.key]=1;else delete c[r.key]});saveRec();audit('Bank reconciliation',`${acc(bkAcc).name} · ${t.id==='rcAll'?'sab tick':'sab untick'}`);renderBanking(1);return}
  if(t.id==='rcPdf'){pdfRecon();return}
  if(t.id==='rcXls'){rcXls();return}
  if(t.id==='cqAdd'){
    const no=$('cqNo').value.trim(),amt=parse($('cqAmt').value),msg=x=>{$('cqMsg').textContent=x};
    if(!no)return msg('Cheque number likhein.');if(!amt||amt<=0)return msg('Amount sahi likhein.');if(!$('cqBank').value)return msg('Bank account chunein.');
    BK.chq.list.push({id:newId('ch'),type:$('cqTypeN').value,no,date:$('cqDate').value||todayISO(),bank:$('cqBank').value,party:$('cqParty').value.trim(),amount:amt,status:'pending',note:$('cqNote').value.trim()});
    saveChq();audit('Cheque added',`${no} · ${money(amt)} · ${$('cqParty').value.trim()}`);toast('Cheque register mein add ho gaya','good');renderBanking(1);return}
  const cs=t.closest('[data-cs]');if(cs){const[id,st]=cs.dataset.cs.split(':'),x=BK.chq.list.find(r=>r.id===id);if(x){x.status=st;if(st==='cleared')x.clearedOn=todayISO();else delete x.clearedOn;saveChq();audit('Cheque '+st,`${x.no} · ${money(x.amount)} · ${x.party||''}`);renderBanking(1);renderHomeIfOpen()}return}
  const cd=t.closest('[data-cdel]');if(cd){if(cd.dataset.c){const i=BK.chq.list.findIndex(r=>r.id===cd.dataset.cdel);if(i>=0){const x=BK.chq.list.splice(i,1)[0];saveChq();audit('Cheque deleted',`${x.no} · ${money(x.amount)}`);renderBanking(1)}}else{cd.dataset.c=1;cd.textContent='Sure?';setTimeout(()=>{if(cd.isConnected){delete cd.dataset.c;cd.textContent='Delete'}},4000)}}
});
const renderHomeIfOpen=()=>{if(view==='home')renderView()};
$('anBody').addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='anAcc'){anAcc=t.value;renderAnalysis(1);return}
  if(t.id==='budYm'){budYm=t.value||P.to.slice(0,7);renderAnalysis(1);return}
  if(t.dataset.bud){if(!role.admin||!canWrite())return;const y=budYear(),v=t.value.trim()===''?0:parse(t.value);if(v===null||v<0){t.classList.add('bad');return}
    const cur=BK.bud[y]||(BK.bud[y]={});if(v)cur[t.dataset.bud]=v;else delete cur[t.dataset.bud];saveBud();audit('Budget changed',`${y} · ${t.dataset.bud} · ${money(v)}`);renderAnalysis(1);toast('Budget save ho gaya','good')}
});
$('anBody').addEventListener('click',e=>{
  const t=e.target;
  if(t.id==='budFill'&&role.admin&&canWrite()){
    const ym=budYm||P.to.slice(0,7),y=ym.slice(0,4),cur=BK.bud[y]||(BK.bud[y]={});
    const from=addDays(ym+'-01',-365),to=addDays(ym+'-01',-1);let n=0;
    [['i',H.income],['e',H.expense]].forEach(([k,list])=>list.forEach(h=>{if(h.off)return;const v=actualHead(k,h.id,from,to);if(v>0){cur[k+':'+h.id]=Math.round(v/12/100)*100||Math.round(v/12);n++}}));
    saveBud();audit('Budget auto-filled',`${y} · ${n} heads`);toast(`${n} heads ka budget bhar diya (pichle 12 mahine ka ausat)`,'good');renderAnalysis(1);return}
  if(t.id==='budClear'&&role.admin&&canWrite()){if(t.dataset.c){delete BK.bud[budYear()];saveBud();audit('Budget cleared',budYear());renderAnalysis(1)}else{t.dataset.c=1;t.textContent='Pakka saaf karein?';setTimeout(()=>{if(t.isConnected){delete t.dataset.c;t.textContent='Is saal ka budget saaf'}},4000)}}
});
document.addEventListener('click',e=>{
  const t=e.target;
  const vp=t.closest('[data-vpdf]');if(vp)pdfVoucher(vp.dataset.vpdf);
  const ve=t.closest('[data-vedit]');if(ve){const j=J[ve.dataset.vedit];if(j){vt=j.vt;vs={id:j.id,no:j.no,date:j.date,a1:j.from||'',a2:j.to||'',party:j.party||'',amt:String((j.lines||[]).reduce((s,l)=>s+(+l.dr||0),0)),chq:j.chq||'',chqDate:j.chqDate||'',narr:j.narr||''};vDraw();window.scrollTo({top:0,behavior:'smooth'})}}
  const vd=t.closest('[data-vdel]');if(vd){const id=vd.dataset.vdel;if(vd.dataset.c){const j=J[id];delete J[id];write('jv/'+id,null);const i=BK.chq.list.findIndex(x=>x.vch===id);if(i>=0){BK.chq.list.splice(i,1);saveChq()}audit('Voucher deleted',`${j?.no} · ${shortDate(j?.date)} · ${j?.narr||''}`);renderAll()}else{vd.dataset.c=1;vd.textContent='Confirm delete';setTimeout(()=>{if(vd.isConnected){delete vd.dataset.c;vd.textContent='Delete'}},4000)}}
});

/* ===== report export engine: PDF + Excel for every report ===== */
const rxClean=s=>String(s??'').replace(/\s+/g,' ').trim();
const RX={
  ledger:{id:'ledT',t:()=>'Ledger',sub:()=>$('ledSub').textContent,xh:{4:'Balance (+Dr / −Cr)'}},
  trial:{id:'tbT',t:()=>'Trial balance',sub:()=>$('tbSub').textContent},
  pnl:{id:'plT',t:()=>'Profit & loss',sub:()=>$('plSub').textContent,head:['Particulars','Amount (Rs)']},
  bs:{id:'bsT',t:()=>'Balance sheet',sub:()=>$('bsSub').textContent,head:['Particulars','Amount (Rs)']},
  cf:{id:'cfT',t:()=>'Cash flow',sub:()=>$('cfSub').textContent,head:['Particulars','Amount (Rs)']},
  cmp:{id:'cmpT',t:()=>$('cmpHead').textContent,sub:()=>'Har head ka har mahine ka total',land:true,nokp:true},
  search:{id:'sT',t:()=>'Search results',sub:()=>$('sCount').textContent+' · '+perText()},
  assets:{id:'faT',t:()=>$('faHead').textContent,sub:()=>'Straight-line depreciation'},
  activity:{id:'acT',t:()=>'Activity log',sub:()=>'Day '+($('acDay').value||'')},
  jv:{id:'jvList',t:()=>'Journal vouchers',sub:()=>perText()},
  vch:{id:'vList',t:()=>'Payment & receipt vouchers',sub:()=>perText()},
  chq:{id:'cqT',t:()=>'Cheque register',sub:()=>'As at '+shortDate(todayISO())}
};
const rxNumHead=/(debit|credit|amount|balance|total|cost|value|depreci|accum|rate|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$)/i;
function rxNum(v,h){
  const s=String(v).trim();let m=s.match(/^([\d,]+(?:\.\d+)?)\s*(Dr|Cr)$/);
  if(m)return(m[2]==='Cr'?-1:1)*parseFloat(m[1].replace(/,/g,''));
  m=s.match(/^([−-]?)([\d,]+(?:\.\d+)?)$/);
  if(m&&(/[,.]/.test(s)||rxNumHead.test(h||''))&&!/^0\d/.test(m[2]))return(m[1]?-1:1)*parseFloat(m[2].replace(/,/g,''));
  return v;
}
function rxGet(k){return window.__asEn?window.__asEn(()=>rxGet0(k)):rxGet0(k)}
function rxGet0(k){
  const c=RX[k],tb=$(c.id);if(!tb)return null;
  const ths=[...tb.querySelectorAll('thead th')].map(t=>rxClean(t.textContent));
  const trs=[...tb.tBodies].flatMap(b=>[...b.rows]).concat(tb.tFoot?[...tb.tFoot.rows]:[]);
  const width=c.head?c.head.length:(ths.length||Math.max(0,...trs.map(r=>[...r.cells].reduce((s,x)=>s+(x.colSpan||1),0))));
  const head0=c.head||ths,keep=Array.from({length:width},(_,i)=>!(ths.length&&ths[i]===''));
  const rows=[];
  trs.forEach(tr=>{
    const cells=[];[...tr.cells].forEach(td=>{cells.push(rxClean(td.textContent));for(let s=1;s<(td.colSpan||1);s++)cells.push('')});
    while(cells.length<width)cells.push('');
    if(cells.every(x=>x===''))return;
    const kind=tr.classList.contains('grp')||tr.classList.contains('sub')?'grp':(tr.classList.contains('tot')||tr.parentNode===tb.tFoot?'tot':'');
    rows.push({kind,cells:cells.slice(0,width).filter((_,i)=>keep[i])});
  });
  const head=head0.filter((_,i)=>keep[i]);
  const view=tb.closest('section'),kp=[];
  if(!c.nokp)view?.querySelectorAll('.big3>div,.stats>.stat').forEach(d=>{const a=d.querySelector('span'),b=d.querySelector('b');if(a&&b)kp.push([rxClean(a.textContent),rxClean(b.textContent)])});
  const note=['tbNote','bsNote'].map(i=>view?.querySelector('#'+i)).filter(Boolean).map(e=>rxClean(e.textContent)).filter(Boolean).join(' ');
  return{key:k,title:c.t(),sub:rxClean(c.sub()),head,rows,kpis:kp.slice(0,5),note,land:!!c.land||head.length>7,xh:c.xh||{}};
}
function kpiStrip(doc,y,W,kp){
  if(!kp.length)return y;const n=kp.length,gap=8,w=(W-80-(n-1)*gap)/n;
  kp.forEach(([l,v],i)=>{const x=40+i*(w+gap);doc.setFillColor(241,245,251);doc.setDrawColor(215,225,219);doc.roundedRect(x,y,w,40,4,4,'FD');
    doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(100);doc.text(doc.splitTextToSize(l,w-12)[0],x+8,y+14);
    doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(20);doc.text(String(v),x+8,y+31)});
  doc.setTextColor(0);doc.setFont('helvetica','normal');return y+54;
}
function rxPdf(k,pk){
  if(!pdfReady())return;const d=rxGet(k);if(!d)return;
  const{doc,W,y}=pdfDoc(d.title.toUpperCase().slice(0,38),d.sub.length>60?perText():d.sub,{landscape:d.land,doc:pk&&pk.doc});
  if(!pk)doc._run=true;let yy=y;
  if(d.sub.length>60){doc.setFontSize(9);doc.setTextColor(70);doc.text(doc.splitTextToSize(d.sub,W-80),40,yy);doc.setTextColor(0);yy+=16}
  yy=kpiStrip(doc,yy,W,d.kpis);
  const body=d.rows.map(r=>r.cells);
  const first={};d.head.forEach((h,i)=>{if(i===0)first[i]={halign:'left'}});
  yy=tbl(doc,yy,d.head,body,{kinds:d.rows.map(r=>r.kind),styles:{fontSize:d.head.length>9?7.5:d.head.length>6?8.5:9.5,cellPadding:d.head.length>9?2.5:4,lineColor:[210,215,212],lineWidth:.4}});
  if(d.note){doc.setFontSize(9);doc.setTextColor(70);const ln=doc.splitTextToSize(d.note,W-80);doc.text(ln,40,yy);yy+=ln.length*11+6;doc.setTextColor(0)}
  signs(doc,W,yy);if(pk){pk.doc=doc;return}savePdf(doc,`QMC ${d.title.replace(/[^\w ·-]/g,'')} ${P.from} to ${P.to}.pdf`);
}
function rxXls(k){
  if(!xlsReady())return;const d=rxGet(k);if(!d)return;
  const hd=d.head.map((h,i)=>d.xh[i]||h);
  const rows=d.rows.map(r=>({kind:r.kind,cells:r.cells.map((v,i)=>i===0&&r.kind==='grp'?v:rxNum(v,hd[i]))}));
  const widths=hd.map((h,i)=>Math.min(54,Math.max(9,h.length+2,...rows.map(r=>String(r.cells[i]??'').length+2))));
  const sub=d.sub+(d.kpis.length?'  |  '+d.kpis.map(x=>x[0]+': '+x[1]).join('  ·  '):'');
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,tableSheet(d.title,`${C.org||'QMC'} · ${sub}`,hd,rows,widths),d.title.replace(/[\\/?*[\]:]/g,'').slice(0,31)||'Report');
  saveBook(wb,`QMC ${d.title.replace(/[^\w ·-]/g,'')} ${P.from} to ${P.to}.xlsx`);
}
function rcXls(){
  if(!xlsReady())return;const st=BK.rec.stmt[bkAcc]||{},to=st.date||todayISO(),R=reconCalc(bkAcc,to),a=acc(bkAcc);
  const rows=[['Balance as per books',R.book],['Less: deposits not yet credited by bank',-R.udr],['Add: payments not yet cleared by bank',R.ucr],{kind:'tot',cells:['Balance as per bank (expected)',R.expect]}];
  if(st.bal!=null&&st.bal!=='')rows.push(['Balance as per bank statement',+st.bal],{kind:'tot',cells:['Difference',r2((+st.bal)-R.expect)]});
  const un=R.rows.filter(r=>!R.cl[r.key]);
  if(un.length){rows.push({kind:'grp',cells:['Uncleared items','']});un.forEach(r=>rows.push([`${shortDate(r.d)} · ${(r.no?r.no+' · ':'')+r.desc}`,r.dr?r.dr:-r.cr]))}
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,tableSheet('Bank reconciliation',`${C.org||'QMC'} · ${a.name} · as at ${shortDate(to)}`,['Particulars','Amount (Rs)'],rows,[62,18]),'Reconciliation');
  saveBook(wb,`Bank reconciliation ${a.name} ${to}.xlsx`);
}
function ensureBars(){
  for(const k of Object.keys(RX)){
    const tb=$(RX[k].id);if(!tb)continue;const host=tb.closest('.scroll')||tb;
    const p=host.previousElementSibling;if(p&&p.classList.contains('xbar')&&p.dataset.xr===k)continue;
    const b=document.createElement('div');b.className='xbar';b.dataset.xr=k;
    b.innerHTML='<button type="button" data-xf="xls">Excel</button><button type="button" data-xf="pdf">PDF</button>';
    host.parentNode.insertBefore(b,host);
  }
}
document.addEventListener('click',e=>{const b=e.target.closest('.xbar [data-xf]');if(!b)return;const k=b.parentNode.dataset.xr;try{b.dataset.xf==='pdf'?rxPdf(k):rxXls(k)}catch(err){console.error(err);toast('Report export mein masla aaya')}});
ensureBars();
try{new MutationObserver(()=>ensureBars()).observe($('bkBody'),{childList:true})}catch(e){}

/* ===== Reports centre: all reports in one module ===== */
let hubAcc='cash';
const HUB=[
 {g:'Financial statements',items:[
  {id:'trial',k:'trial',v:'trial',n:'Trial balance',d:'Sab accounts ke Debit / Credit — barabar hain ya nahi.'},
  {id:'pnl',k:'pnl',v:'pnl',n:'Profit & loss',d:'Aamdani − kharcha = munafa, chune hue period ka.'},
  {id:'bs',k:'bs',v:'balance',n:'Balance sheet',d:'Assets, liabilities aur owner ki equity (as at date).'},
  {id:'cf',k:'cf',v:'reports',n:'Cash flow',d:'Cash, bank aur wallets mein kya aaya, kya gaya.'},
  {id:'cmp',k:'cmp',v:'reports',n:'Month-wise comparison',d:'Har head ka har mahine ka total, poore saal ka.'},
  {id:'assets',k:'assets',v:'assets',n:'Fixed assets & depreciation',d:'Asset ki cost, rate aur saal ki depreciation.'}]},
 {g:'Books',items:[
  {id:'ledger',k:'ledger',v:'ledger',n:'Ledger (account-wise)',d:'Kisi bhi account ki poori history, running balance ke saath.',sel:1},
  {id:'an-cash',an:'cash',v:'analysis',n:'Cash / bank book',d:'Cash aur bank ki rozana aamad, kharcha aur balance.'},
  {id:'an-day',an:'day',v:'analysis',n:'Day book',d:'Har din ki tamam entries ek jagah.'},
  {id:'an-rp',an:'rp',v:'analysis',n:'Receipts & payments',d:'Kitna mila, kitna diya — head-wise, graphs ke saath.'},
  {id:'jv',k:'jv',v:'journal',n:'Journal vouchers',d:'Chune hue period ke sab journal vouchers.'},
  {id:'vch',k:'vch',v:'vouchers',n:'Payment & receipt vouchers',d:'Payment, receipt aur contra vouchers ki list.'}]},
 {g:'Analysis',items:[
  {id:'an-ratio',an:'ratio',v:'analysis',n:'Ratios & health',d:'Margin, kharcha %, break-even, cash cover, current ratio.'},
  {id:'an-budget',an:'budget',v:'analysis',n:'Budget vs actual',d:'Budget ke muqable asal aamdani aur kharcha.'}]},
 {g:'Banking',items:[
  {id:'chq',k:'chq',v:'banking',bk:'chq',n:'Cheque register',d:'Issued / received cheques aur unki status.'},
  {id:'rec',v:'banking',bk:'rec',o:1,n:'Bank reconciliation',d:'Books aur bank statement ka milan (Open karke bank chunein).'}]},
 {g:'Staff & doctors',items:[
  {id:'payroll',v:'payroll',o:1,n:'Payroll: salary sheet & slips',d:'Mahine ki salary sheet, slips aur employee statements.'},
  {id:'hr',v:'hr',o:1,n:'HR & letters: forms and HR reports',d:'Offer letter, joining form, resignation, termination, warning and HR reports.'},
  {id:'doctors',v:'doctors',o:1,n:'Doctor earnings',d:'Har doctor ki kamayi aur statement.'}]},
 {g:'Control',items:[
  {id:'activity',k:'activity',v:'activity',n:'Activity log',d:'Kis ne kab kya badla.'},
  {id:'search',v:'search',o:1,n:'Search',d:'Head, narration, voucher no. ya amount se dhoondein.'}]}
];
const HUB_R={trial:()=>renderTrial(),pnl:()=>renderPnl(),bs:()=>renderBs(),cf:()=>renderReports(),cmp:()=>renderReports(),assets:()=>renderAssets(),jv:()=>renderJvList(),vch:()=>renderVouchers(),search:()=>renderSearch()};
const hubItem=id=>HUB.flatMap(g=>g.items).find(x=>x.id===id);
function renderRephub(){
  if(!$('rhBody'))return;
  const q=($('rhQ').value||'').trim().toLowerCase();$('rhSub').textContent=perText();
  const card=x=>`<div class="rhc"><b>${esc(x.n)}</b><p>${esc(x.d)}</p>${x.sel?`<select data-rhacc aria-label="Account">${accOptions(hubAcc)}</select>`:''}<div class="foot"><button type="button" data-rh="open" data-id="${x.id}">Open</button>${x.o?'':`<button type="button" data-rh="xls" data-id="${x.id}">Excel</button><button type="button" data-rh="pdf" data-id="${x.id}">PDF</button>`}</div></div>`;
  const html=HUB.map(g=>{const its=g.items.filter(x=>okV(x.v)&&(!q||(x.n+' '+x.d).toLowerCase().includes(q)));return its.length?`<h3 class="rhg">${esc(g.g)}</h3><div class="rhgrid">${its.map(card).join('')}</div>`:''}).join('');
  $('rhBody').innerHTML=html||'<p class="hint">Koi report nahi mili.</p>';
  const s=$('rhBody').querySelector('[data-rhacc]');if(s)s.value=hubAcc;
}
async function hubPrep(it){
  if(it.an){anTab=it.an;renderAnalysis(1);return}
  if(it.k==='ledger'){renderLedger();$('ledAcc').value=hubAcc;renderLedger();return}
  if(it.k==='chq'){bkTab='chq';cqType='';cqStatus='';renderBanking(1);return}
  if(it.k==='activity'){await renderActivity();return}
  HUB_R[it.k]?.();
}
async function hubRun(it,fmt){
  try{await hubPrep(it);
    if(it.an)return fmt==='xls'?anExcel():anPdf();
    return fmt==='xls'?rxXls(it.k):rxPdf(it.k);
  }catch(e){console.error(e);toast('Report export mein masla aaya')}
}
function hubOpen(it){
  if(it.an)anTab=it.an;if(it.bk)bkTab=it.bk;
  if(location.hash==='#'+it.v)showView();else location.hash=it.v;
}
async function hubPack(){
  if(!pdfReady())return;const pk={doc:null};
  for(const k of['trial','pnl','bs','cf']){HUB_R[k]();rxPdf(k,pk)}
  savePdf(pk.doc,`QMC Financial statements ${P.from} to ${P.to}.pdf`);
}
$('rhBody').addEventListener('click',e=>{const b=e.target.closest('[data-rh]');if(!b)return;const it=hubItem(b.dataset.id);if(!it)return;
  if(b.dataset.rh==='open')hubOpen(it);else hubRun(it,b.dataset.rh)});
$('rhBody').addEventListener('change',e=>{const s=e.target.closest('[data-rhacc]');if(s)hubAcc=s.value});
$('rhQ').addEventListener('input',renderRephub);
$('rhAll').onclick=()=>{if(!xlsReady())return;saveBook(accountsBook(),`QMC Accounts ${P.from} to ${P.to}.xlsx`)};
$('rhPack').onclick=hubPack;

function renderHome(){renderHome0();try{renderHomeX()}catch(e){console.error(e)}}

/* ---------- views ---------- */
const VIEWS=['home','rephub','vouchers','banking','analysis','entry','journal','payroll','hr','doctors','ledger','trial','pnl','balance','reports','search','assets','activity','setup'];
function renderView(){
  if(!month)return;
  const f={home:renderHome,entry:()=>{fillForm();renderSheet()},journal:renderJvList,rephub:renderRephub,vouchers:renderVouchers,banking:renderBanking,analysis:renderAnalysis,payroll:renderPayroll,hr:renderHr,doctors:renderDoctors,ledger:renderLedger,trial:renderTrial,pnl:renderPnl,balance:renderBs,reports:renderReports,search:renderSearch,assets:renderAssets,activity:renderActivity,setup:()=>{if(!document.activeElement?.closest('#v-setup'))renderSetup()}}[view];
  if(view==='payroll'&&(document.activeElement?.closest('#v-payroll input,#attT')||!$('empDlg').hidden))return;
  if(view==='doctors'&&document.activeElement?.closest('#drList'))return;
  if(view==='hr'&&document.activeElement?.closest('#v-hr input,#v-hr textarea,#v-hr select'))return;
  f&&f();
}
function renderAll(){bump();renderView();shellNotify()}
function showView(){
  const h=location.hash.slice(1);
  if(!okV(h)){location.hash=homeV();return}view=VIEWS.includes(h)?h:'home';
  VIEWS.forEach(v=>$('v-'+v).hidden=v!==view);
  document.querySelectorAll('nav a, .bnav a').forEach(a=>{if(a.getAttribute('href')==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});;shellUpdate();
  $('pbar').hidden=!['rephub','journal','vouchers','analysis','doctors','ledger','trial','pnl','balance','reports','search','assets'].includes(view);
  if(view==='journal'){if(!jv)jvNew();else drawJv()}
  if(view==='setup')renderSetup();
  if(view==='vouchers'){vs?vDraw():vNew()}
  renderView();repUserFoot();
}
addEventListener('hashchange',()=>{showView();snap()});

/* ---------- events ---------- */
$('headQ').addEventListener('input',()=>{sel='';closeDrPanel();headInfo();openLb()});
$('drRows').addEventListener('input',drTotal);
$('drRows').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const l=[...$('drRows').querySelectorAll('input')];const n=l[l.indexOf(e.target)+1];n?(n.focus(),n.select()):$('drSave').focus()}else if(e.key==='Escape'){setSel('');$('headQ').focus()}});
$('drSave').onclick=drSave;
$('headQ').addEventListener('focus',()=>{if(!sel)openLb();else $('headQ').select()});
$('headQ').addEventListener('click',()=>openLb());
$('headQ').addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if($('headLb').hidden){openLb();return}lbIx=Math.max(0,Math.min(lbItems.length-1,lbIx+(e.key==='ArrowDown'?1:-1)));lbMark()}
  else if(e.key==='Enter'){e.preventDefault();if(!$('headLb').hidden&&lbItems[lbIx])pickHead(lbItems[lbIx]);else if(sel){$('amt').focus();$('amt').select()}}
  else if(e.key==='Escape'){closeLb()}
  else if(e.key==='Tab'&&!$('headLb').hidden&&lbItems[lbIx]&&$('headQ').value.trim()){pickHead(lbItems[lbIx],false)}
});
$('headLb').addEventListener('mousedown',e=>{const li=e.target.closest('[data-i]');if(li){e.preventDefault();pickHead(lbItems[+li.dataset.i])}});
$('headQ').addEventListener('blur',()=>setTimeout(closeLb,150));
$('amt').addEventListener('input',()=>$('amt').classList.remove('bad'));
try{if(localStorage.getItem('qmc-multi')==='0')$('multi').checked=false}catch(e){}
$('multi').addEventListener('change',()=>{try{localStorage.setItem('qmc-multi',$('multi').checked?'1':'0')}catch(e){}headInfo()});
$('amt').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('drPanel').hidden&&sel){e.preventDefault();if(parse($('amt').value)===null){$('amt').classList.add('bad');return}$('narr').focus();$('narr').select()}});
$('ef').addEventListener('submit',e=>{
  e.preventDefault();
  if(!sel){$('headInfo').textContent='Pehle head chunein.';$('headQ').focus();return}
  if(!$('drPanel').hidden){drSave();return}
  const v=parse($('amt').value);if(v===null){$('amt').classList.add('bad');$('amt').focus();return}
  {const[k0,id0]=sel.split(':'),h0=headById(k0,id0);
    if(isEmpH(k0,h0)){const sv=$('empSel').value;
      if(!sv){$('headInfo').textContent='Employee chunein (ya "Normal expense").';$('empSel').focus();return}
      if(sv!=='n'){if(!v){$('amt').classList.add('bad');$('amt').focus();return}if(isLocked(date)||!canWrite()){toast('Ye din band hai.','bad');return}
        const aid='v'+Date.now().toString(36),doc={id:aid,kind:'adv',staff:sv,date,amount:v,via:headMoney(h0),note:($('narr').value.trim()||h0.name),by:role.id||'',src:'entry',hid:h0.id};
        AV[aid]=doc;write('adv/'+aid,doc);audit('Advance diya',`${staffName(sv)} · ${money(v)} · ${date} (daily entry · ${h0.name})`);
        $('amt').value='';$('narr').value='';setSel('');$('headQ').focus();const m=`${staffName(sv)}: advance ${money(v)} us ke account mein`;$('headInfo').textContent=m;toast(m,'good');renderAll();return}}}
  const[k,id]=sel.split(':');{const nt=$('narr').value,dw=k==='i'&&isDrw(headById(k,id));
    if(!dw&&(multiOn()||edLine>=0)){const arr=getLines(date,k,id);if(edLine>=0&&arr[edLine]){if(v)arr[edLine]={v,nt};else arr.splice(edLine,1)}else if(v)arr.push({v,nt});setLines(date,k,id,arr)}
    else setEntry(date,k,id,v,undefined,nt,[])}
  $('amt').value='';setSel('');$('headQ').focus();
  $('headInfo').textContent=`${headById(k,id)?.name||''}: ${v?money(v)+' saved':'removed'}`;toast(`${headById(k,id)?.name||''}: ${v?money(v)+' saved':'removed'}`,'good');
});
$('sgSel').onchange=()=>{const s=$('sgSel');let v=s.value;
  if(v==='__new'){const n=(prompt('Naye surgery ka naam:')||'').trim().slice(0,80);
    if(!n){sgFill();return}
    const L=C.surgeries||(C.surgeries=[]);const ex=L.find(x=>x.toLowerCase()===n.toLowerCase());v=ex||n;if(!ex){L.push(n);try{saveCOA()}catch(e){}}}
  $('narr').value=v;sgFill();if(v)$('amt').focus();else $('narr').focus()};
$('calcBtn').onclick=cOpen;$('cClose').onclick=cClose;$('cUse').onclick=cUse;
$('calc').addEventListener('click',e=>{if(e.target.id==='calc')cClose();const b=e.target.closest('[data-k]');if(b)cKey(b.dataset.k);const r=e.target.closest('[data-rm]');if(r){tape.splice(+r.dataset.rm,1);cDraw()}});
document.addEventListener('keydown',e=>{
  if(!$('calc').hidden){
    const k=e.key;
    if(/^[0-9.]$/.test(k))cKey(k);else if(k==='Backspace')cKey('back');else if(k==='+')cKey('+');else if(k==='-')cKey('-');
    else if(k==='Enter'){if(centry)cKey('+');else cUse()}else if(k==='Escape')cClose();else if(k==='c'||k==='C'||k==='Delete')cKey('C');else return;
    e.preventDefault();return;
  }
  if(!$('closeDlg').hidden){if(e.key==='Escape')$('closeDlg').hidden=true;return}
  if(view!=='entry')return;
  const inField=/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||'');
  if(e.key==='F9'){e.preventDefault();cOpen()}
  else if(e.key==='PageUp'){e.preventDefault();setDate(addDays(date,-1))}
  else if(e.key==='PageDown'){e.preventDefault();setDate(addDays(date,1))}
  else if(e.key==='/'&&!inField){e.preventDefault();$('headQ').focus()}
});
document.addEventListener('click',e=>{
  const t=e.target;
  const ed=t.closest('[data-ed]');if(ed){const[k,id]=ed.dataset.ed.split(':');setSel(ed.dataset.ed);if($('drPanel').hidden){edLine=0;const l0=getLines(date,k,id)[0];$('amt').value=Number(E[date]?.[k]?.[id]||0).toLocaleString('en-US');$('narr').value=l0?.nt||'';headInfo();$('amt').focus();$('amt').select()}}
  const el=t.closest('[data-edl]');if(el){const[k,id,i]=el.dataset.edl.split(':');setSel(k+':'+id);const x=getLines(date,k,id)[+i];if(x){edLine=+i;$('amt').value=Number(x.v).toLocaleString('en-US');$('narr').value=x.nt||'';headInfo();$('amt').focus();$('amt').select()}}
  const dll=t.closest('[data-dell]');if(dll){const[k,id,i]=dll.dataset.dell.split(':');const arr=getLines(date,k,id);arr.splice(+i,1);setLines(date,k,id,arr)}
  const dl=t.closest('[data-del]');if(dl){const[k,id]=dl.dataset.del.split(':');setEntry(date,k,id,0)}
  const rc=t.closest('[data-rcpt]');if(rc){const[k,id]=rc.dataset.rcpt.split(':');pdfReceipt(k,id)}
  const go=t.closest('[data-go]');if(go){setDate(go.dataset.go);window.scrollTo({top:0});$('headQ').focus()}
  const sg=t.closest('[data-sgo]');if(sg){date=sg.dataset.sgo;location.hash='entry';setDate(sg.dataset.sgo)}
  const per=t.closest('[data-per]');if(per)setPeriod(per.dataset.per);
  const jrm=t.closest('[data-jrm]');if(jrm){jv.lines.splice(+jrm.dataset.jrm,1);drawJv()}
  const jp=t.closest('[data-jpdf]');if(jp)pdfJv(jp.dataset.jpdf);
  const jed=t.closest('[data-jed]');if(jed){const j=J[jed.dataset.jed];if(j){jv={id:j.id,no:j.no,tag:j.tag,date:j.date,narr:j.narr||'',lines:j.lines.map(l=>({a:l.a,dr:l.dr?String(l.dr):'',cr:l.cr?String(l.cr):''}))};drawJv();window.scrollTo({top:0})}}
  const jdel=t.closest('[data-jdel]');if(jdel){const id=jdel.dataset.jdel;if(jdel.dataset.c){const j=J[id];delete J[id];write('jv/'+id,null);audit('Voucher deleted',`${j?.no} · ${shortDate(j?.date)} · ${j?.narr||''}`);renderAll()}else{jdel.dataset.c=1;jdel.textContent='Confirm delete';setTimeout(()=>{if(jdel.isConnected){delete jdel.dataset.c;jdel.textContent='Delete'}},4000)}}
  const ch=t.closest('[data-chide]');if(ch){const a=C.accounts.find(x=>x.id===ch.dataset.chide);if(a){a.off=a.off?0:1;if(!a.off)delete a.off;saveCOA();audit('Account '+(a.off?'hidden':'shown'),a.name);renderSetup()}}
  const hh=t.closest('[data-hhide]');if(hh){const[k,id]=hh.dataset.hhide.split(':');const h=H[k].find(x=>x.id===id);if(h){h.off=h.off?0:1;if(!h.off)delete h.off;saveHeads();audit('Head '+(h.off?'hidden':'shown'),h.name);renderSetup()}}
  const ad=t.closest('[data-avdel]');if(ad){const v=AV[ad.dataset.avdel];if(v){if(ad.dataset.c){delete AV[v.id];write('adv/'+v.id,null);audit('Staff entry deleted',`${SK_L[v.kind||'adv']} · ${staffName(v.staff)} · ${money(v.amount)} · ${v.date}`);renderAll()}else{ad.dataset.c=1;ad.textContent='Sure?'}}}
  const pt=t.closest('[data-pt]');if(pt){prTab=pt.dataset.pt;renderPayroll()}
  const ee=t.closest('[data-emped]');if(ee)openEmp(ee.dataset.emped);
  const edl=t.closest('[data-empdel]');if(edl)delEmp(edl.dataset.empdel,edl);
  const eas=t.closest('[data-empas]');if(eas)openAst(eas.dataset.empas);
  const es=t.closest('[data-empst]');if(es){prTab='stmt';renderPayroll();$('stSel').value=es.dataset.empst;renderStmt()}
  const ac=t.closest('[data-as]');if(ac&&!ac.disabled){const cur=ac.textContent||'-';attSet(ac.dataset.as,+ac.dataset.d,ATT_ORDER[(ATT_ORDER.indexOf(cur)+1)%ATT_ORDER.length]);ac.focus()}
});
document.addEventListener('mouseover',e=>{const el=e.target.closest('[data-tip]');const tp=$('tip');if(!el){tp.hidden=true;return}tp.textContent=el.dataset.tip;tp.hidden=false});
document.addEventListener('mousemove',e=>{const tp=$('tip');if(tp.hidden)return;const w=tp.offsetWidth;const zz=+(getComputedStyle(document.body).zoom)||1;tp.style.left=Math.min(innerWidth/zz-w-8,e.clientX/zz+14)+'px';tp.style.top=(e.clientY/zz+14)+'px'});
$('date').addEventListener('change',e=>e.target.value&&setDate(e.target.value));
$('prevDay').onclick=()=>setDate(addDays(date,-1));$('nextDay').onclick=()=>setDate(addDays(date,1));
$('nextDayBtn').onclick=()=>{setDate(addDays(date,1));window.scrollTo({top:0});$('headQ').focus()};
$('clearDay').onclick=()=>{const b=$('clearDay');if(isLocked(date))return;if(b.dataset.c){delete b.dataset.c;b.textContent='Clear this day';const old=E[date];delete E[date];dirty.add(date);bump();flush(date);audit('Day cleared',`${date} · ${old?Object.keys(old.i).length+Object.keys(old.e).length:0} entries`);fillForm();renderSheet()}else{b.dataset.c=1;b.textContent='Tap again to clear '+date;setTimeout(()=>{delete b.dataset.c;b.textContent='Clear this day'},4000)}};
$('closeBtn').onclick=openClose;$('cdX').onclick=()=>{$('closeDlg').hidden=true};$('cdDo').onclick=doClose;
$('den').addEventListener('input',cdCalc);
$('den').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const l=[...$('den').querySelectorAll('input')];const n=l[l.indexOf(e.target)+1];n?n.focus():$('cdDo').focus()}});
$('dayVoucher').onclick=()=>pdfDay(date);
$('month').addEventListener('change',e=>{const v=e.target.value;if(!v)return;const t=todayISO();setDate(t.startsWith(v)?t:v+'-01')});
$('xlsMonth').onclick=()=>{if(!xlsReady())return;const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,monthSheet(month),ymName(month));saveBook(wb,`QMC Monthly Closing ${ymName(month)}.xlsx`)};
$('xlsAll').onclick=()=>{if(!xlsReady())return;const wb=XLSX.utils.book_new();[...new Set([...Object.keys(E).map(k=>k.slice(0,7)),month])].sort().forEach(ym=>XLSX.utils.book_append_sheet(wb,monthSheet(ym),ymName(ym)));saveBook(wb,'QMC Monthly Closing all months.xlsx')};
$('xlsAcc').onclick=()=>{if(!xlsReady())return;saveBook(accountsBook(),`QMC Accounts ${P.from} to ${P.to}.xlsx`)};
$('pFrom').addEventListener('change',e=>{if(e.target.value){P.from=e.target.value;renderView();snap()}});
$('pTo').addEventListener('change',e=>{if(e.target.value){P.to=e.target.value;renderView();snap()}});
$('ledAcc').addEventListener('change',renderLedger);
$('cmpYear').addEventListener('change',renderReports);
['sq','sMin','sMax','sType'].forEach(i=>$(i).addEventListener('input',renderSearch));
$('acDay').addEventListener('change',renderActivity);
/* journal */
$('jvTpl').innerHTML='<option value="">— Template chunein —</option>'+TPL.map((t,i)=>`<option value="${i}">${esc(t[0])}</option>`).join('');
$('jvTpl').addEventListener('change',e=>{const i=e.target.value;if(i!=='')jvNew(TPL[+i]);e.target.value='';$('jvMsg').textContent=''});
$('jvDate').addEventListener('change',e=>{jv.date=e.target.value;snap()});
$('jvNarr').addEventListener('input',e=>{jv.narr=e.target.value;snap()});
$('jvLines').addEventListener('input',e=>{const t=e.target;if(t.dataset.jl==null)return;const l=jv.lines[+t.dataset.jl];l[t.dataset.f]=t.value;if(t.dataset.f!=='a'&&t.value){const o=t.dataset.f==='dr'?'cr':'dr';l[o]='';const oe=t.closest('tr').querySelector(`[data-f=${o}]`);if(oe)oe.value=''}t.classList.toggle('bad',t.dataset.f!=='a'&&parse(t.value)===null);jvTotals();snap()});
$('jvLines').addEventListener('change',e=>{const t=e.target;if(t.dataset.f==='a')jv.lines[+t.dataset.jl].a=t.value});
$('jvAdd').onclick=()=>{jv.lines.push({a:'',dr:'',cr:''});drawJv()};
$('jvSave').onclick=jvSave;$('jvCancel').onclick=()=>{jvNew();$('jvMsg').textContent=''};
/* payroll */
$('prMonth').addEventListener('change',e=>{if(e.target.value){prYm=e.target.value;renderPayroll()}});
$('prVia').addEventListener('change',e=>{PR[prYm]={...(PR[prYm]||{ym:prYm,rows:{}}),via:e.target.value};savePayroll()});
$('prT').addEventListener('change',e=>{const t=e.target;if(!t.dataset.pr)return;
  if(t.dataset.f==='via'){const p=PR[prYm]||{ym:prYm,rows:{},att:{}},rows={...(p.rows||{})},rr={...(rows[t.dataset.pr]||{})};if(!t.value||t.value===(p.via||'cash'))delete rr.via;else rr.via=t.value;rows[t.dataset.pr]=rr;PR[prYm]={...p,rows};savePayroll();bump();renderPayroll();return}
const v=parse(t.value);if(v===null||v<0){t.classList.add('bad');return}if(t.dataset.f==='paidDays'&&v>days(prYm).length){t.classList.add('bad');return}t.classList.remove('bad');const p=PR[prYm]||{ym:prYm,rows:{},att:{}};const rows={...(p.rows||{})};const rr={...(rows[t.dataset.pr]||{})};if(t.value.trim()==='')delete rr[t.dataset.f];else rr[t.dataset.f]=v;rows[t.dataset.pr]=rr;PR[prYm]={...p,rows};savePayroll();bump();renderPayroll()});
$('prPost').onclick=()=>{const p=PR[prYm]||{ym:prYm,rows:{},att:{}};const c=prCalc(prYm);if(!p.posted&&!c.rows.length)return;
  const msg=t=>{$('prMsg').textContent=t};
  if(!p.posted){
    for(const r of c.rows){
      if(r.adv>Math.max(0,r.bal.adv)+0.001)return msg(`${r.s.name}: advance katauti (${money(r.adv)}) is mahine tak ke baqi advance (${money(r.bal.adv)}) se zyada hai.`);
      if(r.loan>Math.max(0,r.bal.loan)+0.001)return msg(`${r.s.name}: loan katauti (${money(r.loan)}) baqi loan (${money(r.bal.loan)}) se zyada hai.`);
      if(r.secRet>Math.max(0,r.bal.sec)+0.001)return msg(`${r.s.name}: security refund (${money(r.secRet)}) is more than the security held (${money(r.bal.sec)}).`);
      if(r.net<0)return msg(`${r.s.name}: net pay minus mein hai (${money(r.net)}) — katautiyan kam karein.`);
    }
    const unm=c.rows.filter(r=>r.unmarked);
    if(unm.length&&!$('prPost').dataset.c){$('prPost').dataset.c=1;$('prPost').textContent='Phir bhi post karein';setTimeout(()=>{delete $('prPost').dataset.c;renderPayroll()},5000);return msg(`${unm.map(r=>r.s.name).join(', ')}: haazri mein khali din hain (un ki tankhwah nahi banegi). Yaqeen hai to dobara dabayein.`)}
  }
  delete $('prPost').dataset.c;
  const rows={};c.rows.forEach(r=>{rows[r.s.id]={basic:r.basic,...(r.paidManual?{paidDays:r.paidDays}:{}),extraDays:r.extraDays,otHours:r.otHours,otRate:r.otRate,bonus:r.bonus,adv:r.adv,loan:r.loan,sec:r.sec,secRet:r.secRet,via:r.via,fine:r.fine,other:r.other,eobi:r.eobi,...(r.legacy?{absent:p.rows?.[r.s.id]?.absent??0,ot:r.otAmt}:{})}});
  PR[prYm]={...p,rows,via:$('prVia').value||'cash',posted:!p.posted,cap30:p.cap30||(!p.posted?1:0)};savePayroll();audit(p.posted?'Payroll unposted':'Payroll posted',`${ymName(prYm)} · gross ${money(c.gross)} · net ${money(c.net)}`);msg(p.posted?'Unposted — ab badlaav kar sakte hain.':'Posted ✓');renderAll()};
$('prPostTop').onclick=()=>$('prPost').onclick();
$('prUnpostTop').onclick=()=>$('prPost').onclick();
$('prOtFix').onclick=empOtAuto;
$('prAuto').onclick=()=>{const b=$('prAuto');if(!b.dataset.c){b.dataset.c=1;b.dataset.t=b.textContent;b.textContent='Click again to confirm';setTimeout(()=>{if(b.dataset.c){delete b.dataset.c;b.textContent=b.dataset.t}},4000);return}delete b.dataset.c;b.textContent=b.dataset.t;const p=PR[prYm];if(!p||p.posted)return;const rows={};for(const[k,r]of Object.entries(p.rows||{})){const n={...r};['eobi','loan','adv','sec'].forEach(f=>delete n[f]);rows[k]=n}PR[prYm]={...p,rows};savePayroll();bump();renderPayroll()};
$('prViaAll').onclick=()=>{const p=PR[prYm];if(!p||p.posted)return;const rows={};for(const[k,r]of Object.entries(p.rows||{})){const n={...r};delete n.via;rows[k]=n}PR[prYm]={...p,rows};savePayroll();bump();renderPayroll()};
$('prQ').addEventListener('input',()=>{if(prTab==='sheet')renderPayroll()});$('prSheet').onclick=()=>pdfSalary(false);$('prSlips').onclick=()=>pdfSalary(true);$('stPdf').onclick=pdfStmt;
$('stSel').addEventListener('change',renderStmt);
$('stMon').addEventListener('change',()=>{const m=$('stMon').value;if(m){$('stFrom').value=m+'-01';$('stTo').value=monthEnd(m)}renderStmt()});
['stFrom','stTo'].forEach(i=>$(i).addEventListener('change',()=>{$('stMon').value='';renderStmt()}));
$('stAll').onclick=()=>{$('stMon').value=$('stFrom').value=$('stTo').value='';renderStmt()};$('stXls').onclick=stmtXlsx;
$('empShowLeft').addEventListener('change',renderEmp);


/* ================= HR & letters (HRMS) ================= */
const HR_TABS=['make','rec','rep'];let hrTab='make',hrT='offer',hrVals={},hrDirty=false,hrEmpId='';
const hrD=s=>s?shortDate(s):'____________';
function numWords(n){n=Math.round(+n||0);if(!n)return 'Zero';const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const two=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:''),three=x=>(x>=100?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?two(x%100):'');
  const o=[],cr=Math.floor(n/1e7),lk=Math.floor(n%1e7/1e5),th=Math.floor(n%1e5/1e3),rs=n%1e3;if(cr)o.push(three(cr)+' Crore');if(lk)o.push(three(lk)+' Lakh');if(th)o.push(three(th)+' Thousand');if(rs)o.push(three(rs));return o.join(' ')}
const hrRs=n=>n?`Rs. ${Number(n).toLocaleString('en-US')}/- (Rupees ${numWords(n)} only)`:'Rs. ____________';
const F=(k,l,t='t',d='',f=null,o=null)=>({k,l,t,d,f,o});
const HR_TITLES={Male:['Mr.'],Female:['Miss','Mrs.','Ms.'],'':['Mr.','Miss','Mrs.','Ms.']};
const hrNm=v=>v&&v.name?(v.title?v.title+' ':'')+v.name:'';
const hrSo=v=>v.title==='Mrs.'?'W/o':v.gender==='Female'||v.title==='Miss'||v.title==='Ms.'?'D/o':v.gender==='Male'||v.title==='Mr.'?'S/o':'S/o / D/o / W/o';
const hrRel=v=>v.title==='Mrs.'?'wife of':v.gender==='Female'||v.title==='Miss'||v.title==='Ms.'?'daughter of':v.gender==='Male'||v.title==='Mr.'?'son of':'son / daughter / wife of';
const GT_F=()=>[F('gender','Gender','s','','gender',['','Male','Female']),F('title','Title','s','','title',['','Mr.','Miss','Mrs.','Ms.'])];
function hrSyncTitle(keep){const g=document.getElementById('hf_gender'),t=document.getElementById('hf_title');if(!g||!t)return;const cur=keep!==false?t.value:'',opts=HR_TITLES[g.value]||HR_TITLES[''];t.innerHTML=['',...opts].map(x=>`<option${x===cur?' selected':''}>${esc(x)}</option>`).join('');if(!cur&&opts.length===1)t.value=opts[0]}
function empSyncTitle(){const f=$('empF');if(!f)return;const g=f.elements.gender.value,t=f.elements.title,cur=t.value,opts=HR_TITLES[g]||HR_TITLES[''];t.innerHTML=['',...opts].map(x=>`<option${x===cur?' selected':''}>${esc(x)}</option>`).join('');if(!opts.includes(cur)){t.value=g&&opts.length===1?opts[0]:''}}
const EMPF=[F('name','Employee name','t','','name'),...GT_F(),F('father','Father / husband name','t','','father'),F('cnic','CNIC','t','','cnic'),F('code','Employee code','t','','code'),F('des','Designation','t','','des'),F('dept','Department','t','','dept')];
const P_=(s,o)=>({t:'p',s,...(o||{})}),Hd=s=>({t:'h',s}),KV=(rows,cols)=>({t:'kv',rows,cols:cols||2}),TB=(head,rows)=>({t:'table',head,rows}),CK=items=>({t:'ck',items}),SG=labels=>({t:'sg',labels}),LN=(n,label)=>({t:'ln',n,label});
const KVE=v=>KV([['Name',hrNm(v)],['Father / husband name',v.father],['CNIC',v.cnic],['Employee code',v.code],['Designation',v.des],['Department',v.dept]]);
const HR_TPL=[
{id:'offer',g:'Hiring',n:'Job offer letter',ref:'OFR',letter:1,accept:1,d:'Job offer for a candidate. Leave the employee empty and type the candidate details.',
 fields:[F('name','Candidate name','t','','name'),...GT_F().map(f=>({...f,f:null})),F('address','Address','t','','addr'),F('cnic','CNIC','t','','cnic'),F('des','Position offered','t','','des'),F('dept','Department','t','','dept'),F('salary','Monthly basic salary (Rs)','n','','salary'),F('allow','Allowances / benefits','t','As per hospital policy'),F('join','Date of joining','d','','join'),F('probation','Probation (months)','n','3'),F('reportTo','Reporting to','t',''),F('hours','Working hours','t','8 hours a day, 6 days a week (shift duties as assigned)'),F('valid','Offer valid until','d','')],
 opts:[{k:'addEmp',l:'Also add the candidate to Employees (active, with the joining date above)',d:0}],
 to:v=>[hrNm(v),v.address].filter(Boolean),subj:v=>`Offer of employment — ${v.des||'position'}`,
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Candidate'},\n\nWe are pleased to offer you the position of ${v.des||'____________'}${v.dept?' in the '+v.dept+' department':''} at ${c.org}, subject to the terms and conditions below.\n\n1. Date of joining: ${hrD(v.join)}. Please inform us in writing before this date if you cannot join.\n2. Remuneration: a basic monthly salary of ${hrRs(v.salary)}. ${v.allow||''}\n3. Probation: your first ${v.probation||3} month(s) of service will be a probation period. During probation either side may end the employment by giving notice as per hospital policy. On satisfactory completion you will be confirmed in writing.\n4. Reporting and hours: you will report to ${v.reportTo||'your department head'}. Working hours: ${v.hours||'as per roster'}.\n5. Documents: on joining please bring copies of your CNIC, recent photographs, educational and experience certificates, and any licence / registration required for your post.\n6. Conduct and confidentiality: you are expected to follow the hospital's rules and to keep patient and hospital information strictly confidential.\n\nThis offer is valid until ${hrD(v.valid)}. If you accept, please sign the acceptance below and return a copy to the HR office.\n\nWe look forward to welcoming you to our team.`,
 after:(v,o,id)=>{if(o.addEmp&&!id&&v.name){const sid='s'+Date.now().toString(36),doc={id:sid,name:v.name,gender:v.gender||undefined,title:v.title||undefined,cnic:v.cnic||undefined,addr:v.address||undefined,des:v.des||undefined,dept:v.dept||undefined,salary:+v.salary||0,join:v.join||undefined,status:'active'};Object.keys(doc).forEach(k=>doc[k]===undefined&&delete doc[k]);ST[sid]=doc;write('staff/'+sid,doc);audit('Employee added',`${doc.name} (from offer letter)`);return 'Employee added.'}}},
{id:'appoint',g:'Hiring',n:'Appointment letter',ref:'APT',letter:1,accept:1,d:'Official appointment letter for an employee.',
 fields:[...EMPF,F('salary','Monthly basic salary (Rs)','n','','salary'),F('join','Date of joining','d','','join'),F('probation','Probation (months)','n','3'),F('reportTo','Reporting to','t',''),F('notice','Notice period (days)','n','30')],
 to:v=>[hrNm(v),v.father?hrSo(v)+' '+v.father:'',v.cnic?'CNIC '+v.cnic:''].filter(Boolean),subj:v=>`Appointment as ${v.des||'____________'}`,
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nWith reference to your application and interview, you are hereby appointed as ${v.des||'____________'}${v.dept?' in the '+v.dept+' department':''} of ${c.org} with effect from ${hrD(v.join)}${v.code?' (Employee code '+v.code+')':''}.\n\n1. Salary: basic monthly salary of ${hrRs(v.salary)}, payable at the end of each month, less any deductions required by law or policy.\n2. Probation: ${v.probation||3} month(s) from the date of joining.\n3. Reporting: you will report to ${v.reportTo||'your department head'} and perform the duties assigned to you.\n4. Notice: after confirmation, either side may end the employment by giving ${v.notice||30} days' written notice or salary in lieu.\n5. Conduct: you must follow the hospital's rules, keep patient and hospital information confidential and not accept any outside work that conflicts with your duties.\n\nPlease sign the acceptance below and return a copy to the HR office.\n\nWe wish you success in your career with us.`},
{id:'joining',g:'Hiring',n:'Employee joining form',ref:'JNF',d:'New employee joining form: filled details, blank lines for the rest, and a documents checklist.',
 fields:[...EMPF,F('phone','Phone','t','','phone'),F('addr','Address','t','','addr'),F('join','Date of joining','d','','join'),F('salary','Basic salary (Rs)','n','','salary'),F('reportTo','Reporting to','t','')],
 blocks:(v)=>[Hd('Personal details'),KV([['Full name',hrNm(v)],['Father / husband name',v.father],['CNIC',v.cnic],['Date of birth',''],['Phone',v.phone],['Emergency contact / phone',''],['Qualification',''],['Blood group','']]),KV([['Current address',v.addr]],1),Hd('Employment details'),KV([['Employee code',v.code],['Date of joining',v.join?hrD(v.join):''],['Designation',v.des],['Department',v.dept],['Basic salary (Rs)',v.salary?Number(v.salary).toLocaleString('en-US'):''],['Reporting to',v.reportTo],['Shift / duty timing',''],['Probation (months)','']]),Hd('Bank / salary payment'),KV([['Bank / wallet',''],['Account title',''],['Account / IBAN no','']]),Hd('Documents received (HR to tick)'),CK(['CNIC copy','Passport-size photographs','Educational certificates','Experience letters','Professional licence / registration','Police verification / character certificate','Medical fitness certificate','Bank account details','Signed appointment letter']),Hd('Declaration'),P_('I declare that the information given above is correct. I have read and accept the terms of my appointment and agree to follow the rules of the hospital and to keep all patient and hospital information confidential.'),SG(['Employee signature & date','HR officer','Department head'])]},
{id:'confirm',g:'Employment',n:'Confirmation letter',ref:'CNF',letter:1,d:'Confirmation letter after probation.',
 fields:[...EMPF,F('join','Date of joining','d','','join'),F('conf','Confirmed with effect from','d',todayISO()),F('salary','Basic salary after confirmation (Rs)','n','','salary')],
 to:v=>[hrNm(v),v.des?v.des+(v.dept?' — '+v.dept:''):''].filter(Boolean),subj:()=>'Confirmation of service',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nYou joined ${c.org} as ${v.des||'____________'} on ${hrD(v.join)}. We are pleased to inform you that your probation has been completed satisfactorily and your service is confirmed with effect from ${hrD(v.conf)}.\n\nYour basic monthly salary is ${hrRs(v.salary)}. All other terms of your appointment remain unchanged.\n\nWe thank you for your work so far and wish you continued success.`},
{id:'increment',g:'Employment',n:'Increment letter',ref:'INC',letter:1,d:'Salary increment letter. An option can also update the employee salary.',
 fields:[...EMPF,F('oldSalary','Present basic salary (Rs)','n','','salary'),F('newSalary','New basic salary (Rs)','n',''),F('eff','Effective from','d',todayISO()),F('reason','Reason','t','in recognition of your performance and service')],
 opts:[{k:'upd',l:'Update the employee basic salary to the new amount (applies in payroll)',d:0}],
 to:v=>[hrNm(v),v.des].filter(Boolean),subj:()=>'Salary increment',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nThe management is pleased to increase your basic monthly salary ${v.reason?v.reason+',':''} as follows:\n\nPresent basic salary: ${hrRs(v.oldSalary)}\nNew basic salary: ${hrRs(v.newSalary)}\nEffective from: ${hrD(v.eff)}\n\nAll other terms and conditions of your employment remain the same. We appreciate your contribution and expect your continued commitment.`,
 after:(v,o,id)=>{if(o.upd&&id&&ST[id]&&+v.newSalary>0){const d={...ST[id],salary:+v.newSalary};ST[id]=d;write('staff/'+id,d);audit('Employee changed',`${d.name} · basic ${money(d.salary)} (increment letter)`);return 'Salary updated.'}}},
{id:'promotion',g:'Employment',n:'Promotion / designation change letter',ref:'PRM',letter:1,d:'Promotion / designation change letter.',
 fields:[...EMPF,F('newDes','New designation','t'),F('newSalary','New basic salary (Rs, optional)','n',''),F('eff','Effective from','d',todayISO())],
 opts:[{k:'upd',l:'Update the employee designation (and salary, if entered)',d:0}],
 to:v=>[hrNm(v),v.des].filter(Boolean),subj:v=>`Promotion to ${v.newDes||'____________'}`,
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nIn recognition of your work, you are promoted from ${v.des||'your present post'} to ${v.newDes||'____________'} with effect from ${hrD(v.eff)}.${+v.newSalary?'\n\nYour new basic monthly salary will be '+hrRs(v.newSalary)+'.':''}\n\nYour new duties and reporting line will be explained by your department head. All other terms of your employment remain unchanged.\n\nCongratulations, and we wish you success in your new role.`,
 after:(v,o,id)=>{if(o.upd&&id&&ST[id]){const d={...ST[id]};if(v.newDes)d.des=v.newDes;if(+v.newSalary>0)d.salary=+v.newSalary;ST[id]=d;write('staff/'+id,d);audit('Employee changed',`${d.name} · ${d.des} (promotion letter)`);return 'Employee record updated.'}}},
{id:'transfer',g:'Employment',n:'Transfer letter',ref:'TRF',letter:1,d:'Transfer from one department to another.',
 fields:[...EMPF,F('toDept','Transferred to department','t'),F('eff','Effective from','d',todayISO()),F('reason','Reason (optional)','t','in the interest of hospital operations')],
 opts:[{k:'upd',l:'Update the employee department',d:0}],
 to:v=>[hrNm(v),v.des].filter(Boolean),subj:()=>'Transfer of department',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nYou are transferred from the ${v.dept||'____________'} department to the ${v.toDept||'____________'} department with effect from ${hrD(v.eff)}${v.reason?', '+v.reason:''}.\n\nPlease hand over your present duties and report to the head of your new department on the above date. Your salary and other terms remain unchanged.`,
 after:(v,o,id)=>{if(o.upd&&id&&ST[id]&&v.toDept){const d={...ST[id],dept:v.toDept};ST[id]=d;write('staff/'+id,d);audit('Employee changed',`${d.name} · dept ${d.dept} (transfer letter)`);return 'Department updated.'}}},
{id:'appreciation',g:'Employment',n:'Appreciation letter',ref:'APR',letter:1,d:'Letter of appreciation for good work.',
 fields:[...EMPF,F('reason','For (achievement)','a','')],to:v=>[hrNm(v),v.des].filter(Boolean),subj:()=>'Letter of appreciation',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nOn behalf of the management of ${c.org}, I would like to thank you for ${v.reason||'your dedicated work'}.\n\nYour commitment is valued and sets a good example for your colleagues. We look forward to your continued contribution.`},
{id:'warning',g:'Discipline',n:'Warning letter',ref:'WRN',letter:1,d:'First / second / final warning. It appears in the warnings register report.',
 fields:[...EMPF,F('level','Warning level','s','First warning',null,['First warning','Second warning','Final warning']),F('incident','Date of incident','d',todayISO()),F('subject','Subject / issue','t','',null),F('details','Details of the issue','a',''),F('improve','Expected action','a','You are required to correct this immediately and to follow hospital rules and your duty roster.')],
 to:v=>[hrNm(v),v.des?v.des+(v.dept?' — '+v.dept:''):''].filter(Boolean),subj:v=>`${v.level||'Warning'}${v.subject?' — '+v.subject:''}`,
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nThis is your ${(v.level||'warning').toLowerCase()}. It has been reported that on ${hrD(v.incident)}: ${v.details||'____________________________________________'}\n\nThis conduct is not in line with the rules of ${c.org}. ${v.improve||''}\n\n${/final/i.test(v.level||'')?'This is a final warning. Any further incident may lead to disciplinary action, which can include termination of service.':'If the issue is repeated, stronger disciplinary action will be taken.'}\n\nPlease acknowledge receipt of this letter by signing the copy below.`,ack:1},
{id:'showcause',g:'Discipline',n:'Show-cause notice',ref:'SCN',letter:1,d:'Show-cause notice asking for a written reply.',
 fields:[...EMPF,F('incident','Date of incident','d',todayISO()),F('charge','Charge / allegation','a',''),F('replyDays','Reply within (days)','n','3')],
 to:v=>[hrNm(v),v.des?v.des+(v.dept?' — '+v.dept:''):''].filter(Boolean),subj:()=>'Show-cause notice',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nIt has been reported that on ${hrD(v.incident)}: ${v.charge||'____________________________________________'}\n\nYou are required to explain in writing within ${v.replyDays||3} day(s) of receiving this notice why disciplinary action should not be taken against you. If no reply is received within this time, the matter will be decided on the available record.`,ack:1},
{id:'resignform',g:'Exit',n:'Resignation form',ref:'RSF',d:'Resignation form for the employee to fill in and sign.',
 fields:[...EMPF,F('rdate','Date of resignation','d',todayISO()),F('lastDay','Proposed last working day','d',''),F('notice','Notice period','t','30 days'),F('reason','Reason for leaving','a','')],
 blocks:v=>[Hd('Employee details'),KVE(v),Hd('Resignation'),KV([['Date of resignation',hrD(v.rdate)],['Last working day',hrD(v.lastDay)],['Notice period',v.notice],['Joining date',v.join?hrD(v.join):'']]),P_('Reason for leaving:',{b:1}),...(v.reason?[P_(v.reason)]:[LN(3)]),P_('I hereby resign from my post with effect from the above date. I will hand over all hospital property, keys, records and documents before leaving and complete the clearance process.'),SG(['Employee signature & date','Department head (recommended / not recommended)','HR / Administrator (accepted)'])]},
{id:'resigncc',g:'Exit',n:'Resignation acceptance letter',ref:'RSA',letter:1,d:'Letter accepting a resignation. An option can mark the employee as Left.',
 fields:[...EMPF,F('rdate','Date of resignation letter','d',todayISO()),F('lastDay','Last working day','d','')],
 opts:[{k:'markLeft',l:'Mark the employee as Left (left date = last working day)',d:1}],
 to:v=>[hrNm(v),v.des?v.des+(v.dept?' — '+v.dept:''):''].filter(Boolean),subj:()=>'Acceptance of resignation',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nWe acknowledge your resignation dated ${hrD(v.rdate)} from the post of ${v.des||'____________'}. Your resignation is accepted and your last working day will be ${hrD(v.lastDay)}.\n\nPlease hand over all hospital property, keys, records and documents to your department head and complete the clearance form with the HR office. Your final settlement will be made after clearance.\n\nWe thank you for your service and wish you the best for the future.`,
 after:(v,o,id)=>hrMarkLeft(o,id,v.lastDay)},
{id:'termination',g:'Exit',n:'Termination letter',ref:'TRM',letter:1,d:'Letter ending service. An option can mark the employee as Left.',
 fields:[...EMPF,F('eff','Termination effective from','d',todayISO()),F('reason','Reason','a',''),F('pay','Notice / payment','t','Final dues will be paid after clearance, as per hospital policy')],
 opts:[{k:'markLeft',l:'Mark the employee as Left (left date = effective date)',d:1}],
 to:v=>[hrNm(v),v.des?v.des+(v.dept?' — '+v.dept:''):''].filter(Boolean),subj:()=>'Termination of service',
 text:(v,c)=>`Dear ${v.name?hrNm(v):'Employee'},\n\nThis is to inform you that your service as ${v.des||'____________'} with ${c.org} is terminated with effect from ${hrD(v.eff)}.\n\nReason: ${v.reason||'____________________________________________'}\n\n${v.pay||''}\n\nYou are required to return all hospital property, keys, ID card and documents to your department head and to complete the clearance form with the HR office on or before your last day.`,
 after:(v,o,id)=>hrMarkLeft(o,id,v.eff)},
{id:'assets',g:'Employment',n:'Assets issued / handover receipt',ref:'AST',d:'List of hospital assets issued to an employee (item, model, serial, value) with an acknowledgement. Filled in automatically from Employees → Assets.',
 fields:[...EMPF],
 blocks:(v,c)=>{const L=v._id?astAll(v._id):[],tot=r2(L.reduce((t,a)=>t+(+a.value||0),0));return[Hd('Employee details'),KVE(v),Hd('Assets issued'),L.length?{t:'table',head:['#','Item','Model','Serial / tag','Detail','Issued','Value (Rs)','Status'],rows:[...L.map((a,i)=>[String(i+1),a.item||'',a.model||'',a.serial||'',a.detail||'',a.issued?hrD(a.issued):'',a.value?pm(+a.value):'-',a.ret?'Returned '+hrD(a.ret):'With employee']),['','Total','','','','',pm(tot),'']],kinds:{[L.length]:'tot'}}:P_('No assets are recorded for this employee.'),P_('I acknowledge that I have received the above hospital property in working condition. I will take care of it, use it only for hospital work and return it when asked or when I leave the hospital. If it is lost or damaged by me, its value may be recovered from my dues.'),SG(['Employee signature & date','HR / Admin','Administrator'])]}},
{id:'loanapp',g:'Loan & advance',n:'Loan application form',ref:'LNA',d:'Employee applies for a loan. Current advance / loan / security balances are filled in automatically.',
 fields:[...EMPF,F('salary','Basic salary (Rs / month)','n','','salary'),F('join','Date of joining','d','','join'),F('amount','Loan amount requested (Rs)','n',''),F('inst','Number of monthly installments','n','12'),F('start','Deduction to start from (month)','t',''),F('purpose','Purpose of the loan','a','')],
 blocks:(v,c)=>{const b=hrDues(v),amt=+v.amount||0,n=Math.max(1,Math.min(60,+v.inst||1));return[Hd('Employee details'),KVE(v),KV([['Basic salary / month',v.salary?'Rs. '+pm(+v.salary):''],['Joining date',v.join?hrD(v.join):'']]),Hd('Present dues of the employee'),b,Hd('Loan requested'),KV([['Amount requested',amt?'Rs. '+pm(amt)+' (Rupees '+numWords(amt)+' only)':''],['Installments',v.inst?String(n):''],['Monthly installment',amt?'Rs. '+pm(r2(amt/n)):''],['Deduction starts from',v.start||'']],1),P_('Purpose:',{b:1}),...(v.purpose?[P_(v.purpose)]:[LN(2)]),P_('I request the hospital to give me the above loan and to deduct the installments from my monthly salary. If I leave service before it is repaid, the balance may be recovered from my final settlement.'),SG(['Employee signature & date','Department head (recommended)','HR officer']),Hd('For office use'),KV([['Amount approved (Rs)',''],['Installments approved',''],['Approved by',''],['Voucher no. / date','']]),SG(['Accountant','Administrator (approved / not approved)'])]}},
{id:'advapp',g:'Loan & advance',n:'Advance salary request form',ref:'ADV',d:'Employee requests an advance against salary. Current balances are filled in automatically.',
 fields:[...EMPF,F('salary','Basic salary (Rs / month)','n','','salary'),F('amount','Advance amount requested (Rs)','n',''),F('month','To be deducted from salary of (month)','t',''),F('reason','Reason','a','')],
 blocks:(v,c)=>{const amt=+v.amount||0;return[Hd('Employee details'),KVE(v),KV([['Basic salary / month',v.salary?'Rs. '+pm(+v.salary):'']]),Hd('Present dues of the employee'),hrDues(v),Hd('Advance requested'),KV([['Amount requested',amt?'Rs. '+pm(amt)+' (Rupees '+numWords(amt)+' only)':''],['Deduct from salary of',v.month||'']],1),P_('Reason:',{b:1}),...(v.reason?[P_(v.reason)]:[LN(2)]),P_('I request an advance against my salary and authorise the hospital to deduct it from my salary as stated above.'),SG(['Employee signature & date','Department head (recommended)','HR officer']),Hd('For office use'),KV([['Amount approved (Rs)',''],['Approved by',''],['Voucher no. / date','']]),SG(['Accountant','Administrator (approved / not approved)'])]}},
{id:'loanagr',g:'Loan & advance',n:'Loan agreement',ref:'LNG',d:'Loan agreement with salary deduction authority and the month-wise installment schedule.',
 fields:[...EMPF,F('amount','Loan amount approved (Rs)','n',''),F('inst','Number of monthly installments','n','12'),F('start','First installment month (any date in that month)','d',todayISO()),F('given','Loan given on','d',todayISO())],
 blocks:(v,c)=>{const amt=+v.amount||0,n=Math.max(1,Math.min(60,+v.inst||1)),each=r2(amt/n);let rows=[],bal=amt;if(amt&&v.start){let y=+v.start.slice(0,4),m=+v.start.slice(5,7);for(let i=0;i<n;i++){const p=i===n-1?r2(bal):each;bal=r2(bal-p);rows.push([String(i+1),ymName(y+'-'+String(m).padStart(2,'0')),pm(p),pm(bal)]);m++;if(m>12){m=1;y++}}}
  return[Hd('Parties'),KV([['Lender',c.org],['Borrower (employee)',hrNm(v)],['Father / husband name',v.father],['CNIC',v.cnic],['Employee code',v.code],['Designation / department',[v.des,v.dept].filter(Boolean).join(' — ')]]),Hd('Loan details'),KV([['Loan amount',amt?'Rs. '+pm(amt)+' (Rupees '+numWords(amt)+' only)':''],['Given on',v.given?hrD(v.given):''],['Installments',String(n)],['Monthly installment',amt?'Rs. '+pm(each):'']],1),...(rows.length?[Hd('Repayment schedule'),{t:'table',head:['#','Salary month','Installment (Rs)','Balance after (Rs)'],rows}]:[]),Hd('Terms'),P_('1. The employee has received the loan amount above and will repay it in the installments shown.\n2. The employee authorises the hospital to deduct each installment from his / her monthly salary.\n3. If the employee leaves or is terminated before full repayment, the balance becomes due at once and may be recovered from the final settlement.\n4. No new loan will be given until this loan is fully repaid, unless the administrator approves.'),SG(['Employee (borrower) signature & date','Accountant','Administrator']),SG(['Witness 1 name, CNIC & signature','Witness 2 name, CNIC & signature'])]}},
{id:'payrcpt',g:'Loan & advance',n:'Advance / loan payment voucher',ref:'PRV',d:'Voucher for cash or bank paid to an employee as an advance or loan, to be signed by the employee.',
 fields:[...EMPF,F('kind','Paid as','s','Advance',null,['Advance','Loan','Security refund','Other']),F('amount','Amount paid (Rs)','n',''),F('mode','Paid by','s','Cash',null,['Cash','Cheque','Bank transfer']),F('ref','Cheque / transfer no.','t',''),F('date','Date paid','d',todayISO())],
 blocks:(v,c)=>{const amt=+v.amount||0;return[Hd('Payment voucher'),KV([['Date',hrD(v.date)],['Paid to',hrNm(v)],['Employee code',v.code],['Designation',v.des],['Paid as',v.kind],['Amount (Rs)',amt?pm(amt):''],['Amount in words',amt?'Rupees '+numWords(amt)+' only':''],['Paid by',v.mode+(v.ref?' · '+v.ref:'')]],1),Hd('Dues on record (before this payment)'),hrDues(v),P_('I have received the above amount. I agree that it will be recovered from my salary as per the hospital rules.'),SG(['Receiver signature & date','Accountant','Administrator'])]}},
{id:'secrcpt',g:'Loan & advance',n:'Security deposit receipt',ref:'SEC',d:'Receipt for a security deposit taken from an employee. The total security held is filled in automatically.',
 fields:[...EMPF,F('amount','Security amount received (Rs)','n',''),F('mode','Received by','s','Cash',null,['Cash','Cheque','Bank transfer','Salary deduction']),F('date','Date received','d',todayISO())],
 blocks:(v,c)=>{const amt=+v.amount||0,b=hrBal(v._id);return[Hd('Security deposit receipt'),KV([['Date',hrD(v.date)],['Received from',hrNm(v)],['Employee code',v.code],['Designation',v.des],['Amount received (Rs)',amt?pm(amt):''],['Amount in words',amt?'Rupees '+numWords(amt)+' only':''],['Received by',v.mode],['Total security held (Rs)',b&&b.sec?pm(b.sec):'']],1),P_('This amount is held as a security deposit. It will be refunded in the final settlement after the employee completes the clearance process and returns all hospital property, less any dues.'),SG(['Employee signature & date','Accountant','Administrator'])]}},
{id:'duesstmt',g:'Loan & advance',n:'Staff dues statement (advance, loan, security)',ref:'DUE',d:'One-page statement of the employee\'s advance, loan and security balance and any hospital assets not yet returned.',
 fields:[...EMPF],
 blocks:(v,c)=>{const A=v._id?astPend(v._id):[];return[Hd('Employee details'),KVE(v),Hd('Balances'),hrDues(v),...(v._id&&astAll(v._id).length?[Hd('Hospital assets'),{t:'table',head:['Item','Model','Serial / tag','Value (Rs)','Status'],rows:astAll(v._id).map(a=>[a.item||'',a.model||'',a.serial||'',a.value?pm(+a.value):'-',a.ret?'Returned '+hrD(a.ret):'With employee'])},P_(A.length?`${A.length} asset(s) not yet returned.`:'All assets returned.',{b:1})]:[]),P_('Statement of staff dues as per the hospital records.'),SG(['Accountant','HR officer','Employee (acknowledged)'])]}},
{id:'otreq',g:'Payroll & leave',n:'Overtime approval form',ref:'OTR',d:'Overtime request and approval for one day.',
 fields:[...EMPF,F('date','Date of overtime','d',todayISO()),F('hours','Overtime hours','n',''),F('reason','Work done / reason','a','')],
 blocks:v=>[Hd('Employee details'),KVE(v),Hd('Overtime'),KV([['Date',hrD(v.date)],['Hours',v.hours||''],['Time from / to','']]),P_('Work done / reason:',{b:1}),...(v.reason?[P_(v.reason)]:[LN(2)]),SG(['Employee signature','Department head (verified)','HR / Administrator (approved)'])]},
{id:'increq',g:'Payroll & leave',n:'Increment / salary revision recommendation',ref:'INQ',d:'Department head recommends a salary increase. Current salary is filled in automatically.',
 fields:[...EMPF,F('salary','Current basic salary (Rs / month)','n','','salary'),F('proposed','Proposed basic salary (Rs / month)','n',''),F('join','Date of joining','d','','join'),F('reason','Reason / performance remarks','a','')],
 blocks:v=>{const a=+v.salary||0,b=+v.proposed||0;return[Hd('Employee details'),KVE(v),Hd('Salary revision'),KV([['Date of joining',v.join?hrD(v.join):''],['Current basic salary',a?'Rs. '+pm(a):''],['Proposed basic salary',b?'Rs. '+pm(b):''],['Increase',a&&b?'Rs. '+pm(b-a)+' ('+r2((b-a)/a*100)+'%)':'']]),P_('Reason / performance remarks:',{b:1}),...(v.reason?[P_(v.reason)]:[LN(3)]),SG(['Department head (recommended)','HR officer','Accountant']),Hd('Decision'),KV([['Approved basic salary (Rs)',''],['Effective from','']]),SG(['Administrator (approved / not approved)'])]}},
{id:'empupd',g:'Forms',n:'Employee information update form (blank)',ref:'EIU',d:'Form for the employee to update address, phone, emergency contact and bank details.',
 fields:[...EMPF],
 blocks:v=>[Hd('Employee details'),KVE(v),Hd('Update the details that have changed'),KV([['Current address',''],['Mobile number',''],['Alternate / home phone',''],['Email',''],['Emergency contact name & relation',''],['Emergency contact phone',''],['Bank name & account / IBAN',''],['Qualification / new certificate','']],1),P_('I confirm that the above information is correct.'),SG(['Employee signature & date','HR officer'])]},
{id:'clearance',g:'Exit',n:'Clearance / no-dues form',ref:'CLR',d:'Clearance form for a leaving employee. Advance, loan and security balances are filled in automatically.',
 fields:[...EMPF,F('lastDay','Last working day','d','')],
 blocks:(v,c)=>{const b=hrBal(v._id);return[Hd('Employee details'),KVE(v),KV([['Last working day',hrD(v.lastDay)],['Staff advance outstanding',b?'Rs. '+money(b.adv):''],['Staff loan outstanding',b?'Rs. '+money(b.loan):''],['Security deposit held',b?'Rs. '+money(b.sec):'']]),...astClr(v._id),Hd('Clearance'),TB(['Department','Items to return / verify','Cleared (Yes / No)','Name & signature'],[['Department head','Handover of work, files, records','',''],['Pharmacy / store','Medicines, stock, consumables, keys','',''],['Accounts','Advance, loan, security, any dues','',''],['IT / records','Computer login, software, files','',''],['Admin','ID card, uniform, locker, keys, mobile','',''],['HR','Original documents, attendance, leave record','','']]),P_('Remarks:',{b:1}),LN(2),P_('I confirm that I have returned all hospital property and have no other claim against the hospital except my final settlement.'),SG(['Employee signature & date','HR officer','Administrator / approving authority'])]}},
{id:'fnf',g:'Exit',n:'Final settlement statement',ref:'FNF',d:'Final settlement: pending salary, security refund and advance / loan recovery.',
 fields:[...EMPF,F('lastDay','Last working day','d',''),F('salary','Basic salary (Rs / month)','n','','salary'),F('sdays','Salary days payable','n','0'),F('leaveEnc','Leave encashment (Rs)','n','0'),F('otherPay','Other dues payable (Rs)','n','0'),F('secHeld','Security deposit held (Rs)','n','',s=>hrBal(s.id).sec),F('advBal','Advance outstanding (Rs)','n','',s=>hrBal(s.id).adv),F('loanBal','Loan outstanding (Rs)','n','',s=>hrBal(s.id).loan),F('assetDed','Asset recovery — lost / damaged (Rs)','n','',s=>astRecov(s.id)),F('otherDed','Other deductions (Rs)','n','0')],
 blocks:v=>{const per=(+v.salary||0)/30,sal=r2(per*(+v.sdays||0)),earn=r2(sal+(+v.leaveEnc||0)+(+v.otherPay||0)+(+v.secHeld||0)),ded=r2((+v.advBal||0)+(+v.loanBal||0)+(+v.assetDed||0)+(+v.otherDed||0)),net=r2(earn-ded);const m=x=>x?pm(x):'-';
  return[Hd('Employee details'),KVE(v),KV([['Last working day',hrD(v.lastDay)],['Basic salary / month',m(+v.salary)]]),Hd('Settlement'),{t:'table',head:['Description','Earnings (Rs)','Deductions (Rs)'],rows:[[`Salary for ${v.sdays||0} day(s) @ ${pm(per)} per day`,m(sal),''],['Leave encashment',m(+v.leaveEnc),''],['Other dues',m(+v.otherPay),''],['Security deposit refund',m(+v.secHeld),''],['Staff advance recovery','',m(+v.advBal)],['Staff loan recovery','',m(+v.loanBal)],['Asset recovery (lost / damaged items)','',m(+v.assetDed)],['Other deductions','',m(+v.otherDed)],['Total',m(earn),m(ded)]],kinds:{8:'tot'}},KV([['Net payable to employee (Rs)',net>=0?pm(net):'—'],['Net recoverable from employee (Rs)',net<0?pm(-net):'—']]),P_(`Net ${net>=0?'payable':'recoverable'}: Rs. ${pm(Math.abs(net))} (Rupees ${numWords(Math.abs(net))} only).`,{b:1}),P_('I have received the above amount in full and final settlement of all my dues and have no further claim against the hospital.'),SG(['Employee signature & date','Accountant','Administrator'])]}},
{id:'experience',g:'Certificates',n:'Experience / service certificate',ref:'EXP',letter:1,cert:1,d:'Experience certificate.',
 fields:[...EMPF,F('join','Date of joining','d','','join'),F('left','Last working day','d','','left'),F('conduct','Conduct','t','good')],
 to:()=>[],subj:()=>'Experience certificate',
 text:(v,c)=>`To whom it may concern,\n\nThis is to certify that ${v.name?hrNm(v):'____________'}${v.father?', '+hrRel(v)+' '+v.father+',':''}${v.cnic?' holding CNIC '+v.cnic+',':''} worked with ${c.org} as ${v.des||'____________'}${v.dept?' in the '+v.dept+' department':''} from ${hrD(v.join)} to ${v.left?hrD(v.left):'date'}.\n\nDuring this period the conduct and performance of the employee were ${v.conduct||'good'}. We wish the employee success in future endeavours.\n\nThis certificate is issued on request, without any liability on the hospital.`},
{id:'salarycert',g:'Certificates',n:'Salary certificate',ref:'SAL',letter:1,cert:1,d:'Salary certificate for a bank or embassy.',
 fields:[...EMPF,F('join','Date of joining','d','','join'),F('salary','Basic salary (Rs / month)','n','','salary'),F('allow','Allowances (Rs / month, optional)','n','0'),F('purpose','Issued for','t','bank / official purpose')],
 to:()=>[],subj:()=>'Salary certificate',
 text:(v,c)=>`To whom it may concern,\n\nThis is to certify that ${v.name?hrNm(v):'____________'}${v.father?', '+hrRel(v)+' '+v.father+',':''}${v.cnic?' CNIC '+v.cnic+',':''} is employed with ${c.org} as ${v.des||'____________'}${v.dept?' in the '+v.dept+' department':''} since ${hrD(v.join)}.\n\nCurrent monthly salary: basic ${hrRs(v.salary)}${+v.allow?' plus allowances Rs. '+Number(v.allow).toLocaleString('en-US')+'/-':''}.\n\nThis certificate is issued on the employee's request for ${v.purpose||'official purpose'} and carries no liability on the hospital.`},
{id:'leave',g:'Forms',n:'Leave application form',ref:'LVE',d:'Leave application form.',
 fields:[...EMPF,F('type','Leave type','s','Casual leave',null,['Casual leave','Sick leave','Annual leave','Leave without pay','Other']),F('from','From','d',''),F('to','To','d',''),F('ndays','Number of days','n',''),F('reason','Reason','a','')],
 blocks:v=>[Hd('Employee details'),KVE(v),Hd('Leave requested'),KV([['Leave type',v.type],['From',hrD(v.from)],['To',hrD(v.to)],['Number of days',v.ndays]]),P_('Reason:',{b:1}),...(v.reason?[P_(v.reason)]:[LN(2)]),KV([['Address / phone during leave','']],1),SG(['Employee signature & date','Department head (recommended)','HR / Administrator (approved / not approved)'])]},
{id:'application',g:'Forms',n:'Job application form (blank)',ref:'APF',d:'Blank application form for candidates (print and fill).',fields:[F('post','Post applied for','t')],
 blocks:v=>[KV([['Post applied for',v.post],['Date','']]),Hd('Personal details'),KV([['Full name',''],['Father / husband name',''],['CNIC',''],['Date of birth',''],['Phone',''],['Email',''],['Marital status',''],['Expected salary (Rs)','']]),KV([['Address','']],1),Hd('Education'),TB(['Degree / certificate','Institute','Year','Grade / %'],[['','','',''],['','','',''],['','','','']]),Hd('Experience (latest first)'),TB(['Employer','Post','From – To','Reason for leaving'],[['','','',''],['','','',''],['','','','']]),Hd('References'),TB(['Name','Relation / post','Phone'],[['','',''],['','','']]),P_('I declare that the above information is correct and I understand that false information can lead to cancellation of my appointment.'),SG(['Applicant signature & date'])]},
{id:'interview',g:'Forms',n:'Interview evaluation form (blank)',ref:'INT',d:'Interview scoring form.',fields:[F('name','Candidate name','t'),F('post','Post','t'),F('idate','Interview date','d',todayISO())],
 blocks:v=>[KV([['Candidate',hrNm(v)],['Post',v.post],['Interview date',hrD(v.idate)],['Interviewed by','']]),Hd('Evaluation (score 1 – 5)'),TB(['Criteria','Score','Comments'],[['Education / qualification','',''],['Relevant experience','',''],['Technical / job knowledge','',''],['Communication','',''],['Attitude & discipline','',''],['Availability / shift flexibility','','']]),KV([['Total score',''],['Expected salary','']]),Hd('Recommendation'),CK(['Selected','Selected — on probation','Hold','Not selected']),P_('Remarks:',{b:1}),LN(2),SG(['Interviewer','HR officer','Approved by'])]},
{id:'exitint',g:'Exit',n:'Exit interview form',ref:'EXI',d:'Feedback form for a leaving employee.',fields:[...EMPF,F('lastDay','Last working day','d','')],
 blocks:v=>[Hd('Employee details'),KVE(v),KV([['Last working day',hrD(v.lastDay)],['Interview date','']]),Hd('Feedback'),P_('1. Main reason for leaving:',{b:1}),LN(2),P_('2. What did you like most about working here?',{b:1}),LN(2),P_('3. What could we improve (work, pay, management, facilities)?',{b:1}),LN(2),P_('4. Would you recommend this hospital as a place to work?  Yes / No / Maybe',{b:1}),P_('5. Any other comments:',{b:1}),LN(2),SG(['Employee signature & date','Interviewed by (HR)'])]}
];
const hrTpl=id=>HR_TPL.find(t=>t.id===id)||HR_TPL[0];
const hrDues=v=>{const b=v._id?hrBal(v._id):null;return KV([['Staff advance outstanding',b?'Rs. '+pm(b.adv):''],['Staff loan outstanding',b?'Rs. '+pm(b.loan):''],['Security deposit held',b?'Rs. '+pm(b.sec):'']])};
const hrBal=sid=>{try{return sid&&ST[sid]?staffBal(sid):{adv:0,loan:0,sec:0}}catch(e){return{adv:0,loan:0,sec:0}}};
function hrMarkLeft(o,id,date){if(o.markLeft&&id&&ST[id]){const d={...ST[id],status:'left',left:date||todayISO()};ST[id]=d;write('staff/'+id,d);audit('Employee changed',`${d.name} · left ${d.left} (HR letter)`);return 'Employee marked as Left.'}}
/* ---- blocks ---- */
function hrCtx(no,date){return{org:C.org||'Qadir Medical Complex',addr:C.addr||'',no,date}}
function hrLetterBlocks(t,v,c,text){
  const b=[{t:'meta',ref:c.no,date:shortDate(c.date)}];const to=t.to?t.to(v):[];if(to.length)b.push(P_(to.join('\n'),{b:1}));
  if(t.subj)b.push(P_('Subject: '+t.subj(v),{b:1,u:1}));
  String(text||'').split(/\n{2,}/).forEach(p=>{if(p.trim())b.push(P_(p.trim()))});
  b.push(P_(t.cert?'':'Yours sincerely,'));b.push({t:'sig1',name:c.signName,des:c.signDes,org:c.org});
  if(t.accept)b.push(Hd('Acceptance'),P_('I accept the above offer / appointment and the terms stated in it.'),SG(['Signature','Name & CNIC','Date']));
  if(t.ack)b.push(Hd('Acknowledgement of receipt'),P_('I have received and read this letter.'),SG(['Employee signature','Date']));
  return b}
function hrBlocks(t,v,c,text){return t.letter?hrLetterBlocks(t,v,c,text):t.blocks(v,c)}
/* ---- HTML preview ---- */
function hrHtml(blocks,title,c){
  const h=(s)=>esc(s==null?'':s);let o=`<div class="hh"><div><b>${h(c.org)}</b>${c.addr?`<span>${h(c.addr)}</span>`:''}</div><div class="r"><b style="font-size:14px">${h(title)}</b><span>${h(c.no)}</span></div></div>`;
  for(const k of blocks){
    if(k.t==='meta')o+=`<p style="display:flex;justify-content:space-between"><span>Ref: ${h(k.ref)}</span><span>Date: ${h(k.date)}</span></p>`;
    else if(k.t==='p')o+=k.s?`<p class="${k.b?'b':''}"${k.u?' style="text-decoration:underline"':''}>${h(k.s)}</p>`:'';
    else if(k.t==='h')o+=`<h5>${h(k.s)}</h5>`;
    else if(k.t==='kv')o+=`<div class="kv" style="grid-template-columns:${k.cols===1?'1fr':'1fr 1fr'}">${k.rows.map(r=>`<div><i>${h(r[0])}:</i><span>${h(r[1])}</span></div>`).join('')}</div>`;
    else if(k.t==='table')o+=`<table><thead><tr>${k.head.map(x=>`<th>${h(x)}</th>`).join('')}</tr></thead><tbody>${k.rows.map(r=>`<tr>${r.map(x=>`<td>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    else if(k.t==='ck')o+=k.items.map(x=>`<div class="ck">☐ ${h(x)}</div>`).join('');
    else if(k.t==='sg')o+=`<div class="sg">${k.labels.map(x=>`<div>${h(x)}</div>`).join('')}</div>`;
    else if(k.t==='ln')o+=Array.from({length:k.n},()=>'<div class="ln"></div>').join('');
    else if(k.t==='sig1')o+=`<div class="sg"><div style="max-width:240px">${h(k.name||'Authorised signatory')}<br>${h(k.des||'')}<br>${h(k.org)}</div></div>`}
  return o}
/* ---- PDF ---- */
function hrPdf(blocks,title,c,fname){
  if(typeof window.jspdf==='undefined'){toast('PDF library is still loading — try again shortly','bad');return}
  const o=pdfDoc(title,c.no),doc=o.doc,W=o.W,H=doc.internal.pageSize.getHeight(),mx=40,cw=W-80;let y=94;
  const need=h=>{if(y+h>H-56){doc.addPage();y=56}};
  const text=(s,b,size=10.5,lh=14,u)=>{doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(size);doc.setTextColor(0);String(s).split('\n').forEach(par=>{const ls=par===''?['']:doc.splitTextToSize(par,cw);ls.forEach(l=>{need(lh);doc.text(l,mx,y);if(u&&l){const w=doc.getTextWidth(l);doc.setDrawColor(0);doc.line(mx,y+1.5,mx+w,y+1.5)}y+=lh})})};
  for(const k of blocks){
    if(k.t==='meta'){need(20);doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.text('Ref: '+k.ref,mx,y);doc.text('Date: '+k.date,W-mx,y,{align:'right'});y+=22}
    else if(k.t==='p'){if(!k.s){y+=4;continue}text(k.s,k.b,10.5,14.5,k.u);y+=6}
    else if(k.t==='h'){need(34);y+=4;doc.setFillColor(234,241,253);doc.rect(mx,y-10,cw,16,'F');doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(30,64,120);doc.text(String(k.s).toUpperCase(),mx+6,y+1.5);doc.setTextColor(0);y+=18}
    else if(k.t==='kv'){const cols=k.cols===1?1:2,gap=18,w=(cw-gap*(cols-1))/cols;for(let i=0;i<k.rows.length;i+=cols){need(22);for(let j=0;j<cols&&i+j<k.rows.length;j++){const[l,val]=k.rows[i+j],x=mx+j*(w+gap);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(100);doc.text(l+':',x,y);const lw=doc.getTextWidth(l+':')+4;doc.setTextColor(0);doc.setFontSize(10);doc.setFont('helvetica','bold');const vs=String(val??'');const vl=doc.splitTextToSize(vs,w-lw)[0]||'';doc.text(vl,x+lw,y);doc.setDrawColor(150);doc.setLineDashPattern([1,1.5],0);doc.line(x+lw,y+3,x+w,y+3);doc.setLineDashPattern([],0)}y+=21}y+=3}
    else if(k.t==='table'){const kinds=[];if(k.kinds)Object.entries(k.kinds).forEach(([i,x])=>kinds[+i]=x);need(50);const rows=k.rows.map(r=>r.map(x=>x===''?'\u00a0':x));y=tbl(doc,y-4,k.head,rows,{kinds,styles:{fontSize:9,cellPadding:k.rows.some(r=>r.some(x=>x===''))?8:4,lineColor:[170,175,172],lineWidth:.4}})}
    else if(k.t==='ck'){k.items.forEach(x=>{need(16);doc.setDrawColor(60);doc.rect(mx,y-8,8,8);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(String(x),mx+14,y);y+=16});y+=4}
    else if(k.t==='sg'){need(70);y+=38;const w=cw/k.labels.length;doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(60);k.labels.forEach((l,i)=>{const x=mx+i*w;doc.setDrawColor(0);doc.line(x+4,y,x+w-14,y);doc.text(doc.splitTextToSize(l,w-20),x+4,y+11)});doc.setTextColor(0);y+=40}
    else if(k.t==='ln'){for(let i=0;i<k.n;i++){need(22);doc.setDrawColor(150);doc.line(mx,y+8,W-mx,y+8);y+=22}y+=2}
    else if(k.t==='sig1'){need(80);y+=40;doc.setDrawColor(0);doc.line(mx,y,mx+190,y);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(k.name||'Authorised signatory',mx,y+13);doc.setFont('helvetica','normal');if(k.des)doc.text(k.des,mx,y+26);doc.text(k.org,mx,y+(k.des?39:26));y+=56}}
  return savePdf(doc,fname)}
/* ---- state / records ---- */
const hrNo=(t,date)=>{const y=date.slice(0,4),n=Object.values(HRD).filter(r=>r.type===t.id&&String(r.date||'').slice(0,4)===y).length+1;return `HR-${t.ref}-${y}-${String(n).padStart(3,'0')}`};
const hrSigner=()=>{try{const s=JSON.parse(localStorage.getItem('qmc-hr-sign')||'null');return s||{name:'',des:'Administrator / HR Manager'}}catch(e){return{name:'',des:'Administrator / HR Manager'}}};
function hrCollect(){const v={_id:hrEmpId};document.querySelectorAll('#hrFields [data-k]').forEach(el=>{v[el.dataset.k]=el.value.trim()});return v}
function hrOptsCollect(){const o={};document.querySelectorAll('#hrOpts [data-o]').forEach(el=>{o[el.dataset.o]=el.checked});return o}
function hrBuildFields(){
  const t=hrTpl(hrT);$('hrDesc').textContent=t.d||'';
  $('hrFields').innerHTML=t.fields.map(f=>{const val=hrVals[f.k]!==undefined?hrVals[f.k]:f.d;const id='hf_'+f.k;let inp;
    if(f.t==='s')inp=`<select id="${id}" data-k="${f.k}">${f.o.map(x=>`<option${x===val?' selected':''}>${esc(x)}</option>`).join('')}</select>`;
    else if(f.t==='a')inp=`<textarea id="${id}" data-k="${f.k}" rows="3">${esc(val)}</textarea>`;
    else inp=`<input id="${id}" data-k="${f.k}" type="${f.t==='d'?'date':'text'}"${f.t==='n'?' inputmode="decimal"':''} value="${esc(val)}">`;
    return `<label class="${f.t==='a'||f.k==='address'||f.k==='addr'?'full':''}">${esc(f.l)}${inp}</label>`}).join('');
  $('hrOpts').innerHTML=(t.opts||[]).map(o=>`<label style="display:flex;gap:8px;align-items:flex-start;font-weight:500;margin:4px 0"><input type="checkbox" data-o="${o.k}"${o.d&&role.admin?' checked':''}${role.admin?'':' disabled'} style="min-height:auto;width:18px;height:18px;margin-top:2px"><span>${esc(o.l)}</span></label>`).join('');
  const hg=$('hf_gender');if(hg){hg.addEventListener('change',()=>{hrSyncTitle(false);hrRegen()});hrSyncTitle()}$('hrTextW').hidden=!t.letter;if((t.opts||[]).length&&!role.admin)$('hrOpts').insertAdjacentHTML('beforeend','<p class="hint" style="margin:4px 0">Updating employee records from a letter is available to admins only.</p>');hrDirty=false;hrRegen()}
function hrEmpApply(){const s=hrEmpId?ST[hrEmpId]:null;if(!s)return;const t=hrTpl(hrT);t.fields.forEach(f=>{if(!f.f)return;const val=typeof f.f==='function'?f.f(s):s[f.f];if(f.k==='title')hrSyncTitle();const el=$('hf_'+f.k);const x=val==null?'':(f.t==='n'&&val!==''?String(val):val);if(el){el.value=x;if(f.k==='gender')hrSyncTitle(false)}hrVals[f.k]=x})}
function hrRegen(){const t=hrTpl(hrT);if(t.letter&&!hrDirty){const v=hrCollect(),c=hrCtx('',todayISO());c.signName=hrSigner().name;c.signDes=hrSigner().des;$('hrText').value=t.text(v,c)}hrPreview()}
function hrCurrent(){const t=hrTpl(hrT),v=hrCollect();Object.keys(v).forEach(k=>{if(k!=='_id')hrVals[k]=v[k]});const date=$('hrDate')?.value||todayISO();return{t,v,date}}
function hrBuild(t,v,date,no,text,sig){const c=hrCtx(no,date);c.signName=sig?.name||'';c.signDes=sig?.des||'';return{c,blocks:hrBlocks(t,v,c,text)}}
function hrPreview(){const{t,v,date}=hrCurrent();{const pa=astFnfBlock(),mm=$('hrMsg');if(mm){if(pa.length)mm.textContent=`Final settlement is blocked: ${pa.length} hospital asset(s) not returned (${pa.map(a=>a.item).join(', ')}). Mark them as returned in Employees → Assets.`;else if(/^Final settlement is blocked/.test(mm.textContent))mm.textContent=''}if($('hrSave')){$('hrSave').disabled=$('hrPdf').disabled=!!pa.length||!hrW()}}const sg=hrSigner(),b=hrBuild(t,v,date,'(ref no. is assigned on save)',t.letter?$('hrText').value:'',sg);$('hrPaper').innerHTML=hrHtml(b.blocks,t.n.toUpperCase(),b.c)}
function hrFname(t,name,no){return `${t.n} ${name||''} ${no||''}`.replace(/[^\w\u0600-\u06FF .-]/g,'').replace(/\s+/g,' ').trim()+'.pdf'}
async function hrSaveDo(save){
  const msg=x=>{$('hrMsg').textContent=x};if(!hrW())return msg('You do not have permission to issue HR letters.');const{t,v,date}=hrCurrent();
  if(!v.name&&t.fields.some(f=>f.k==='name')){msg('Enter a name or choose an employee.');return}
  {const pa=astFnfBlock();if(pa.length){msg(`Final settlement cannot be made: ${pa.length} hospital asset(s) not returned — ${pa.map(a=>a.item+(a.model?' '+a.model:'')).join(', ')}. Mark them as returned in Employees → Assets first.`);return}}
  const text=t.letter?$('hrText').value:'',sg=hrSigner();let no='(not saved)',extra='';
  if(save){
    if(!canWrite()){msg('You do not have permission to save.');return}
    no=hrNo(t,date);const id='h'+Date.now().toString(36),opts=hrOptsCollect();
    const doc={id,type:t.id,no,date,staff:hrEmpId||'',name:v.name||'',v:Object.fromEntries(Object.entries(v).filter(([k])=>k!=='_id')),text,opts,by:curUser()||'',t:Date.now()};
    HRD[id]=doc;write('hr/'+id,doc);audit('HR letter issued',`${t.n} · ${v.name||''} · ${no}`);
    if(t.after){try{extra=t.after(v,opts,hrEmpId)||''}catch(e){extra=''}}if(extra){bump();renderAll()}
  }
  const b=hrBuild(t,v,date,no,text,sg);await hrPdf(b.blocks,t.n.toUpperCase(),b.c,hrFname(t,v.name,save?no:''));
  msg(save?`${no} saved.${extra?' '+extra:''}`:'PDF created (record not saved).');if(save){hrRenderRec();toast?.(`${no} saved`,'good')}}
/* ---- issued records ---- */
function hrRenderRec(){
  if(!$('hrRecT'))return;const ft=$('hrfType').value,fe=$('hrfEmp').value,q=$('hrfQ').value.trim().toLowerCase();
  const list=Object.values(HRD).filter(r=>(!ft||r.type===ft)&&(!fe||r.staff===fe)&&(!q||(r.no+' '+r.name).toLowerCase().includes(q))).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.t-a.t);
  $('hrfCount').textContent=`${list.length} record${list.length===1?'':'s'}`;
  $('hrRecT').tBodies[0].innerHTML=list.map(r=>`<tr><td class="l"><b>${esc(r.no)}</b></td><td>${esc(shortDate(r.date))}</td><td class="l">${esc(hrTpl(r.type).n)}</td><td class="l">${esc(r.name||'')}</td><td class="l">${esc(r.by||'')}</td><td><button type="button" data-hrp="${esc(r.id)}">PDF</button> <button type="button" data-hrd="${esc(r.id)}"${hrW()?'':' disabled'}>✕</button></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No HR records yet.</td></tr>'}
function hrReprint(id){const r=HRD[id];if(!r)return;const t=hrTpl(r.type),v={...r.v,_id:r.staff},sg=hrSigner();const b=hrBuild(t,v,r.date,r.no,r.text,{name:r.signName||sg.name,des:sg.des});hrPdf(b.blocks,t.n.toUpperCase(),b.c,hrFname(t,r.name,r.no))}
/* ---- reports ---- */
const hrEmps=()=>Object.values(ST).filter(s=>!s.off).sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})||a.name.localeCompare(b.name));
const hrActive=(d)=>hrEmps().filter(s=>(!s.join||s.join<=d)&&(!s.left||s.left>=d)&&!(s.status==='left'&&!s.left));
const hrDocs=(types)=>Object.values(HRD).filter(r=>types.includes(r.type));
const hrTenure=(a,b)=>{if(!a)return '';let y=0,m=0,d=0;const s=pd(a),e=pd(b);y=e.getFullYear()-s.getFullYear();m=e.getMonth()-s.getMonth();d=e.getDate()-s.getDate();if(d<0){m--;d+=30}if(m<0){y--;m+=12}return `${y}y ${m}m ${d}d`};
const HR_REP=[
{id:'assets',n:'Assets register (issued to employees)',per:'none',build:()=>{const rows=[];let n=0,tv=0,pn=0,pv=0;hrEmps().slice().sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})).forEach(s=>astAll(s.id).forEach(a=>{const v=+a.value||0;n++;tv+=v;if(!a.ret){pn++;pv+=v}rows.push([s.code||'',s.name,a.item||'',a.model||'',a.serial||'',v,a.issued?shortDate(a.issued):'',a.ret?'Returned '+shortDate(a.ret)+(a.retCond&&a.retCond!=='good'?' ('+(AST_C[a.retCond]||'')+')':''):'With employee'])}));if(rows.length)rows.push({kind:'tot',cells:['','Total',n+' item(s)','','',r2(tv),'','Not returned: '+pn+' (Rs '+money(pv)+')']});return{sub:'Every asset issued to employees, with its return status',cols:['Code','Employee','Item','Model','Serial / tag','Value (Rs)','Issued','Status'],rows,widths:[8,22,18,16,16,12,12,24],land:1}}},
{id:'dues',n:'Loan, advance and security register',per:'none',build:()=>{const rows=[];let a=0,l=0,sc=0;hrEmps().slice().sort((x,y)=>String(x.code||'').localeCompare(String(y.code||''),undefined,{numeric:true})).forEach(s=>{const b=hrBal(s.id);if(!b.adv&&!b.loan&&!b.sec)return;a+=b.adv;l+=b.loan;sc+=b.sec;rows.push([s.code||'',s.name,s.des||'',s.status==='left'?'Left':'Active',b.adv,b.loan,+s.loanInst||0,b.sec])});if(rows.length)rows.push({kind:'tot',cells:['','Total','','',r2(a),r2(l),'',r2(sc)]});return{sub:'Employees with an advance, loan or security balance today',cols:['Code','Name','Designation','Status','Advance due','Loan due','Monthly installment','Security held'],rows,widths:[8,24,18,10,14,14,16,14],land:1}}},
{id:'dir',n:'Employee directory',per:'none',build:()=>({sub:'All employees',cols:['Code','Name','Father / husband','CNIC','Phone','Designation','Department','Joined','Status','Basic salary'],rows:hrEmps().map(s=>[s.code||'',hrNm(s)||s.name,s.father||'',s.cnic||'',s.phone||'',s.des||'',s.dept||'',s.join?shortDate(s.join):'',s.status==='left'?'Left '+(s.left?shortDate(s.left):''):'Active',+s.salary||0]),widths:[8,24,22,18,14,16,14,12,14,12],land:1})},
{id:'head',n:'Headcount & payroll cost by department',per:'none',build:()=>{const a=hrActive(todayISO()),by=(k)=>{const m={};a.forEach(s=>{const x=s[k]||'(not set)';(m[x]=m[x]||{n:0,t:0});m[x].n++;m[x].t+=+s.salary||0});return Object.entries(m).sort((p,q)=>q[1].n-p[1].n)};
  const rows=[{kind:'grp',cells:['By department','','','']},...by('dept').map(([k,x])=>[k,x.n,x.t,x.n?r2(x.t/x.n):0]),{kind:'grp',cells:['By designation','','','']},...by('des').map(([k,x])=>[k,x.n,x.t,x.n?r2(x.t/x.n):0]),{kind:'tot',cells:['Total active employees',a.length,a.reduce((t,s)=>t+(+s.salary||0),0),a.length?r2(a.reduce((t,s)=>t+(+s.salary||0),0)/a.length):0]}];
  return{sub:'Active employees today',cols:['Group','Employees','Total basic salary','Average basic'],rows,widths:[34,12,18,16]}}},
{id:'jl',n:'Joiners & leavers (turnover)',per:'range',build:(p)=>{const f=p.from,t=p.to,open=hrActive(addDays(f,-1)).length,close=hrActive(t).length;const J=hrEmps().filter(s=>s.join&&s.join>=f&&s.join<=t),L=hrEmps().filter(s=>s.left&&s.left>=f&&s.left<=t);
  const why=sid=>{const d=hrDocs(['resigncc','resignform','termination']).filter(r=>r.staff===sid).sort((a,b)=>b.t-a.t)[0];return d?(d.type==='termination'?'Terminated':'Resigned')+' · '+d.no:''};
  const avg=(open+close)/2,rows=[{kind:'grp',cells:['Summary','','','','','']},['Opening headcount',String(open),'','','',''],['Joined',String(J.length),'','','',''],['Left',String(L.length),'','','',''],['Closing headcount',String(close),'','','',''],['Turnover % (left ÷ average headcount)',avg?r2(L.length/avg*100)+'%':'-','','','',''],{kind:'grp',cells:['Details','Date','Code','Name','Designation / department','Note']},...J.map(s=>['Joined',shortDate(s.join),s.code||'',s.name,[s.des,s.dept].filter(Boolean).join(' / '),'']),...L.map(s=>['Left',shortDate(s.left),s.code||'',s.name,[s.des,s.dept].filter(Boolean).join(' / '),why(s.id)])];
  return{sub:`${shortDate(f)} to ${shortDate(t)}`,cols:['Item','Count / date','Code','Name','Designation / department','Note'],rows,widths:[34,14,10,24,30,28],land:1}}},
{id:'prob',n:'Probation & confirmation due',per:'none',build:()=>{const td=todayISO(),conf=new Set(hrDocs(['confirm']).map(r=>r.staff));const rows=hrActive(td).filter(s=>s.join).map(s=>{const[y,m,d]=s.join.split('-').map(Number),e=new Date(y,m-1+3,d),end=iso(e),left=Math.round((e-pd(td))/864e5);const st=conf.has(s.id)?'Confirmed':left<0?'Overdue':left<=30?'Due soon':'In probation';return{s,end,left,st}}).filter(x=>x.st!=='Confirmed'&&x.left>-365).sort((a,b)=>a.left-b.left).map(x=>[x.s.code||'',x.s.name,x.s.des||'',x.s.dept||'',shortDate(x.s.join),shortDate(x.end),x.left,x.st]);
  return{sub:'3-month probation from joining date; "Confirmed" once a confirmation letter is issued here',cols:['Code','Name','Designation','Department','Joined','Probation ends','Days left','Status'],rows,widths:[8,24,18,16,12,14,10,14],land:1}}},
{id:'svc',n:'Length of service',per:'none',build:()=>{const td=todayISO();const rows=hrEmps().filter(s=>s.join).map(s=>{const end=s.left&&s.left<td?s.left:td;return{s,end,days:Math.round((pd(end)-pd(s.join))/864e5)}}).sort((a,b)=>b.days-a.days).map(x=>[x.s.code||'',x.s.name,x.s.des||'',x.s.dept||'',shortDate(x.s.join),x.s.left?shortDate(x.s.left):'Working',hrTenure(x.s.join,x.end),x.days]);
  return{sub:'Longest serving first',cols:['Code','Name','Designation','Department','Joined','Left','Service','Days'],rows,widths:[8,24,18,16,12,12,14,8],land:1}}},
{id:'att',n:'Monthly attendance summary',per:'month',build:(p)=>{const c=prCalc(p.ym);const rows=c.rows.map(r=>[r.s.code||'',r.s.name,r.legacy?'':r.cnt.P,r.legacy?'':r.cnt.A,r.legacy?'':r.cnt.L,r.legacy?'':r.cnt.H,r.legacy?'':r.cnt.S,r.legacy?'':r.cnt.T,r.legacy?'':r.cnt.E,r.legacy?'':r.lv.sand,r.legacy?'':r.cnt.O,r.legacy?'':r.cnt.X,r.legacy?'':r.cnt.blank,r.paidDays,r.dim]);
  return{sub:ymName(p.ym)+' · from the Payroll attendance sheet',cols:['Code','Name','Present','Absent','Paid leave','Half day','Short leave','Late','Early left','Sandwich','Off','Extra','Not marked','Paid days','Days in month'],rows,widths:[8,24,9,9,10,9,10,7,9,10,7,7,11,10,13],land:1}}},
{id:'reg',n:'Letters & forms register',per:'range',build:(p)=>{const rows=Object.values(HRD).filter(r=>r.date>=p.from&&r.date<=p.to).sort((a,b)=>a.date<b.date?-1:1).map(r=>[r.no,shortDate(r.date),hrTpl(r.type).n,r.name||'',r.by||'']);return{sub:`${shortDate(p.from)} to ${shortDate(p.to)}`,cols:['Ref no','Date','Type','Employee / person','Issued by'],rows,widths:[22,12,32,26,18]}}},
{id:'disc',n:'Warnings & disciplinary register',per:'range',build:(p)=>{const all=hrDocs(['warning','showcause']),cnt={};all.forEach(r=>{if(r.staff)cnt[r.staff]=(cnt[r.staff]||0)+1});const rows=all.filter(r=>r.date>=p.from&&r.date<=p.to).sort((a,b)=>a.date<b.date?-1:1).map(r=>[r.no,shortDate(r.date),r.name||'',r.type==='showcause'?'Show-cause notice':(r.v?.level||'Warning'),(r.v?.subject||r.v?.charge||'').slice(0,80),r.staff?cnt[r.staff]:'']);return{sub:`${shortDate(p.from)} to ${shortDate(p.to)} · last column = total warning / show-cause letters ever issued to that employee`,cols:['Ref no','Date','Employee','Type / level','Subject','Total letters'],rows,widths:[22,12,24,18,40,12],land:1}}},
{id:'chg',n:'Increments, promotions & transfers',per:'range',build:(p)=>{const rows=hrDocs(['increment','promotion','transfer','confirm']).filter(r=>r.date>=p.from&&r.date<=p.to).sort((a,b)=>a.date<b.date?-1:1).map(r=>{const v=r.v||{};return[r.no,shortDate(r.date),r.name||'',hrTpl(r.type).n,r.type==='increment'?`${money(+v.oldSalary||0)} → ${money(+v.newSalary||0)}`:r.type==='promotion'?`${v.des||''} → ${v.newDes||''}`:r.type==='transfer'?`${v.dept||''} → ${v.toDept||''}`:'Confirmed',v.eff||v.conf?shortDate(v.eff||v.conf):'']});return{sub:`${shortDate(p.from)} to ${shortDate(p.to)}`,cols:['Ref no','Date','Employee','Type','Change','Effective'],rows,widths:[22,12,24,26,34,12],land:1}}},
{id:'exit',n:'Exit tracker (resignation, clearance, settlement)',per:'none',build:()=>{const ex=hrEmps().filter(s=>s.status==='left'||hrDocs(['resigncc','resignform','termination']).some(r=>r.staff===s.id));const has=(sid,ty)=>hrDocs(ty).some(r=>r.staff===sid)?'Yes':'No';const rows=ex.map(s=>{const b=hrBal(s.id),ro=hrDocs(['termination']).some(r=>r.staff===s.id)?'Termination':hrDocs(['resigncc','resignform']).some(r=>r.staff===s.id)?'Resignation':'';return[s.code||'',s.name,s.des||'',s.left?shortDate(s.left):'',ro,has(s.id,['clearance']),has(s.id,['fnf']),has(s.id,['experience']),r2(b.adv+b.loan),r2(b.sec),astPend(s.id).length]});return{sub:'Employees who left or have a resignation / termination record',cols:['Code','Name','Designation','Left on','Exit type','Clearance form','Final settlement','Experience cert.','Advance + loan due','Security held','Assets not returned'],rows,widths:[8,22,16,12,14,14,14,14,16,13,12],land:1}}},
{id:'gaps',n:'Missing employee information',per:'none',build:()=>{const chk=[['gender','Gender'],['cnic','CNIC'],['phone','Phone'],['join','Joining date'],['des','Designation'],['dept','Department'],['addr','Address'],['father','Father name']];const rows=hrEmps().filter(s=>s.status!=='left').map(s=>{const m=chk.filter(([k])=>!s[k]).map(x=>x[1]);return m.length?[s.code||'',s.name,m.length,m.join(', ')]:null}).filter(Boolean);return{sub:'Active employees with incomplete records',cols:['Code','Name','Missing','Fields missing'],rows,widths:[8,26,9,60]}}}
];
let hrRepCache=null;
function hrRepParams(){const m=$('hrRepM').value||todayISO().slice(0,7);return{ym:m,from:$('hrRepF').value||m+'-01',to:$('hrRepT').value||todayISO()}}
function hrRenderRep(){
  const r=HR_REP.find(x=>x.id===$('hrRep').value)||HR_REP[0];$('hrRepMW').hidden=r.per!=='month';$('hrRepFW').hidden=$('hrRepTW').hidden=r.per!=='range';
  let d;try{d=r.build(hrRepParams())}catch(e){d={sub:'Report could not be built: '+e.message,cols:['—'],rows:[],widths:[20]}}
  hrRepCache={r,d};$('hrRepSub').textContent=d.sub||'';
  const isN=x=>typeof x==='number'||/^[−-]?[\d,]+(\.\d+)?%?$/.test(String(x));
  $('hrRepTbl').tHead.innerHTML='<tr>'+d.cols.map((c,i)=>`<th${i?'':' class="l"'}>${esc(c)}</th>`).join('')+'</tr>';
  $('hrRepTbl').tBodies[0].innerHTML=d.rows.map(row=>{const kind=row.kind||'',cells=row.cells||row;return `<tr${kind==='grp'?' class="grp"':kind==='tot'?' style="font-weight:700"':''}>${cells.map((x,i)=>`<td class="${typeof x==='number'||(i&&isN(x))?'':'l'}" style="${kind==='grp'?'background:var(--mist);font-weight:700;':''}${typeof x==='number'||(i&&isN(x))?'text-align:right':'text-align:left'}">${esc(typeof x==='number'?(Number.isInteger(x)?String(x):money(x)):x)}</td>`).join('')}</tr>`}).join('')||`<tr><td colspan="${d.cols.length}" class="empty">Nothing in this report yet.</td></tr>`}
function hrRepXls(){if(!hrRepCache||!xlsReady())return;const{r,d}=hrRepCache,wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,tableSheet(r.n,`${C.org||'QMC'} · ${d.sub||''}`,d.cols,d.rows,d.widths||d.cols.map(()=>16)),r.n.replace(/[^\w ]/g,'').slice(0,31));saveBook(wb,`QMC HR ${r.n.replace(/[^\w ]/g,'')} ${todayISO()}.xlsx`)}
function hrRepPdf(){if(!hrRepCache)return;if(typeof window.jspdf==='undefined'){toast('PDF library is still loading','bad');return}const{r,d}=hrRepCache,o=pdfDoc(r.n,d.sub?String(d.sub).slice(0,70):'',{landscape:!!d.land}),kinds=[];const body=d.rows.map((row,i)=>{if(row.kind)kinds[i]=row.kind;return(row.cells||row).map(x=>typeof x==='number'?(Number.isInteger(x)?String(x):pm(x)):x)});tbl(o.doc,o.y,d.cols,body,{kinds});signs(o.doc,o.W,o.doc.lastAutoTable.finalY+4);savePdf(o.doc,`QMC HR ${r.n.replace(/[^\w ]/g,'')} ${todayISO()}.pdf`)}
/* ---- wiring ---- */
function hrShowTab(){document.querySelectorAll('#hrTabs [data-ht]').forEach(b=>b.setAttribute('aria-selected',b.dataset.ht===hrTab));document.querySelectorAll('#v-hr [data-hp]').forEach(p=>p.hidden=p.dataset.hp!==hrTab)}
let hrInit=false;
function renderHr(){
  if(!$('v-hr'))return;const ok=hrV(),wr=hrW();$('hrLock').hidden=ok;if(!wr&&hrTab==='make')hrTab='rep';document.querySelectorAll('#v-hr [data-hp],#hrTabs').forEach(e=>e.hidden=!ok||(e.dataset.hp?e.dataset.hp!==hrTab:false));const mk=document.querySelector('#hrTabs [data-ht="make"]');if(mk)mk.hidden=!wr;if(!ok)return;
  if(!hrInit){hrInit=true;
    const groups=[...new Set(HR_TPL.map(t=>t.g))];$('hrTpl').innerHTML=groups.map(g=>`<optgroup label="${esc(g)}">${HR_TPL.filter(t=>t.g===g).map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('');
    $('hrfType').innerHTML='<option value="">All types</option>'+HR_TPL.map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('');
    $('hrRep').innerHTML=HR_REP.map(r=>`<option value="${r.id}">${esc(r.n)}</option>`).join('');
    const td=todayISO();$('hrRepM').value=td.slice(0,7);$('hrRepF').value=td.slice(0,8)+'01';$('hrRepT').value=td;
    // date + signer row inside the form
    $('hrDesc').insertAdjacentHTML('afterend',`<label>Letter date<input type="date" id="hrDate" value="${td}"></label><label>Signatory name<input id="hrSignN" placeholder="e.g. Dr Imran Qadir"></label><label class="full">Signatory designation<input id="hrSignD"></label>`);
    const sg=hrSigner();$('hrSignN').value=sg.name||'';$('hrSignD').value=sg.des||'';
    $('hrTpl').onchange=()=>{hrT=$('hrTpl').value;hrBuildFields();hrEmpApply();hrRegen()};
    $('hrEmp').onchange=()=>{hrEmpId=$('hrEmp').value;if(!hrEmpId){hrVals={};hrBuildFields();return}hrEmpApply();hrDirty=false;hrRegen()};
    $('hrF').addEventListener('input',e=>{if(e.target.id==='hrText'){hrDirty=true;hrPreview();return}if(e.target.id==='hrSignN'||e.target.id==='hrSignD'){try{localStorage.setItem('qmc-hr-sign',JSON.stringify({name:$('hrSignN').value.trim(),des:$('hrSignD').value.trim()}))}catch(x){}}hrRegen()});
    $('hrF').addEventListener('change',e=>{if(e.target.matches('select[data-k],input[data-k]'))hrRegen()});
    $('hrReset').onclick=()=>{hrDirty=false;hrRegen()};$('hrSave').onclick=()=>hrSaveDo(true);$('hrPdf').onclick=()=>hrSaveDo(false);
    $('hrTabs').addEventListener('click',e=>{const b=e.target.closest('[data-ht]');if(b){hrTab=b.dataset.ht;hrShowTab();if(hrTab==='rec')hrRenderRec();if(hrTab==='rep')hrRenderRep()}});
    ['hrfType','hrfEmp'].forEach(i=>$(i).onchange=hrRenderRec);$('hrfQ').oninput=hrRenderRec;
    $('hrRecT').addEventListener('click',e=>{const p=e.target.closest('[data-hrp]');if(p)hrReprint(p.dataset.hrp);const d=e.target.closest('[data-hrd]');if(d&&hrW()){if(d.dataset.c){const r=HRD[d.dataset.hrd];if(r){delete HRD[r.id];write('hr/'+r.id,null);audit('HR record deleted',`${r.no} · ${r.name||''}`);hrRenderRec()}}else{d.dataset.c=1;d.textContent='Sure?'}}});
    ['hrRep','hrRepM','hrRepF','hrRepT'].forEach(i=>$(i).onchange=hrRenderRep);$('hrRepX').onclick=hrRepXls;$('hrRepP').onclick=hrRepPdf;
    hrBuildFields();
  }
  const opts=hrEmps(),sel=(id,first)=>`<option value="">${first}</option>`+opts.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}${s.code?' · '+esc(s.code):''}${s.status==='left'?' (left)':''}</option>`).join('');
  const cur=$('hrEmp').value;$('hrEmp').innerHTML=sel('hrEmp','— No employee (type details) —');if(cur&&ST[cur])$('hrEmp').value=cur;
  const cf=$('hrfEmp').value;$('hrfEmp').innerHTML=sel('hrfEmp','All employees');if(cf)$('hrfEmp').value=cf;
  hrShowTab();if(hrTab==='rec')hrRenderRec();if(hrTab==='rep')hrRenderRep();
}

/* ---- employees: Excel download / bulk upload ---- */
const EMP_XL=[['id','ID (do not edit)'],['code','Code'],['name','Name *'],['gender','Gender (Male/Female)'],['title','Title (Mr./Miss/Mrs./Ms.)'],['father','Father / husband name'],['cnic','CNIC'],['phone','Phone'],['des','Designation'],['dept','Department'],['join','Joining date (YYYY-MM-DD)'],['addr','Address'],['salary','Basic salary *'],['otRate','OT rate / hour'],['eobi','EOBI deduction / month'],['loanInst','Loan installment / month'],['secMonthly','Security deduction / month'],['secTarget','Security target'],['bank','Bank / account'],['openAdv','Opening advance'],['openLoan','Opening loan'],['openSec','Opening security'],['status','Status (active / left)'],['left','Left date (YYYY-MM-DD)'],['notes','Notes']];
const EMP_ALIAS={employeecode:'code',empcode:'code',fullname:'name',employeename:'name',fathername:'father',husbandname:'father',fatherhusbandname:'father',designation:'des',department:'dept',joiningdate:'join',joiningdateyyyymmdd:'join',dateofjoining:'join',address:'addr',basic:'salary',basicsalary:'salary',salary:'salary',otrate:'otRate',otratehour:'otRate',otrateperhour:'otRate',loaninstallmentmonth:'loanInst',loaninstallment:'loanInst',securitydeductionmonth:'secMonthly',securitymonthly:'secMonthly',securitytarget:'secTarget',bankaccount:'bank',openingadvance:'openAdv',openingloan:'openLoan',openingsecurity:'openSec',statusactiveleft:'status',leftdate:'left',leftdateyyyymmdd:'left',iddonotedit:'id',remarks:'notes'};
const empNorm=h=>String(h??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const EMP_KEYMAP=(()=>{const m={...EMP_ALIAS};EMP_XL.forEach(([k,l])=>{m[empNorm(l)]=k;m[empNorm(k)]=k});return m})();
let empXlPlan=null;
function empXlDownload(){
  if(!xlsReady())return;
  const X=XLSX,wb=X.utils.book_new();
  const list=Object.values(ST).filter(s=>!s.off).sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true})||a.name.localeCompare(b.name));
  const aoa=[EMP_XL.map(c=>c[1]),...list.map(s=>EMP_XL.map(([k])=>{const v=s[k];return v==null?'':(EMP_NUM.includes(k)?+v:v)}))];
  const ws=X.utils.aoa_to_sheet(aoa);
  EMP_XL.forEach((c,i)=>{const a=X.utils.encode_cell({r:0,c:i});if(ws[a])ws[a].s={font:{bold:true,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:c[0]==='id'?'6B7280':'2563EB'}},alignment:{wrapText:true,vertical:'center'}}});
  ws['!cols']=EMP_XL.map(([k])=>({wch:k==='id'?14:k==='addr'||k==='notes'?28:k==='name'||k==='father'?24:14}));ws['!rows']=[{hpt:34}];
  X.utils.book_append_sheet(wb,ws,'Employees');
  const ins=[['QMC employees — bulk update'],[''],['1. Edit the Employees sheet and upload it back from Payroll → Employees → Excel upload.'],['2. A row with an ID (or an existing Code) UPDATES that employee. A row with no ID and a new Code ADDS a new employee.'],['3. Name and Basic salary are required for new employees.'],['4. Empty cells are ignored on update (existing value is kept). To clear a value, use the Edit form.'],['5. Dates: YYYY-MM-DD (or real Excel dates). Status: active or left.'],['6. Do not edit the ID column. Do not rename the column headings.'],['7. Opening advance / loan / security change the employee balances — edit them only if you mean to.'],['8. You see a summary and confirm before anything is saved.']];
  const w2=X.utils.aoa_to_sheet(ins);w2['!cols']=[{wch:110}];w2.A1.s={font:{bold:true,sz:14}};X.utils.book_append_sheet(wb,w2,'Instructions');
  saveBook(wb,`QMC Employees ${todayISO()}.xlsx`);
}
function empXlDate(v){
  if(v===''||v==null)return '';
  if(typeof v==='number'&&isFinite(v)){const d=XLSX.SSF.parse_date_code(v);return d?`${d.y}-${pad(d.m)}-${pad(d.d)}`:null}
  if(v instanceof Date)return `${v.getFullYear()}-${pad(v.getMonth()+1)}-${pad(v.getDate())}`;
  const t=String(v).trim();let m;
  if(m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  if(m=t.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  return null;
}
async function empXlParse(file){
  const box=$('empXlBox');box.hidden=false;box.innerHTML='Reading file…';empXlPlan=null;
  if(!xlsReady()){box.hidden=true;return}
  let rows;try{const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});const ws=wb.Sheets.Employees||wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''})}catch(e){box.innerHTML='<b>This file could not be read.</b> Upload the .xlsx downloaded from here.';return}
  let hi=rows.findIndex(r=>r.some(c=>EMP_KEYMAP[empNorm(c)]==='name'));
  if(hi<0){box.innerHTML='<b>Name column not found.</b> Use the file downloaded from the Excel download button.';return}
  const cols=rows[hi].map(c=>EMP_KEYMAP[empNorm(c)]||null);
  const byCode={};Object.values(ST).forEach(s=>{if(s.code)byCode[String(s.code).trim().toLowerCase()]=s});
  const plan=[],errs=[],seen={};let same=0;
  rows.slice(hi+1).forEach((r,ri)=>{
    const line=hi+ri+2;if(r.every(c=>String(c).trim()===''))return;
    const o={};cols.forEach((k,i)=>{if(!k)return;const v=typeof r[i]==='string'?r[i].trim():r[i];if(v===''||v==null)return;o[k]=v});
    const bad=[];
    const old=(o.id&&ST[String(o.id).trim()])||(o.code?byCode[String(o.code).trim().toLowerCase()]:null)||null;
    if(o.id&&!ST[String(o.id).trim()]&&!old)bad.push('ID not found');
    const d={};
    for(const k of Object.keys(o)){if(k==='id')continue;let v=o[k];
      if(EMP_NUM.includes(k)){const n=typeof v==='number'?v:parse(String(v));if(n===null||n<0){bad.push(`${k}: not a valid number`);continue}d[k]=n}
      else if(k==='join'||k==='left'){const t=empXlDate(v);if(t===null){bad.push(`${k}: date must be YYYY-MM-DD`);continue}d[k]=t}
      else if(k==='status'){const t=String(v).toLowerCase();d.status=/left|chh?or|resign|terminat/.test(t)?'left':/active|working|chal/.test(t)?'active':(bad.push('status: use active or left'),'')}
      else d[k]=String(v).trim()}
    if(d.cnic&&!/^\d{5}-?\d{7}-?\d$/.test(d.cnic))bad.push('CNIC must be 13 digits');
    const doc={...(old||{status:'active'}),...d};
    if(!old){if(!doc.name)bad.push('name required');if(doc.salary==null)bad.push('basic salary required')}
    if(doc.status==='left'&&!doc.left)doc.left=todayISO();if(doc.status!=='left')delete doc.left;
    const key=(doc.code||doc.name||'').toString().toLowerCase();if(key&&seen[key]&&!old)bad.push('duplicate row in file');seen[key]=1;
    if(bad.length){errs.push(`Row ${line}${doc.name?' ('+doc.name+')':''}: ${bad.join('; ')}`);return}
    const id=old?old.id:'s'+Date.now().toString(36)+plan.length;
    const ch=old?Object.keys(d).filter(k=>String(old[k]??'')!==String(d[k]??'')||(k==='status'&&false)):[];
    if(old&&!ch.length&&(doc.left||'')===(old.left||'')){same++;return}
    plan.push({id,doc:{...doc,id,...(old?.off?{off:old.off}:{})},isNew:!old,ch});
  });
  empXlPlan=plan;const nNew=plan.filter(p=>p.isNew).length,nUp=plan.length-nNew;
  box.innerHTML=`<b>${nUp} to update · ${nNew} new · ${same} unchanged · ${errs.length} with errors</b>`+
    (plan.length?`<ul class="xlp">${plan.slice(0,12).map(p=>`<li>${p.isNew?'<em class="tag">New</em> ':'<em class="tag">Update</em> '}${esc(p.doc.name)}${p.ch.length?' — '+esc(p.ch.join(', ')):''}</li>`).join('')}${plan.length>12?`<li>… and ${plan.length-12} more</li>`:''}</ul>`:'')+
    (errs.length?`<ul class="xlp bad">${errs.slice(0,10).map(e=>`<li>${esc(e)}</li>`).join('')}${errs.length>10?`<li>… and ${errs.length-10} more errors</li>`:''}</ul><p class="hint" style="margin:6px 0">Rows with errors are skipped; fix them and upload again.</p>`:'')+
    `<div class="foot" style="margin-top:8px">${plan.length?'<button class="primary" type="button" id="empXlApply">Apply '+plan.length+' changes</button>':''}<button type="button" id="empXlCancel">Cancel</button></div>`;
}
function empXlApply(){
  if(!empXlPlan||!empXlPlan.length||!empOk()||!ready)return;
  let n=0,nw=0;empXlPlan.forEach(p=>{if(p.isNew&&!p.doc.code)p.doc.code=nextEmpCode();ST[p.id]=p.doc;write('staff/'+p.id,p.doc);n++;if(p.isNew)nw++});
  audit('Employees bulk update (Excel)',`${n} employees · ${nw} new · ${n-nw} updated`);
  empXlPlan=null;$('empXlBox').hidden=true;$('empXlFile').value='';bump();renderPayroll();toast?.(`${n} employees saved`,'good');
}
$('empXl').onclick=empXlDownload;
$('empXlPick').onclick=()=>$('empXlFile').click();
$('empXlFile').addEventListener('change',e=>{const f=e.target.files[0];if(f)empXlParse(f)});
$('empXlBox').addEventListener('click',e=>{if(e.target.id==='empXlApply')empXlApply();if(e.target.id==='empXlCancel'){empXlPlan=null;$('empXlBox').hidden=true;$('empXlFile').value=''}});

$('astX').onclick=()=>{$('astDlg').hidden=true};$('astF').addEventListener('submit',astAdd);$('astT').addEventListener('click',astClick);$('astRCond').onchange=astRetCond;$('astROk').onclick=astRetDo;$('astRNo').onclick=()=>{astRetId=null;$('astRet').hidden=true};
$('empRecode').onclick=empRecode;
$('empOtAuto').onclick=empOtAuto;
$('empCheck').onclick=()=>renderCheck();
$('dcBox').addEventListener('click',e=>{const t=e.target,box=$('dcBox');if(t.id==='dcClose'){box.hidden=true;return}
  if(!empOk()||!ready){if(t.id==='dcAll'||t.dataset.dcfix)toast?.('You do not have permission to change employees','bad');return}
  if(t.id==='dcAll'){let n=0;box._L.filter(x=>x.fix).forEach(x=>{n+=dcFix(x.sid,x.fix)});audit('Data check',`${n} safe fix(es) applied`);bump();renderPayroll();renderCheck();toast?.(`${n} issue(s) fixed`,'good')}
  else if(t.dataset.dcfix){const x=box._L[+t.dataset.dcfix];if(x&&dcFix(x.sid,x.fix)){audit('Data check',`${x.who}: ${x.fix} fixed`);bump();renderPayroll();renderCheck()}}});
$('empNew').onclick=()=>openEmp(null);$('empDel').onclick=()=>{if(empEdit)delEmp(empEdit,$('empDel'))};$('empX').onclick=$('empCancel').onclick=()=>{$('empDlg').hidden=true};
$('empF').addEventListener('submit',saveEmp);
$('empDlg').addEventListener('keydown',e=>{if(e.key==='Escape')$('empDlg').hidden=true});
$('attT').addEventListener('keydown',e=>{const b=e.target.closest('[data-as]');if(!b)return;const k=e.key.toUpperCase(),sid=b.dataset.as,d=+b.dataset.d;
  const move=(dr,dc)=>{const rows=[...$('attT').querySelectorAll('tbody tr')];const ri=rows.indexOf(b.closest('tr'));const nr=rows[ri+dr];const n=(nr||b.closest('tr')).querySelector(`[data-d="${d+dc}"]`);if(n){n.focus();e.preventDefault()}};
  if(['P','A','L','H','S','T','E','O','X'].includes(k)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(b.disabled)return;attSet(sid,d,k);move(0,1)}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(!b.disabled)attSet(sid,d,'-')}
  else if(e.key==='ArrowRight')move(0,1);else if(e.key==='ArrowLeft')move(0,-1);else if(e.key==='ArrowDown')move(1,0);else if(e.key==='ArrowUp')move(-1,0);
});
$('ruleSand').onchange=()=>{C.payRules={...(C.payRules||{}),sandwich:$('ruleSand').checked?1:0};saveCOA();bump();renderPayroll()};
$('ruleLate').onchange=()=>{C.payRules={...(C.payRules||{}),late:$('ruleLate').checked?1:0};saveCOA();bump();renderPayroll()};
$('attFill').onclick=()=>{const p=PR[prYm]||{ym:prYm,rows:{},att:{}};if(p.posted)return;const ds=days(prYm),c=prCalc(prYm),att={...(p.att||{})};let n=0;
  c.rows.forEach(r=>{const s=r.s;const a=[...(att[s.id]||'').padEnd(ds.length,'-')];ds.forEach((d,i)=>{if(a[i]!=='-')return;if((s.join&&d<s.join)||(s.left&&d>s.left)){a[i]='A';return}a[i]=pd(d).getDay()===0?'O':'P';n++});att[s.id]=a.join('')});
  PR[prYm]={...p,att};savePayroll();bump();renderPayroll();$('attMsg').textContent=`${n} khali din bhar diye. Ab absent / leave wale din badal dein.`};
$('avAdd').onclick=()=>{const k=$('avKind').value,s=$('avStaff').value,d=$('avDate').value,v=parse($('avAmt').value);const msg=t=>{$('avMsg').textContent=t};
  if(!s)return msg('Employee chunein.');if(!d)return msg('Date chunein.');if(!v||v<0)return msg('Amount sahi likhein.');if(isLocked(d))return msg('Ye din band hai.');
  if(k==='secref'){const b=staffBal(s);if(v>b.sec+0.001)return msg(`Security sirf ${money(b.sec)} jama hai.`)}
  const id='v'+Date.now().toString(36);const doc={id,kind:k,staff:s,date:d,amount:v,via:$('avVia').value||'cash',note:$('avNote').value.trim(),by:role.id||''};
  AV[id]=doc;write('adv/'+id,doc);audit(SK_L[k],`${staffName(s)} · ${money(v)} · ${d}`);$('avAmt').value='';$('avNote').value='';msg(`${SK_L[k]}: ${staffName(s)} ${money(v)} saved`);renderAll()};
/* fixed assets */
$('faPost').onclick=()=>{const y=P.to.slice(0,4),td=r2(faRows(y).reduce((t,x)=>t+x.dep,0));if(!td){$('faMsg').textContent='Depreciation zero hai — asset cost ya rate check karein.';return}
  const id='dep-'+y,doc={id,no:`DEP-${y}`,tag:'dep',date:`${y}-12-31`,narr:`Depreciation for the year ${y}`,lines:[{a:'depexp',dr:td,cr:0},{a:'accdep',dr:0,cr:td}],t:Date.now()};J[id]=doc;write('jv/'+id,doc);audit('Depreciation posted',`${y} · ${money(td)}`);renderAll()};
/* setup */
$('orgName').addEventListener('change',e=>{C.org=e.target.value.trim();saveCOA()});
$('orgAddr').addEventListener('change',e=>{C.addr=e.target.value.trim();saveCOA()});
$('bStart').addEventListener('change',e=>{C.start=e.target.value;saveCOA();audit('Books start changed',C.start)});
$('v-setup').addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.ca){const a=C.accounts.find(x=>x.id===t.dataset.ca);if(!a)return;const f=t.dataset.f,before=JSON.stringify({ob:a.ob,name:a.name});
    if(f==='name'||f==='code'){const v=t.value.trim();if(!v){t.value=a[f];return}a[f]=v}
    else if(f==='group'){a.group=t.value;a.type=G2T[t.value]}
    else if(f==='rate'){const v=parse(t.value);if(v===null)return;a.rate=v}
    else if(f==='ob'||f==='side'){const row=t.closest('tr'),v=parse(row.querySelector('[data-f=ob]').value);if(v===null){row.querySelector('[data-f=ob]').classList.add('bad');return}a.ob=row.querySelector('[data-f=side]').value==='cr'?-Math.abs(v):Math.abs(v);if(!a.ob)delete a.ob}
    bump();saveCOA();audit('Account changed',`${a.code} ${a.name} · ${f}${f==='ob'||f==='side'?': '+money(a.ob||0):''}`);void before;renderSetup();
  }
  if(t.dataset.hk){const h=H[t.dataset.hk].find(x=>x.id===t.dataset.hid);if(!h)return;const f=t.dataset.f;
    if(f==='name'){const n=t.value.trim();if(!n){t.value=h.name;return}h.name=n}
    if(f==='acc'){h.acc=t.value||'H'+h.id}
    if(f==='money'){h.money=t.value;h.on=t.value==='cash'?0:1}
    if(f==='drw'){h.drw=t.checked?1:0}
    if(f==='emp'){h.emp=t.checked?1:0}
    bump();saveHeads();audit('Head changed',`${h.name} · ${f}`);renderSetup();
  }
  if(t.dataset.pid){const ym=$('pvMonth').value||month,v=parse(t.value);if(v===null)return;const p={...(M[ym]?.prev||{})};if(t.value.trim()==='')delete p[t.dataset.pid];else p[t.dataset.pid]=v;M[ym]={...(M[ym]||{}),prev:p};write('months/'+ym,{prev:p})}
  if(t.id==='pvMonth')renderPrev();
});
$('naAdd').onclick=()=>{const n=$('naName').value.trim();if(!n)return;const g=$('naGroup').value,t=G2T[g];const base=GBASE[g]??1000;const codes=C.accounts.filter(a=>a.group===g).map(a=>+a.code||0);
  C.accounts.push({id:'a'+Date.now().toString(36),code:String(Math.max(base,...codes)+1),name:n,group:g,type:t});$('naName').value='';bump();saveCOA();audit('Account added',n);renderSetup()};
$('nhAdd').onclick=()=>{const n=$('nhName').value.trim();if(!n)return;const k=$('nhType').value,p=k==='income'?'i':'e';const ids=H[k].map(h=>+h.id.slice(1)||0);H[k].push({id:p+(Math.max(0,...ids)+1),name:n,on:0});$('nhName').value='';bump();saveHeads();audit('Head added',n);renderSetup()};



/* ---------- doctors ---------- */
function drHeads(){return H.income.filter(h=>isDrw(h))}
function renderDoctors(){
  const ER=drEarn(P.from,P.to),hs=drHeads();
  const ids=[...new Set([...Object.keys(ER),...Object.values(DR).filter(x=>!x.off).map(x=>x.id)])];
  const tot=r2(Object.values(ER).reduce((t,x)=>t+x.total,0));
  const rows=ids.map(id=>({id,e:ER[id]||{total:0,byHead:{},byDay:{},days:new Set()}})).sort((a,b)=>b.e.total-a.e.total||drName(a.id).localeCompare(drName(b.id)));
  $('drSub').textContent=`${hs.map(h=>h.name).join(' + ')||'Koi head doctor-wise nahi'} · ${perText()}`;
  $('drA').textContent=money(tot);$('drB').textContent=rows[0]?.e.total?drName(rows[0].id):'—';$('drC').textContent=rows.filter(r=>r.e.total).length;
  $('drT').tHead.innerHTML=`<tr><th class="l">Doctor</th>${hs.map(h=>`<th>${esc(h.name)}</th>`).join('')}<th>Total</th><th>Share</th><th>Days</th><th>Avg / day</th><th></th></tr>`;
  $('drT').tBodies[0].innerHTML=rows.map(r=>`<tr${r.e.total?'':' class="empty"'}><td class="l"><b>${esc(drName(r.id))}</b>${DR[r.id]?.spec?` <span class="hint">· ${esc(DR[r.id].spec)}</span>`:''}</td>${hs.map(h=>`<td>${r.e.byHead[h.id]?money(r.e.byHead[h.id]):''}</td>`).join('')}<td><b>${money(r.e.total)}</b></td><td>${tot?Math.round(r.e.total/tot*1000)/10+'%':''}</td><td>${r.e.days.size||''}</td><td>${r.e.days.size?money(r.e.total/r.e.days.size):''}</td><td><button data-drv="${esc(r.id)}">Detail</button></td></tr>`).join('')||`<tr><td colspan="${hs.length+6}" class="empty">Neeche doctors add karein.</td></tr>`;
  $('drT').tFoot.innerHTML=`<tr><td>Total</td>${hs.map(h=>`<td>${money(Object.values(ER).reduce((t,x)=>t+(x.byHead[h.id]||0),0))}</td>`).join('')}<td>${money(tot)}</td><td></td><td></td><td></td><td></td></tr>`;
  const cur=$('drSel').value||rows[0]?.id||'';
  $('drSel').innerHTML=rows.map(r=>r.id).map(id=>`<option value="${esc(id)}"${id===cur?' selected':''}>${esc(drName(id))}</option>`).join('');
  renderDrDetail();
  const ad=payOk()&&ready;
  $('drList').innerHTML=Object.values(DR).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<div class="stf" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto"><input data-dr="${esc(x.id)}" data-f="name" value="${esc(x.name)}" aria-label="Doctor name"${ad?'':' disabled'}><input data-dr="${esc(x.id)}" data-f="spec" value="${esc(x.spec||'')}" aria-label="Specialty"${ad?'':' disabled'}><button data-drhide="${esc(x.id)}"${ad?'':' disabled'}>${x.off?'Show':'Hide'}</button></div>`).join('')||'<p class="hint">Abhi koi doctor nahi.</p>';
  ['ndName','ndSpec','ndAdd'].forEach(i=>$(i).disabled=!ad);
}
function drDetail(id,from,to){
  const days=[];for(const[d,en]of Object.entries(E)){if(d<from||d>to)continue;for(const h of drHeads()){const v=+(en.dr?.[h.id]?.[id])||0;if(v)days.push({d,h:h.name,v})}}
  days.sort((a,b)=>a.d<b.d?-1:1);return days;
}
function renderDrDetail(){
  const id=$('drSel').value;if(!id){$('drDay').tBodies[0].innerHTML='';$('drMon').tBodies[0].innerHTML='';return}
  const rows=drDetail(id,P.from,P.to),t=r2(rows.reduce((a,x)=>a+x.v,0));
  $('drDH').textContent=drName(id);$('drDS').textContent=`${DR[id]?.spec?DR[id].spec+' · ':''}${perText()} · total ${money(t)}`;
  $('drDay').tBodies[0].innerHTML=rows.map(x=>`<tr><td>${esc(shortDate(x.d))}</td><td class="l">${esc(x.h)}</td><td>${money(x.v)}</td></tr>`).join('')||'<tr><td class="empty">Is period mein koi entry nahi.</td></tr>';
  $('drDay').tFoot.innerHTML=`<tr><td>Total</td><td></td><td>${money(t)}</td></tr>`;
  const y=P.to.slice(0,4);$('drMH').textContent='Month-wise · '+y;
  const m=Array(12).fill(0);drDetail(id,y+'-01-01',y+'-12-31').forEach(x=>m[+x.d.slice(5,7)-1]+=x.v);const mx=Math.max(1,...m);
  $('drMon').tBodies[0].innerHTML=m.map((v,i)=>`<tr><td>${MN[i].slice(0,3)}</td><td style="width:60%"><div style="height:12px;border-radius:0 4px 4px 0;background:var(--s1);width:${v/mx*100}%"></div></td><td>${v?money(v):''}</td></tr>`).join('')+`<tr class="tot"><td>Total</td><td></td><td>${money(m.reduce((a,b)=>a+b,0))}</td></tr>`;
}
function pdfDoctor(){
  if(!pdfReady())return;const id=$('drSel').value;if(!id)return;
  const rows=drDetail(id,P.from,P.to),t=r2(rows.reduce((a,x)=>a+x.v,0));
  const{doc,W,y}=pdfDoc('DOCTOR EARNINGS',`${shortDate(P.from)} - ${shortDate(P.to)}`);
  doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text(drName(id),40,y);doc.setFont('helvetica','normal');doc.setFontSize(10);if(DR[id]?.spec)doc.text(DR[id].spec,40,y+14);
  const byH={};rows.forEach(x=>byH[x.h]=(byH[x.h]||0)+x.v);
  let yy=tbl(doc,y+26,['Head','Amount (Rs)'],[...Object.entries(byH).map(([h,v])=>[h,pm(v)]),[{content:'Total',styles:{fontStyle:'bold'}},{content:pm(t),styles:{fontStyle:'bold'}}]],{columnStyles:{1:{halign:'right'}},tableWidth:300});
  yy=tbl(doc,yy,['Date','Head','Amount (Rs)'],rows.map(x=>[shortDate(x.d),x.h,pm(x.v)]),{columnStyles:{2:{halign:'right'}}});
  doc.setFontSize(10);doc.text(`Total: Rupees ${words(t)} only`,40,yy,{maxWidth:W-80});
  signs(doc,W,yy,['Prepared by','Doctor signature','Approved by']);savePdf(doc,`QMC Doctor ${drName(id)} ${P.from} to ${P.to}.pdf`);
}
function doctorSheets(wb){
  const ER=drEarn(P.from,P.to),hs=drHeads(),org=C.org||'QMC',per=`${shortDate(P.from)} to ${shortDate(P.to)}`;
  const ids=Object.keys(ER).sort((a,b)=>ER[b].total-ER[a].total);const tot=ids.reduce((t,i)=>t+ER[i].total,0);
  XLSX.utils.book_append_sheet(wb,tableSheet('Doctor Earnings',`${org} · ${per}`,['Doctor','Specialty',...hs.map(h=>h.name),'Total','Share %','Days','Avg / day'],[...ids.map(i=>{const e=ER[i];return[drName(i),DR[i]?.spec||'',...hs.map(h=>e.byHead[h.id]||''),e.total,tot?Math.round(e.total/tot*1000)/10:'',e.days.size,r2(e.total/e.days.size)]}),{kind:'tot',cells:['Total','',...hs.map(h=>ids.reduce((t,i)=>t+(ER[i].byHead[h.id]||0),0)),tot,'','','']}],[26,16,...hs.map(()=>16),14,10,8,12]),'Doctor Earnings');
  const det=[];ids.forEach(i=>{det.push({kind:'grp',cells:[drName(i),'','']});drDetail(i,P.from,P.to).forEach(x=>det.push([shortDate(x.d),x.h,x.v]));det.push({kind:'tot',cells:['Total','',ER[i].total]})});
  XLSX.utils.book_append_sheet(wb,tableSheet('Doctor Earnings – day-wise',`${org} · ${per}`,['Date','Head','Amount'],det,[16,26,14]),'Doctor Detail');
}
$('drSel').addEventListener('change',renderDrDetail);
$('drPdf').onclick=pdfDoctor;
$('drXls').onclick=()=>{if(!xlsReady())return;const wb=XLSX.utils.book_new();doctorSheets(wb);saveBook(wb,`QMC Doctor Earnings ${P.from} to ${P.to}.xlsx`)};
$('ndAdd').onclick=()=>{const n=$('ndName').value.trim();if(!n)return;const id='d'+Date.now().toString(36);const d={id,name:n,spec:$('ndSpec').value.trim()};DR[id]=d;write('doctors/'+id,d);audit('Doctor added',n);$('ndName').value='';$('ndSpec').value='';renderDoctors()};
$('drList').addEventListener('change',e=>{const t=e.target,x=DR[t.dataset.dr];if(!x)return;const v=t.value.trim();if(t.dataset.f==='name'&&!v){t.value=x.name;return}const n={...x,[t.dataset.f]:v};DR[x.id]=n;write('doctors/'+x.id,n);renderDoctors()});
document.addEventListener('click',e=>{const h=e.target.closest('[data-drhide]');if(h){const x=DR[h.dataset.drhide];if(x){const n={...x,off:x.off?0:1};if(!n.off)delete n.off;DR[x.id]=n;write('doctors/'+x.id,n);audit('Doctor '+(n.off?'hidden':'shown'),x.name);renderDoctors()}}const v=e.target.closest('[data-drv]');if(v){$('drSel').value=v.dataset.drv;renderDrDetail();$('drDH').scrollIntoView({behavior:'smooth'})}});

/* ---------- database file ---------- */
const loaded={};
const loadScript=u=>loaded[u]??=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=u;sc.onload=ok;sc.onerror=()=>{delete loaded[u];no(new Error('load'))};document.head.appendChild(sc)});
const SQLJS='https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js',JSZIPU='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
function dbTables(){
  const T={};const yes=b=>b?1:0;
  T.settings={cols:['key','value'],rows:[['hospital',C.org||''],['address',C.addr||''],['books_start',C.start||''],['exported_at',new Date().toISOString()],['app','QMC accounts']]};
  T.accounts={cols:['id','code','name','type','grp','opening_dr','opening_cr','dep_rate','hidden','bank_name','account_title','account_number','iban','branch','branch_code','account_type','notes'],rows:accounts().map(a=>{const ob=opening(a.id);return[a.id,a.code,a.name,a.type,a.group||'',ob>0?ob:0,ob<0?-ob:0,+a.rate||0,yes(a.off),a.bankName||'',a.title||'',a.number||'',a.iban||'',a.branch||'',a.branchCode||'',a.acType||'',a.notes||'']})};
  T.heads={cols:['id','no','type','name','posts_to_account','via_account','hidden'],rows:[...H.income.map((h,i)=>[h.id,headNo('i',i),'income',h.name,headAcc(h),headMoney(h),yes(h.off)]),...H.expense.map((h,i)=>[h.id,headNo('e',i),'expense',h.name,headAcc(h),headMoney(h),yes(h.off)])]};
  T.daily_entries={cols:['date','head_id','head_name','type','amount','debit_account','credit_account','day_closed'],rows:txns().filter(t=>t.type==='i'||t.type==='e').map(t=>[t.d,t.ref.split(':')[1],t.desc,t.type==='i'?'income':'expense',t.amt,acc(t.lines[0].a).name,acc(t.lines[1].a).name,yes(CL[t.d])])};
  const jvs=Object.values(J).sort((a,b)=>a.date<b.date?-1:1);
  T.journal_vouchers={cols:['id','no','date','narration','amount'],rows:jvs.map(j=>[j.id,j.no||'',j.date,j.narr||'',r2((j.lines||[]).reduce((t,l)=>t+(+l.dr||0),0))])};
  T.journal_lines={cols:['voucher_id','line','account_id','account_name','debit','credit'],rows:jvs.flatMap(j=>(j.lines||[]).map((l,i)=>[j.id,i+1,l.a,acc(l.a).name,+l.dr||0,+l.cr||0]))};
  T.day_closings={cols:['date','system_cash','counted','difference','posted','note','denominations'],rows:Object.values(CL).sort((a,b)=>a.date<b.date?-1:1).map(c=>[c.date,+c.system||0,+c.counted||0,+c.diff||0,yes(c.post),c.note||'',JSON.stringify(c.den||{})])};
  T.doctors={cols:['id','name','specialty','hidden'],rows:Object.values(DR).map(x=>[x.id,x.name,x.spec||'',yes(x.off)])};
  T.doctor_earnings={cols:['date','head_id','head_name','doctor_id','doctor_name','amount'],rows:Object.entries(E).sort().flatMap(([d,en])=>Object.entries(en.dr||{}).flatMap(([hid,br])=>Object.entries(br||{}).map(([did,v])=>[d,hid,headById('i',hid)?.name||'',did,drName(did),+v||0])))};
  T.staff={cols:['id','code','name','father_name','cnic','phone','address','designation','department','joining_date','left_date','status','basic_salary','ot_rate','loan_installment','security_monthly','security_target','opening_advance','opening_loan','opening_security','bank','notes','advance_due','loan_due','security_held'],rows:Object.values(ST).map(x=>{const b=staffBal(x.id);return[x.id,x.code||'',x.name,x.father||'',x.cnic||'',x.phone||'',x.addr||'',x.des||'',x.dept||'',x.join||'',x.left||'',x.status||'active',+x.salary||0,+x.otRate||0,+x.loanInst||0,+x.secMonthly||0,+x.secTarget||0,+x.openAdv||0,+x.openLoan||0,+x.openSec||0,x.bank||'',x.notes||'',b.adv,b.loan,b.sec]})};
  T.hr_letters={cols:['id','ref_no','type','date','employee_id','employee_name','issued_by'],rows:Object.values(HRD).map(r=>[r.id,r.no,hrTpl(r.type).n,r.date,r.staff||'',r.name||'',r.by||''])};
  T.staff_transactions={cols:['id','type','staff_id','staff_name','date','amount','via','note'],rows:Object.values(AV).map(v=>[v.id,SK_L[v.kind||'adv'],v.staff,staffName(v.staff),v.date,+v.amount||0,acc(v.via||'cash').name,v.note||''])};
  T.payroll={cols:['month','staff_id','staff_name','basic','paid_days','earned','extra_days','extra_amount','ot_hours','ot_amount','bonus','gross','loan','advance','security','fine','other','eobi','net_pay','posted','paid_via','loan_balance','advance_balance','security_balance'],rows:Object.keys(PR).sort().flatMap(ym=>{const c=prCalc(ym);return c.rows.map(r=>[ym,r.s.id,r.s.name,r.basic,r.paidDays,r.earned,r.extraDays,r.extraAmt,r.otHours,r.otAmt,r.bonus,r.gross,r.loan,r.adv,r.sec,r.fine,r.other,r.eobi,r.net,yes(PR[ym].posted),acc(PR[ym].via||'cash').name,r.after.loan,r.after.adv,r.after.sec])})};
  T.attendance={cols:['month','staff_id','staff_name','day','code','meaning'],rows:Object.keys(PR).sort().flatMap(ym=>Object.entries(PR[ym].att||{}).flatMap(([sid,a])=>[...a].map((ch,i)=>ch==='-'?null:[ym,sid,staffName(sid),i+1,ch,ATT_L[ch]||'']).filter(Boolean)))};
  T.previous_month_detail={cols:['month','head_id','amount'],rows:Object.entries(M).flatMap(([ym,m])=>Object.entries(m.prev||{}).map(([id,v])=>[ym,id,+v||0]))};
  T.ledger={cols:['date','source','voucher','account_code','account_name','description','debit','credit'],rows:postings().map(p=>[p.d,TYPE_L[p.src]||p.src,p.no||'',acc(p.a).code,acc(p.a).name,p.t||'',p.dr||0,p.cr||0])};
  T.audit_log={cols:['time','date','user_id','action','detail'],rows:Object.values(AU).flatMap(d=>(d.ev||[]).map(e=>[new Date(e.t).toISOString(),d.d,e.u||'',e.a,e.x]))};
  T.vouchers={cols:['id','no','type','date','party','narration','from_account','to_account','amount','cheque_no','cheque_date'],rows:Object.values(J).filter(j=>j.vt).sort((a,b)=>a.date<b.date?-1:1).map(j=>[j.id,j.no||'',j.vt,j.date,j.party||'',j.narr||'',j.from?acc(j.from).name:'',j.to?acc(j.to).name:'',r2((j.lines||[]).reduce((t,l)=>t+(+l.dr||0),0)),j.chq||'',j.chqDate||''])};
  T.cheques={cols:['id','type','cheque_no','date','bank_account','party','amount','status','cleared_on','voucher_id','note'],rows:BK.chq.list.map(x=>[x.id,x.type,x.no,x.date,acc(x.bank).name,x.party||'',+x.amount||0,x.status,x.clearedOn||'',x.vch||'',x.note||''])};
  T.budgets={cols:['year','head_key','head_name','monthly_budget'],rows:Object.entries(BK.bud).flatMap(([y,m])=>Object.entries(m||{}).map(([k,v])=>{const[kk,id]=k.split(':');return[y,k,headById(kk,id)?.name||'',+v||0]}))};
  return T;
}
const backupJSON=()=>({app:'QMC accounts',version:1,exported:new Date().toISOString(),H,C,E,M,J,CL,ST,PR,AV,AU,DR,BK,HRD});
async function dbDownload(){
  const msg=t=>{$('dbMsg').textContent=t};
  if(!xlsReady())return;
  try{msg('Database bana raha hoon… (pehli dafa thora waqt lagta hai)');await Promise.all([loadScript(SQLJS),loadScript(JSZIPU)])}catch(e){msg('Database library load nahi hui — internet check karke dobara try karein.');return}
  for(const d of [...dirty])await flush(d);
  const SQL=await window.initSqlJs();const sdb=new SQL.Database();const T=dbTables();
  const num=new Set(['opening_dr','opening_cr','dep_rate','amount','debit','credit','system_cash','counted','difference','basic_salary','basic','absent_days','absent_cut','overtime','bonus','advance_cut','other_cut','net_pay']);
  const intc=new Set(['no','hidden','posted','day_closed','line']);
  sdb.run('BEGIN');
  for(const[name,t]of Object.entries(T)){
    sdb.run(`CREATE TABLE ${name} (${t.cols.map(c=>`"${c}" ${num.has(c)?'REAL':intc.has(c)?'INTEGER':'TEXT'}`).join(', ')})`);
    const st=sdb.prepare(`INSERT INTO ${name} VALUES (${t.cols.map(()=>'?').join(',')})`);
    t.rows.forEach(r=>st.run(r.map(v=>v===undefined||v===null?null:v)));st.free();
  }
  sdb.run(`CREATE VIEW trial_balance AS SELECT account_code, account_name, ROUND(SUM(debit),2) AS debit, ROUND(SUM(credit),2) AS credit, ROUND(SUM(debit)-SUM(credit),2) AS balance FROM ledger GROUP BY account_code, account_name ORDER BY account_code`);
  sdb.run(`CREATE VIEW monthly_income_expense AS SELECT substr(date,1,7) AS month, type, ROUND(SUM(amount),2) AS total FROM daily_entries GROUP BY month, type ORDER BY month`);
  sdb.run(`CREATE VIEW doctor_totals AS SELECT doctor_name, ROUND(SUM(amount),2) AS total, COUNT(DISTINCT date) AS days FROM doctor_earnings GROUP BY doctor_name ORDER BY total DESC`);
  sdb.run('COMMIT');
  const bin=sdb.export();sdb.close();
  const wb=XLSX.utils.book_new();
  for(const[name,t]of Object.entries(T))XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([t.cols,...t.rows]),name.slice(0,31));
  const xl=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  const stamp=todayISO();
  const readmeEN=`QMC accounts - database backup (${stamp})
${C.org||''}

Files
- QMC_database.sqlite : the complete record in one SQLite database (${Object.keys(T).length} tables + 3 views).
    To open it use "DB Browser for SQLite" (free) or any SQLite tool.
- QMC_database_for_Access.xlsx : one sheet per table.
    MS Access: External Data > New Data Source > From File > Excel > choose this file >
    "Import the source data into a new table" > for each sheet tick "First row contains column headings".
    (Access cannot open an SQLite file directly; it can be "linked" through an ODBC driver.)
- qmc_backup.json : to restore into QMC accounts (Setup > Restore from backup).
    The whole zip file can also be used for restore.

Tables: ${Object.entries(T).map(([n,t])=>`${n} (${t.rows.length})`).join(', ')}
`;
  const readme=`QMC accounts - database backup (${stamp})
${C.org||''}

Files
- QMC_database.sqlite : poora record ek SQLite database mein (${Object.keys(T).length} tables + 3 views).
    Kholne ke liye: "DB Browser for SQLite" (free) ya koi bhi SQLite tool.
- QMC_database_for_Access.xlsx : har table ek sheet mein.
    MS Access: External Data > New Data Source > From File > Excel > ye file chunein >
    "Import the source data into a new table" > har sheet ke liye "First row contains column headings".
    (Access SQLite file ko seedha nahi kholta; ODBC driver se "link" kiya ja sakta hai.)
- qmc_backup.json : QMC accounts mein wapas restore karne ke liye (Setup > Restore from backup).
    Ye poori zip file bhi restore ke liye chal jati hai.

Tables: ${Object.entries(T).map(([n,t])=>`${n} (${t.rows.length})`).join(', ')}
`;
  const zip=new JSZip();zip.file('QMC_database.sqlite',bin);zip.file('QMC_database_for_Access.xlsx',xl);zip.file('qmc_backup.json',JSON.stringify(backupJSON()));zip.file('README.txt',window.__lang?.()!=='ur'?readmeEN:readme);
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
  audit('Database downloaded',`${Object.values(T).reduce((t,x)=>t+x.rows.length,0)} rows`);
  msg(`Tayyar: ${Object.entries(T).filter(([,t])=>t.rows.length).map(([n,t])=>`${n.replace(/_/g,' ')} ${t.rows.length}`).join(' · ')}`);
  const dl=window.claude?await window.claude.use('downloads'):null;
  const name=`QMC Database ${stamp}.zip`;
  if(dl){try{await dl.save({filename:name,data:blob});status('Database saved')}catch(e){msg(e?.code==='declined'?'Download cancelled':e?.code==='host_unavailable'?'Is app mein download nahi — browser mein kholein':'Download not available here')}return}
  if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
}
let pendingRestore=null;
async function dbPick(f){
  const msg=t=>{$('dbMsg').textContent=t};pendingRestore=null;$('dbConfirm').hidden=true;
  if(!f)return;
  try{
    let text;
    if(/\.zip$/i.test(f.name)){await loadScript(JSZIPU);const z=await JSZip.loadAsync(f);const j=z.file('qmc_backup.json');if(!j)throw new Error('no json');text=await j.async('string')}
    else text=await f.text();
    const o=JSON.parse(text);if(o.app!=='QMC accounts'||!o.E||!o.C)throw new Error('bad');
    pendingRestore=o;
    msg(`Backup ${String(o.exported).slice(0,10)}: ${Object.keys(o.E).length} din ki entries, ${Object.keys(o.J||{}).length} vouchers, ${Object.keys(o.ST||{}).length} staff, ${Object.keys(o.CL||{}).length} day closings. Restore karne se is waqt ka saara data is backup se badal jayega.`);
    $('dbConfirm').hidden=false;
  }catch(e){msg('Ye QMC accounts ka backup file nahi lagta.')}
}
async function dbRestore(){
  const o=pendingRestore;if(!o||!role.admin)return;$('dbConfirm').hidden=true;
  const msg=t=>{$('dbMsg').textContent=t};
  const cols=[['doctors',DR,o.DR||{},(k,v)=>v],['entries',E,o.E,(k,v)=>({date:k,i:v.i||{},e:v.e||{},dr:v.dr||{},t:Date.now()})],['months',M,o.M||{},(k,v)=>({prev:v.prev||{}})],['jv',J,o.J||{},(k,v)=>v],['close',CL,o.CL||{},(k,v)=>v],['staff',ST,o.ST||{},(k,v)=>v],['payroll',PR,o.PR||{},(k,v)=>v],['adv',AV,o.AV||{},(k,v)=>v],['hr',HRD,o.HRD||{},(k,v)=>v]];
  const ops=[['config/heads',{income:o.H.income,expense:o.H.expense}],['config/coa',{accounts:o.C.accounts,start:o.C.start||'',org:o.C.org||'',addr:o.C.addr||'',payRules:o.C.payRules||{},surgeries:o.C.surgeries||[]}]];
  if(o.BK)ops.push(['books/cheques',normBK(o.BK).chq],['books/recon',normBK(o.BK).rec],['config/budget',o.BK.bud||{}]);
  for(const[c,cur,nw,f]of cols){for(const k of Object.keys(cur))if(!(k in nw))ops.push([c+'/'+k,null]);for(const[k,v]of Object.entries(nw))ops.push([c+'/'+k,f(k,v)])}
  if(local){H=o.H;C={...defCOA(),...o.C};E=o.E;DR=o.DR||{};M=o.M||{};J=o.J||{};CL=o.CL||{};ST=o.ST||{};PR=o.PR||{};AV=o.AV||{};if(o.BK)BK=normBK(o.BK);lsSave();bump();audit('Database restored',`backup ${String(o.exported).slice(0,10)}`);msg('Restore mukammal.');renderAll();return}
  let n=0,bad=0;
  for(const[p,d]of ops){try{await write(p,d)}catch(e){bad++}n++;if(n%10===0)msg(`Restore ho raha hai… ${n}/${ops.length}`)}
  audit('Database restored',`backup ${String(o.exported).slice(0,10)} · ${ops.length} records`);
  msg(bad?`Restore hua lekin ${bad} records save nahi hue — dobara try karein.`:`Restore mukammal: ${ops.length} records.`);pendingRestore=null;$('dbFile').value='';
}
$('dbDown').onclick=dbDownload;
$('dbFile').addEventListener('change',e=>dbPick(e.target.files[0]));
$('dbDo').onclick=dbRestore;$('dbNo').onclick=()=>{pendingRestore=null;$('dbConfirm').hidden=true;$('dbMsg').textContent='';$('dbFile').value=''};


/* ---------- GUI: menu, toasts, text size, command palette ---------- */
function toast(msg,kind){const t=document.createElement('div');t.textContent=msg;if(kind)t.className=kind;$('toasts').appendChild(t);setTimeout(()=>t.remove(),kind==='bad'?6000:2600)}
{
  const st=$('status');const quiet=/^(Saving…|All changes saved|Loading…|Saved in this browser|Still connecting)/;
  new MutationObserver(()=>{const t=st.textContent;if(!t||quiet.test(t))return;toast(t,/nahi|not|Could|full|ijazat|band hai|cancel/i.test(t)?'bad':/saved|Saved|Posted/i.test(t)?'good':'')}).observe(st,{childList:true,characterData:true,subtree:true});
}
/*brand*/
let BRAND={logo:'',w:0,h:0};
function applyBrand(){
  const u=BRAND.logo,mk=(host)=>{if(!host)return;host.textContent='';if(u){const im=new Image();im.alt='';im.src=u;host.appendChild(im)}else{const i=document.createElement('i');i.textContent='Q';host.appendChild(i)}};
  mk($('gLogo'));mk($('logoPrev'));
  document.querySelectorAll('.brand').forEach(b=>{let im=b.querySelector('img.bimg');const i=b.querySelector('i');
    if(u){if(!im){im=new Image();im.className='bimg';im.alt='';b.prepend(im)}im.src=u;im.hidden=false;if(i)i.hidden=true}else{if(im)im.hidden=true;if(i)i.hidden=false}});
  const d=$('logoDel');if(d)d.hidden=!u;
}
function setBrand(b){BRAND={logo:b&&b.logo||'',w:b&&b.w||0,h:b&&b.h||0};try{if(BRAND.logo)localStorage.setItem('qmc-logo',JSON.stringify(BRAND));else localStorage.removeItem('qmc-logo')}catch(e){}applyBrand()}
try{const c=JSON.parse(localStorage.getItem('qmc-logo')||'null');if(c&&c.logo)setBrand(c);else applyBrand()}catch(e){}
$('logoPick').onclick=()=>$('logoFile').click();
$('logoFile').onchange=async()=>{const f=$('logoFile').files[0];$('logoFile').value='';const m=t=>{$('logoMsg').textContent=t};if(!f)return;
  if(!/^image\//.test(f.type))return m('Sirf image file (PNG, JPG, SVG) chunein.');if(f.size>5e6)return m('Image bohat bari hai (5 MB se kam).');
  const url=URL.createObjectURL(f);
  try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
    const nw=img.naturalWidth||256,nh=img.naturalHeight||256,s=Math.min(1,360/Math.max(nw,nh)),w=Math.max(1,Math.round(nw*s)),h=Math.max(1,Math.round(nh*s));
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);let data=c.toDataURL('image/png');
    if(data.length>350000){const c2=document.createElement('canvas');c2.width=w;c2.height=h;const x=c2.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);data=c2.toDataURL('image/jpeg',.88)}
    if(data.length>600000)return m('Image bohat bhari hai — chhoti image chunein.');
    setBrand({logo:data,w,h});await write('config/brand',{logo:data,w,h});audit('Logo changed','');m('Logo saved.')}
  catch(e){m('Logo save nahi hua.')}finally{URL.revokeObjectURL(url)}};
$('logoDel').onclick=async()=>{setBrand(null);try{await write('config/brand',null);audit('Logo removed','')}catch(e){}$('logoMsg').textContent='Logo hat gaya.'};
/*stabs-js*/
{
const STD={gen:'Hospital details, logo and database backup.',usr:'Staff logins, roles, your own password and login history.',acc:'Chart of accounts, opening balances, daily heads and previous-month detail.'};
const sv=$('v-setup');
if(sv&&!sv.dataset.tabInit){
  sv.dataset.tabInit='1';
  sv.querySelectorAll('.box').forEach(b=>{
    const g=['logoBox','dbBox'].includes(b.id)||b.querySelector('#orgName');
    const u=['uBox','usersBox','myBox','myBox2'].includes(b.id);
    b.dataset.st=g?'gen':u?'usr':'acc';
  });
  const setTab=t=>{
    if(!STD[t])t='gen';
    sv.dataset.tab=t;try{sessionStorage.setItem('qmc-stab',t)}catch(e){}
    sv.querySelectorAll('#stabs [data-st]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.st===t)));
    const d=$('stabsD');if(d)d.textContent=STD[t];
    if(window.__i18nRefresh)try{window.__i18nRefresh(d)}catch(e){}
  };
  window.setSetupTab=setTab;
  let t0='gen';try{t0=sessionStorage.getItem('qmc-stab')||'gen'}catch(e){}
  setTab(t0);
  $('stabs').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(b)setTab(b.dataset.st)});
  document.addEventListener('click',e=>{
    const a=e.target.closest&&e.target.closest('a[href="#setup"]');
    if(a&&!a.closest('nav,.bnav,.side,.sidebar,.topbar,#userMenu'))setTab('acc');
  },true);
}
}
/*ds-shell*/
function shellInit(){
  const st=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const nav=document.querySelector('header nav');if(!nav)return;
  let g=null,collapsed=[];try{collapsed=JSON.parse(st('qmc-gc','[]'))}catch(e){}
  [...nav.children].forEach(el=>{
    if(el.classList.contains('ng')){g=el;el.dataset.k=el.textContent.trim().toLowerCase().replace(/\W+/g,'');el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-expanded',collapsed.includes(el.dataset.k)?'false':'true')}
    else if(el.tagName==='A'&&g){el.dataset.g=g.dataset.k;if(collapsed.includes(g.dataset.k))el.classList.add('gc')}
  });
  const tog=h=>{const k=h.dataset.k,open=h.getAttribute('aria-expanded')==='false';h.setAttribute('aria-expanded',open);nav.querySelectorAll('a[data-g="'+k+'"]').forEach(a=>a.classList.toggle('gc',!open));
    const c=[...nav.querySelectorAll('.ng[aria-expanded=false]')].map(x=>x.dataset.k);sv('qmc-gc',JSON.stringify(c))};
  nav.addEventListener('click',e=>{const h=e.target.closest('.ng');if(h)tog(h)});
  nav.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('.ng');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tog(h)}});
  const sb=$('sbToggle'),setSb=o=>{document.body.classList.toggle('sbc',o);sb.setAttribute('aria-pressed',o);sv('qmc-sb',o?'1':'0')};
  sb.onclick=()=>setSb(!document.body.classList.contains('sbc'));if(st('qmc-sb','0')==='1')setSb(true);
  const TH=['auto','light','dark'],thApply=m=>{if(m==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=m;
    const b=$('thBtn');b.dataset.m=m;b.title='Theme: '+m[0].toUpperCase()+m.slice(1);b.setAttribute('aria-label',b.title)};
  thApply(st('qmc-theme','auto'));$('thBtn').onclick=()=>{const m=TH[(TH.indexOf($('thBtn').dataset.m)+1)%3];sv('qmc-theme',m);thApply(m)};
  const dds=[...document.querySelectorAll('.tb-dd')],closeDd=ex=>dds.forEach(d=>{if(d!==ex){d.querySelector('.tb-p').hidden=true;d.querySelector('[aria-haspopup]').setAttribute('aria-expanded','false')}});
  dds.forEach(d=>{const b=d.querySelector('[aria-haspopup]'),p=d.querySelector('.tb-p');b.onclick=e=>{e.stopPropagation();closeDd(d);p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden);if(!p.hidden){const f=p.querySelector('a,button');f&&f.focus()}};
    p.addEventListener('keydown',e=>{const it=[...p.querySelectorAll('a,button')],i=it.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();it[(i+1)%it.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();it[(i-1+it.length)%it.length].focus()}});
    p.addEventListener('click',()=>{p.hidden=true;b.setAttribute('aria-expanded','false')})});
  document.addEventListener('click',()=>closeDd());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=dds.find(d=>!d.querySelector('.tb-p').hidden);if(o){closeDd();o.querySelector('[aria-haspopup]').focus()}}});
  document.querySelectorAll('.tb-lang button').forEach(b=>b.onclick=()=>{const o=document.querySelector('.langgrp .langbtn[data-l="'+b.dataset.tl+'"]');o&&o.click();setTimeout(shellUpdate,120)});
  $('tbFd').onclick=()=>$('fszDn').click();$('tbFu').onclick=()=>$('fszUp').click();setTimeout(shellUpdate,600);
  document.querySelectorAll('.langbtn').forEach(b=>b.addEventListener('click',()=>setTimeout(shellUpdate,80)));
  {const mo=new MutationObserver(()=>shellUpdate());['me','roleTag'].forEach(i=>{const x=$(i);x&&mo.observe(x,{childList:true,characterData:true,subtree:true})});mo.observe(document.body,{attributes:true,attributeFilter:['class']})}
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.langbtn'))setTimeout(shellUpdate,80)});
}
function shellUpdate(){
  try{
    const vw=(()=>{try{return isViewer()}catch(e){return false}})(),nav=document.querySelector('header nav');if(!nav||!$('crumbs'))return;
    nav.querySelectorAll('a').forEach(a=>{const s=a.querySelector('span');if(s)a.title=s.textContent});
    const a=nav.querySelector('a[href="#'+view+'"]'),h=a&&nav.querySelector('.ng[data-k="'+a.dataset.g+'"]');
    if(h&&h.getAttribute('aria-expanded')==='false'){h.click()}
    const parts=['QMC'];if(a&&view!=='home'&&h)parts.push(h.textContent.trim());if(a)parts.push(a.querySelector('span').textContent.trim());
    $('crumbs').innerHTML=parts.map(x=>`<span>${esc(x)}</span>`).join('');
    document.querySelectorAll('.tb-lang button').forEach(b=>{const o=document.querySelector('.langgrp .langbtn[data-l="'+b.dataset.tl+'"]');b.classList.toggle('on',!!(o&&o.classList.contains('on')))});
    try{$('logoBox').hidden=!role.admin}catch(e){}
    $('qaWrap').hidden=vw;$('ntWrap').hidden=vw;
    const nm=($('me').textContent||'').trim();$('umName').textContent=nm||'—';$('umIni').textContent=(nm[0]||'?').toUpperCase();$('umRole').textContent=($('roleTag').textContent||'').trim();
    shellNotify();
  }catch(e){}
}
function shellNotify(){
  try{
    const t=todayISO(),it=[];
    const open=Object.keys(E).filter(d=>d<t&&d>=addDays(t,-45)&&!CL[d]);
    if(open.length)it.push(['warn','#home',open.length,'pichle din band nahi hue','Dashboard se din band karein']);
    const tb=trial();if(r2(tb.dr-tb.cr))it.push(['bad','#setup','','Opening balances barabar nahi','Setup mein check karein']);
    const pend=(BK.chq&&BK.chq.list||[]).filter(x=>x.status==='pending'),od=pend.filter(x=>x.date<t);
    if(od.length)it.push(['bad','#banking',od.length,'cheque ki tareekh guzar chuki hai','Banking mein dekhein']);
    else if(pend.length)it.push(['info','#banking',pend.length,'cheque abhi pending hain','Banking mein dekhein']);
    if(!E[t])it.push(['info','#entry','','Aaj ki entry abhi nahi hui','Daily entry kholein']);
    const n=it.length,b=$('ntCount');b.hidden=!n;b.textContent=n;
    $('ntList').innerHTML=n?it.map(([k,h,c,x,s])=>`<a href="${h}" class="nt-i ${k}"><b>${c!==''?`<span>${c}</span> `:''}<span>${esc(x)}</span></b><small>${esc(s)}</small></a>`).join(''):`<div class="es"><b>Sab theek hai</b><span>Koi pending kaam nahi.</span></div>`;
  }catch(e){}
}
const hdr=$('hdr');
const setMenu=o=>{hdr.classList.toggle('open',o);$('menuBtn').setAttribute('aria-expanded',o)};shellInit();
$('menuBtn').onclick=()=>setMenu(!hdr.classList.contains('open'));$('moreBtn').onclick=()=>setMenu(true);
$('side').addEventListener('click',e=>{if(e.target===$('side')||e.target.closest('nav a'))setMenu(false)});
addEventListener('hashchange',()=>{setMenu(false);document.querySelectorAll('.bnav a').forEach(a=>{if(a.getAttribute('href')==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})});
let fsz=1;try{fsz=+localStorage.getItem('qmc-fsz')||1}catch(e){}
const autoZ=()=>{const w=innerWidth,h=innerHeight;if(w<1000)return 1;return Math.round(Math.min(1.5,Math.max(.85,Math.min(w/1440,h/800)))*20)/20};
const applyFsz=()=>{const z=r2(autoZ()*fsz);document.body.style.zoom=z===1?'':String(z);document.documentElement.style.setProperty('--z',z);try{localStorage.setItem('qmc-fsz',fsz)}catch(e){}};applyFsz();
{let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(applyFsz,120)})}
$('fszUp').onclick=()=>{fsz=Math.min(1.4,r2(fsz+0.1));applyFsz()};$('fszDn').onclick=()=>{fsz=Math.max(0.8,r2(fsz-0.1));applyFsz()};
document.addEventListener('click',e=>{const q=e.target.closest('[data-qa]');if(!q)return;const a=q.dataset.qa;
  if(a==='entry'){location.hash='entry';setDate(todayISO());setTimeout(()=>$('headQ').focus(),50)}
  if(a==='jv'){location.hash='journal';jvNew()}
  if(a==='close'){location.hash='entry';setDate(todayISO());setTimeout(()=>{if(!isLocked(todayISO()))openClose()},50)}
  if(a==='find')cmdOpen()});
const CMD_ICO={view:'M5 12h14M13 6l6 6-6 6',head:'M12 5v14M5 12h14',acc:'M4 5h16M4 10h16M4 15h10',doc:'M9 3v5a3 3 0 0 0 6 0V3',date:'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4',act:'M13 2L4 14h7l-1 8 9-12h-7z'};
const svgI=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const CMD_VIEWS=[['home','Dashboard'],['rephub','Reports centre: sab reports'],['vouchers','Payment & receipt voucher'],['banking','Banking: reconciliation & cheques'],['analysis','Books & analysis: cash book, day book, ratios, budget'],['entry','Daily entry'],['journal','Journal voucher'],['payroll','Payroll'],['hr','HR & letters: offer, joining, resignation, termination, warning, reports'],['doctors','Doctors'],['ledger','Ledger'],['trial','Trial balance'],['pnl','Profit & loss'],['balance','Balance sheet'],['reports','Cash flow & comparison'],['search','Search transactions'],['assets','Fixed assets'],['activity','Activity log'],['setup','Setup']];
function cmdDate(q){
  const t=todayISO();q=q.trim().toLowerCase();
  if(/^(today|aaj)$/.test(q))return t;if(/^(yesterday|kal)$/.test(q))return addDays(t,-1);
  let m=q.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  m=q.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/);if(m){const y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):t.slice(0,4);if(+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31)return `${y}-${pad(m[2])}-${pad(m[1])}`}
  m=q.match(/^(\d{1,2})\s*([a-z]{3,})(?:\s*(\d{4}))?$/);if(m){const mi=MN.findIndex(x=>x.toLowerCase().startsWith(m[2].slice(0,3)));if(mi>=0)return `${m[3]||t.slice(0,4)}-${pad(mi+1)}-${pad(m[1])}`}
  return null;
}
let cmdItems=[],cmdIx=0;
function cmdBuild(q){
  const s=q.trim().toLowerCase(),w=s.split(/\s+/).filter(Boolean),hit=t=>w.every(x=>t.toLowerCase().includes(x));const out=[];
  const d=cmdDate(s);if(d)out.push({g:'Date',k:'date',t:'Open '+longDate(d),sub:'Daily entry',run:()=>{location.hash='entry';setDate(d)}});
  CMD_VIEWS.forEach(([v,n])=>{if(!okV(v))return;if(!s||hit(n))out.push({g:'Pages',k:'view',t:n,run:()=>{location.hash=v}})});
  const acts=[['Naya payment voucher',()=>{location.hash='vouchers';vNew('pay')}],['Naya receipt voucher',()=>{location.hash='vouchers';vNew('rcv')}],['Naya bank payment voucher',()=>{location.hash='vouchers';vNew('bpv')}],['Naya bank receipt voucher',()=>{location.hash='vouchers';vNew('brv')}],['Bank reconciliation',()=>{location.hash='banking';bkTab='rec';renderBanking(1)}],['Cheque register',()=>{location.hash='banking';bkTab='chq';renderBanking(1)}],['Budget vs actual',()=>{location.hash='analysis';anTab='budget';renderAnalysis(1)}],['Logout (data safe)',()=>document.querySelector('[data-logout]').click()],['Nayi entry (aaj)',()=>{location.hash='entry';setDate(todayISO());setTimeout(()=>$('headQ').focus(),50)}],['Naya journal voucher',()=>{location.hash='journal';jvNew()}],['Aaj ka din band karein',()=>{location.hash='entry';setDate(todayISO());setTimeout(()=>{if(!isLocked(todayISO()))openClose()},50)}],['Day voucher PDF (aaj)',()=>pdfDay(todayISO())],['Monthly closing Excel',()=>$('xlsMonth').click()],['Accounts Excel',()=>$('xlsAcc').click()],['Database download',()=>$('dbDown')?.click()]];
  if(!restricted())acts.forEach(([n,f])=>{if(!s||hit(n))out.push({g:'Actions',k:'act',t:n,run:f})});
  if(s&&!restricted()){
    [...H.income.map((h,i)=>['i',h,i]),...H.expense.map((h,i)=>['e',h,i])].forEach(([k,h,i])=>{if(h.off)return;const no=headNo(k,i);if(hit(h.name)||String(no)===s)out.push({g:'Heads (aaj ki entry)',k:'head',t:`${no} · ${h.name}`,sub:k==='i'?'Income':'Expense',run:()=>{location.hash='entry';setDate(todayISO());setTimeout(()=>{setSel(k+':'+h.id);if($('drPanel')?.hidden!==false){$('amt').focus()}},60)}})});
    accounts().forEach(a=>{if(!a.off&&(hit(a.name)||a.code===s))out.push({g:'Accounts (ledger)',k:'acc',t:`${a.code} · ${a.name}`,sub:TL[a.type],run:()=>{location.hash='ledger';setTimeout(()=>{$('ledAcc').innerHTML=accOptions(a.id);$('ledAcc').value=a.id;renderLedger()},50)}})});
    Object.values(typeof DR==='object'?DR:{}).forEach(x=>{if(hit(x.name))out.push({g:'Doctors',k:'doc',t:x.name,sub:x.spec||'',run:()=>{location.hash='doctors';setTimeout(()=>{$('drSel').value=x.id;renderDrDetail()},60)}})});
    Object.values(J).forEach(j=>{if(hit((j.no||'')+' '+(j.narr||'')))out.push({g:'Vouchers',k:'act',t:`${j.no||'JV'} · ${j.narr||''}`,sub:shortDate(j.date),run:()=>{location.hash='journal';setTimeout(()=>document.querySelector(`[data-jed="${CSS.escape(j.id)}"]`)?.click(),80)}})});
  }
  return out.slice(0,60);
}
function cmdDraw(){
  const q=$('cmdQ').value;cmdItems=cmdBuild(q);cmdIx=Math.min(cmdIx,Math.max(0,cmdItems.length-1));let g='',h='';
  cmdItems.forEach((x,i)=>{if(x.g!==g){g=x.g;h+=`<li class="gh" role="presentation">${esc(g)}</li>`}h+=`<li role="option" id="cm${i}" data-ci="${i}" aria-selected="${i===cmdIx}">${svgI(CMD_ICO[x.k])}<span>${esc(x.t)}</span><small>${esc(x.sub||'')}</small></li>`});
  $('cmdL').innerHTML=h||'<li class="gh">Kuch nahi mila</li>';$('cm'+cmdIx)?.scrollIntoView({block:'nearest'});
}
function cmdOpen(){$('cmd').hidden=false;$('cmdQ').value='';cmdIx=0;cmdDraw();$('cmdQ').focus()}
function cmdClose(){$('cmd').hidden=true}
function cmdRun(i){const x=cmdItems[i];if(!x)return;cmdClose();x.run()}
document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=cmdOpen);
$('cmdQ').addEventListener('input',()=>{cmdIx=0;cmdDraw()});
$('cmdQ').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cmdIx=Math.max(0,Math.min(cmdItems.length-1,cmdIx+(e.key==='ArrowDown'?1:-1)));cmdDraw()}else if(e.key==='Enter'){e.preventDefault();cmdRun(cmdIx)}else if(e.key==='Escape'){cmdClose()}});
$('cmdL').addEventListener('mousedown',e=>{const li=e.target.closest('[data-ci]');if(li){e.preventDefault();cmdRun(+li.dataset.ci)}});
$('cmd').addEventListener('mousedown',e=>{if(e.target.id==='cmd')cmdClose()});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('cmd').hidden?cmdOpen():cmdClose()}},true);

/* ---------- account details (banks) ---------- */
const maskNo=n=>{const d=String(n||'').replace(/\s/g,'');return d.length>4?'••••'+d.slice(-4):d};
const bankLine=a=>[a.bankName,a.title,a.number&&('A/C '+a.number),a.iban&&('IBAN '+a.iban),a.branch&&(a.branch+(a.branchCode?' ('+a.branchCode+')':''))].filter(Boolean).join(' · ');
let accEdit=null;
const GBASE={'Cash & bank':1000,'Receivables':1100,'Fixed assets':1200,'Other assets':1300,'Inventory & stores':1400,'Prepayments & deposits':1500,'Payables':2000,'Accrued & statutory':2050,'Loans':2100,'Other liabilities':2200,'Capital':3000,'Patient services income':4100,'Diagnostics income':4200,'Pharmacy & other sales':4300,'Other income':4900,'Cost of services':5100,'Staff cost':5200,'Operating expenses':5300,'Other expenses':5900};
function openAcc(id,preset){
  accEdit=id||null;const a=id?C.accounts.find(x=>x.id===id):{group:'Cash & bank',kind:'bank',...(preset||{})};if(!a)return;
  const f=$('accF'),grpOpts=s=>Object.entries(GROUPS).map(([t,gs])=>`<optgroup label="${TL[t]}">${gs.map(g=>`<option${g===s?' selected':''}>${g}</option>`).join('')}</optgroup>`).join('');
  $('accGroup').innerHTML=grpOpts(a.group);$('accGroup').disabled=!!id&&SYS_ACC.includes(id);
  $('accTitle').textContent=id?'Edit · '+a.name:'Naya bank / wallet account';$('accMsg').textContent='';
  for(const el of f.elements){if(!el.name||el.name==='group')continue;
    if(el.name==='ob'){const v=+a.ob||0;el.value=v?Math.abs(v).toLocaleString('en-US'):''}
    else if(el.name==='side'){el.value=(+a.ob||0)<0||(!(+a.ob)&&crNormal({type:G2T[a.group]}))?'cr':'dr'}
    else if(el.name==='status'){el.value=a.off?'off':'active';el.disabled=!!id&&SYS_ACC.includes(id)}
    else el.value=a[el.name]??''}
  accToggle();$('accDlg').hidden=false;f.elements.name.focus();
}
function accToggle(){const g=$('accGroup').value;$('bankFields').hidden=g!=='Cash & bank';$('accRateL').hidden=g!=='Fixed assets'}
function saveAcc(e){
  e.preventDefault();const f=$('accF'),v=n=>f.elements[n].value.trim(),m=t=>{$('accMsg').textContent=t};
  if(!role.admin)return m('Sirf owner/admin accounts badal sakte hain.');
  const name=v('name');if(!name)return m('Account ka naam likhein.');
  const group=$('accGroup').value,type=G2T[group];
  const ob=parse(v('ob'));if(ob===null)return m('Opening amount sahi likhein.');
  const rate=parse(v('rate'));if(rate===null)return m('Depreciation % sahi likhein.');
  const iban=v('iban').replace(/\s+/g,'').toUpperCase();
  if(iban&&!/^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(iban))return m('IBAN ghalat lagta hai — Pakistan ka IBAN 24 characters: PK + 2 hindsay + 4 bank code + 16 (e.g. PK36MEZN0001230101234567).');
  const number=v('number');if(number&&!/^[0-9 \-]{4,30}$/.test(number))return m('Account number mein sirf hindsay, space ya dash.');
  let a=accEdit?C.accounts.find(x=>x.id===accEdit):null;
  const codeIn=v('code');
  if(codeIn&&C.accounts.some(x=>x.code===codeIn&&x.id!==accEdit))return m('Ye code kisi aur account ka hai.');
  if(!a){const base=GBASE[group]??1000;const codes=C.accounts.filter(x=>x.group===group).map(x=>+x.code||0);a={id:'a'+Date.now().toString(36),code:codeIn||String(Math.max(base,...codes)+1)};C.accounts.push(a)}
  const before=JSON.stringify(a);
  Object.assign(a,{name,group:SYS_ACC.includes(a.id)?a.group:group,type:SYS_ACC.includes(a.id)?a.type:type});if(codeIn)a.code=codeIn;
  const sideCr=f.elements.side.value==='cr';if(ob)a.ob=sideCr?-Math.abs(ob):Math.abs(ob);else delete a.ob;
  if(group==='Fixed assets'&&rate)a.rate=rate;
  for(const k of['kind','bankName','title','number','branch','branchCode','phone','opened','acType','notes']){const x=v(k);if(x&&(group==='Cash & bank'||k==='notes'))a[k]=x;else delete a[k]}
  if(iban&&group==='Cash & bank')a.iban=iban.replace(/(.{4})/g,'$1 ').trim();else delete a.iban;
  if(f.elements.status.value==='off'&&!SYS_ACC.includes(a.id))a.off=1;else delete a.off;
  bump();saveCOA();audit(accEdit?'Account changed':'Account added',`${a.code} ${a.name}${a.bankName?' · '+a.bankName:''}${a.number?' · A/C '+maskNo(a.number):''}`);
  $('accDlg').hidden=true;renderSetup();toast?.(`${a.name} saved`,'good');void before;
}
$('bankAdd').onclick=()=>openAcc(null,{kind:'bank'});
$('accX').onclick=$('accCancel').onclick=()=>{$('accDlg').hidden=true};
$('accGroup').addEventListener('change',accToggle);
$('accF').addEventListener('submit',saveAcc);
$('accDlg').addEventListener('keydown',e=>{if(e.key==='Escape')$('accDlg').hidden=true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-caed]');if(b)openAcc(b.dataset.caed)});

/* ---------- boot ---------- */
function snap(){window.claude?.hot?.snapshot?.(()=>({view,date,from:P.from,to:P.to,jv,prYm}))}
function start(s){
  date=s?.date||todayISO();month=date.slice(0,7);$('month').value=month;$('pvMonth').value=month;prYm=s?.prYm||month;
  const t=todayISO();P.from=s?.from||t.slice(0,4)+'-01-01';P.to=s?.to||t;$('pFrom').value=P.from;$('pTo').value=P.to;
  if(s?.jv)jv=s.jv;
  if(s?.view&&!location.hash)location.hash=s.view;
  showView();connect();
}
/* ---------- viewer role: reports, P&L and daily records only ---------- */
const VIEWER_V=new Set(['rephub','entry','ledger','trial','pnl','balance','reports','analysis','setup']);
const HR_V=new Set(['hr','rephub','setup','payroll']);
const isHr=()=>{try{return !!(typeof appUser!=='undefined'&&appUser&&appUser.role==='hr')||!!window.__hr}catch(e){return !!window.__hr}};
const curRole=()=>{try{return (typeof appUser!=='undefined'&&appUser&&appUser.role)||window.__role||''}catch(e){return window.__role||''}};
const restricted=()=>isViewer()||isHr()||curRole()==='director';
const okV=v=>{if(isViewer())return VIEWER_V.has(v);const r=curRole();if(r==='hr')return HR_V.has(v);if(r==='accountant')return v!=='hr';return true};
const homeV=()=>isViewer()?'rephub':isHr()?'hr':'home';
const payOk=()=>role.admin||curRole()==='accounts_manager';
const empOk=()=>payOk()||curRole()==='hr';
const hrW=()=>role.admin||isHr();
const hrV=()=>hrW()||['director','manager','accounts_manager'].includes(curRole());
const isViewer=()=>{try{return !!(typeof appUser!=='undefined'&&appUser&&appUser.role==='viewer')||!!window.__viewer}catch(e){return !!window.__viewer}};
function viewerMode(){
  const on=restricted();document.body.classList.toggle('viewer',on);
  if(!document.getElementById('viewerCss')){const st=document.createElement('style');st.id='viewerCss';
    st.textContent='body.viewer #ef,body.viewer #drPanel,body.viewer #closeBtn,body.viewer #clearDay,body.viewer #v-entry [data-ed],body.viewer #v-entry [data-del],body.viewer #rhAll,body.viewer #v-setup .box:not(#myBox):not(#myBox2),body.viewer #setupRO,body.viewer #v-setup .vh p{display:none!important}';document.head.appendChild(st)}
  document.querySelectorAll('nav a, .bnav a').forEach(a=>{const v=(a.getAttribute('href')||'').slice(1);a.style.display=okV(v)?'':'none'});
  document.querySelectorAll('nav .ng').forEach(p=>{let n=p.nextElementSibling,any=false;while(n&&!n.classList.contains('ng')){if(n.tagName==='A'&&n.style.display!=='none')any=true;n=n.nextElementSibling}p.style.display=!any?'none':''});
  document.querySelectorAll('nav a[href="#setup"] span').forEach(sp=>{if(!sp.dataset.o)sp.dataset.o=sp.textContent;sp.textContent=on?'My account':sp.dataset.o});
  if(!okV(location.hash.slice(1)))location.hash=homeV();
}
async function who(){
  if(!window.claude){$('roleTag').textContent='Owner';return}
  usr=await window.claude.use('user');
  if(!usr){role={admin:false,write:true,id:null,name:''};$('roleTag').textContent='Accountant';return}
  const[me,owner,edit,w]=await Promise.all([usr.me(),usr.isOwner(),usr.canEdit(),usr.can('data.write')]);
  role={admin:owner||edit,write:w===null?true:!!w,id:me.id,name:me.name};
  $('me').textContent=me.name||'';
  $('roleTag').textContent=owner?'Owner':edit?'Editor (admin)':role.write?'Accountant':'View only';
  window.__viewer=!role.write&&!role.admin;viewerMode();
  renderAll();
}
async function connect(){
  if(!window.claude){local=true;lsLoad();ready=true;status('Saved in this browser');who();renderAll();return}
  const slow=setTimeout(()=>status('Still connecting to storage…'),10000);
  who();
  db=await window.claude.use('db');
  if(!db){clearTimeout(slow);local=true;lsLoad();ready=true;status('Saving in this browser only');renderAll();return}
  const need=['h','c','m','j','e','cl','st','pr','av','au','dr','hr'],seen=new Set();
  const done=k=>{seen.add(k);bump();if(seen.size>=need.length&&!ready){ready=true;clearTimeout(slow);status('All changes saved');renderAll()}else if(ready)renderView()};
  let failAt=0;const fail=e=>{clearTimeout(slow);try{console.warn('storage error',e)}catch(_){}if(/InvalidAuthHeader|token|expired|authenticat|failed to fetch|network|timeout/i.test(String(e&&e.message||e)))return;const n=Date.now();if(n-failAt<60000)return;failAt=n;const m=e&&e.message?String(e.message).replace(/\s+/g,' ').slice(0,100):'';status('Storage not reachable — changes may not save'+(m?' ('+m+')':''))};
  const coll=(name,key,fn)=>db.collection(name).onSnapshot(s=>{fn(s.docs);done(key)},fail);
  db.doc('config/heads').onSnapshot(s=>{if(s.exists){const d=s.data();H={income:(d.income||[]).map(h=>({...h})),expense:(d.expense||[]).map(h=>({...h}))}}done('h')},fail);
  db.doc('config/coa').onSnapshot(s=>{if(s.exists){const d=s.data();C={accounts:(d.accounts||[]).map(a=>({...a})),start:d.start||'',org:d.org||'Qadir Medical Complex',addr:d.addr||'',payRules:d.payRules||{},surgeries:d.surgeries||[]};for(const a of DEF_COA)if(!C.accounts.some(x=>x.id===a.id))C.accounts.push({...a})}done('c')},fail);
  coll('months','m',ds=>{M={};ds.forEach(x=>{M[x.id]={prev:{...(x.data().prev||{})}}})});
  coll('jv','j',ds=>{J={};ds.forEach(x=>{const d=x.data();J[x.id]={...d,id:x.id,lines:(d.lines||[]).map(l=>({...l}))}})});
  coll('close','cl',ds=>{CL={};ds.forEach(x=>{CL[x.id]={...x.data(),date:x.id}})});
  coll('doctors','dr',ds=>{DR={};ds.forEach(x=>{DR[x.id]={...x.data(),id:x.id}})});
  coll('staff','st',ds=>{ST={};ds.forEach(x=>{ST[x.id]={...x.data(),id:x.id}})});
  coll('payroll','pr',ds=>{PR={};ds.forEach(x=>{const d=x.data();PR[x.id]={...d,rows:JSON.parse(JSON.stringify(d.rows||{}))}})});
  coll('hr','hr',ds=>{HRD={};ds.forEach(x=>{HRD[x.id]={...x.data(),id:x.id}})});
  coll('adv','av',ds=>{AV={};ds.forEach(x=>{AV[x.id]={...x.data(),id:x.id}})});
  db.doc('books/cheques').onSnapshot(s=>{BK.chq=normBK({chq:s.exists?s.data():null}).chq;bump();if(ready)renderView()},()=>{});
  db.doc('config/brand').onSnapshot(s=>{setBrand(s.exists?s.data():null)},()=>{});
  db.doc('books/recon').onSnapshot(s=>{BK.rec=normBK({rec:s.exists?s.data():null}).rec;bump();if(ready)renderView()},()=>{});
  db.doc('config/budget').onSnapshot(s=>{BK.bud=s.exists?{...s.data()}:{};bump();if(ready)renderView()},()=>{});
  db.collection('audit').where('d','>=',addDays(todayISO(),-60)).onSnapshot(s=>{AU={};s.docs.forEach(x=>{const d=x.data();AU[x.id]={d:x.id,ev:[...(d.ev||[])]}});done('au')},fail);
  db.collection('entries').onSnapshot(s=>{
    const keep={};dirty.forEach(d=>keep[d]=E[d]);
    E={};s.docs.forEach(x=>{const d=x.data();E[x.id]={i:{...(d.i||{})},e:{...(d.e||{})},dr:JSON.parse(JSON.stringify(d.dr||{})),nt:{...(d.nt||{})},ln:JSON.parse(JSON.stringify(d.ln||{}))}});
    dirty.forEach(d=>{if(keep[d])E[d]=keep[d];else delete E[d]});
    done('e');
  },fail);
}
const hot=window.claude?.hot;
hot?.ready?hot.ready(start):start(hot?.data??{});

}
