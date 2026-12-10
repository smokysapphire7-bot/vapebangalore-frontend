'use strict';
/* product modal · live schema · search · overlay plumbing */
let cdInt=null,lastFocus=null,baseTitle=document.title;
function crossSell(p){
  const pairCat={disposables:'disposables',pods:'eliquids',eliquids:'pods',pouches:'pouches',tobacco:'tobacco'}[p.cat];
  return PRODUCTS.filter(x=>x.cat===pairCat&&x.slug!==p.slug&&x.stock>0).sort((a,b)=>b.rating-a.rating).slice(0,3);
}
function openProduct(slug){
  const p=bySlug(slug);if(!p)return;
  state.modalSlug=slug;state.modalQty=1;
  lastFocus=document.activeElement;
  renderProduct(p);
  $('#prodOvl').classList.add('open');syncLock();
  document.title=`${p.name} — ${inr(p.price)} | ${SITE().name}`;
  state.recent=[slug,...state.recent.filter(x=>x!==slug)].slice(0,6);
  LS.set('vb_recent',state.recent);renderRecent();
  const x=$('#prodCard .modal-x');if(x)x.focus();
  $('#prodCard').scrollTop=0;
}
function closeProduct(){
  $('#prodOvl').classList.remove('open');
  if(cdInt){clearInterval(cdInt);cdInt=null}
  removeLD();state.modalSlug=null;document.title=baseTitle;syncLock();
  if(lastFocus&&lastFocus.isConnected)lastFocus.focus();
}
function renderProduct(p){
  const s=SITE(),faqs=getLongTailFAQs(p),pLD=productLD(p),fLD=faqLD(faqs);
  injectLD('ld-product',pLD);injectLD('ld-faq',fLD);
  const off=p.compareAt?Math.round((1-p.price/p.compareAt)*100):0,oos=p.stock<=0,on=state.hearts.has(p.slug);
  const nicChip=p.cat==='disposables'?p.nic.toUpperCase()+' SALT':p.cat==='pouches'?p.nic.toUpperCase()+' / POUCH':p.cat==='eliquids'?p.nic.toUpperCase()+' '+(p.x.type==='Nic Salt'?'SALT':'FREEBASE'):p.cat==='pods'?'REFILLABLE':p.nic.toUpperCase();
  const badges=(p.isBestseller?'<span class="bdg bdg-best">★ BESTSELLER</span>':'')+(off?`<span class="bdg bdg-off">−${off}%</span>`:'')+(p.isNew?'<span class="bdg bdg-new">NEW</span>':'');
  const stockLine=oos?`<span class="pm-stock"><i style="background:var(--red)"></i><span style="color:var(--rose)">Out of stock — restocking soon</span></span>`:
    p.stock<=5?`<span class="pm-stock"><i style="background:var(--amber)"></i><span style="color:var(--amber)">Only ${p.stock} left — order soon</span></span>`:
    `<span class="pm-stock"><i style="background:var(--green)"></i>In stock · ${p.stock} units ready to dispatch</span>`;
  const serp=`<div class="serp-lbl">GOOGLE RICH-RESULT PREVIEW · GENERATED LIVE FROM THIS PAGE’S SCHEMA</div>
  <div class="serp">
    <div class="serp-site"><span class="serp-fav"><svg width="13" height="13" viewBox="0 0 24 24" fill="#22d3ee"><path d="M13.5 2 L5 13.5 h4.5 L9 22 L19 9.5 h-5 Z"/></svg></span><span><span class="serp-sn">${esc(s.name)}</span><br><span class="serp-url">https://${s.domain} › products › ${p.slug}</span></span></div>
    <div class="serp-title">${esc(p.name)} — ${inr(p.price)} | ${esc(s.name)}</div>
    <div class="serp-desc">${esc(p.excerpt)}</div>
    <div class="serp-rich"><span class="serp-stars">★★★★★</span><span>${p.rating} (${fmtN(p.reviews)} reviews) · ${inr(p.price)} · ${oos?'Out of stock':'In stock'}</span></div>
    ${faqs.slice(0,2).map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
  </div>`;
  $('#prodCard').innerHTML=`
  <button class="modal-x" data-action="prod-close" aria-label="Close product">${I.x}</button>
  <div class="pm-grid" style="--h:${p.hue};--h2:${p.hue2}">
    <div class="pm-left">
      <div class="pm-vis"><div class="pm-badges">${badges}</div>${thumb(p)}</div>
      <div class="pm-notes">${p.notes.map(n=>`<span>${esc(n)}</span>`).join('')}</div>
      ${stockLine}
      <div class="pm-sku"><span>SKU · ${p.slug.toUpperCase()}</span><button data-action="copy-link" data-slug="${p.slug}">${I.share} COPY LINK</button></div>
    </div>
    <div class="pm-right">
      <div class="pm-crumb">${esc(p.brand)} · ${CATS[p.cat].label}</div>
      <h2 class="pm-name">${esc(p.name)}</h2>
      <div class="pm-rate">${starsHTML(p.rating)}<b style="color:var(--text)">${p.rating}</b><span>· ${fmtN(p.reviews)} verified reviews</span></div>
      <div class="pm-price"><strong>${inr(p.price)}</strong>${p.compareAt?`<s>${inr(p.compareAt)}</s><span class="save-chip">SAVE ${inr(p.compareAt-p.price)}</span>`:''}</div>
      ${p.puffs?`<div class="puff-val" style="margin:2px 0 0">${(p.price/p.puffs*100).toFixed(1)} PAISE / PUFF</div>`:''}
      <div class="pm-chips"><span>${chip1(p)}</span><span>${nicChip}</span>${p.x.coil?`<span>${esc(p.x.coil.toUpperCase())}</span>`:''}${p.x.battery?`<span>${esc(p.x.battery.toUpperCase())}</span>`:''}</div>
      <div class="cd-chip">${I.truck}<span>Order within <b id="cdTime">…</b> for ${s.eta} delivery in ${s.city}</span></div>
      ${p.cat==='tobacco'?'<div class="tob-warn">⚠ SMOKING KILLS · SALE STRICTLY TO ADULTS 18+</div>':''}
      <div class="buy-row">
        <div class="qty"><button data-action="mqty" data-d="-1" aria-label="Decrease quantity" ${oos?'disabled':''}>${I.minus}</button><b id="mQty">1</b><button data-action="mqty" data-d="1" aria-label="Increase quantity" ${oos?'disabled':''}>${I.plus}</button></div>
        ${oos?`<button class="btn-p" data-action="notify" data-slug="${p.slug}" style="flex:1">Notify me when restocked</button>`:`<button class="btn-p" data-action="add" data-slug="${p.slug}" data-modal="1">${I.bag} Add to Cart — <span id="mTotal">${inr(p.price)}</span></button>`}
        <button class="pm-heart${on?' on':''}" data-action="heart" data-slug="${p.slug}" data-heart="${p.slug}" aria-label="Save to wishlist" aria-pressed="${on}">${I.heart}</button>
      </div>
      <div class="tabs" role="tablist">
        <button class="tab-btn act" data-action="tab" data-tab="details" role="tab">Details</button>
        <button class="tab-btn" data-action="tab" data-tab="faqs" role="tab">FAQs (4)</button>
        <button class="tab-btn" data-action="tab" data-tab="schema" role="tab">Schema<span class="ok-dot">● LIVE</span></button>
      </div>
      <div class="tab-p" id="tab-details">
        ${buildDesc(p).map(d=>`<p>${esc(d)}</p>`).join('')}
        ${specsRows(p)}
        ${reviewsHTML(p)}
      </div>
      <div class="tab-p" id="tab-faqs" hidden>
        <div class="faq-note" style="margin:0 0 14px"><i></i>AUTO-GENERATED · getLongTailFAQs(product, site) · category: ${p.cat}</div>
        ${faqs.map(accHTML).join('')}
      </div>
      <div class="tab-p" id="tab-schema" hidden>
        ${serp}
        <div class="ld-status">${I.check} Product + FAQPage JSON-LD injected into &lt;head&gt; — eligible for rich snippets</div>
        <div class="jblock">${jhl(pLD)}\n\n${jhl(fLD)}</div>
        <button class="btn-g" data-action="copy-schema" data-slug="${p.slug}">${I.copy} Copy JSON-LD</button>
      </div>
      <div class="cross"><h4>Pairs well with</h4><div class="cross-row">
        ${crossSell(p).map(x=>`<button class="cross-it" data-action="view" data-slug="${x.slug}">${thumb(x)}<div class="cross-nm">${esc(x.name)}</div><div class="cross-pr">${inr(x.price)}</div></button>`).join('')}
      </div></div>
    </div>
  </div>`;
  startCountdown();
}
function startCountdown(){
  if(cdInt)clearInterval(cdInt);
  const tick=()=>{
    const el=$('#cdTime');if(!el){clearInterval(cdInt);cdInt=null;return}
    const now=new Date(),cut=new Date(now);cut.setHours(23,0,0,0);
    if(now>=cut){el.textContent='tomorrow 11 AM';return}
    let d=Math.floor((cut-now)/1000);
    const hh=String(Math.floor(d/3600)).padStart(2,'0'),mm=String(Math.floor(d%3600/60)).padStart(2,'0'),ss=String(d%60).padStart(2,'0');
    el.textContent=`${hh}:${mm}:${ss}`;
  };
  tick();cdInt=setInterval(tick,1000);
}
function syncModalQty(p){
  const q=$('#mQty'),t=$('#mTotal');if(q)q.textContent=state.modalQty;if(t)t.textContent=inr(p.price*state.modalQty);
  const minus=$('#prodCard .qty button[data-d="-1"]');if(minus)minus.disabled=state.modalQty<=1;
}
let searchDeb=null;
function setQuery(v,src){
  state.filters.q=v;state.showAll=false;
  $$('.psearch').forEach(i=>{if(i!==src)i.value=v});
  clearTimeout(searchDeb);searchDeb=setTimeout(renderCatalog,120);
}
function renderSug(v){
  const box=$('#sug'),q=v.trim().toLowerCase();
  if(q.length<2){hideSug();return}
  const hits=PRODUCTS.filter(p=>(p.name+' '+p.brand+' '+p.flavor).toLowerCase().includes(q)).slice(0,6);
  state.sugIdx=-1;
  box.innerHTML=hits.length?hits.map(p=>`<button class="sug-it" role="option" data-action="view" data-slug="${p.slug}"><span class="sug-th">${thumb(p)}</span><span><span class="sug-nm">${esc(p.name)}</span><br><span class="sug-mt">${esc(p.brand)} · ${esc(p.flavor)}</span></span><span class="sug-pr">${inr(p.price)}</span></button>`).join(''):'<div class="sug-none">No matches — press Enter to filter the full catalog.</div>';
  box.classList.add('open');
}
function hideSug(){$('#sug').classList.remove('open');state.sugIdx=-1}
function sugKey(e){
  const items=$$('#sug .sug-it');
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!items.length)return;e.preventDefault();
    state.sugIdx=(state.sugIdx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
    items.forEach((it,i)=>it.classList.toggle('sel',i===state.sugIdx));
  }else if(e.key==='Enter'){
    e.preventDefault();
    if(state.sugIdx>=0&&items[state.sugIdx]){openProduct(items[state.sugIdx].dataset.slug)}
    else{renderCatalog();document.getElementById('shop').scrollIntoView({behavior:REDUCED?'auto':'smooth'})}
    hideSug();e.target.blur();
  }else if(e.key==='Escape'){hideSug()}
}
function closeMenu(){$('#mobileMenu').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')}
function syncLock(){
  const locked=!$('#gate').hidden&&!$('#gate').classList.contains('bye')||['prodOvl','ckOvl','infoOvl','cartOvl'].some(id=>$('#'+id).classList.contains('open'));
  document.body.classList.toggle('lock',locked);
}
function activeOverlay(){
  if(!$('#gate').hidden&&!$('#gate').classList.contains('bye'))return $('#gate');
  for(const id of['infoOvl','ckOvl','prodOvl','cartOvl'])if($('#'+id).classList.contains('open'))return $('#'+id);
  return null;
}
function trapTab(e){
  const ov=activeOverlay();if(!ov)return;
  const f=[...ov.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>el.offsetParent!==null);
  if(!f.length)return;
  const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
