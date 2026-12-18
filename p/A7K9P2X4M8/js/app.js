/* Resale Ledger app shell, router, shared modals */
(function(){
const S=Store,{esc,ic,toast,modal,fld,inp,sel}=UI;
const P={}, A={};
const NAV=[
 ['Your shop',[['home','home','Home'],['inventory','grid','Inventory'],['add','plus','Add inventory'],['sales','tag','Sales'],['hauls','bag','Hauls & sourcing'],['crosslist','repeat','Crosslist & delist'],['stale','clock','Stale stock']]],
 ['Tools',[['pricing','calc','Pricing calculator'],['platforms','store','Platforms'],['reports','chart','Reports & goals']]],
 ['Money & taxes',[['expenses','down','Expenses'],['mileage','car','Mileage'],['pnl','list','Profit & loss'],['schedc','doc','Schedule C'],['tax','pct','Tax set-aside']]],
 ['Make it yours',[['settings','gear','Settings & backup'],['help','help','How it works']]],
];
const ALL=NAV.flatMap(g=>g[1]);
let cur='home', period='month', custom=null;
const st=()=>S.state;

/* ---------- shared bits ---------- */
function periodTabs(){ return `<div class="tabs noprint">${[['month','This month'],['last','Last month'],['quarter','This quarter'],['ytd','Year to date'],['lastyear','Last year'],['all','All time'],['custom','Custom']].map(([k,l])=>`<button class="${period===k?'on':''}" data-act="setPeriod" data-v="${k}">${l}</button>`).join('')}</div>`; }
function periodLabel(){ const r=S.range(period,custom); const f=d=>{const x=S.parse(d);return `${S.MON[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`}; return period==='all'?'All time':`${f(r.from)} – ${f(r.to)}`; }
A.setPeriod=el=>{ if(el.dataset.v==='custom'){ const r=S.range(period,custom); modal('Custom dates','',`<div class="fgrid">${fld('from','From',inp('from',r.from,'date'))}${fld('to','To',inp('to',r.to,'date'))}</div>`,{save:'Apply',onSave:o=>{ custom={from:o.from,to:o.to}; period='custom'; refresh(); }}); return; } period=el.dataset.v; refresh(); };
const ph=(k,t,p,acts='')=>`<div class="ph"><div><div class="k">${k}</div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div><div class="acts">${acts}</div></div>`;
const kpi=(icon,l,v,s,t='',vc='')=>`<div class="kpi ${t}"><div class="l"><i>${ic(icon)}</i>${l}</div><div class="v ${vc}">${v}</div><div class="s">${s}</div></div>`;
const platTag=id=>{ const p=S.plat(id); return `<span style="white-space:nowrap"><i class="dot" style="background:${p.color}"></i>${esc(p.name)}</span>`; };
const statusTag=it=>`<span class="tag ${it.status}">${{listed:'Listed',unlisted:'Not listed',sold:'Sold',gone:'Gone'}[it.status]}</span>`;
const catColor=c=>['#7A1F3D','#C8963E','#B4566A','#6E8B74','#C46A45','#5A6E8C','#8A5A83','#A89276','#9C2C50','#7A6A5A'][Math.max(0,S.CATS.indexOf(c))];
function sorter(tableId){ return `data-sort="${tableId}"`; }

/* ---------- item modal ---------- */
function itemForm(it){
  const s=st(); const isNew=!it; it=it||{title:'',brand:'',cat:'Clothing',cost:'',qty:1,list:'',platforms:[],status:'unlisted',bought:S.today(),loc:'',size:'',cond:'Very good',notes:''};
  const platChecks=s.platforms.map(p=>`<label style="display:inline-flex;gap:6px;align-items:center;margin:3px 10px 3px 0;font-weight:600;font-size:13px"><input type="checkbox" data-plat="${p.id}" ${it.platforms.includes(p.id)?'checked':''}>${esc(p.name)}</label>`).join('');
  const body=`<div class="fgrid">${fld('title','Item title',inp('title',it.title,'text','required placeholder="e.g. Patagonia fleece, M"'),{full:true})}
   ${fld('brand','Brand',inp('brand',it.brand))}${fld('cat','Category',sel('cat',S.CATS,it.cat))}
   ${fld('cost','What you paid (total)',inp('cost',it.cost,'number','required min="0"'))}${fld('qty','Quantity',inp('qty',it.qty||1,'number','min="1"'))}
   ${fld('list','List price',inp('list',it.list,'number','min="0"'))}${fld('bought','Bought on',inp('bought',it.bought,'date'))}
   ${fld('size','Size',inp('size',it.size))}${fld('cond','Condition',sel('cond',['New with tags','Excellent','Very good','Good','Fair'],it.cond))}
   ${fld('loc','Storage location',inp('loc',it.loc,'text','placeholder="Bin 3"'))}${fld('status','Status',sel('status',[['unlisted','Not listed'],['listed','Listed'],['gone','Gone (donated / lost)']],it.status==='sold'?'listed':it.status))}
   <div class="fld full"><label>Listed on</label><div>${platChecks}</div></div>
   <div class="fld full"><label>Photo</label><div class="photo-drop" data-photo>${S.photoCache[it.id]?`<img src="${S.photoCache[it.id]}">`:'Tap to add a photo (saved on this device)'}</div><input type="file" accept="image/*" hidden data-photoin></div>
   ${fld('notes','Notes',`<textarea class="in" name="notes">${esc(it.notes)}</textarea>`,{full:true})}</div>
   <div class="calcbox" data-est></div>`;
  let photo=null;
  const f=modal(isNew?'Add an item':'Edit item', isNew?'':`${esc(it.sku)} · bought ${it.bought}`, body,{
    onSave:o=>{ o.platforms=[...f.querySelectorAll('[data-plat]:checked')].map(x=>x.dataset.plat); if(!o.title) return false;
      if(o.status==='listed'&&!o.platforms.length) o.platforms=['ebay'];
      if(isNew){ const n={id:S.uid(),sku:S.nextSku(),...o,qty:o.qty||1,left:o.qty||1,listed:o.status==='listed'?S.today():'',drops:[]}; s.items.unshift(n); it=n; }
      else { const was=it.status; if(o.status==='gone'&&was!=='gone'){ o.left=0; it.goneDate=S.today(); } if(o.status==='listed'&&!it.listed) it.listed=S.today(); if(it.status==='sold') delete o.status; if(o.list!==it.list&&it.list) (it.drops=it.drops||[]).push({date:S.today(),from:it.list,to:o.list}); Object.assign(it,o); }
      if(photo){ S.photoCache[it.id]=photo; S.PDB.set(it.id,photo); it.photo=1; }
      S.save(); refresh(); toast(isNew?'Item added':'Saved'); },
    onDelete:isNew?null:()=>{ s.items=s.items.filter(x=>x!==it); S.save(); refresh(); },
    after:f=>{ const est=()=>{ const c=Number(f.cost.value)||0, q=Number(f.qty.value)||1, l=Number(f.list.value)||0; const ps=[...f.querySelectorAll('[data-plat]:checked')].map(x=>x.dataset.plat); const pid=ps[0]||'ebay'; const fee=S.feeFor(pid,l,0);
        f.querySelector('[data-est]').innerHTML=`<div class="row"><span>List price</span><b>${S.cur(l)}</b></div><div class="row"><span>${esc(S.plat(pid).name)} fees (est.)</span><span>-${S.cur(fee)}</span></div><div class="row"><span>Cost per item</span><span>-${S.cur(c/q)}</span></div><div class="row t"><span>Estimated profit</span><span class="${l-fee-c/q<0?'neg':'pos'}">${S.cur(l-fee-c/q)}</span></div>`; };
      f.addEventListener('input',est); f.addEventListener('change',est); est();
      const pi=f.querySelector('[data-photoin]'); f.querySelector('[data-photo]').onclick=()=>pi.click();
      pi.onchange=async()=>{ if(!pi.files[0]) return; photo=await UI.resizePhoto(pi.files[0]); f.querySelector('[data-photo]').innerHTML=`<img src="${photo}">`; }; }
  });
}
A.newItem=()=>itemForm(null);
A.editItem=el=>itemForm(st().items.find(i=>i.id===el.dataset.id));
A.delItem=el=>{ if(!confirm('Delete this item?')) return; st().items=st().items.filter(i=>i.id!==el.dataset.id); S.save(); refresh(); };

/* ---------- record sale ---------- */
function saleForm(item,sale){
  const s=st(); const isNew=!sale; const stock=s.items.filter(i=>i.left>0&&i.status!=='gone');
  item=item||(sale?s.items.find(i=>i.id===sale.item):stock[0]);
  sale=sale||{date:S.today(),platform:(item&&item.platforms[0])||'ebay',qty:1,price:item?item.list:0,shipIn:0,shipOut:0,other:0};
  const body=`<div class="fgrid">
   ${isNew?fld('item','Item',`<select class="in" name="item">${stock.map(i=>`<option value="${i.id}" ${item&&i.id===item.id?'selected':''}>${esc(i.sku)} · ${esc(i.title)} (${S.cur(i.list,0)})</option>`).join('')}</select>`,{full:true}):`<div class="fld full"><label>Item</label><b>${esc(sale.title||item.title)}</b> <span class="s">${esc(sale.sku||'')}</span></div>`}
   ${fld('platform','Sold on',sel('platform',s.platforms.map(p=>[p.id,p.name]),sale.platform))}${fld('date','Sold on date',inp('date',sale.date,'date'))}
   ${fld('price','Sold for (item price)',inp('price',sale.price,'number','min="0" required'))}${fld('qty','Quantity',inp('qty',sale.qty,'number','min="1"'))}
   ${fld('shipIn','Shipping the buyer paid',inp('shipIn',sale.shipIn,'number','min="0"'))}${fld('shipOut','Label you paid',inp('shipOut',sale.shipOut,'number','min="0"'))}
   ${fld('fee','Platform fee',inp('fee',sale.fee??'','number','min="0"'),{hint:'Filled in from your platform fee settings. Check it against the platform.'})}${fld('other','Other costs (supplies, promo)',inp('other',sale.other,'number','min="0"'))}
   </div><div class="calcbox" data-calc></div>`;
  const f=modal(isNew?'Record a sale':'Edit sale','Fees, label and what the item cost come off, so the profit is the real one.',body,{save:isNew?'Record sale':'Save',
    onSave:o=>{ const it=isNew?s.items.find(i=>i.id===o.item):item; if(!it) return false; const q=Math.min(o.qty||1,isNew?it.left:99);
      if(isNew){ const x={id:S.uid(),item:it.id,date:o.date,platform:o.platform,qty:q,price:o.price,shipIn:o.shipIn,shipOut:o.shipOut,other:o.other,fee:o.fee,cogs:S.unitCost(it)*q,title:it.title,sku:it.sku};
        s.sales.unshift(x); it.left-=q; if(it.left<=0){ it.status='sold'; it.soldOn=o.date; const others=(it.platforms||[]).filter(p=>p!==o.platform); if(others.length) it.delistPending=others; }
        S.save(); refresh(); toast(`Sale recorded · profit <b>${S.cur(S.saleProfit(x))}</b>${it.delistPending?' · remember to delist on '+it.delistPending.map(p=>S.plat(p).name).join(', '):''}`,4200); }
      else { Object.assign(sale,{date:o.date,platform:o.platform,price:o.price,shipIn:o.shipIn,shipOut:o.shipOut,other:o.other,fee:o.fee,qty:o.qty}); S.save(); refresh(); } },
    onDelete:isNew?null:()=>{ const it=s.items.find(i=>i.id===sale.item); if(it){ it.left+=sale.qty; it.status='listed'; } s.sales=s.sales.filter(x=>x!==sale); S.save(); refresh(); },
    after:f=>{ let feeTouched=!isNew; f.fee.addEventListener('input',()=>feeTouched=true);
      const calc=()=>{ const it=isNew?s.items.find(i=>i.id===f.item.value):item; if(isNew&&it&&document.activeElement===f.item){ f.price.value=it.list; f.platform.value=it.platforms[0]||f.platform.value; }
        const price=Number(f.price.value)||0, si=Number(f.shipIn.value)||0, so=Number(f.shipOut.value)||0, ot=Number(f.other.value)||0, q=Number(f.qty.value)||1;
        if(!feeTouched) f.fee.value=S.feeFor(f.platform.value,price,si).toFixed(2); const fee=Number(f.fee.value)||0; const cg=it?S.unitCost(it)*q:0; const pr=price+si-fee-so-ot-cg;
        f.querySelector('[data-calc]').innerHTML=`<div class="row"><span>Sold for + shipping charged</span><b>${S.cur(price+si)}</b></div><div class="row"><span>Platform fee</span><span>-${S.cur(fee)}</span></div><div class="row"><span>Label & other</span><span>-${S.cur(so+ot)}</span></div><div class="row"><span>What the item cost</span><span>-${S.cur(cg)}</span></div><div class="row t"><span>True profit</span><span class="${pr<0?'neg':'pos'}">${S.cur(pr)}</span></div><div class="row"><span class="s">Return on cost</span><span class="s">${cg?Math.round(pr/cg*100)+'%':'—'}</span></div>`; };
      f.addEventListener('input',calc); f.addEventListener('change',e=>{ if(e.target.name==='platform'||e.target.name==='item') feeTouched=!isNew?feeTouched:false; calc(); }); calc(); }
  });
}
A.recordSale=el=>saleForm(el&&el.dataset&&el.dataset.id?st().items.find(i=>i.id===el.dataset.id):null);
A.editSale=el=>saleForm(null,st().sales.find(x=>x.id===el.dataset.id));
A.returnSale=el=>{ const x=st().sales.find(s=>s.id===el.dataset.id); modal('Record a return',esc(x.title),`<div class="fgrid">${fld('refund','Refunded to buyer',inp('refund',x.price+(x.shipIn||0),'number'))}${fld('date','Return date',inp('date',S.today(),'date'))}${fld('restock','Item comes back to sell again?',sel('restock',[['yes','Yes, back on the shelf'],['no','No, it is gone']],'yes'),{full:true})}</div>`,{save:'Record return',onSave:o=>{ x.refund=o.refund; x.refundDate=o.date; const it=st().items.find(i=>i.id===x.item); if(o.restock==='yes'&&it){ x.cogsBack=true; x.restocked=true; it.left+=x.qty; it.status='listed'; } S.save(); refresh(); toast('Return recorded'); }}); };

/* ---------- render ---------- */
function navHTML(){ const s=st(); const stale=s.items.filter(i=>i.status==='listed'&&S.age(i)>=s.settings.staleDays).length; const del=s.items.filter(i=>i.delistPending&&i.delistPending.length).length; const unl=s.items.filter(i=>i.status==='unlisted').length;
  const cnt={stale,crosslist:del,inventory:unl};
  return NAV.map(([g,its])=>`<div class="navg"><h6>${g}</h6><div class="nav">${its.map(([id,icn,l])=>`<a data-act="go" data-page="${id}" class="${id===cur?'on':''}">${ic(icn)}${l}${cnt[id]?`<span class="cnt" title="${id==='inventory'?'not listed yet':''}">${cnt[id]}</span>`:''}</a>`).join('')}</div></div>`).join('')+
  `<div class="tip"><b>Know what you really made.</b>Every item's cost, every platform's fees and the label come off, so the profit is the one that's actually yours.</div><div class="shopnm">WORLDTRADENET</div>`; }
function topHTML(){ return `<button class="btn sm burger" data-act="burger">${ic('menu','width="16" height="16"')}</button><div class="search" data-act="palette">${ic('search','width="15" height="15"')}<span>Search items, SKUs, sales…</span><kbd>/</kbd></div><div class="sp"></div>${S.MODE==='demo'?'<span class="pill-demo"><i></i>Sample shop</span>':''}<button class="btn" data-act="newItem">${ic('plus','width="15" height="15"')}Add item</button><button class="btn pri" data-act="recordSale">Record a sale</button>`; }
function bottomHTML(){ const b=(id,icn,l)=>`<a data-act="go" data-page="${id}" class="${cur===id?'on':''}">${ic(icn)}${l}</a>`; return b('home','home','Home')+b('inventory','grid','Inventory')+`<a data-act="recordSale"><span class="plus">${ic('plus','width="22" height="22"')}</span></a>`+b('add','list','Add')+b('sales','tag','Sales'); }
function render(){ const app=document.getElementById('app');
  if(!app.dataset.built){ app.dataset.built=1; app.innerHTML=`${S.MODE==='demo'?`<div class="demo-banner"><b>Live demo</b> · You're exploring a fictional sample shop. Click anything; it resets when you leave. Your own copy starts empty and saves on your device.</div>`:''}<div class="app"><aside class="side" id="side"><div class="brand"><div class="lg">R</div><div><b>Resale Ledger</b><small>Reseller profit tracker</small></div></div><div id="nav" style="display:flex;flex-direction:column;flex:1"></div></aside><div class="main"><header class="top" id="top"></header><main class="content" id="content"></main></div></div><nav class="bottomnav" id="bnav"></nav>`; }
  document.getElementById('nav').innerHTML=navHTML(); document.getElementById('top').innerHTML=topHTML(); document.getElementById('bnav').innerHTML=bottomHTML();
  const el=document.getElementById('content'); try{ el.innerHTML=(P[cur]||P.home).render(); (P[cur]||{}).after?.(el); }catch(e){ console.error(e); el.innerHTML=`<div class="card">Something went wrong on this page: ${esc(e.message)}</div>`; }
  hydratePhotos(); }
async function hydratePhotos(){ const els=document.querySelectorAll('[data-photoid]'); for(const e of els){ const id=e.dataset.photoid; if(!(id in S.photoCache)) S.photoCache[id]=await S.PDB.get(id); if(S.photoCache[id]) e.style.backgroundImage=`url(${S.photoCache[id]})`; } }
function refresh(){ const y=window.scrollY; render(); window.scrollTo(0,y); }
function go(id){ cur=P[id]?id:'home'; location.hash=cur; document.getElementById('side')?.classList.remove('open'); render(); window.scrollTo(0,0); }
function applyTheme(){ document.documentElement.dataset.theme=st().settings.theme; }
A.go=el=>go(el.dataset.page); A.burger=()=>document.getElementById('side').classList.toggle('open');
A.print=()=>window.print();

/* ---------- search palette ---------- */
A.palette=()=>{ const bg=document.createElement('div'); bg.className='palette'; bg.innerHTML=`<div class="box"><input placeholder="Search items, SKUs, brands, sales or pages…"><div class="res"></div></div>`; document.body.appendChild(bg);
  const i=bg.querySelector('input'), res=bg.querySelector('.res'); let items=[],k=0;
  const run=()=>{ const q=i.value.toLowerCase().trim(); items=ALL.filter(x=>!q||x[2].toLowerCase().includes(q)).map(x=>({l:x[2],s:'page',f:()=>go(x[0])}));
    if(q){ st().items.filter(t=>(t.title+' '+t.sku+' '+t.brand).toLowerCase().includes(q)).slice(0,10).forEach(t=>items.push({l:`${t.sku} · ${t.title}`,s:{listed:'listed',unlisted:'not listed',sold:'sold',gone:'gone'}[t.status]+' · '+S.cur(t.list,0),f:()=>itemForm(t)}));
      st().sales.filter(x=>(x.title||'').toLowerCase().includes(q)).slice(0,5).forEach(x=>items.push({l:`Sale: ${x.title}`,s:`${x.date} · ${S.cur(x.price)}`,f:()=>saleForm(null,x)})); }
    k=Math.min(k,Math.max(0,items.length-1)); res.innerHTML=items.map((t,j)=>`<div data-j="${j}" class="${j===k?'sel':''}">${esc(t.l)}<small>${esc(t.s)}</small></div>`).join('')||'<div class="empty">No matches</div>'; };
  run(); i.focus(); i.oninput=()=>{k=0;run();};
  i.onkeydown=e=>{ if(e.key==='ArrowDown'){k++;run();e.preventDefault();} if(e.key==='ArrowUp'){k=Math.max(0,k-1);run();e.preventDefault();} if(e.key==='Enter'&&items[k]){bg.remove();items[k].f();} if(e.key==='Escape') bg.remove(); };
  res.onclick=e=>{ const d=e.target.closest('[data-j]'); if(d){ bg.remove(); items[d.dataset.j].f(); } }; bg.onmousedown=e=>{ if(e.target===bg) bg.remove(); }; };

/* ---------- table sorting ---------- */
document.addEventListener('click',e=>{ const th=e.target.closest('table.tb th[data-k]'); if(!th) return; const tb=th.closest('table'); const k=[...th.parentElement.children].indexOf(th); const rows=[...tb.tBodies[0].rows].filter(r=>!r.classList.contains('tot')); const dir=th.dataset.dir==='a'?'d':'a'; th.parentElement.querySelectorAll('th').forEach(x=>delete x.dataset.dir); th.dataset.dir=dir;
  const val=r=>{ const c=r.cells[k]; const v=c.dataset.v??c.textContent.trim(); const n=parseFloat(String(v).replace(/[^0-9.\-]/g,'')); return isNaN(n)||/[a-z]/i.test(String(v).replace(/^-?\$?/,''))&&c.dataset.v===undefined?String(v).toLowerCase():n; };
  rows.sort((a,b)=>{ const x=val(a),y=val(b); return (x>y?1:x<y?-1:0)*(dir==='a'?1:-1); }); rows.forEach(r=>tb.tBodies[0].appendChild(r)); });

/* ---------- events ---------- */
function handler(e){ const el=e.target.closest('[data-act]'); if(!el) return;
  const isField=el.tagName==='INPUT'&&el.type!=='checkbox'||el.tagName==='SELECT'||el.tagName==='TEXTAREA';
  if(e.type==='click'&&isField) return; if(e.type==='change'&&!isField&&!(el.tagName==='INPUT')) return; if(e.type==='input'&&!el.dataset.live) return;
  const fn=A[el.dataset.act]; if(fn){ if(e.type==='click'&&el.tagName==='A') e.preventDefault(); fn(el,e); } }
['click','change','input'].forEach(t=>document.addEventListener(t,handler));
document.addEventListener('keydown',e=>{ const t=(e.target.tagName||'').toLowerCase(); if(t==='input'||t==='textarea'||t==='select'||document.querySelector('.mbg,.palette')) return;
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){ e.preventDefault(); A.palette(); } if(e.key==='s'&&!e.metaKey&&!e.ctrlKey){ A.recordSale(); } if(e.key==='n'){ A.newItem(); } });

/* ---------- auto backup to a folder (Chrome / Edge) ---------- */
const AutoBackup=window.AutoBackup={ handle:null, timer:null, supported:'showDirectoryPicker' in window,
  async init(){ try{ const db=await S.PDB.open(); if(!db) return; const h=await S.PDB.get('__dir'); if(h) this.handle=h; }catch(e){} },
  async choose(){ try{ const h=await window.showDirectoryPicker({mode:'readwrite'}); this.handle=h; await S.PDB.set('__dir',h); st().settings.autoBackup=true; S.save(); await this.write(); toast('Daily backup folder connected'); refresh(); }catch(e){ if(e.name!=='AbortError') toast('Could not use that folder'); } },
  touch(){ if(!st().settings.autoBackup||!this.handle||S.MODE==='demo') return; clearTimeout(this.timer); this.timer=setTimeout(()=>this.write(),2500); },
  async write(){ try{ if((await this.handle.queryPermission({mode:'readwrite'}))!=='granted') return; const fh=await this.handle.getFileHandle(`resale-ledger-backup-${S.today()}.json`,{create:true}); const w=await fh.createWritable(); await w.write(await S.exportJSON()); await w.close(); st().settings.lastBackup=S.today(); localStorage.setItem(S.KEY,JSON.stringify(st())); }catch(e){ console.warn(e); } }
};

window.App={P,A,go,refresh,render,applyTheme,ph,kpi,periodTabs,periodLabel,period:()=>S.range(period,custom),periodKey:()=>period,platTag,statusTag,catColor,itemForm,saleForm,NAV,cur:()=>cur};
window.addEventListener('DOMContentLoaded',async()=>{ S.load(); applyTheme(); await AutoBackup.init();
  const h=location.hash.slice(1); if(P[h]) cur=h; else if(S.MODE!=='demo'&&!st().items.length&&!st().settings.startDone.seen) cur='help';
  render(); if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(S.MODE!=='demo'&&st().items.length){ const lb=st().settings.lastBackup; if(!lb||S.daysBetween(lb,S.today())>=7) setTimeout(()=>toast(`It's been ${lb?S.daysBetween(lb,S.today())+' days':'a while'} since your last backup · <a href="#settings" style="color:var(--gold)">Back up now</a>`,6000),1200); } });
window.addEventListener('hashchange',()=>{ const h=location.hash.slice(1); if(P[h]&&h!==cur){ cur=h; render(); } });
})();
