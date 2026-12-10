'use strict';
/* cart drawer + end-to-end checkout */
function cartTotals(){
  const sub=state.cart.reduce((a,i)=>a+bySlug(i.slug).price*i.qty,0);
  const fee=sub===0||sub>=1999?0:49;
  return{sub,fee,total:sub+fee};
}
function renderBadge(){
  const n=state.cart.reduce((a,i)=>a+i.qty,0),b=$('#cartBadge');
  b.textContent=n;b.classList.toggle('show',n>0);
}
function renderCart(){
  const n=state.cart.reduce((a,i)=>a+i.qty,0);
  $('#cartTitle').textContent=n?`· ${n} item${n===1?'':'s'}`:'';
  const{sub,fee,total}=cartTotals(),s=SITE();
  const pct=clamp(sub/1999*100,0,100);
  $('#freeFill').style.width=pct+'%';
  const ft=$('#freeTxt');
  if(sub>=1999){ft.className='free-txt done';ft.innerHTML=`${I.check} FREE delivery unlocked`;}
  else{ft.className='free-txt';ft.innerHTML=`${I.truck} Add <b>${inr(1999-sub)}</b> more for FREE delivery`;}
  $('#freeWrap').style.display=n?'block':'none';
  if(!n){
    $('#cartItems').innerHTML=`<div class="cart-empty">${I.ghost}<h4>Your cart is empty</h4><p>The Nasty Bolt WTF 50K just dropped to ₹4,199 — a good place to start.</p><button class="btn-p" data-action="cart-shop">Shop bestsellers</button></div>`;
    $('#cartFoot').innerHTML='';return;
  }
  $('#cartItems').innerHTML=state.cart.map((i,idx)=>{const p=bySlug(i.slug);return `<div class="ci">
    <span class="ci-th">${thumb(p)}</span>
    <div class="ci-mid"><div class="ci-nm">${esc(p.name)}</div><div class="ci-un">${inr(p.price)} / unit</div>
      <span class="ci-qty"><button data-action="cqty" data-idx="${idx}" data-d="-1" aria-label="Decrease">${I.minus}</button><b>${i.qty}</b><button data-action="cqty" data-idx="${idx}" data-d="1" aria-label="Increase">${I.plus}</button></span>
    </div>
    <div class="ci-right"><button class="ci-rm" data-action="crm" data-idx="${idx}" aria-label="Remove ${esc(p.name)}">${I.x}</button><span class="ci-tot">${inr(p.price*i.qty)}</span></div>
  </div>`}).join('');
  $('#cartFoot').innerHTML=`
    <div class="trow"><span>Subtotal</span><span class="mono">${inr(sub)}</span></div>
    <div class="trow"><span>Delivery</span>${fee?`<span class="mono">${inr(fee)}</span>`:'<span class="free">FREE</span>'}</div>
    <div class="trow total"><span>Total</span><b>${inr(total)}</b></div>
    <div class="eta-line">${I.truck} ${s.eta} DELIVERY · ${s.city.toUpperCase()} · COD &amp; UPI</div>
    <button class="btn-p" id="ckBtn" data-action="ck-open">Proceed to Checkout ${I.arr}</button>
    <button class="clear-cart" data-action="cart-clear">${I.x} Clear cart</button>`;
}
function addToCart(slug,qty,srcEl){
  const p=bySlug(slug);if(!p||p.stock<=0)return;
  const item=state.cart.find(i=>i.slug===slug),cur=item?item.qty:0;
  if(cur>=p.stock){toast(`Only ${p.stock} unit${p.stock===1?'':'s'} of ${p.name} in stock.`,'warn');return}
  const want=clamp(cur+qty,1,p.stock);
  if(want<cur+qty)toast(`Capped at ${p.stock} — that's all we have of ${p.name}.`,'warn');
  if(item)item.qty=want;else state.cart.push({slug,qty:want});
  saveCart();renderCart();renderBadge();
  if(srcEl)flyDot(srcEl);
  toast(`${p.name} added — ${inr(p.price*qty)}`,'success',{label:'View cart',fn:openCart});
}
function removeCartItem(idx){
  const removed=state.cart.splice(idx,1)[0];if(!removed)return;
  saveCart();renderCart();renderBadge();
  toast(`Removed ${bySlug(removed.slug).name}`,'info',{label:'Undo',ms:5200,fn:()=>{state.cart.splice(Math.min(idx,state.cart.length),0,removed);saveCart();renderCart();renderBadge();}});
}
function flyDot(fromEl){
  const target=$('#cartBtn');if(!target||!fromEl.animate)return;
  const a=fromEl.getBoundingClientRect(),b=target.getBoundingClientRect();
  const d=document.createElement('div');d.className='fly';
  d.style.left=(a.left+a.width/2-7)+'px';d.style.top=(a.top+a.height/2-7)+'px';
  document.body.appendChild(d);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
  d.animate([
    {transform:'translate(0,0) scale(1)',opacity:1},
    {transform:`translate(${dx*.5}px,${dy*.5-60}px) scale(.9)`,opacity:1,offset:.5},
    {transform:`translate(${dx}px,${dy}px) scale(.25)`,opacity:.6}
  ],{duration:640,easing:'cubic-bezier(.3,.6,.4,1)'}).onfinish=()=>{
    d.remove();const bd=$('#cartBadge');bd.classList.remove('pop');void bd.offsetWidth;bd.classList.add('pop');
  };
}
function openCart(){closeMenu();$('#cartOvl').classList.add('open');syncLock()}
function closeCart(){$('#cartOvl').classList.remove('open');syncLock()}
const PAY_LABEL={upi:'UPI on delivery',cod:'Cash on delivery',card:'Card on delivery'};
function openCheckout(){
  if(!state.cart.length){toast('Your cart is empty — add something first.','info');return}
  closeCart();state.ckStep='form';state.ckPay='upi';renderCheckout();
  $('#ckOvl').classList.add('open');syncLock();
}
function closeCheckout(){$('#ckOvl').classList.remove('open');syncLock()}
function renderCheckout(){
  const s=SITE();
  if(state.ckStep==='form'){
    const det=LS.get('vb_details',{}),{sub,fee,total}=cartTotals();
    $('#ckCard').innerHTML=`
    <button class="modal-x" data-action="ck-close" aria-label="Close checkout">${I.x}</button>
    <div class="ck-steps"><span class="ck-step act">1 · DETAILS</span><span class="ck-step">2 · CONFIRM</span><span class="ck-step">3 · DONE</span></div>
    <h3>Delivery details</h3><div class="ck-sub">${s.eta} across ${s.city} · pay on delivery, nothing prepaid</div>
    <form id="ckForm" novalidate>
      <div class="f-grid">
        <div class="f-field"><label for="ckName">Full name</label><input id="ckName" type="text" value="${esc(det.name||'')}" placeholder="Who receives the parcel?" autocomplete="name"><span class="ferr">Enter your name</span></div>
        <div class="f-field"><label for="ckPhone">Mobile (WhatsApp)</label><input id="ckPhone" type="tel" maxlength="10" inputmode="numeric" value="${esc(det.phone||'')}" placeholder="10-digit number"><span class="ferr">Enter a valid 10-digit Indian mobile</span></div>
        <div class="f-field full"><label for="ckArea">Delivery area</label><div class="sel-wrap" style="width:100%"><select id="ckArea" style="width:100%"><option value="">Select area…</option>${s.areas.map(a=>`<option${det.area===a?' selected':''}>${esc(a)}</option>`).join('')}<option>Other — ${esc(s.city)}</option></select></div><span class="ferr">Pick your area</span></div>
        <div class="f-field full"><label for="ckAddr">Address</label><textarea id="ckAddr" rows="2" placeholder="Flat / building / street / landmark">${esc(det.addr||'')}</textarea><span class="ferr">Enter a full address (10+ characters)</span></div>
      </div>
      <label style="display:block;font-family:var(--mono);font-size:9.5px;letter-spacing:1.5px;color:var(--mut);margin:16px 0 6px">PAYMENT · ALL ON DELIVERY</label>
      <div class="pay-opts">
        <label class="pay-opt sel"><input type="radio" name="ckPay" value="upi" checked><b>UPI</b><small>ANY APP · QR AT DOOR</small></label>
        <label class="pay-opt"><input type="radio" name="ckPay" value="cod"><b>Cash</b><small>EXACT CHANGE APPRECIATED</small></label>
        <label class="pay-opt"><input type="radio" name="ckPay" value="card"><b>Card</b><small>TAP AT DOOR</small></label>
      </div>
      <div class="ck-total"><span>${state.cart.reduce((a,i)=>a+i.qty,0)} items · delivery ${fee?inr(fee):'FREE'}</span><b>${inr(total)}</b></div>
      <button class="btn-p" id="ckPlace" type="submit" style="width:100%">Place order — ${inr(total)}</button>
    </form>`;
  }else{
    const o=state.lastOrder;
    $('#ckCard').innerHTML=`
    <button class="modal-x" data-action="ck-close" aria-label="Close">${I.x}</button>
    <div class="ck-steps"><span class="ck-step done">1 · DETAILS</span><span class="ck-step done">2 · CONFIRM</span><span class="ck-step act">3 · DONE</span></div>
    <div class="ck-done">${I.okmark}<h3>Order confirmed</h3>
      <div class="oid">${o.id}</div>
      <div class="ck-lines">
        <div><span>ETA</span><b>~${o.eta} → ${esc(o.area)}, ${esc(o.city)}</b></div>
        <div><span>Payment</span><b>${PAY_LABEL[o.pay]} · ${inr(o.total)}</b></div>
        <div><span>Receiver</span><b>${esc(o.name)} · +91 ${esc(o.phone)}</b></div>
        <div><span>Packaging</span><b>Plain, unbranded, sealed</b></div>
      </div>
      <div class="ck-items">${o.items.map(i=>`${i.qty} × ${esc(i.name)} — ${inr(i.price*i.qty)}`).join('<br>')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn-p" style="flex:1" data-action="track">${I.wa} Track on WhatsApp</button><button class="btn-g" style="flex:1;justify-content:center" data-action="ck-done">Continue shopping</button></div>
    </div>`;
  }
}
function placeOrder(){
  const name=$('#ckName'),phone=$('#ckPhone'),area=$('#ckArea'),addr=$('#ckAddr');
  let ok=true;
  const err=(el,bad)=>{el.classList.toggle('err',bad);const fe=el.closest('.f-field').querySelector('.ferr');if(fe)fe.classList.toggle('show',bad);if(bad)ok=false};
  err(name,name.value.trim().length<2);
  err(phone,!/^[6-9]\d{9}$/.test(phone.value.trim()));
  err(area,!area.value);
  err(addr,addr.value.trim().length<10);
  if(!ok){toast('Fix the highlighted fields to place the order.','warn');return}
  const btn=$('#ckPlace');btn.classList.add('btn-load');btn.disabled=true;btn.textContent='Confirming with '+SITE().city+' hub…';
  setTimeout(()=>{
    const{sub,fee,total}=cartTotals(),s=SITE();
    const id=`${s.code}-${new Date().toISOString().slice(2,10).replace(/-/g,'')}-${Math.floor(1000+Math.random()*9000)}`;
    state.lastOrder={id,items:state.cart.map(i=>({name:bySlug(i.slug).name,price:bySlug(i.slug).price,qty:i.qty})),sub,fee,total,
      name:name.value.trim(),phone:phone.value.trim(),area:area.value,addr:addr.value.trim(),pay:state.ckPay,eta:s.eta,city:s.city};
    LS.set('vb_details',{name:state.lastOrder.name,phone:state.lastOrder.phone,area:state.lastOrder.area,addr:state.lastOrder.addr});
    state.cart=[];saveCart();renderCart();renderBadge();
    state.ckStep='done';renderCheckout();
    toast(`Order ${id} confirmed — rider assigned.`,'success');
  },1100);
}
