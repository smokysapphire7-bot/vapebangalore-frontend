'use strict';
/* helpers · SVG renders · FAQ engine · JSON-LD · UI primitives */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const fmtN=n=>Number(n).toLocaleString('en-IN');
const kfmt=n=>n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'k':String(n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let GID=0;
const I={
  plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M12 5v14M5 12h14"/></svg>',
  minus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12h14"/></svg>',
  x:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><path d="m4.5 12.5 5 5 10-11"/></svg>',
  heart:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20.5s-8-4.9-8-11a4.6 4.6 0 0 1 8-3.1 4.6 4.6 0 0 1 8 3.1c0 6.1-8 11-8 11Z"/></svg>',
  chev:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>',
  arr:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>',
  bag:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 7h12l1.2 13H4.8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
  bolt:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2 L5 13.5 h4.5 L9 22 L19 9.5 h-5 Z"/></svg>',
  copy:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  share:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3v12m0-12 4 4m-4-4-4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  truck:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/></svg>',
  build:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="12" height="18" rx="1.5"/><path d="M16 9h4v12h-4M8 7h2m2 0h2M8 11h2m2 0h2M8 15h2m2 0h2M10 21v-3h2v3"/></svg>',
  hosp:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M12 9v6m-3-3h6M9 21v-2h6v2"/></svg>',
  hotel:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21h18M5 21V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 5v16M15 10h4v11"/><path d="M8 7h1m2 0h1M8 11h1m2 0h1M8 15h1m2 0h1"/></svg>',
  car:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 13 5.8 7.5A2 2 0 0 1 7.7 6h8.6a2 2 0 0 1 1.9 1.5L20 13v5h-2.5v-1.5h-11V18H4Z"/><circle cx="7.5" cy="14.5" r="1.2"/><circle cx="16.5" cy="14.5" r="1.2"/></svg>',
  wa:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Z"/></svg>',
  ghost:'<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 3a7 7 0 0 0-7 7v10l2.4-2 2.3 2 2.3-2 2.3 2 2.3-2 2.4 2V10a7 7 0 0 0-7-7Z"/><circle cx="9.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="14.5" cy="10.5" r=".8" fill="currentColor"/></svg>',
  okmark:'<svg class="okmark" viewBox="0 0 72 72"><circle cx="36" cy="36" r="33"/><path d="M22 37.5 32 47l18-21"/></svg>'
};
function thumb(p){
  const u=++GID,h=p.hue,h2=p.hue2;
  const defs=`<defs><linearGradient id="b${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222b47"/><stop offset="1" stop-color="#0c1120"/></linearGradient><linearGradient id="a${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${h}"/><stop offset="1" stop-color="${h2}"/></linearGradient><radialGradient id="g${u}"><stop offset="0" stop-color="${h}" stop-opacity=".5"/><stop offset="1" stop-color="${h}" stop-opacity="0"/></radialGradient></defs>`;
  let body='';
  const mono=`font-family="'JetBrains Mono',monospace"`;
  if(p.cat==='disposables'){
    const lbl=p.puffs>=1000?(p.puffs/1000)+'K':p.puffs;
    body=`<rect x="86" y="16" width="28" height="18" rx="8" fill="#1b2236"/><rect x="70" y="30" width="60" height="142" rx="17" fill="url(#b${u})" stroke="url(#a${u})" stroke-width="1.6"/><rect x="80" y="44" width="40" height="34" rx="7" fill="#060913" stroke="rgba(255,255,255,.14)"/><text x="100" y="65" text-anchor="middle" ${mono} font-size="13" font-weight="700" fill="${h}">${lbl}</text><text x="100" y="73" text-anchor="middle" ${mono} font-size="4.6" letter-spacing="1.4" fill="#98a2c0">PUFFS</text><rect x="78" y="92" width="44" height="60" rx="9" fill="url(#a${u})" opacity=".88"/><text x="100" y="126" text-anchor="middle" ${mono} font-size="7" font-weight="700" fill="#070a14">${esc(p.brand.toUpperCase().slice(0,9))}</text><circle cx="100" cy="163" r="3" fill="${h2}"/><rect x="74" y="36" width="9" height="130" rx="4.5" fill="#fff" opacity=".05"/>`;
  }else if(p.cat==='pods'){
    body=`<rect x="88" y="24" width="24" height="14" rx="6" fill="#1b2236"/><rect x="74" y="36" width="52" height="132" rx="15" fill="url(#b${u})" stroke="url(#a${u})" stroke-width="1.6"/><rect x="82" y="46" width="36" height="36" rx="9" fill="url(#a${u})" opacity=".85"/><rect x="82" y="46" width="36" height="12" rx="6" fill="#fff" opacity=".14"/><circle cx="100" cy="112" r="7" fill="none" stroke="url(#a${u})" stroke-width="2"/><rect x="88" y="132" width="24" height="5" rx="2.5" fill="${h}" opacity=".8"/><rect x="78" y="42" width="7" height="120" rx="3.5" fill="#fff" opacity=".05"/>`;
  }else if(p.cat==='pouches'){
    body=`<circle cx="100" cy="104" r="54" fill="url(#a${u})"/><circle cx="100" cy="104" r="54" fill="none" stroke="#fff" stroke-opacity=".18"/><path d="M52 88 A54 54 0 0 1 148 88" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><circle cx="100" cy="104" r="41" fill="#0b101f" opacity=".93"/><text x="100" y="100" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-size="17" font-weight="700" fill="#fff">${esc(p.brand.toUpperCase())}</text><text x="100" y="117" text-anchor="middle" ${mono} font-size="10" font-weight="700" fill="${h}">${esc(p.nic)}</text><text x="100" y="131" text-anchor="middle" ${mono} font-size="4.8" letter-spacing="1.2" fill="#98a2c0">NICOTINE POUCHES</text>`;
  }else if(p.cat==='eliquids'){
    const vol=p.x.volume||'60ml';
    body=`<rect x="87" y="22" width="26" height="20" rx="5" fill="#1b2236"/><rect x="92" y="40" width="16" height="12" fill="#151b30"/><rect x="74" y="50" width="52" height="122" rx="13" fill="url(#b${u})" stroke="url(#a${u})" stroke-width="1.6"/><rect x="79" y="88" width="42" height="79" rx="9" fill="url(#a${u})" opacity=".75"/><rect x="79" y="98" width="42" height="38" rx="5" fill="#0b101f" opacity=".88"/><text x="100" y="114" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-size="8" font-weight="700" fill="#fff">NASTY</text><text x="100" y="127" text-anchor="middle" ${mono} font-size="7.5" font-weight="700" fill="${h}">${vol.toUpperCase()}</text><rect x="78" y="56" width="8" height="110" rx="4" fill="#fff" opacity=".06"/>`;
  }else{
    const bn=p.brand.toUpperCase(),fs=bn.length>8?6.4:8;
    body=`<rect x="72" y="38" width="56" height="134" rx="9" fill="url(#b${u})" stroke="url(#a${u})" stroke-width="1.6"/><path d="M72 68 h56" stroke="#fff" stroke-opacity=".16"/><rect x="72" y="78" width="56" height="36" fill="url(#a${u})" opacity=".9"/><text x="100" y="100" text-anchor="middle" font-family="'Space Grotesk',sans-serif" font-size="${fs}" font-weight="700" fill="#070a14">${esc(bn)}</text><rect x="72" y="140" width="56" height="32" rx="0" fill="#05070d"/><text x="100" y="153" text-anchor="middle" ${mono} font-size="5.4" fill="#fda4af">SMOKING</text><text x="100" y="162" text-anchor="middle" ${mono} font-size="5.4" fill="#fda4af">KILLS</text><rect x="76" y="42" width="7" height="126" rx="3.5" fill="#fff" opacity=".05"/>`;
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${defs}<circle cx="100" cy="105" r="80" fill="url(#g${u})"/><ellipse cx="100" cy="183" rx="46" ry="7" fill="#000" opacity=".35"/>${body}</svg>`;
}
function heroDevice(){
  const u=++GID;
  return `<svg viewBox="0 0 260 460" aria-label="Nasty Bolt WTF 50K device render">
  <defs>
    <linearGradient id="hb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242d4d"/><stop offset=".55" stop-color="#141a30"/><stop offset="1" stop-color="#0b0f1f"/></linearGradient>
    <linearGradient id="he${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#e879f9"/><stop offset="1" stop-color="#fbbf24"/></linearGradient>
    <filter id="hf${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect x="94" y="8" width="72" height="36" rx="15" fill="#10162b" stroke="url(#he${u})" stroke-opacity=".5"/>
  <rect x="60" y="36" width="140" height="384" rx="32" fill="url(#hb${u})" stroke="url(#he${u})" stroke-width="2"/>
  <rect x="65" y="62" width="4" height="304" rx="2" fill="url(#he${u})" class="led-pulse"/>
  <rect x="84" y="84" width="92" height="112" rx="15" fill="#04060d" stroke="#22d3ee" stroke-opacity=".35"/>
  <text x="130" y="140" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="31" font-weight="700" fill="#22d3ee" filter="url(#hf${u})" class="scr-num">50000</text>
  <text x="130" y="159" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="7" letter-spacing="3" fill="#67e8f9" opacity=".85">PUFFS LEFT</text>
  <rect x="96" y="172" width="56" height="9" rx="4.5" fill="none" stroke="#334155"/>
  <rect x="98" y="174" width="44" height="5" rx="2.5" fill="#34d399"/>
  <text x="130" y="243" text-anchor="middle" font-family="'Unbounded','Space Grotesk',sans-serif" font-size="21" font-weight="800" fill="#eef1fb" letter-spacing="2">NASTY</text>
  <text x="130" y="267" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="12" font-weight="700" fill="url(#he${u})" letter-spacing="1">BOLT ⚡ WTF</text>
  <text x="130" y="289" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="8" letter-spacing="4" fill="#98a2c0">BLACK ICE</text>
  <g stroke="url(#he${u})" stroke-width="1.6" opacity=".8">
    <circle cx="104" cy="330" r="11" fill="none"/><circle cx="130" cy="330" r="11" fill="none"/><circle cx="156" cy="330" r="11" fill="none"/>
    <circle cx="104" cy="330" r="3.5" fill="#22d3ee" stroke="none"/><circle cx="130" cy="330" r="3.5" fill="#e879f9" stroke="none"/><circle cx="156" cy="330" r="3.5" fill="#fbbf24" stroke="none"/>
  </g>
  <text x="130" y="358" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="6.5" letter-spacing="3" fill="#5d6786">TRIPLE MESH ARRAY</text>
  <rect x="112" y="398" width="36" height="9" rx="4.5" fill="#05070d" stroke="#fff" stroke-opacity=".16"/>
  <rect x="68" y="46" width="12" height="360" rx="6" fill="#fff" opacity=".045"/>
  </svg>`;
}
function getLongTailFAQs(p){
  const s=SITE(),areas=s.areas.slice(0,3).join(', '),mg=parseInt(p.nic)||0;
  if(p.cat==='disposables'||p.cat==='pods'){
    const q1=p.puffs?`How long does the ${p.name} actually last — are ${fmtN(p.puffs)} puffs realistic?`:`Is the ${p.name} refillable, and what e-liquid should I pair with it?`;
    const a1=p.puffs?`The ${p.name} is rated for ${fmtN(p.puffs)} draw-activated puffs. At a typical ~200 puffs a day that's roughly ${Math.round(p.puffs/200/7)} weeks of use. ${p.x.display?'The '+p.x.display.toLowerCase()+' tracks remaining puffs live, so the rating is verifiable — not marketing.':'The mesh coil keeps output consistent until the tank runs dry.'}`:`Yes — the ${p.name} is an open pod system with a ${p.x.pod||'2ml'} top-fill pod. Pair it with any 50/50 nic-salt from our Nasty Salt range; one 30ml bottle refills it around ${Math.round(30/parseFloat(p.x.pod||'2'))} times, making it dramatically cheaper per ml than disposables.`;
    const a3=p.cat==='pods'?`The device ships at 0mg — strength is entirely your choice of e-liquid. Beginners moving off cigarettes should start with a 20mg salt; light users can drop to lower strengths at their own pace.`:(mg<=10?`At ${p.nic}, the ${p.name} sits in our low-nicotine tier — a gentle throat hit designed for beginners and all-day users who find 20mg devices too harsh.`:`At ${p.nic} salt nicotine, the ${p.name} delivers a smooth, cigarette-style satisfaction aimed at ex-smokers. If you're new to vaping or prefer a milder hit, look at the 10mg Crown Bar 50K or IGET Move 50K.`);
    return [
      {q:q1,a:a1},
      {q:`Can I get the ${p.name} delivered today in ${s.city}?`,a:`Yes. We dispatch from our ${s.city} micro-warehouse with ${s.eta} delivery across ${areas} and ${s.areas.length-3}+ more localities. Order before 11 PM for same-day dispatch — every parcel ships in plain, unbranded packaging with COD and UPI available.`},
      {q:`Is the ${p.name} (${p.nic}) suitable for beginners?`,a:a3},
      {q:`How do I verify my ${p.brand} device is 100% authentic?`,a:`Every ${p.brand} unit we stock carries a manufacturer scratch-code or QR on the sealed box. Verify it on the official ${p.brand} website before first use — we import only batch-traceable stock and never sell clones. If a code fails verification, we replace the unit within 48 hours, no questions asked.`}
    ];
  }
  if(p.cat==='pouches'){
    return [
      {q:`How do I use ${p.name} nicotine pouches?`,a:`Park one slim pouch between your upper lip and gum. You'll feel a gentle tingle as the ${p.nic} releases — keep it in for up to 30 minutes, then bin it. No smoking, no vaping, no spitting; it's completely discreet in offices, flights and meetings.`},
      {q:`Is ${p.nic} per pouch the right strength for me?`,a:mg<=3?`${p.nic} is the gentlest tier we carry — ideal if you're pouch-curious or stepping down from stronger cans.`:(mg>=10?`${p.nic} is our strong tier, aimed at experienced users of heavy cigarettes or 20mg vapes. If you're new to pouches, start with a 3mg or 6mg can first.`:`${p.nic} is the standard everyday strength — the sweet spot for most ex-smokers and vapers switching to smoke-free nicotine.`)},
      {q:`Are ${p.brand} pouches tobacco-free?`,a:`Yes — 100%. ${p.brand} pouches contain pharmaceutical-grade nicotine on plant-fibre filling, with zero tobacco leaf, dust or stem. That means no smoke, no vapour, no tar and no tobacco smell on your clothes or breath.`},
      {q:`Can I get ${p.name} delivered discreetly in ${s.city}?`,a:`Absolutely. Cans ship in unbranded mailers with ${s.eta} delivery across ${areas} and the rest of our ${s.locations}-locality network. Bulk buyers — offices, hotels, lounges — get tiered pricing from 10 cans via our B2B desk.`}
    ];
  }
  if(p.cat==='eliquids'){
    const salt=p.x.type==='Nic Salt';
    return [
      {q:`Which device works best with ${p.name}?`,a:salt?`This is a ${p.x.ratio} nic-salt at ${p.nic}, blended for tight mouth-to-lung pods. It shines in the Caliburn G3, Vaporesso XROS 4 and Caliburn A3 — do not use salts in high-wattage sub-ohm tanks.`:`This is a ${p.x.ratio} freebase liquid — the high-VG blend is built for sub-ohm tanks and RDA-style airflow. For small pods, choose the Nasty Salt version of this flavour instead.`},
      {q:`What does ${p.flavor} actually taste like?`,a:`${p.excerpt} On the inhale you get ${p.notes[0]?p.notes[0].toLowerCase():p.flavor.toLowerCase()}${p.notes[1]?', layered with '+p.notes[1].toLowerCase():''}; the exhale stays clean with Nasty's signature low-mint finish that never turns soapy. It's an all-day profile, not a novelty.`},
      {q:`Is ${p.name} authentic and pre-steeped?`,a:`Every bottle is a sealed, batch-coded Nasty Juice import with a verifiable authenticity sticker, shipped pre-steeped and ready to fill. Check the batch code against Nasty's official portal — failed codes get a 48-hour replacement.`},
      {q:`Do you deliver e-liquids same-day in ${s.city}?`,a:`Yes — ${s.eta} across ${areas} and ${s.locations} localities total, with an 11 PM same-day cutoff. Bottles are double-sealed and boxed in unbranded packaging; pay by UPI or cash on delivery.`}
    ];
  }
  return [
    {q:`Is ${p.name} fresh, sealed stock?`,a:`Yes. We rotate tobacco stock weekly and ship only factory-sealed packs from authorised distribution. Every pack carries the statutory pictorial warning and printed batch details — nothing loose, nothing stale.`},
    {q:`How discreet is tobacco delivery in ${s.city}?`,a:`Packs ship inside plain, unbranded mailers with no product names on the label. Delivery lands in ${s.eta} across ${areas}, seven days a week, with COD available.`},
    {q:`What's in a ${p.name} order?`,a:`One flip-top pack of 20 sticks — ${p.x.variant||p.flavor} blend. Multi-pack and carton quantities are available at tiered pricing through the B2B desk below.`},
    {q:`Can lounges and retailers order ${p.brand} in bulk?`,a:`Yes — our ${s.city} B2B desk supplies showrooms, hotels and lounges with GST invoices, tiered carton pricing from 10 units, and timed discreet drops. Request a quote in the B2B section and we'll respond within two business hours.`}
  ];
}
function productLD(p){const s=SITE();return{"@context":"https://schema.org","@type":"Product",name:p.name,description:p.excerpt,image:`https://${s.domain}/img/${p.slug}.webp`,sku:p.slug.toUpperCase(),brand:{"@type":"Brand",name:p.brand},aggregateRating:{"@type":"AggregateRating",ratingValue:p.rating,reviewCount:p.reviews,bestRating:5},offers:{"@type":"Offer",url:`https://${s.domain}/products/${p.slug}`,priceCurrency:"INR",price:p.price,priceValidUntil:"2026-12-31",availability:p.stock>0?"https://schema.org/InStock":"https://schema.org/OutOfStock",itemCondition:"https://schema.org/NewCondition"}}}
function faqLD(faqs){return{"@context":"https://schema.org","@type":"FAQPage",mainEntity:faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}}
function injectLD(id,obj){const old=document.getElementById(id);if(old)old.remove();const sc=document.createElement('script');sc.type='application/ld+json';sc.id=id;sc.textContent=JSON.stringify(obj);document.head.appendChild(sc)}
function removeLD(){['ld-product','ld-faq'].forEach(id=>{const el=document.getElementById(id);if(el)el.remove()})}
function siteLD(){const s=SITE();injectLD('ld-site',{"@context":"https://schema.org","@type":"WebSite",name:s.name,url:`https://${s.domain}`,potentialAction:{"@type":"SearchAction",target:`https://${s.domain}/search?q={query}`,"query-input":"required name=query"}})}
function jhl(obj){
  return JSON.stringify(obj,null,2).split('\n').map(line=>{
    const L=esc(line),m=L.match(/^(\s*)(&quot;.*?&quot;)(:)(.*)$/);
    if(!m)return L;
    let rest=m[4];
    const sm=rest.match(/^(\s*)(&quot;.*&quot;)(,?)\s*$/);
    if(sm)rest=sm[1]+'<span class="j-str">'+sm[2]+'</span>'+sm[3];
    else{const nm=rest.match(/^(\s*)(-?\d+(?:\.\d+)?)(,?)\s*$/);
      if(nm)rest=nm[1]+'<span class="j-num">'+nm[2]+'</span>'+nm[3];
      else rest=rest.replace(/\b(true|false|null)\b/g,'<span class="j-bool">$1</span>');}
    return m[1]+'<span class="j-key">'+m[2]+'</span>'+m[3]+rest;
  }).join('\n');
}
function buildDesc(p){
  if(p.desc)return p.desc;
  const s=SITE(),areas=s.areas.slice(0,2).join(' and ');
  if(p.cat==='disposables')return[
    `The ${p.name} stretches ${p.brand}'s ${p.flavor} profile across ${fmtN(p.puffs)} draw-activated puffs. A ${p.x.coil||'mesh'} coil keeps the ${p.notes[0]?p.notes[0].toLowerCase():p.flavor.toLowerCase()} note saturated from first draw to last, while the ${p.nic} salt formulation lands smooth — cigarette-style satisfaction without the harsh edge.`,
    `Every unit ships sealed with a verifiable authenticity code. In ${s.city} it reaches ${areas} in ${s.eta}, in plain unbranded packaging, with COD or UPI at checkout.`];
  if(p.cat==='pods')return[
    `${p.excerpt} The ${p.x.battery||''} cell and ${p.x.pod||'2ml'} top-fill pod make it a true daily driver: refill with any 50/50 nic salt and your cost per ml collapses versus disposables.`,
    `Kit ships with ${p.x.coils||'matched coils'}, Type-C cable and a sealed authenticity card. Delivered across ${s.city} in ${s.eta} — pair it with a Nasty Salt 30ml in the same order and shipping is on us.`];
  if(p.cat==='pouches')return[
    `${p.excerpt} Each can holds 20 ${p.x.format?p.x.format.toLowerCase():'slim'} pouches at ${p.nic} — park one under your lip for up to 30 minutes of completely smoke-free, vapour-free nicotine. Zero tobacco leaf, zero smell, zero spit.`,
    `Office-safe, flight-safe, meeting-safe. Sealed ${p.brand} cans with batch codes, delivered discreetly across ${s.city} in ${s.eta}. Bulk tiers start at 10 cans.`];
  if(p.cat==='eliquids')return[
    `${p.excerpt} Blended at ${p.x.ratio||'70/30'} as a ${p.x.type||'freebase'} in ${p.x.volume||'60ml'}, it arrives pre-steeped and ready to fill — inhale ${p.notes[0]?p.notes[0].toLowerCase():p.flavor.toLowerCase()}, exhale clean.`,
    `Sealed, batch-coded Nasty Juice import with scratch-code verification. ${s.eta} delivery across ${s.city}; combine with a pod kit for free shipping over ₹1,999.`];
  return[
    `${p.excerpt} Factory-sealed flip-top packs of 20, rotated weekly from authorised distribution so every pack is fresh with the statutory warnings intact.`,
    `Shipped in plain unbranded mailers across ${s.city} in ${s.eta}. Cartons and multi-pack tiers available through the B2B desk. Smoking kills — sale strictly to adults 18+.`];
}
const REVIEW_POOL={
  disposables:[['Rohit M.',5,'Ordered at 9 PM, landed in {A} before 10:15. Flavour holds all the way to the end — no burnt taper.'],['Priya S.',5,'Scratch code verified on the brand site in ten seconds. Sealed, genuine, and the counter actually matches.'],['Arjun K.',4.5,'Second unit this month. Draw is consistent and the ice note never gets chemical. COD was smooth.']],
  pods:[['Sneha R.',5,'Paired it with Nasty Salt Cush Man — flavour genuinely beats my old disposables at a fraction of the cost.'],['Vikram T.',5,'Battery easily lasts my full workday. Top-fill with zero leaks after three weeks in {A} humidity.'],['Karan D.',4.5,'Tiny, silent, pocketable. Coil life is honest — about two weeks per pod for me.']],
  pouches:[['Aditya B.',5,'Use these through back-to-back meetings in {A}. Nobody notices, no smell, steady release.'],['Meera P.',5,'Switched from 20mg vapes. The tingle fades in a minute and the mint stays clean.'],['Nikhil G.',4.5,'Can arrived sealed with a fresh date. 6mg is the right all-day strength for me.']],
  eliquids:[['Farhan A.',5,'Pre-steeped out of the box. The mango is ripe, not candy — best I have had in {A}.'],['Divya N.',5,'Batch code checked out on Nasty\'s portal. Smooth salt, kind on the throat at 20mg.'],['Rahul V.',4.5,'Coils stay clean for weeks on this one. The exhale is genuinely clean, no perfume note.']],
  tobacco:[['Suresh P.',5,'Factory seal intact, fresh pack, plain mailer. Exactly what discreet should mean.'],['Amit J.',4.5,'Weekly rotation shows — pack was crisp. Delivery to {A} was quicker than promised.'],['Leena C.',5,'Ordered cartons for the lounge via B2B. GST invoice landed same day.']]
};
function reviewsHTML(p){
  const pool=REVIEW_POOL[p.cat],h=hash(p.slug),a=pool[h%pool.length],b=pool[(h+1)%pool.length],area=SITE().areas[h%SITE().areas.length];
  return [a,b].map(r=>`<div class="review"><div class="review-top"><b>${r[0]}</b><span class="verif">${I.check} VERIFIED BUYER</span><span style="margin-left:auto;color:var(--amber);font-size:11px">★ ${r[1]}</span></div><p>“${esc(r[2].replace('{A}',area))}”</p></div>`).join('');
}
function specsRows(p){
  const rows=[['Brand',p.brand],['Category',CATS[p.cat].label],['Flavour / variant',p.flavor]];
  if(p.cat==='disposables')rows.push(['Puffs',fmtN(p.puffs)],['Nicotine',p.nic+' salt'],['E-liquid',p.x.cap||'—'],['Coil',p.x.coil||'Mesh'],['Display',p.x.display||'LED'],['Dual flavour',p.x.dual||'Single tank'],['Charging','Type-C'],['Activation','Draw-activated']);
  else if(p.cat==='pods')rows.push(['Battery',p.x.battery||'—'],['Pod capacity',p.x.pod||'—'],['Coils included',p.x.coils||'—'],['Display',p.x.display||'LED'],['Charging',p.x.charge||'Type-C'],['Fill system','Top-fill'],['Nicotine','0mg — add your own']);
  else if(p.cat==='pouches')rows.push(['Strength',p.nic+' / pouch'],['Pouches per can',p.x.count||'20'],['Format',p.x.format||'Slim'],['Tobacco-free','100%'],['Use time','Up to 30 min'],['Spit required','No']);
  else if(p.cat==='eliquids')rows.push(['Volume',p.x.volume||'—'],['VG/PG',p.x.ratio||'—'],['Nicotine type',p.x.type||'—'],['Strengths',p.x.strengths||p.nic],['Steeping','Pre-steeped'],['Origin','Sealed import']);
  else rows.push(['Sticks',p.x.sticks||'20'],['Variant',p.x.variant||'—'],['Pack','Flip-top, factory sealed'],['Rotation','Weekly fresh stock']);
  return `<table class="spec-t">${rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`;
}
const starsHTML=r=>`<span class="stars"><span>★★★★★</span><span class="stars-fg" style="width:${(r/5*100).toFixed(0)}%">★★★★★</span></span>`;
const chip1=p=>p.puffs?kfmt(p.puffs)+' PUFFS':p.cat==='pods'?(p.x.battery||'POD KIT'):p.cat==='pouches'?'20 SLIM':p.cat==='eliquids'?(p.x.volume||'60ML').toUpperCase():'20 STICKS';
function cardHTML(p,i){
  const off=p.compareAt?Math.round((1-p.price/p.compareAt)*100):0;
  const badges=(p.isBestseller?'<span class="bdg bdg-best">★ BESTSELLER</span>':'')+(off?`<span class="bdg bdg-off">−${off}%</span>`:'')+(p.isNew?'<span class="bdg bdg-new">NEW</span>':'');
  const oos=p.stock<=0,on=state.hearts.has(p.slug);
  return `<article class="card${oos?' oos':''}" style="--h:${p.hue};--h2:${p.hue2};animation-delay:${Math.min(i*45,320)}ms">
    <div class="card-vis">
      <div class="bdgs">${badges}</div>
      <button class="heart${on?' on':''}" data-action="heart" data-slug="${p.slug}" data-heart="${p.slug}" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="${on}">${I.heart}</button>
      <button class="vis-btn" data-action="view" data-slug="${p.slug}" aria-label="View ${esc(p.name)}">${thumb(p)}</button>
      ${oos?'<span class="oos-tag">SOLD OUT</span>':''}
      <span class="quick">QUICK VIEW ${I.arr}</span>
    </div>
    <div class="card-body">
      <div class="card-meta"><span>${esc(p.brand)}</span><span>${CATS[p.cat].label}</span></div>
      <h3 class="card-name"><button data-action="view" data-slug="${p.slug}">${esc(p.name)}</button></h3>
      <div class="card-fl"><i style="background:linear-gradient(90deg,${p.hue},${p.hue2})"></i>${esc(p.flavor)}</div>
      <div class="card-chips"><span>${chip1(p)}</span><span>${esc(p.nic.toUpperCase())}</span></div>
      <div class="card-rate"><span class="st">★</span><b>${p.rating}</b><span>(${kfmt(p.reviews)})</span></div>
      <div class="card-price"><strong>${inr(p.price)}</strong>${p.compareAt?`<s>${inr(p.compareAt)}</s>`:''}
        ${oos?`<button class="notify-btn" data-action="notify" data-slug="${p.slug}">NOTIFY ME</button>`:`<button class="add-btn" data-action="add" data-slug="${p.slug}" aria-label="Add ${esc(p.name)} to cart">${I.plus}</button>`}
      </div>
    </div>
  </article>`;
}
function toast(msg,type='success',opts={}){
  const box=$('#toasts');
  while(box.children.length>=3)box.firstChild.remove();
  const t=document.createElement('div');t.className='toast '+type;
  const ic=type==='success'?`<span class="t-ic-ok">${I.check}</span>`:type==='warn'?`<span class="t-ic-warn"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 3 22 20H2Z"/><path d="M12 10v4m0 3.4v.2"/></svg></span>`:`<span class="t-ic-info">${I.bolt}</span>`;
  t.innerHTML=`${ic}<span>${esc(msg)}</span>`;
  const kill=()=>{if(!t.isConnected)return;t.classList.add('out');setTimeout(()=>t.remove(),240)};
  if(opts.label){const b=document.createElement('button');b.className='toast-act';b.textContent=opts.label;b.onclick=()=>{opts.fn&&opts.fn();kill()};t.appendChild(b)}
  box.appendChild(t);
  setTimeout(kill,opts.ms||4200);
}
function copyText(txt,msg){
  const done=()=>toast(msg,'success');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done).catch(()=>fallbackCopy(txt,done));
  else fallbackCopy(txt,done);
}
function fallbackCopy(txt,done){
  const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');done()}catch(e){toast('Copy failed — select the text manually.','warn')}
  ta.remove();
}
function infoContent(key){
  const s=SITE();
  const map={
    shipping:{t:'Shipping & delivery',b:`<p><b>${s.eta} delivery</b> across ${s.areas.slice(0,4).join(', ')} and ${s.locations} localities in total. Same-day dispatch cutoff is <b>11 PM</b>, seven days a week.</p><p>Delivery is ₹49 flat, <b>free over ₹1,999</b>. Every parcel ships in a plain, unbranded mailer with a call-on-arrival protocol. Pay by UPI, cash or card at the door.</p>`},
    returns:{t:'Returns & replacements',b:`<p>For hygiene reasons, opened devices, pouches, e-liquids and tobacco cannot be returned.</p><p><b>Sealed manufacturing defects are replaced within 48 hours</b> of delivery. Send an unboxing photo to the concierge; a replacement dispatches immediately, no forms.</p><p>Failed authenticity codes are treated as defects and replaced the same way — always.</p>`},
    authenticity:{t:'Authenticity promise',b:`<p>We import only <b>sealed, batch-traceable stock</b> from authorised distribution. Every unit carries a manufacturer scratch-code or QR.</p><p>Verify it on the brand's official portal before first use. If a code fails, we replace the unit within 48 hours — no questions, no exceptions. We have never stocked a clone and never will.</p>`},
    terms:{t:'Terms of sale',b:`<p>Sale is restricted to adults <b>18 years and older</b>, where permitted by law. Age verification is required at entry and may be repeated at delivery.</p><p>These products contain nicotine, an addictive chemical. They are not smoking-cessation products and are not for minors, pregnant or nursing persons.</p><p><b>You are responsible for compliance with the laws of your jurisdiction.</b> Product availability may be restricted in your region.</p>`},
    privacy:{t:'Privacy',b:`<p>We collect the minimum needed to deliver: name, phone, address. Nothing is resold, ever.</p><p>Your cart, wishlist and preferences live in <b>your browser's local storage</b> on this device. Order details are shared only with the assigned rider and deleted after fulfilment.</p>`}
  };
  return map[key];
}
function openInfo(key){
  const c=infoContent(key);if(!c)return;
  $('#infoTitle').textContent=c.t;$('#infoBody').innerHTML=c.b;
  $('#infoOvl').classList.add('open');syncLock();
}
function closeInfo(){$('#infoOvl').classList.remove('open');syncLock()}
