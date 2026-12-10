'use strict';
/* state · filters · catalog renders · site chrome · B2B */
const state={
  site:LS.get('vb_site','VB'),
  cart:LS.get('vb_cart',[]),
  hearts:new Set(LS.get('vb_hearts',[])),
  recent:LS.get('vb_recent',[]),
  filters:{cat:'all',brands:new Set(),q:'',sort:'featured',stock:false,best:false},
  showAll:false,modalSlug:null,modalQty:1,lastOrder:null,ckStep:'form',ckPay:'upi',sugIdx:-1
};
if(!SITES[state.site])state.site='VB';
state.cart=state.cart.filter(i=>bySlug(i.slug)&&i.qty>0);
const SITE=()=>SITES[state.site];
const saveCart=()=>LS.set('vb_cart',state.cart);
const saveHearts=()=>LS.set('vb_hearts',[...state.hearts]);
function filtered(){
  const f=state.filters,q=f.q.trim().toLowerCase();
  let list=PRODUCTS.filter(p=>
    (f.cat==='all'||p.cat===f.cat)&&
    (!f.brands.size||f.brands.has(p.brand))&&
    (!f.stock||p.stock>0)&&
    (!f.best||p.isBestseller)&&
    (!q||(p.name+' '+p.brand+' '+p.flavor+' '+CATS[p.cat].label).toLowerCase().includes(q)));
  const cmp={
    'featured':(a,b)=>(b.isBestseller-a.isBestseller)||(b.rating-a.rating),
    'price-asc':(a,b)=>a.price-b.price,'price-desc':(a,b)=>b.price-a.price,
    'puffs':(a,b)=>(b.puffs||0)-(a.puffs||0),'rating':(a,b)=>b.rating-a.rating,
    'newest':(a,b)=>(b.isNew-a.isNew)||(b.rating-a.rating)
  }[f.sort];
  return list.sort(cmp);
}
function renderFilterBar(){
  const f=state.filters;
  const counts={all:PRODUCTS.length};Object.keys(CATS).forEach(c=>counts[c]=PRODUCTS.filter(p=>p.cat===c).length);
  $('#catPills').innerHTML=`<button class="pill${f.cat==='all'?' act':''}" data-action="cat" data-cat="all"><i style="background:linear-gradient(90deg,var(--cyan),var(--mag))"></i>All <small>${counts.all}</small></button>`+
    Object.entries(CATS).map(([k,v])=>`<button class="pill${f.cat===k?' act':''}" data-action="cat" data-cat="${k}"><i style="background:${v.dot}"></i>${v.label} <small>${counts[k]}</small></button>`).join('');
  $('#brandChips').innerHTML=BRANDS.map(b=>`<button class="bchip${f.brands.has(b.name)?' act':''}" data-action="brand" data-brand="${esc(b.name)}" aria-pressed="${f.brands.has(b.name)}">${esc(b.name)}<small>${b.count}</small></button>`).join('');
  $('#stockTgl').checked=f.stock;$('#sortSel').value=f.sort;
  const bt=$('#bestTgl');bt.classList.toggle('act',f.best);bt.setAttribute('aria-pressed',f.best);
  const active=f.cat!=='all'||f.brands.size||f.q||f.stock||f.best||f.sort!=='featured';
  $('#resetBtn').classList.toggle('show',!!active);
}
function renderCatalog(){
  renderFilterBar();
  const list=filtered(),f=state.filters;
  const shown=state.showAll?list:list.slice(0,12);
  $('#resCount').textContent=`${list.length} PRODUCT${list.length===1?'':'S'}${list.length>12&&!state.showAll?' · SHOWING 12':''}`;
  $('#qChipWrap').innerHTML=f.q?`<span class="q-chip">“${esc(f.q)}”<button data-action="clear-q" aria-label="Clear search">${I.x}</button></span>`:'';
  $('#grid').innerHTML=list.length?shown.map((p,i)=>cardHTML(p,i)).join(''):
    `<div class="empty">${I.ghost}<h3>Nothing in the vapour</h3><p>No products match this combination of filters. Loosen one and the catalog re-fills instantly.</p><button class="btn-g" data-action="reset-filters">Reset all filters</button></div>`;
  const mb=$('#moreBtn');
  if(list.length>12){mb.hidden=false;mb.innerHTML=state.showAll?'Show less ↑':`Show all ${list.length} products ↓`;}
  else mb.hidden=true;
}
function renderBestsellers(){
  const list=PRODUCTS.filter(p=>p.isBestseller).sort((a,b)=>b.rating-a.rating).slice(0,8);
  $('#bestGrid').innerHTML=list.map((p,i)=>cardHTML(p,i)).join('');
}
function renderRecent(){
  const items=state.recent.map(bySlug).filter(Boolean).slice(0,6);
  $('#recentSec').hidden=!items.length;
  $('#recentRow').innerHTML=items.map(p=>`<button class="recent-it" data-action="view" data-slug="${p.slug}"><span class="recent-th">${thumb(p)}</span><span><span class="recent-nm">${esc(p.name)}</span><br><span class="recent-pr">${inr(p.price)}</span></span></button>`).join('');
}
function renderClub(){
  const meta=[
    {slug:'nasty-bolt-wtf-50k',tag:'MOST POWERFUL',tc:'var(--mag)',feat:true,line:'Triple-mesh fury with a live digital suite. The output king of the club — now at its lowest price ever.'},
    {slug:'iget-move-50k',tag:'FOR PROFESSIONALS',tc:'var(--blue)',feat:false,line:'Two tanks, one rotary twist. Low-nicotine variety engineered for long workdays and back-to-back meetings.'},
    {slug:'crown-bar-50k',tag:'BEGINNER FRIENDLY',tc:'var(--green)',feat:false,line:'The gentle on-ramp: mellow 10mg, one perfect profile, zero learning curve — and the cheapest puff in the club.'}
  ];
  $('#clubGrid').innerHTML=meta.map(m=>{const p=bySlug(m.slug);return `<div class="club-card rv${m.feat?' feat':''}" style="--h:${p.hue}">
    ${m.feat?'<span class="club-ribbon">EDITOR’S PICK</span>':''}
    <span class="club-tag" style="color:${m.tc};border-color:color-mix(in srgb,${m.tc} 45%,transparent);background:color-mix(in srgb,${m.tc} 9%,transparent)">${m.tag}</span>
    <div class="club-vis">${thumb(p)}</div>
    <h3>${esc(p.name)}</h3><p>${m.line}</p>
    <div class="club-specs">
      <div><span>PUFFS</span><b>50,000</b></div>
      <div><span>NICOTINE</span><b>${esc(p.nic)}${p.nic==='10mg'?' · low':''}</b></div>
      <div><span>SIGNATURE</span><b>${esc(p.x.dual&&p.x.dual!=='Single tank'?p.x.dual:(p.x.display||p.x.coil))}</b></div>
    </div>
    <div class="club-price"><strong>${inr(p.price)}</strong><span>${(p.price/p.puffs*100).toFixed(1)}P / PUFF</span>${p.compareAt?`<s class="mono" style="font-size:12px">${inr(p.compareAt)}</s>`:''}</div>
    <div class="club-cta"><button class="btn-g" data-action="view" data-slug="${p.slug}">Full specs</button><button class="add-btn" style="width:46px;height:46px" data-action="add" data-slug="${p.slug}" aria-label="Add ${esc(p.name)} to cart">${I.bag}</button></div>
  </div>`}).join('');
  $('#clubNote').innerHTML=`All three flagships ship <b>FREE</b> across ${SITE().city} — delivered in <b>${SITE().eta}</b>, sealed and scratch-code verified.`;
  rvObserve($('#clubGrid'));
}
function renderB2B(){
  const s=SITE();
  $('#b2bSub').textContent=`From ${s.b2b.tech[0]} to ${s.b2b.hotel[0]} — we already supply ${s.city}'s tech parks, hospitals, luxury hotels and showrooms. Standing orders, margin-friendly tiers, one WhatsApp away.`;
  $('#b2bCity').textContent=`for ${s.city}`;
  const cards=[
    {ic:I.build,t:'Tech Parks & Co-working',d:`Standing orders for floors across the ${s.city} tech corridor. Weekly bulk drops, GST invoices, one account manager.`,a:s.b2b.tech},
    {ic:I.hosp,t:'Hospital Precincts',d:'Discreet supply for staff residences near major hospitals. Unbranded packaging and timed night deliveries.',a:s.b2b.hosp},
    {ic:I.hotel,t:'Luxury Hotels',d:'Concierge-grade supply for premium properties — flagship 50K devices and pouches with white-label invoicing.',a:s.b2b.hotel},
    {ic:I.car,t:'Showrooms & Wash Studios',d:'Lounges and detailing studios keep ZYN and disposables at the counter. Margin-friendly tiers from 10 units.',a:s.b2b.auto}
  ];
  $('#b2bCards').innerHTML=cards.map(c=>`<div class="loc-card rv"><span class="loc-tag">BULK TIERS LIVE</span><div class="loc-ic">${c.ic}</div><h3>${c.t}</h3><p>${c.d}</p><div class="loc-areas">${c.a.map(a=>`<span>${esc(a)}</span>`).join('')}</div></div>`).join('');
  renderB2BForm();rvObserve($('#b2bCards'));
}
function renderB2BForm(){
  const s=SITE();
  $('#b2bFormWrap').innerHTML=`<form id="b2bForm" novalidate>
    <div class="form-title">Request a bulk quote</div>
    <div class="form-sub">${s.city} B2B desk · response within 2 business hours</div>
    <div class="f-grid">
      <div class="f-field"><label for="b2bBiz">Business name</label><input id="b2bBiz" type="text" placeholder="e.g. Ceramic Pro HSR" autocomplete="organization"><span class="ferr">Enter your business name</span></div>
      <div class="f-field"><label for="b2bName">Contact person</label><input id="b2bName" type="text" placeholder="Full name" autocomplete="name"><span class="ferr">Enter a contact name</span></div>
      <div class="f-field"><label for="b2bPhone">WhatsApp number</label><input id="b2bPhone" type="tel" placeholder="10-digit mobile" maxlength="10" inputmode="numeric"><span class="ferr">Enter a valid 10-digit Indian mobile</span></div>
      <div class="f-field"><label for="b2bArea">Area</label><div class="sel-wrap" style="width:100%"><select id="b2bArea" style="width:100%"><option value="">Select area…</option>${s.areas.map(a=>`<option>${esc(a)}</option>`).join('')}<option>Other — ${esc(s.city)}</option></select></div><span class="ferr">Pick your delivery area</span></div>
      <div class="f-field"><label for="b2bCat">Interested in</label><div class="sel-wrap" style="width:100%"><select id="b2bCat" style="width:100%"><option>Mixed catalog</option><option>50K Club flagships</option><option>Disposables</option><option>Nicotine pouches</option><option>E-liquids &amp; pods</option><option>Tobacco</option></select></div></div>
      <div class="f-field"><label>Monthly volume</label><div class="vol-step"><button type="button" data-action="vol" data-d="-5" aria-label="Decrease volume">${I.minus}</button><b id="b2bVolTxt">20</b><small>UNITS</small><button type="button" data-action="vol" data-d="5" aria-label="Increase volume">${I.plus}</button></div><input type="hidden" id="b2bVol" value="20"></div>
      <div class="f-field full"><button class="btn-p" type="submit" style="width:100%">Request bulk quote ${I.arr}</button></div>
    </div>
  </form>`;
}
function b2bSuccess(){
  const s=SITE(),ref=`${s.code}-B2B-${String(Date.now()).slice(-4)}`;
  $('#b2bFormWrap').innerHTML=`<div class="b2b-ok">${I.okmark}<h3>Quote request received</h3><div class="ref">REF · ${ref}</div><p>Our ${s.city} B2B desk will WhatsApp you within 2 business hours with tiered pricing and a dispatch plan.</p><button class="btn-g" data-action="b2b-new">New request</button></div>`;
  toast(`B2B quote ${ref} logged — the ${s.city} desk is on it.`,'success');
}
function accHTML(f){return `<div class="acc"><button class="acc-q" data-action="acc" aria-expanded="false"><span>${esc(f.q)}</span>${I.chev}</button><div class="acc-p"><p>${esc(f.a)}</p></div></div>`}
function renderSiteFAQs(){
  const s=SITE();
  const faqs=[
    {q:`How fast is delivery in ${s.city}?`,a:`Core localities — ${s.areas.slice(0,3).join(', ')} — receive orders in ${s.eta}. Our full network covers ${s.locations} localities. Same-day cutoff is 11 PM; delivery is ₹49 flat and free on orders over ₹1,999.`},
    {q:'Are all products 100% authentic?',a:'Yes. Every device, can and bottle is a sealed import with a manufacturer scratch-code or batch QR. Verify before first use on the brand\u2019s official portal. A failed code means a 48-hour replacement, no questions asked.'},
    {q:'What payment methods do you accept?',a:'UPI (any app), cash on delivery, and card-on-delivery. Nothing needs to be prepaid — pay when the rider hands over your sealed parcel.'},
    {q:'Is the packaging discreet?',a:'Completely. Plain unbranded mailers, no product names on the label, no logos on the box. Riders follow a call-on-arrival protocol by default.'},
    {q:'What is your return policy?',a:'Hygiene products can\u2019t be returned once opened. Sealed manufacturing defects are replaced within 48 hours of delivery — send an unboxing photo to the concierge and we dispatch a replacement immediately.'},
    {q:'Do you supply businesses in bulk?',a:`Yes — tech parks, hospitals, hotels and showrooms across ${s.city}. GST invoices, tiered pricing from 10 units per SKU, timed discreet drops and a dedicated account manager. Use the B2B quote form above.`}
  ];
  $('#faqList').innerHTML=faqs.map(accHTML).join('');
}
function applyChrome(){
  const s=SITE();
  document.documentElement.style.setProperty('--acc',s.acc);
  document.documentElement.style.setProperty('--acc2',s.acc2);
  $('#logoName').textContent=s.name;
  $('#logoTag').textContent=`${s.city.toUpperCase()} · ${s.tag}`;
  $('#heroSiteLine').textContent=`${s.eta} delivery across ${s.city} · COD & UPI`;
  $('#trustEta').textContent=`${s.eta} ${s.city} delivery`;
  $('#statLoc').textContent=s.locations;
  $('#statLocLbl').textContent=`${s.city.toUpperCase()} LOCALITIES`;
  $('#footName').textContent=s.name;$('#footName2').textContent=s.name;
  $('#footMail').textContent=`care@${s.domain}`;
  $('#footAddr').textContent=s.wh;
  baseTitle=`${s.name} — Premium Vapes · ${s.eta} Delivery in ${s.city}`;
  if(!state.modalSlug)document.title=baseTitle;
  $$('.sw-btn').forEach(b=>b.classList.toggle('act',b.dataset.site===state.site));
  $('#mmSwitcher').innerHTML=['VIM','VDB','VB'].map(k=>`<button data-action="switch-site" data-site="${k}" class="${k===state.site?'act':''}">${SITES[k].name}<small>${SITES[k].city.toUpperCase()} · ${SITES[k].eta}</small></button>`).join('');
  renderNetCards();siteLD();
  if(vapor)vapor.palette=[s.acc,'#22d3ee','#e879f9'];
}
function renderNetCards(){
  $('#netCards').innerHTML=['VIM','VDB','VB'].map(k=>{const s=SITES[k];return `<button class="net-card${k===state.site?' act':''}" data-action="switch-site" data-site="${k}">
    <div class="net-top"><span class="net-dot"></span><span class="net-live">LIVE · VERCEL</span></div>
    <div class="net-name">${s.name}</div>
    <div class="net-meta">${s.city} · ${s.eta} delivery<br>47 products · 214 pages · ${s.locations} areas</div>
  </button>`}).join('')+`<div class="net-card soon"><div class="net-top"><span class="net-dot"></span><span class="net-live">FORKING SOON</span></div><div class="net-name">VapeDelhi</div><div class="net-meta">LOCATION_COUNT: 0 → 24<br>AREAS[] seeded · Q1 2027</div></div>`;
}
function switchSite(code){
  if(!SITES[code]||code===state.site)return;
  if(state.modalSlug)closeProduct();
  closeCheckout();closeMenu();hideSug();
  state.site=code;LS.set('vb_site',code);
  applyChrome();renderClub();renderB2B();renderSiteFAQs();renderCart();
  toast(`Switched to ${SITES[code].name} — ${SITES[code].city} mode live.`,'info');
}
function renderMarquee(){
  const set=BRANDS.slice(0,12).map(b=>`<button class="mq-brand" data-action="brand-scroll" data-brand="${esc(b.name)}">${esc(b.name.toUpperCase())}<sup>${b.count}</sup></button>`).join('');
  $('#marquee').innerHTML=`<div class="mq-set">${set}</div><div class="mq-set" aria-hidden="true">${set}</div>`;
}
