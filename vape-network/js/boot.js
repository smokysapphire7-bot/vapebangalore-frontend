'use strict';
/* vapor canvas · observers · global events · init */
const hexA=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
class Vapor{
  constructor(cv){this.cv=cv;this.ctx=cv.getContext('2d');this.on=false;this.raf=0;this.last=0;this.palette=[SITE().acc,'#22d3ee','#e879f9'];this.resize()}
  pick(){return this.palette[Math.floor(Math.random()*this.palette.length)]}
  resize(){
    const r=this.cv.parentElement.getBoundingClientRect();
    this.w=Math.max(r.width,320);this.h=Math.max(r.height,320);
    const d=Math.min(window.devicePixelRatio||1,1.5);
    this.cv.width=this.w*d;this.cv.height=this.h*d;this.ctx.setTransform(d,0,0,d,0,0);
    const n=this.w<720?14:26;
    this.ps=Array.from({length:n},()=>this.spawn(true));
    this.sp=Array.from({length:this.w<720?8:14},()=>this.spark(true));
    if(REDUCED)this.frame(performance.now(),true);
  }
  spawn(init){return{x:Math.random()*this.w,y:init?Math.random()*this.h:this.h+90,r:50+Math.random()*110,vy:-(.012+Math.random()*.03),vx:(Math.random()-.5)*.012,a:.025+Math.random()*.05,ph:Math.random()*6.28,c:this.pick()}}
  spark(init){return{x:Math.random()*this.w,y:init?Math.random()*this.h:this.h+10,r:.8+Math.random()*1.8,vy:-(.03+Math.random()*.06),a:.25+Math.random()*.5,c:this.pick()}}
  frame(t,once){
    const dt=this.last?Math.min(t-this.last,50):16;this.last=t;
    const c=this.ctx;c.clearRect(0,0,this.w,this.h);c.globalCompositeOperation='lighter';
    for(const p of this.ps){
      p.y+=p.vy*dt;p.x+=p.vx*dt+Math.sin(t*.0004+p.ph)*.08;
      if(p.y<-p.r*1.2)Object.assign(p,this.spawn(false));
      const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      g.addColorStop(0,hexA(p.c,p.a));g.addColorStop(1,hexA(p.c,0));
      c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill();
    }
    for(const s of this.sp){
      s.y+=s.vy*dt;if(s.y<-4)Object.assign(s,this.spark(false));
      c.fillStyle=hexA(s.c,s.a);c.beginPath();c.arc(s.x,s.y,s.r,0,6.283);c.fill();
    }
    if(!once&&this.on)this.raf=requestAnimationFrame(tt=>this.frame(tt));
  }
  start(){if(this.on||REDUCED)return;this.on=true;this.last=0;this.raf=requestAnimationFrame(t=>this.frame(t))}
  stop(){this.on=false;cancelAnimationFrame(this.raf)}
}
let vapor=null,heroVisible=true;
let rvIO,spyIO,cntIO;
function rvObserve(root=document){root.querySelectorAll('.rv:not(.on)').forEach(el=>rvIO.observe(el))}
function initObservers(){
  rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');rvIO.unobserve(e.target)}}),{threshold:.12});
  rvObserve();
  cntIO=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;cntIO.unobserve(e.target);
    const el=e.target,target=+el.dataset.count;
    if(REDUCED){el.textContent=fmtN(target);return}
    const t0=performance.now(),dur=1200;
    const step=t=>{const k=Math.min((t-t0)/dur,1),ease=1-Math.pow(1-k,3);el.textContent=fmtN(Math.round(target*ease));if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }),{threshold:.4});
  $$('[data-count]').forEach(el=>cntIO.observe(el));
  spyIO=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting)$$('#navLinks a').forEach(a=>a.classList.toggle('act',a.dataset.spy===e.target.id));
  }),{rootMargin:'-40% 0px -55% 0px'});
  ['bestsellers','club','shop','b2b','faq'].forEach(id=>spyIO.observe(document.getElementById(id)));
  new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting;if(vapor){heroVisible&&!document.hidden?vapor.start():vapor.stop()}},{threshold:.02}).observe($('#top'));
}
function bindEvents(){
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-action]');
    if(!e.target.closest('.search-wrap'))hideSug();
    if(!e.target.closest('#mobileMenu')&&!e.target.closest('#burger'))closeMenu();
    if(!t)return;
    const a=t.dataset.action,slug=t.dataset.slug;
    switch(a){
      case 'gate-enter':{
        LS.set('vb_age',1);
        const g=$('#gate');g.classList.add('bye');
        setTimeout(()=>{g.hidden=true;syncLock()},460);
        document.body.classList.add('entered');syncLock();
        deployToast();break;
      }
      case 'gate-under':
        $('#gateCard').innerHTML=`<span class="gate-warn">ACCESS RESTRICTED</span><div class="gate-age" style="font-size:46px;margin:18px 0">18+</div><p>This store is strictly for adults. Come back when you're 18 or older.</p><a class="btn-g" style="justify-content:center" href="https://www.google.com">Leave this site</a>`;break;
      case 'switch-site':switchSite(t.dataset.site);break;
      case 'menu':{const m=$('#mobileMenu'),open=!m.classList.contains('open');m.classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',open);break}
      case 'nav-link':closeMenu();break;
      case 'scroll-top':break;
      case 'view':hideSug();closeMenu();openProduct(slug);break;
      case 'add':{
        const p=bySlug(slug);if(!p)break;
        const qty=t.dataset.modal?state.modalQty:1;
        addToCart(slug,qty,t);
        const orig=t.innerHTML;t.classList.add('added');
        t.innerHTML=t.classList.contains('add-btn')?I.check:`${I.check} Added to cart`;
        setTimeout(()=>{if(t.isConnected){t.innerHTML=orig;t.classList.remove('added')}},1200);
        break;
      }
      case 'heart':{
        const on=!state.hearts.has(slug);
        on?state.hearts.add(slug):state.hearts.delete(slug);saveHearts();
        $$(`[data-heart="${slug}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
        toast(on?`${bySlug(slug).name} saved to wishlist`:'Removed from wishlist','info');break;
      }
      case 'notify':toast(`We'll WhatsApp you the moment ${bySlug(slug).name} is back in stock.`,'success');break;
      case 'mqty':{
        const p=bySlug(state.modalSlug);if(!p)break;
        const next=state.modalQty+ +t.dataset.d;
        if(next>p.stock){toast(`Only ${p.stock} in stock.`,'warn');break}
        state.modalQty=clamp(next,1,Math.max(p.stock,1));syncModalQty(p);break;
      }
      case 'acc':{
        const item=t.closest('.acc'),open=item.classList.toggle('open');
        t.setAttribute('aria-expanded',open);
        const pan=item.querySelector('.acc-p');
        pan.style.maxHeight=open?pan.scrollHeight+'px':'0px';break;
      }
      case 'tab':{
        $$('#prodCard .tab-btn').forEach(b=>b.classList.toggle('act',b===t));
        $$('#prodCard .tab-p').forEach(pn=>pn.hidden=pn.id!=='tab-'+t.dataset.tab);break;
      }
      case 'copy-schema':{
        const p=bySlug(slug);
        copyText(JSON.stringify([productLD(p),faqLD(getLongTailFAQs(p))],null,2),'JSON-LD copied — paste into any validator.');break;
      }
      case 'copy-link':copyText(`https://${SITE().domain}/products/${slug}`,'Product link copied.');break;
      case 'cart-open':openCart();break;
      case 'cart-close':closeCart();break;
      case 'cart-shop':closeCart();document.getElementById('bestsellers').scrollIntoView({behavior:REDUCED?'auto':'smooth'});break;
      case 'cqty':{
        const idx=+t.dataset.idx,d=+t.dataset.d,item=state.cart[idx];if(!item)break;
        const p=bySlug(item.slug);
        if(d<0&&item.qty<=1){removeCartItem(idx);break}
        if(d>0&&item.qty>=p.stock){toast(`Only ${p.stock} in stock.`,'warn');break}
        item.qty+=d;saveCart();renderCart();renderBadge();break;
      }
      case 'crm':removeCartItem(+t.dataset.idx);break;
      case 'cart-clear':{
        const stash=[...state.cart];state.cart=[];saveCart();renderCart();renderBadge();
        toast('Cart cleared','info',{label:'Undo',ms:5200,fn:()=>{state.cart=stash;saveCart();renderCart();renderBadge()}});break;
      }
      case 'ck-open':openCheckout();break;
      case 'ck-close':closeCheckout();break;
      case 'ck-done':closeCheckout();toast(`Order ${state.lastOrder.id} is on its way — ${state.lastOrder.eta} ETA.`,'info');break;
      case 'track':toast(`Live tracking link sent to +91 ${state.lastOrder.phone}.`,'info');break;
      case 'cat':state.filters.cat=t.dataset.cat;state.showAll=false;renderCatalog();break;
      case 'brand':{
        const b=t.dataset.brand;
        state.filters.brands.has(b)?state.filters.brands.delete(b):state.filters.brands.add(b);
        state.showAll=false;renderCatalog();break;
      }
      case 'brand-scroll':{
        state.filters.brands=new Set([t.dataset.brand]);state.showAll=false;renderCatalog();
        document.getElementById('shop').scrollIntoView({behavior:REDUCED?'auto':'smooth'});break;
      }
      case 'best-toggle':state.filters.best=!state.filters.best;state.showAll=false;renderCatalog();break;
      case 'shop-best':state.filters.best=true;state.filters.cat='all';state.showAll=false;renderCatalog();document.getElementById('shop').scrollIntoView({behavior:REDUCED?'auto':'smooth'});break;
      case 'reset-filters':
        state.filters={cat:'all',brands:new Set(),q:'',sort:'featured',stock:false,best:false};
        state.showAll=false;$$('.psearch').forEach(i=>i.value='');renderCatalog();break;
      case 'clear-q':state.filters.q='';$$('.psearch').forEach(i=>i.value='');renderCatalog();break;
      case 'show-more':
        state.showAll=!state.showAll;renderCatalog();
        if(!state.showAll)document.getElementById('shop').scrollIntoView({behavior:REDUCED?'auto':'smooth'});break;
      case 'foot-cat':
        state.filters.cat=t.dataset.cat;state.filters.brands=new Set();state.showAll=false;renderCatalog();
        document.getElementById('shop').scrollIntoView({behavior:REDUCED?'auto':'smooth'});break;
      case 'vol':{
        const inp=$('#b2bVol');let v=clamp(+inp.value+ +t.dataset.d,10,500);
        inp.value=v;$('#b2bVolTxt').textContent=v;break;
      }
      case 'b2b-new':renderB2BForm();break;
      case 'info':openInfo(t.dataset.key);break;
      case 'info-close':closeInfo();break;
      case 'prod-close':closeProduct();break;
      case 'whatsapp':toast('Concierge: +91 98450 00000 · 10 AM–11 PM IST · replies in ~5 min.','info');break;
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.classList.contains('psearch')){setQuery(e.target.value,e.target);if(e.target.id==='navSearch')renderSug(e.target.value);else hideSug()}
    if(e.target.classList.contains('err')){e.target.classList.remove('err');const fe=e.target.closest('.f-field')?.querySelector('.ferr');if(fe)fe.classList.remove('show')}
    if(e.target.id==='b2bPhone'||e.target.id==='ckPhone')e.target.value=e.target.value.replace(/\D/g,'').slice(0,10);
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='stockTgl'){state.filters.stock=e.target.checked;state.showAll=false;renderCatalog()}
    if(e.target.id==='sortSel'){state.filters.sort=e.target.value;renderCatalog()}
    if(e.target.name==='ckPay'){state.ckPay=e.target.value;$$('.pay-opt').forEach(o=>o.classList.toggle('sel',o.querySelector('input').checked))}
  });
  document.addEventListener('focusin',e=>{if(e.target.id==='navSearch'&&e.target.value.trim().length>=2)renderSug(e.target.value)});
  document.addEventListener('submit',e=>{
    if(e.target.id==='ckForm'){e.preventDefault();placeOrder()}
    if(e.target.id==='b2bForm'){
      e.preventDefault();
      const biz=$('#b2bBiz'),nm=$('#b2bName'),ph=$('#b2bPhone'),ar=$('#b2bArea');let ok=true;
      const err=(el,bad)=>{el.classList.toggle('err',bad);const fe=el.closest('.f-field').querySelector('.ferr');if(fe)fe.classList.toggle('show',bad);if(bad)ok=false};
      err(biz,biz.value.trim().length<2);err(nm,nm.value.trim().length<2);
      err(ph,!/^[6-9]\d{9}$/.test(ph.value.trim()));err(ar,!ar.value);
      if(ok)b2bSuccess();else toast('Fix the highlighted fields to send the quote request.','warn');
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.target.classList&&e.target.classList.contains('psearch')&&e.target.id==='navSearch'){sugKey(e);if(['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key))return}
    if(e.key==='Escape'){
      if($('#sug').classList.contains('open')){hideSug();return}
      if($('#infoOvl').classList.contains('open')){closeInfo();return}
      if($('#ckOvl').classList.contains('open')){closeCheckout();return}
      if($('#prodOvl').classList.contains('open')){closeProduct();return}
      if($('#cartOvl').classList.contains('open')){closeCart();return}
      closeMenu();return;
    }
    if(e.key==='Tab'){trapTab(e);return}
    if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!activeOverlay()){
      e.preventDefault();
      const nav=$('#navSearch');
      if(nav.offsetParent!==null)nav.focus();else $('#catSearch').focus();
    }
  });
  let scrollTick=false;
  window.addEventListener('scroll',()=>{
    if(scrollTick)return;scrollTick=true;
    requestAnimationFrame(()=>{
      $('#header').classList.toggle('scrolled',scrollY>10);
      if(!REDUCED&&scrollY<1100){
        $('#devStage').style.transform=`translateY(${Math.min(scrollY*.07,70)}px)`;
        $('#devWm').style.transform=`translateY(${Math.min(scrollY*.12,120)}px)`;
      }
      scrollTick=false;
    });
  },{passive:true});
  let rsz=null;
  window.addEventListener('resize',()=>{
    clearTimeout(rsz);rsz=setTimeout(()=>{
      if(vapor)vapor.resize();
      $$('.acc.open .acc-p').forEach(p=>p.style.maxHeight=p.scrollHeight+'px');
    },160);
  });
  document.addEventListener('visibilitychange',()=>{
    if(!vapor)return;
    document.hidden?vapor.stop():(heroVisible&&vapor.start());
  });
}
function deployToast(){
  try{if(sessionStorage.getItem('vb_deploy'))return;sessionStorage.setItem('vb_deploy','1')}catch(e){}
  setTimeout(()=>toast('▲ v2.4.1 deployed — Nasty Bolt WTF 50K → ₹4,199 · isBestseller: true · FAQ schema live','success',{ms:6000}),900);
}
function init(){
  $('#devWrap').innerHTML=heroDevice();
  applyChrome();
  renderMarquee();renderBestsellers();renderClub();renderCatalog();renderRecent();
  renderB2B();renderSiteFAQs();renderCart();renderBadge();
  bindEvents();initObservers();
  vapor=new Vapor($('#vapor'));
  if(heroVisible&&!REDUCED)vapor.start();
  const aged=LS.get('vb_age',0);
  if(aged){document.body.classList.add('entered');deployToast()}
  else{$('#gate').hidden=false;syncLock();setTimeout(()=>$('#gateEnter').focus(),80)}
  const qp=new URLSearchParams(location.search).get('p');
  if(qp&&bySlug(qp)&&aged)openProduct(qp);
}
init();
