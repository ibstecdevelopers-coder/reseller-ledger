/* Resale Ledger store: data, persistence, calculations, sample shop */
(function(){
const MODE = window.RL_MODE || 'full';
const KEY = 'resale-ledger-v1';
const pad = n => String(n).padStart(2,'0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (s,n) => { const d=parse(s); d.setDate(d.getDate()+n); return iso(d); };
const today = () => iso(new Date());
const daysBetween = (a,b) => Math.round((parse(b)-parse(a))/864e5);
const uid = () => Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const CATS = ['Clothing','Shoes','Bags & accessories','Home & decor','Books','Toys & games','Electronics','Jewelry','Vintage & collectibles','Other'];
const SCHED = [ // Schedule C expense lines
  ['8','Advertising (promoted listings)'],['9','Car & truck (not mileage)'],['10','Commissions & fees'],['13','Depreciation'],['15','Insurance'],['17','Legal & professional'],['18','Office expense'],['20b','Rent: storage & space'],['22','Supplies & packaging'],['23','Taxes & licenses'],['24a','Travel'],['25','Utilities & phone'],['27a','Software & apps'],['27b','Platform subscriptions'],['27c','Other expenses']];
const PLATFORMS = () => [
  {id:'ebay',name:'eBay',pct:13.6,fixed:0.40,color:'#7A1F3D'},
  {id:'poshmark',name:'Poshmark',pct:20,fixed:0,flatUnder:15,flatFee:2.95,color:'#C8963E'},
  {id:'mercari',name:'Mercari',pct:10,fixed:0.50,color:'#5A6E8C'},
  {id:'depop',name:'Depop',pct:3.3,fixed:0.45,color:'#B4566A'},
  {id:'etsy',name:'Etsy',pct:9.5,fixed:0.45,color:'#C46A45'},
  {id:'fb',name:'Facebook Marketplace',pct:10,fixed:0,color:'#6E8B74'},
  {id:'whatnot',name:'Whatnot',pct:10.9,fixed:0.30,color:'#8A5A83'},
  {id:'local',name:'Local / cash',pct:0,fixed:0,color:'#A89276'},
];
function blank(){ return {v:1, settings:{shop:'', currency:'USD', symbol:'$', theme:'burgundy', mileRate:0.70, taxRate:25, goal:1500, staleDays:90, dropPct:15, skuPrefix:'RL', nextSku:1, startDone:{}, lastBackup:null, autoBackup:false},
  platforms:PLATFORMS(), items:[], lots:[], sales:[], expenses:[], miles:[], recurring:[] }; }

/* ---------------- sample shop ---------------- */
function seed(){
  const s=blank(); const T=today(); let rs=4417;
  const rnd=()=>{ rs|=0; rs=rs+0x6D2B79F5|0; let q=Math.imul(rs^rs>>>15,1|rs); q=q+Math.imul(q^q>>>7,61|q)^q; return ((q^q>>>14)>>>0)/4294967296; };
  const pick=a=>a[Math.floor(rnd()*a.length)]; const rr=(a,b)=>a+rnd()*(b-a); const r2=x=>Math.round(x*2)/2;
  s.settings.shop='Velvet & Vine Vintage'; s.settings.skuPrefix='VV'; s.settings.goal=1000; s.settings.startDone={shop:1};
  const CAT=[
   ['Clothing',['Levi\'s 501 jeans, 32x30|Levi\'s','Patagonia fleece jacket, M|Patagonia','Lululemon Align leggings, 6|Lululemon','Carhartt work jacket, L|Carhartt','Vintage band tee, XL|','Ralph Lauren cable sweater, M|Ralph Lauren','Free People maxi dress, S|Free People','Madewell denim jacket, S|Madewell','Pendleton wool shirt, L|Pendleton','Anthropologie silk blouse, M|Anthropologie','North Face puffer, M|The North Face','Eileen Fisher linen pants, S|Eileen Fisher'],3,18,28,95],
   ['Shoes',['Dr. Martens 1460 boots, 8|Dr. Martens','Nike Air Max 90, 10|Nike','Adidas Samba sneakers, 9|Adidas','Frye leather boots, 7.5|Frye','Birkenstock Arizona, 39|Birkenstock','Hoka Clifton 9, 8|Hoka'],5,22,45,120],
   ['Bags & accessories',['Coach shoulder bag|Coach','Kate Spade crossbody|Kate Spade','Vintage leather belt|','Longchamp Le Pliage tote|Longchamp','Fossil leather wallet|Fossil','Hermès-style silk scarf|'],4,20,30,140],
   ['Home & decor',['Le Creuset dutch oven|Le Creuset','Pyrex butterprint bowl set|Pyrex','Ceramic table lamp|','Mid-century brass candlesticks|','Vintage Pendleton blanket|Pendleton','Fiestaware pitcher|Fiesta','Crystal decanter set|'],3,25,30,160],
   ['Books',['Hardcover book bundle|','First edition cookbook|','Vintage Nancy Drew set|','Children\'s picture book lot|'],1,6,15,45],
   ['Toys & games',['LEGO Star Wars set, sealed|LEGO','Vintage Fisher-Price lot|Fisher-Price','Board game bundle|','Pokémon card binder|Pokémon'],4,30,25,110],
   ['Electronics',['Nintendo DS Lite|Nintendo','Bose SoundLink speaker|Bose','Vintage Polaroid camera|Polaroid','Apple Magic Keyboard|Apple'],8,40,40,130],
   ['Jewelry',['Sterling silver ring, 7|','Vintage brooch lot|','Pandora charm bracelet|Pandora'],2,15,25,90],
   ['Vintage & collectibles',['Vintage Pyrex casserole|Pyrex','Mid-century Hall pitcher|','1970s Coca-Cola tray|Coca-Cola','Vintage Starter jacket, L|Starter'],3,25,35,150]];
  const WHERE=['Goodwill','Savers','Goodwill bins','Estate sale','Garage sale','Flea market','Facebook find','Thrift circuit','Church sale','Auction lot'];
  const plats=['ebay','poshmark','mercari','depop','etsy','fb','whatnot','local'];
  const platW=[30,22,14,8,6,10,4,6];
  const wpick=()=>{ let t=rnd()*100,a=0; for(let i=0;i<plats.length;i++){ a+=platW[i]; if(t<a) return plats[i]; } return 'ebay'; };
  let sku=1; const start=addDays(T,-430);
  // hauls
  for(let h=0; h<78; h++){
    const date=addDays(start, Math.floor(h*5.5+rnd()*4)); if(date>T) break;
    const where=pick(WHERE); const isLot=rnd()<0.22; const n=3+Math.floor(rnd()*9);
    const lot={id:uid(),date,where,name:`${where} · ${MON[parse(date).getMonth()]} ${parse(date).getDate()}`,total:0,split:isLot};
    for(let k=0;k<n;k++){
      const c=pick(CAT); const [title,brand]=pick(c[1]).split('|');
      const cost=r2(rr(c[2],c[3])); const list=Math.round(rr(c[4],c[5]))+0.5*(rnd()<.3);
      const it={id:uid(),sku:`VV-${String(sku++).padStart(4,'0')}`,title,brand:brand||'',cat:c[0],cost,qty:1,left:1,list,platforms:[],status:'unlisted',bought:date,listed:'',lot:lot.id,loc:`Bin ${1+Math.floor(rnd()*8)}`,size:'',cond:pick(['Excellent','Very good','Good','New with tags']),notes:'',drops:[]};
      lot.total+=cost; s.items.push(it);
    }
    if(isLot){ lot.total=Math.round(lot.total*0.85); }
    s.lots.push(lot);
  }
  // list & sell
  s.items.forEach(it=>{
    const age=daysBetween(it.bought,T);
    if(age<4 && rnd()<0.8) return; // unlisted
    if(rnd()<0.05 && age<20) return;
    it.listed=addDays(it.bought, 1+Math.floor(rnd()*6)); if(it.listed>T) it.listed=T;
    it.status='listed'; const p1=wpick(); it.platforms=[p1]; if(rnd()<0.45){ const p2=wpick(); if(p2!==p1) it.platforms.push(p2); } if(rnd()<0.15){ const p3=wpick(); if(!it.platforms.includes(p3)) it.platforms.push(p3); }
    const sellAfter=Math.floor(Math.pow(rnd(),2.2)*140)+2; const sd=addDays(it.listed,sellAfter);
    if(sd<=T && rnd()<(age>150?0.93:0.85)){
      const plat=pick(it.platforms); const price=Math.max(5,Math.round(it.list*rr(0.72,1)*2)/2);
      let shipIn=0, shipOut=0;
      if(plat==='ebay'){ shipIn=rnd()<0.5?r2(rr(5,12)):0; shipOut=r2(rr(4.5,13)); }
      else if(plat==='mercari'||plat==='depop'||plat==='etsy'){ shipOut=rnd()<0.5?r2(rr(4,9)):0; }
      else if(plat==='whatnot'){ shipOut=0; }
      const sale={id:uid(),item:it.id,date:sd,platform:plat,qty:1,price,shipIn,shipOut,other:rnd()<0.1?r2(rr(0.5,3)):0,cogs:it.cost,fee:0,title:it.title,sku:it.sku};
      sale.fee=Store.feeFor(plat,price,shipIn,s.platforms);
      s.sales.push(sale); it.left=0; it.status='sold'; it.soldOn=sd;
    } else if(age>200 && rnd()<0.02){ it.status='gone'; it.left=0; it.goneReason='Donated'; }
  });
  // some delist reminders: recently sold items still listed elsewhere
  s.sales.filter(x=>daysBetween(x.date,T)<=6).forEach(x=>{ const it=s.items.find(i=>i.id===x.item); if(it&&it.platforms.length>1) it.delistPending=it.platforms.filter(p=>p!==x.platform); });
  // returns
  s.sales.filter(x=>x.price>30).slice(5,8).forEach((x,i)=>{ x.refund=x.price; x.refundDate=addDays(x.date,6); x.restocked=i!==1; if(x.restocked){ const it=s.items.find(t=>t.id===x.item); it.status='listed'; it.left=1; x.cogsBack=true; } });
  // price drops on some stale items
  s.items.filter(i=>i.status==='listed'&&daysBetween(i.listed,T)>100).slice(0,6).forEach(i=>{ const old=i.list; i.list=Math.round(i.list*0.85); i.drops.push({date:addDays(T,-12),from:old,to:i.list}); });
  // expenses
  for(let m=13;m>=0;m--){ const d=new Date(parse(T)); d.setDate(1); d.setMonth(d.getMonth()-m); const ym=iso(d).slice(0,7);
    const ex=(day,line,vendor,amt,rec)=>{ const dd=`${ym}-${pad(day)}`; if(dd<=T) s.expenses.push({id:uid(),date:dd,line,vendor,amt,rec:rec||''}); };
    ex(1,'20b','Storage unit',89,'monthly'); ex(3,'27a','Crosslisting app',29.99,'monthly'); ex(5,'27b','eBay Store (Basic)',21.95,'monthly'); ex(12,'25','Phone (business share)',30,'monthly');
    ex(8,'22','Poly mailers + tape',r2(rr(14,38))); if(m%2===0) ex(18,'22','Boxes & bubble wrap',r2(rr(18,46)));
    if(m%3===0) ex(22,'8','Promoted listings',r2(rr(8,22))); if(m%4===1) ex(14,'18','Printer ink & paper',r2(rr(12,30)));
  }
  s.expenses.push({id:uid(),date:addDays(T,-300),line:'18',vendor:'Thermal label printer',amt:159.99,rec:''},{id:uid(),date:addDays(T,-80),line:'17',vendor:'Tax prep',amt:120,rec:''},{id:uid(),date:addDays(T,-200),line:'22',vendor:'Clothing rack + hangers',amt:64.5,rec:''});
  s.recurring=[{id:uid(),line:'20b',vendor:'Storage unit',amt:89,day:1},{id:uid(),line:'27a',vendor:'Crosslisting app',amt:29.99,day:3},{id:uid(),line:'27b',vendor:'eBay Store (Basic)',amt:21.95,day:5},{id:uid(),line:'25',vendor:'Phone (business share)',amt:30,day:12}];
  // mileage
  s.lots.forEach(l=>{ s.miles.push({id:uid(),date:l.date,purpose:l.where==='Estate sale'?'Estate sale':l.where.includes('Goodwill')?'Goodwill run':l.where,miles:Math.round(rr(8,46)*10)/10}); });
  for(let i=0;i<14;i++) s.miles.push({id:uid(),date:addDays(T,-i*30-4),purpose:'Post office drop-off',miles:12.6});
  s.settings.nextSku=sku;
  s.items.sort((a,b)=>b.bought.localeCompare(a.bought)); s.lots.sort((a,b)=>b.date.localeCompare(a.date)); s.sales.sort((a,b)=>b.date.localeCompare(a.date)); s.expenses.sort((a,b)=>b.date.localeCompare(a.date)); s.miles.sort((a,b)=>b.date.localeCompare(a.date));
  return s;
}

/* ---------------- photos in IndexedDB ---------------- */
const PDB={ db:null,
  open(){ return new Promise(res=>{ if(this.db) return res(this.db); try{ const r=indexedDB.open('resale-ledger-photos',1); r.onupgradeneeded=()=>r.result.createObjectStore('p'); r.onsuccess=()=>{this.db=r.result;res(this.db)}; r.onerror=()=>res(null);}catch(e){res(null)} }); },
  async get(id){ const db=await this.open(); if(!db) return null; return new Promise(res=>{ const q=db.transaction('p').objectStore('p').get(id); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); },
  async set(id,v){ const db=await this.open(); if(!db) return; return new Promise(res=>{ const t=db.transaction('p','readwrite'); v?t.objectStore('p').put(v,id):t.objectStore('p').delete(id); t.oncomplete=res; t.onerror=res; }); },
  async all(){ const db=await this.open(); if(!db) return {}; return new Promise(res=>{ const out={}; const c=db.transaction('p').objectStore('p').openCursor(); c.onsuccess=()=>{ const cur=c.result; if(cur){ out[cur.key]=cur.value; cur.continue(); } else res(out); }; c.onerror=()=>res(out); }); }
};
const photoCache={};

const Store={ MODE,KEY,uid,iso,parse,addDays,today,daysBetween,pad,MON,MONL,CATS,SCHED,PDB,photoCache, state:null,
  load(){ if(MODE==='demo'){ this.state=seed(); return; }
    try{ const raw=localStorage.getItem(KEY); this.state=raw?Object.assign(blank(),JSON.parse(raw)):blank(); }catch(e){ this.state=blank(); }
    this.state.settings=Object.assign(blank().settings,this.state.settings||{}); this.applyRecurring(); },
  save(){ if(MODE==='demo') return; try{ localStorage.setItem(KEY,JSON.stringify(this.state)); }catch(e){ console.warn(e); } if(window.AutoBackup) AutoBackup.touch(); },
  loadSample(){ this.state=seed(); this.save(); },
  reset(){ this.state=blank(); this.save(); },
  async exportJSON(){ const photos=await PDB.all(); return JSON.stringify({app:'Resale Ledger',exported:new Date().toISOString(),data:this.state,photos}); },
  async importJSON(txt){ const o=JSON.parse(txt); const d=o.data||o; if(!d.settings||!d.items) throw new Error('Not a Resale Ledger backup'); this.state=Object.assign(blank(),d); this.save(); if(o.photos) for(const k in o.photos) await PDB.set(k,o.photos[k]); },
  applyRecurring(){ const st=this.state; const T=today(); const ym=T.slice(0,7); let n=0;
    (st.recurring||[]).forEach(r=>{ const d=`${ym}-${pad(Math.min(28,r.day))}`; if(d<=T && !st.expenses.some(e=>e.rid===r.id&&e.date.slice(0,7)===ym) && !st.expenses.some(e=>e.vendor===r.vendor&&e.date.slice(0,7)===ym)){ st.expenses.unshift({id:uid(),date:d,line:r.line,vendor:r.vendor,amt:r.amt,rec:'monthly',rid:r.id}); n++; } });
    if(n) this.save(); return n; },
  /* money */
  cur(n,dec=2){ const s=this.state.settings; const v=Number(n||0); const neg=v<0; const t=Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec}); return (neg?'-':'')+(s.symbol||'$')+t; },
  plat(id){ return this.state.platforms.find(p=>p.id===id)||{id,name:id,pct:0,fixed:0,color:'#999'}; },
  feeFor(pid,price,shipIn,plats){ const p=(plats||this.state.platforms).find(x=>x.id===pid); if(!p) return 0; if(p.flatUnder&&price<p.flatUnder) return p.flatFee||0; return Math.round(((price+(shipIn||0))*p.pct/100+(p.fixed||0))*100)/100; },
  saleNet(x){ // money in minus selling costs (no cogs)
    return x.price+(x.shipIn||0)-(x.fee||0)-(x.shipOut||0)-(x.other||0)-(x.refund||0); },
  saleCogs(x){ return x.cogsBack?0:(x.cogs||0); },
  saleProfit(x){ return this.saleNet(x)-this.saleCogs(x); },
  unitCost(it){ return it.cost/(it.qty||1); },
  estProfit(it,pid){ const p=pid||it.platforms[0]||'ebay'; return it.list-this.feeFor(p,it.list,0)-this.unitCost(it); },
  age(it){ return daysBetween(it.listed||it.bought, today()); },
  onShelf(){ return this.state.items.filter(i=>i.status==='listed'||i.status==='unlisted'); },
  /* periods */
  range(key,custom){ const T=today(); const d=parse(T); const y=d.getFullYear(), m=d.getMonth();
    const f=(a,b)=>({from:iso(a),to:iso(b)});
    switch(key){ case 'month': return f(new Date(y,m,1),d); case 'last': return f(new Date(y,m-1,1),new Date(y,m,0));
      case 'quarter': return f(new Date(y,Math.floor(m/3)*3,1),d); case 'ytd': return f(new Date(y,0,1),d);
      case 'lastyear': return f(new Date(y-1,0,1),new Date(y-1,11,31)); case 'all': return {from:'2000-01-01',to:T};
      case 'custom': return custom||f(new Date(y,0,1),d); }
    return f(new Date(y,m,1),d); },
  inR(date,r){ return date>=r.from&&date<=r.to; },
  summary(r){ const st=this.state; const S=st.sales.filter(x=>this.inR(x.date,r));
    const gross=S.reduce((a,x)=>a+x.price+(x.shipIn||0),0), refunds=S.reduce((a,x)=>a+(x.refund||0),0), fees=S.reduce((a,x)=>a+(x.fee||0),0), ship=S.reduce((a,x)=>a+(x.shipOut||0)+(x.other||0),0), cogs=S.reduce((a,x)=>a+this.saleCogs(x),0);
    const E=st.expenses.filter(e=>this.inR(e.date,r)); const exp=E.reduce((a,e)=>a+Number(e.amt),0);
    const M=st.miles.filter(e=>this.inR(e.date,r)); const miles=M.reduce((a,e)=>a+Number(e.miles),0); const mileAmt=miles*st.settings.mileRate;
    const net=gross-refunds; const profit=net-fees-ship-cogs-exp;
    return {S,E,M,n:S.length,items:S.reduce((a,x)=>a+x.qty,0),gross,refunds,net,fees,ship,cogs,exp,miles,mileAmt,profit,profitAfterMiles:profit-mileAmt,sellProfit:net-fees-ship-cogs};
  },
  invValueAt(date){ // cost of items owned at end of date (bought on/before, not yet sold/gone by then)
    return this.state.items.reduce((a,it)=>{ if(it.bought>date) return a; const sold=this.state.sales.find(x=>x.item===it.id&&!x.cogsBack); if(sold&&sold.date<=date) return a; if(it.status==='gone'&&(it.goneDate||it.bought)<=date) return a; return a+it.cost; },0); },
  avgDays(sales){ const d=sales.map(x=>{ const it=this.state.items.find(i=>i.id===x.item); return it&&it.listed?daysBetween(it.listed,x.date):null; }).filter(v=>v!=null); return d.length?Math.round(d.reduce((a,b)=>a+b,0)/d.length):0; },
  fd(d){ if(!d) return ''; const x=parse(d); return `${MON[x.getMonth()]} ${x.getDate()} ${x.getFullYear()}`; },
  nextSku(){ const s=this.state.settings; const v=`${s.skuPrefix||'RL'}-${String(s.nextSku||1).padStart(4,'0')}`; s.nextSku=(s.nextSku||1)+1; return v; },
};
window.Store=Store;
})();
