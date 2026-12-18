/* Resale Ledger UI helpers */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(q,r=document)=>r.querySelector(q);
const P='fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const ICON={
 home:`<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>`,
 grid:`<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,
 plus:`<path d="M12 5v14M5 12h14"/>`,
 list:`<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>`,
 tag:`<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>`,
 store:`<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>`,
 down:`<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>`,
 car:`<path d="M5 17h14M6 17v2M18 17v2M3 13l2-6h14l2 6v4H3z"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/>`,
 chart:`<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>`,
 doc:`<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>`,
 gear:`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>`,
 help:`<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>`,
 calc:`<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"/>`,
 repeat:`<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>`,
 clock:`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
 bag:`<path d="M6 7h12l1 14H5zM9 7V5a3 3 0 0 1 6 0v2"/>`,
 pct:`<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>`,
 edit:`<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>`,
 trash:`<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>`,
 print:`<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>`,
 alert:`<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>`,
 search:`<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>`,
 target:`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>`,
 menu:`<path d="M3 6h18M3 12h18M3 18h18"/>`,
 box:`<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>`,
 shield:`<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>`,
 undo:`<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>`,
 truck:`<path d="M1 4h14v12H1zM15 8h4l4 4v4h-8"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>`,
};
const ic=(k,s='')=>`<svg viewBox="0 0 24 24" ${P} ${s}>${ICON[k]||''}</svg>`;
function toast(m,ms=2400){ document.querySelectorAll('.toast').forEach(t=>t.remove()); const t=document.createElement('div'); t.className='toast'; t.innerHTML=m; document.body.appendChild(t); setTimeout(()=>t.remove(),ms); }
/* modal: html body, buttons; returns element */
function modal(title,sub,body,{save='Save',onSave,onDelete,wide,after}={}){
  const bg=document.createElement('div'); bg.className='mbg';
  bg.innerHTML=`<div class="modal" style="${wide?'width:min(860px,100%)':''}"><h3>${esc(title)}</h3>${sub?`<div class="msub">${sub}</div>`:''}<form>${body}<div class="mfoot">${onDelete?'<button type="button" class="btn danger" data-m="del" style="margin-right:auto">Delete</button>':''}<button type="button" class="btn" data-m="x">Cancel</button>${onSave?`<button class="btn pri" type="submit">${esc(save)}</button>`:''}</div></form></div>`;
  document.body.appendChild(bg); const f=bg.querySelector('form');
  const close=()=>bg.remove();
  bg.addEventListener('mousedown',e=>{ if(e.target===bg) close(); });
  bg.addEventListener('click',e=>{ const b=e.target.closest('[data-m]'); if(!b) return; if(b.dataset.m==='x') close(); if(b.dataset.m==='del'&&confirm('Delete this? This cannot be undone.')){ onDelete(); close(); } });
  bg.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  f.addEventListener('submit',e=>{ e.preventDefault(); const o={}; f.querySelectorAll('[name]').forEach(el=>{ o[el.name]= el.type==='checkbox'?el.checked: el.type==='number'?(el.value===''?0:Number(el.value)): el.multiple?[...el.selectedOptions].map(x=>x.value): el.value.trim(); }); if(onSave&&onSave(o,f)!==false) close(); });
  const first=f.querySelector('input:not([type=hidden]),select,textarea'); first&&setTimeout(()=>first.focus(),40);
  after&&after(f); return f;
}
const fld=(name,label,input,{full,hint}={})=>`<div class="fld ${full?'full':''}"><label>${esc(label)}</label>${input}${hint?`<div class="hint">${hint}</div>`:''}</div>`;
const inp=(name,val='',type='text',attrs='')=>`<input class="in" name="${name}" type="${type}" value="${esc(val)}" ${type==='number'?'step="any"':''} ${attrs}>`;
const sel=(name,opts,val,attrs='')=>`<select class="in" name="${name}" ${attrs}>${opts.map(o=>{const[v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
/* donut */
function donut(parts,{size=190,w=22,label='',sub='',labels=false}={}){
  const tot=parts.reduce((a,p)=>a+Math.max(0,p.v),0)||1; const r=size/2-w/2-2, cx=size/2, cy=size/2; let a=-Math.PI/2; let segs='';
  parts.forEach(p=>{ const v=Math.max(0,p.v); if(!v) return; const da=v/tot*Math.PI*2; const a2=a+da-0.015; const large=da>Math.PI?1:0;
    segs+=`<path d="M ${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)} A ${r} ${r} 0 ${large} 1 ${cx+r*Math.cos(a2)} ${cy+r*Math.sin(a2)}" fill="none" stroke="${p.c}" stroke-width="${w}"/>`; a+=da; });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="flex:0 0 ${size}px"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".08" stroke-width="${w}"/>${segs}<text x="${cx}" y="${cy-6}" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" opacity=".7">${esc(sub)}</text><text x="${cx}" y="${cy+16}" text-anchor="middle" font-size="${size>170?21:17}" font-weight="800" fill="currentColor">${esc(label)}</text></svg>`;
}
function legend(parts,fmt){ const tot=parts.reduce((a,p)=>a+Math.max(0,p.v),0)||1; return `<div class="legend" style="flex:1">${parts.map(p=>`<span><i style="background:${p.c}"></i>${esc(p.n)}<b>${fmt(p.v)}</b><em style="font-style:normal;color:var(--mute);width:38px;text-align:right">${Math.round(Math.max(0,p.v)/tot*100)}%</em></span>`).join('')}</div>`; }
function bars(vals,labels,{goal=0,fmt=v=>v,h=190}={}){ const max=Math.max(goal,...vals,1);
  return `<div class="bars" style="height:${h}px">${vals.map((v,i)=>`<div class="b"><em class="${v<0?'neg':''}">${fmt(v)}</em><i class="${goal&&v>=goal?'goal':''}" style="height:${Math.max(2,Math.abs(v)/max*(h-44))}px;${v<0?'background:var(--neg)':''}"></i><small>${labels[i]}</small></div>`).join('')}</div>`; }
function csv(rows,name){ const t=rows.map(r=>r.map(c=>{ const s=String(c==null?'':c); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }).join(',')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'})); a.download=name; a.click(); }
function parseCSV(t){ const rows=[]; let r=[],c='',q=false; for(let i=0;i<t.length;i++){ const ch=t[i]; if(q){ if(ch==='"'&&t[i+1]==='"'){c+='"';i++;} else if(ch==='"') q=false; else c+=ch; } else { if(ch==='"') q=true; else if(ch===','){r.push(c);c='';} else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&t[i+1]==='\n') i++; r.push(c); rows.push(r); r=[]; c=''; } else c+=ch; } } if(c||r.length){ r.push(c); rows.push(r); } return rows.filter(x=>x.some(v=>v.trim())); }
async function resizePhoto(file,max=640){ const url=URL.createObjectURL(file); const img=new Image(); await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;}); const s=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*s); c.height=Math.round(img.height*s); c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); return c.toDataURL('image/jpeg',0.82); }
window.UI={esc,$,ic,toast,modal,fld,inp,sel,donut,legend,bars,csv,parseCSV,resizePhoto};
})();
