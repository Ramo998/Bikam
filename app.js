const PHOTOS='8910397a',PHOTOS_SIZE=14285822,VERSION='2026-12-23-7f5a33';
let S=null;                                   // everything the app told us at the start
const $=(q,r=document)=>r.querySelector(q);
// h('div.card',{...},children): text is always set as text, so an ad title can never run as code
function h(tag,a,...kids){const [t,...cls]=tag.split('.');const e=document.createElement(t||'div');if(cls.length)e.className=cls.join(' ');
 if(a&&(typeof a!=='object'||a instanceof Node||Array.isArray(a))){kids.unshift(a);a=null}
 for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='value')e.value=v;else if(k==='checked')e.checked=v;else e.setAttribute(k,v===true?'':SPOKEN.has(k)?T(v):v)}
 // text of an ad, a note or a car name is never translated: those are marked dir=auto or translate=no
 const own=a&&(a.dir==='auto'||a.translate==='no');for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c instanceof Node?c:own?String(c):T(String(c)));return e}
const SPOKEN=new Set(['placeholder','aria-label','title','alt','data-tip']);
// empty parts (null) are skipped, not written on the page as "null"
const fillEl=Element.prototype.replaceChildren;Element.prototype.replaceChildren=function(...k){const own=this.dir==='auto'||this.getAttribute('translate')==='no';fillEl.apply(this,k.flat(9).filter(x=>x!=null&&x!==false).map(x=>typeof x==='string'&&!own?T(x):x))};
const NS='http://www.w3.org/2000/svg';
function s(tag,a,...kids){const e=document.createElementNS(NS,tag);for(const k in a||{})if(a[k]!=null)e.setAttribute(k,SPOKEN.has(k)?T(a[k]):a[k]);for(const c of kids.flat(9))if(c!=null)e.append(c instanceof Node?c:T(String(c)));return e}
const fmt=x=>x==null?'?':Math.round(x).toLocaleString('en-US'), pct=(x,d=0)=>x==null?'?':(x*100).toFixed(d)+'%';
const short=v=>v>=1e6?(v/1e6).toFixed(2).replace(/\.?0+$/,'')+'M':v>=1000?+(v/1000).toFixed(1)+'k':String(v);
const tongue=()=>arabic()?'ar-QA-u-ca-gregory-nu-latn':'en-GB';
const day=d=>new Date(d+'T12:00').toLocaleDateString(tongue(),{day:'numeric',month:'short',year:'numeric'});
const ago=d=>d==null?'':d<=0?'new':d===1?'1 day':d<60?d+' days':Math.round(d/30)+' months';
const link=(u,t='Open ad')=>/^https?:\/\//.test(u||'')?h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},t):null;
const brand=()=>{const e=h('div.brand',{role:'img','aria-label':'Bikam'});for(const [c,i] of [['mark','mark'],['ar','word-ar']])e.append(s('svg',{class:c},s('use',{href:'#'+i})));return e};
const verdict=w=>w==='Fair price'&&arabic()?'سعر عادل':w;
const tag=(t,w)=>h('span.tag.'+t,w);
const api=(name,body)=>Bikam.api(name,body);
const qs=o=>new URLSearchParams(Object.entries(o).filter(([,v])=>v!=null&&v!=='')).toString();
const oops=e=>h('div.note.err',{role:'alert'},e.message);
// ---------------------------------------------------------------- photos
// A photo belongs to a brand, a class and the years of that shape. No photo for the year: the brand's logo, never another car.
// Each photo: [from year, to year, file, only versions like this, not versions like this]
const shot=(make,model,year,trim)=>{const t=String(trim||''),l=(S.photos.cars[make+'|'+model]||[]).filter(p=>(!p[3]||RegExp(p[3],'i').test(t))&&(!p[4]||!RegExp(p[4],'i').test(t)));return year?l.find(p=>year>=p[0]&&year<=p[1]):l.at(-1)};
const logo=make=>{const f=S.photos.brands[make];return f?h('span.lg',h('img',{src:'photos/'+f,alt:make,loading:'lazy'})):null};
function stage(make,model,year,trim){const p=shot(make,model,year,trim);if(p)return h('div.stage',h('img.car',{src:'photos/'+p[2],alt:`${make} ${model}, example photo`,loading:'lazy'}));
 const f=S.photos.brands[make];return h('div.stage.none',f?h('img',{src:'photos/'+f,alt:make,loading:'lazy'}):null)}
const pic=(...a)=>h('div.pic',stage(...a));
function mini(price,fair){const lo=fair*.6,hi=fair*1.25,x=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100));return h('div.mini',{'data-tip':`Asking ${fmt(price)}\nFair price ${fmt(fair)}`},h('i',{style:`left:${x(fair*.93)}%;width:${x(fair*1.07)-x(fair*.93)}%`}),h('b',{style:`left:${x(price)}%`}))}
const checkLink=p=>'#check?'+qs({source:p.site,make:p.make,model:p.model,trim:p.trim,year:p.year,mileage:p.km,price:p.price,url:p.url,condition:p.facts.filter(f=>S.condition[f]).join(',')});
const dealCard=p=>h('div.deal',h('div.pic',h('span.off',pct(p.off)+' below'),stage(p.make,p.model,p.year,p.trim)),h('div.in',h('h3',logo(p.make),h('span',`${p.year} ${p.name}`)),h('div.small.mute',`${fmt(p.km)} km, ${p.site}, ${ago(p.days)}`),
 h('div.p.n',fmt(p.price)),mini(p.price,p.fair),h('div.small.mute',`Fair price ${fmt(p.fair)}, ${{High:'sure',Medium:'fairly sure'}[p.level]||'rough'}`),p.facts.length?h('div.tags',p.facts.map(f=>tag(...FACT[f]))):null,h('div.foot',h('a.btn.s',{href:checkLink(p)},'Check'),link(p.url,'Open ad'))));

// ---------------------------------------------------------------- fields
const field=(label,el,style)=>h('label.f',{style},label,el);
const sel=(name,opts,v)=>{const e=h('select',{name},opts.map(o=>Array.isArray(o)?h('option',{value:o[0]},o[1]):h('option',{value:o},o)));if(v!=null&&[...e.options].some(o=>o.value===String(v)))e.value=v;return e};
const num=(name,v,ph,more)=>h('input',{name,type:'text',inputmode:'numeric',autocomplete:'off',value:v??'',placeholder:ph,...more});
const nice=e=>{const t=e.target;if(t.maxLength===4)return;const d=t.value.replace(/[^\d]/g,'');if(d)t.value=(+d).toLocaleString('en-US')};
// Brand, class and version: lists that depend on each other, and "Other" to type a name
function carFields(v={},any=false){
 const mk=sel('make',[]),cl=sel('model',[]),tr=sel('trim',[]);
 const fill=(e,list,first,v)=>{e.replaceChildren(h('option',{value:''},first),...list.map(x=>h('option',{value:x,translate:'no'},x)));if(v){if(!list.includes(v))e.append(h('option',{value:v,translate:'no'},v));e.value=v}};
 const f3=v=>fill(tr,(S.tree[mk.value]||{})[cl.value]||[],any?'All versions':'Not sure',v), f2=(v,t)=>{fill(cl,Object.keys(S.tree[mk.value]||{}),any?'All classes':'Choose class',v);f3(t)};
 fill(mk,Object.keys(S.tree),any?'All brands':'Choose brand',v.make);f2(v.model,v.trim);
 mk.addEventListener('change',()=>f2());cl.addEventListener('change',()=>f3());
 return {els:[field('Brand',mk),field('Class',cl),field('Version',tr)],set:v=>{fill(mk,Object.keys(S.tree),any?'All brands':'Choose brand',v.make);f2(v.model,v.trim)}}}
const values=f=>{const o={};for(const [k,v] of new FormData(f))if(k==='condition')(o.condition??=[]).push(v);else o[k]=v.trim?.()??v;return o};

// ---------------------------------------------------------------- pages
const PAGES={check:['Check a car',pageCheck],deals:['Good deals',pageDeals],budget:['What to buy',pageBudget],market:['Prices',pageMarket],cars:['My cars',pageCars],data:['Data and accuracy',pageData,1],settings:['Settings',pageSettings],credits:['Photo credits',pageCredits,1]};
function go(){const [p,q]=location.hash.slice(1).split('?');const name=PAGES[p]?p:'check';
 $('#tabs').replaceChildren(...Object.entries(TABS).map(([k,t])=>h('a',{href:'#'+k,class:k===name?'on':null,'aria-current':k===name?'page':null},icon(k),t)));$('#tip').hidden=true;
 document.title=T(PAGES[name][0])+' | Bikam';const m=$('#main');m.replaceChildren();PAGES[name][1](m,Object.fromEntries(new URLSearchParams(q||'')));scrollTo(0,0)}

const FB_HELP='Facebook shows its ads only to people who are signed in, so Bikam cannot open it. Take a screenshot of the ad where you see the name, the price and "Driven ... km". Open it in Photos, hold your finger on the text, press Select All, then Copy, and paste it here. The link is kept.';
function pageCheck(m,q){
 const cf=carFields(q),out=h('div.out',{'aria-live':'polite'});
 const paste=h('textarea',{rows:1,dir:'auto',placeholder:'Paste the ad text, or a link','aria-label':'Link or text of the ad, Arabic or English',onkeydown:e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();read()}}});
 const said=h('div.alt'),noLink=()=>said.replaceChildren('No link?',h('button',{type:'button',onclick:()=>open()},'Choose the car yourself'));noLink();
 const chips=Object.entries(S.condition).map(([k,t])=>h('label.chip',h('input',{type:'checkbox',name:'condition',value:k,checked:(q.condition||'').split(',').includes(k)}),h('span',t)));
 const opposite={accident:['no_accident'],no_accident:['accident'],repaint:['orig_paint'],orig_paint:['repaint']};
 chips.forEach(c=>c.firstChild.addEventListener('change',e=>{if(e.target.checked)(opposite[e.target.value]||[]).forEach(o=>{$(`input[value=${o}]`,f).checked=false})}));
 const btn=h('button',{type:'submit'},'Check the price'),miss=h('div');
 const f=h('form.card',{hidden:true,style:'margin-top:24px',onsubmit:e=>{e.preventDefault();run()}},h('h2','The car'),miss,
  h('div.grid',cf.els,field('Year',num('year',q.year,'2021',{maxlength:4})),field('Mileage (km)',num('mileage',q.mileage&&fmt(+q.mileage),'90,000',{onblur:nice})),field('Asking price (QAR)',num('price',q.price&&fmt(+q.price),'120,000',{onblur:nice})),field('Where is the ad?',sel('source',S.sources.map(x=>[x,x.replace(' Marketplace','')]),q.source))),
  h('div',{style:'margin-top:16px'},h('div.small.mute','What do you know about it?'),h('div.chips',chips)),
  h('details',{style:'margin-top:16px',open:!!(q.url||q.notes)},h('summary','More details'),h('div.grid',{style:'margin-top:12px'},
   field('Gearbox',sel('gear',[['','Not sure'],'Automatic','Manual'],q.gear)),field('Cylinders',sel('cylinders',[['','Not sure'],3,4,5,6,8,10,12].map(x=>Array.isArray(x)?x:[x,x]),q.cylinders)),
   field('Seller',sel('seller_type',[['','Not sure'],'Showroom','Private'],q.seller_type)),field('Ad link',h('input',{name:'url',value:q.url??'',placeholder:'https://...'})),field('My note',h('input',{name:'notes',dir:'auto',value:q.notes??''})))),
  h('div.row',{style:'margin-top:20px'},btn));
 const open=()=>{f.hidden=false;f.scrollIntoView({behavior:'smooth',block:'nearest'});0};
 const front=home(paste,said,read);
 function put(c){cf.set(c);for(const k of ['source','year','gear','cylinders','seller_type','url'])if(f.elements[k])f.elements[k].value=c[k]??(k==='source'?f.elements[k].value:'');
  for(const k of ['mileage','price'])f.elements[k].value=c[k]!=null?fmt(c[k]):'';f.querySelectorAll('[name=condition]').forEach(x=>x.checked=(c.condition||[]).includes(x.value))}
 let fb='';                                    // a Facebook link, kept until the text of that ad is pasted too
 async function read(){try{const r=await api('read',{text:paste.value});
   if(r.link_only){fb=r.car.url;put(r.car);paste.value='';said.replaceChildren(h('b','A Facebook link does not say which car it is. '),FB_HELP,h('br'),h('button',{type:'button',style:'margin-inline-start:0',onclick:()=>open()},'Or fill it in yourself'));paste.focus({preventScroll:true});return}
   if(fb&&!r.found&&!r.car.url)Object.assign(r.car,{url:fb,source:'Facebook Marketplace'});fb='';put(r.car);
   const gone=['make','model','year','mileage','price'].filter(k=>r.car[k]==null||r.car[k]==='').map(k=>({make:'brand',model:'class'}[k]||k));
   if(!gone.length&&r.found)return run();
   noLink();miss.replaceChildren(h('div.note.'+(gone.length?'warn':'fair'),gone.length?'The ad does not say everything. Please add: '+gone.join(', ')+'.':'Please check that everything is right, then press the button.'));open()}catch(e){said.textContent=T(e.message)}}
 async function run(){const v=values(f);btn.disabled=true;btn.textContent=T('Checking ...');
  try{const r=await api('check',v);front.forEach(x=>x.remove());miss.replaceChildren();f.hidden=true;
   const edit=h('button.sec',{type:'button',onclick:()=>{f.hidden=!f.hidden;if(!f.hidden)f.scrollIntoView({behavior:'smooth',block:'center'})}},'Change details');
   out.replaceChildren(...result(r,v,edit));out.firstChild.after(f);const c={...v,condition:(v.condition||[]).join(','),mileage:v.mileage.replace(/\D/g,''),price:v.price.replace(/\D/g,'')};
   history.replaceState(null,'','#check?'+qs(c));scrollTo(0,0)}
  catch(e){f.hidden=false;miss.replaceChildren(oops(e))}btn.disabled=false;btn.textContent=T('Check the price')}
 const ready=q.make&&q.year&&q.price&&q.mileage;
 if(!ready)m.append(front[0]);m.append(f,out);if(!ready)m.append(...front.slice(1));if(ready)run()}

// the start page: one question, one box, and the market at a glance
function home(paste,said,read){
 const best=h('div.deals');
 api('deals?days=30&sure=high').then(r=>{const seen=new Set(),l=r.rows.filter(p=>shot(p.make,p.model,p.year)&&!seen.has(p.make+p.model)&&seen.add(p.make+p.model)).slice(0,4);best.replaceChildren(...(l.length?l:r.rows.slice(0,4)).map(dealCard));if(!r.rows.length)best.replaceWith(h('p.mute','No sure deals this month.'))}).catch(()=>best.remove());
 return [h('div.hero.bleed',S.photos.hero?h('div.stage',h('img.car',{src:'photos/'+S.photos.hero,alt:''})):null,h('div.in',h('h1','Is it a good price?'),h('p',`Compare any used car in Qatar with ${fmt(S.usable)} real ads. See the fair price and what to offer.`),h('div.find',paste,h('button',{type:'button',onclick:read},'Check price')),said)),
  h('div.kinds',S.kinds.map(k=>h('a',{href:'#deals?'+qs({body:k.body})},stage(...(S.photos.kinds[k.body]||[])),h('b',k.body==='Pick Up'?'Pickup':k.body.split(' / ')[0]),h('small','usually '+fmt(k.price))))),
  h('div.brands',S.top_brands.filter(b=>S.photos.brands[b]).slice(0,12).map(b=>h('a',{href:'#budget?'+qs({text:b}),title:b},h('img',{src:'photos/'+S.photos.brands[b],alt:b})))),
  h('div.top',h('h2','Good deals this month'),h('a',{href:'#deals'},'See\u00a0all')),best]}

// the signature picture: every dot is a real ad, on one price line
function priceLine(r){
 const W=380,L=10,R=10,ask=r.car.price,cx=r.points.filter(p=>p.same||!r.car.trim);const near=(cx.length>=8?cx:r.points).slice(0,70);
 const ps=near.map(p=>p.price).sort((a,b)=>a-b),lo=Math.min(ask,r.min,ps[Math.floor(ps.length*.03)]??ask)*.95,hi=Math.max(ask,r.max,ps[Math.floor(ps.length*.97)]??ask)*1.04;
 const x=v=>L+(W-L-R)*(v-lo)/(hi-lo),base=140,used=[];
 const dots=near.filter(p=>p.price>=lo&&p.price<=hi).map(p=>{const px=x(p.price);let l=0;while(used.some(u=>u[1]===l&&Math.abs(u[0]-px)<11))l++;used.push([px,l]);return [p,px,l]}).filter(d=>d[2]<10);
 const mid=v=>Math.max(98,Math.min(W-98,x(v)));
 const g=s('svg',{viewBox:`0 -10 ${W} 186`,role:'img','aria-label':`Asking ${fmt(ask)}, fair price ${fmt(r.fair)}, normal range ${fmt(r.low)} to ${fmt(r.high)} QAR`,style:'min-width:0'},
  s('rect',{x:x(r.min),width:x(r.max)-x(r.min),y:22,height:base-14,fill:'var(--soft)',opacity:.55,rx:6}),s('rect',{x:x(r.low),width:x(r.high)-x(r.low),y:22,height:base-14,fill:'var(--stage)',rx:6}),
  s('line',{x1:L,x2:W-R,y1:base+8,y2:base+8,class:'gl','stroke-width':2}),
  s('line',{x1:x(r.fair),x2:x(r.fair),y1:22,y2:base+8,stroke:'var(--mute)','stroke-width':1.5,'stroke-dasharray':'4 4'}));
 for(const [p,px,l] of dots){const c=s('circle',{cx:px,cy:base-l*11.5,r:5,fill:p.price<r.low?'var(--pt-good)':p.price>r.high?'var(--pt-high)':'var(--dot)',stroke:'var(--bg)','stroke-width':1.5,'data-tip':`${p.year} ${p.name}\n${fmt(p.price)} QAR, ${fmt(p.km)} km\n${p.site}${p.sold?', sold':''}`});
  g.append(/^https?:/.test(p.url)?s('a',{href:p.url,target:'_blank',rel:'noopener noreferrer'},c):c)}
 g.append(s('line',{x1:x(ask),x2:x(ask),y1:12,y2:base+8,stroke:'var(--ink)','stroke-width':3}),s('text',{x:mid(ask),y:7,'text-anchor':'middle',class:'k'},'Asking '+fmt(ask)),
  s('text',{x:mid(r.fair),y:base+27,'text-anchor':'middle',class:'k'},'Fair '+fmt(r.fair)));
 {const a=x(r.low),b=x(r.high),f=mid(r.fair);g.append(s('text',{x:Math.max(48,Math.min(a,f-46)),y:base+27,'text-anchor':'end'},fmt(r.low)),s('text',{x:Math.min(W-48,Math.max(b,f+46)),y:base+27,'text-anchor':'start'},fmt(r.high)))}
 return h('div',{style:'margin-bottom:26px'},h('div.legend',h('span','Every dot is a real ad for a similar car. Touch one to see it.'),h('span',h('i.swatch',{style:'background:var(--pt-good)'}),'Cheap'),h('span',h('i.swatch'),'Normal, half ask this'),h('span',h('i.swatch',{style:'background:var(--pt-high)'}),'High')),h('div.scroll',g))}

function result(r,v,edit){
 const c=r.car,who=h('div.who',logo(c.make),`${c.year} ${r.name}, ${fmt(c.mileage)} km`),again=h('a.btn.sec',{href:'#check',onclick:e=>{e.preventDefault();history.replaceState(null,'','#check');go()}},'Check another car');
 const band=(tone,big,text)=>h('div.res.bleed.pop.'+tone,h('div.in',h('div',who,h('div.big',big),h('p',text),h('div.row.acts.noprint',edit,again)),stage(c.make,c.model,c.year,c.trim)));
 if(r.fair==null)return [band('unsure',r.words,r.reason),h('div',{style:'margin:20px 0'},saveBtn(v))];
 const diff=c.price-r.fair,per=Math.round(r.pct*100),d=Math.abs(r.ratio-1);
 const say=(d<.01?'The price is the same as the fair price. ':`The seller asks ${fmt(Math.abs(diff))} ${diff>0?'more':'less'} than the fair price. `)+(r.pct<.5?`It is cheaper than about ${Math.min(99,100-per)} in 100 similar cars.`:`It is more expensive than about ${Math.min(99,per)} in 100 similar cars.`);
 const level={High:'Sure',Medium:'Fairly sure',Low:'Rough'}[r.level];
 const a=[band(r.tone,verdict(r.words),say)];
 a.push(h('div',h('div.facts.main',h('div','Asking (QAR)',h('b',fmt(c.price))),h('div','Fair price',h('b',fmt(r.fair))),h('div','Normal range',h('b',`${short(r.low)} to ${short(r.high)}`)),h('div',diff>=0?'Above fair':'Below fair',h('b',pct(d))),h('div','How sure',h('b',level))),
  r.flags.map(f=>h('div.note.warn',f)),priceLine(r)));
 let lang=arabic()?'ar':'en';const box=h('textarea',{rows:4,dir:'auto','aria-label':'Message to the seller'});box.value=r.message[lang];
 const copy=h('button.s.w',{onclick:async()=>{try{await navigator.clipboard.writeText(box.value)}catch{box.select();document.execCommand('copy')}copy.textContent=T('Copied');setTimeout(()=>copy.textContent=T('Copy message'),1500)}},'Copy message');
 const sw=h('button.sec.s',{onclick:()=>{lang=lang==='en'?'ar':'en';box.value=r.message[lang];sw.textContent=lang==='en'?'العربية':'English'}},lang==='en'?'العربية':'English');
 a.push(h('div.offer',h('div',h('h2','What to offer'),h('p',r.plan.text),h('div.track',h('div','Start with',h('b',fmt(r.plan.open))),h('div','Aim for',h('b',fmt(r.plan.target))),h('div','Stop above',h('b',fmt(r.plan.walk))))),h('div.noprint',h('h3','Message to the seller'),box,h('div.row',copy,sw))));
 a.push(h('div.row',{style:'margin-bottom:20px'},saveBtn(v)));
 if(r.trims.length)a.push(h('div.card',h('h2','Which version is it?'),h('p.mute',`The version changes the price a lot. What sellers ask for ${c.year-1} to ${c.year+1}:`),h('div.row',r.trims.map(t=>h('button.sec.s',{onclick:()=>{location.hash='check?'+qs({...v,trim:t.trim,condition:(v.condition||[]).join(','),mileage:c.mileage,price:c.price})}},`${t.trim}: ${short(t.price)}`)))));
 if(r.twins.length)a.push(h('div.card',h('h2','Probably the same car in another ad'),h('p.mute','Same class, year and exact mileage. Use the lower price when you negotiate.'),adTable(r.twins)));
 a.push(h('div.pair',r.steps.length?h('div.card',h('h2','How the fair price is built'),h('table',r.steps.map(x=>h('tr',h('td',x.label),h('td.r.n.mute',x.change==null?'':(x.change>0?'+':x.change<0?'−':'')+fmt(Math.abs(x.change))),h('td.r.n',h('b',fmt(x.value)))))),r.condition.some(x=>!x.pct)?h('p.small.mute',{style:'margin:10px 0 0'},r.condition.filter(x=>!x.pct).map(x=>x.label).join(', ')+': no extra change. It is already normal in these ads, counted in another point, or has no clear effect.'):null,
   r.condition.some(x=>x.key==='accident'||x.key==='needs_work')?h('p.small.mute',{style:'margin:8px 0 0'},'Sellers rarely admit how bad a problem is. Subtract the real repair cost yourself.'):null):null,
  h('div.card',h('h2','Good to know'),h('table',
   r.future.length?h('tr',h('td','Likely asking price after 1, 2 and 3 years',h('div.small.mute',`${c.model} usually loses about ${pct(r.loss)} a year, with 15,000 km`)),h('td.r.n',h('b',r.future.map(short).join(' / ')))):null,
   r.sells?h('tr',h('td',`Half of the sold ${c.model||c.make} ads were marked sold within`,h('div.small.mute',`${fmt(r.sells.n)} sold QatarSale ads`)),h('td.r.n',h('b',r.sells.days+' days'))):null,
   r.sites.map(x=>h('tr',h('td','Same car on '+x.site+(x.here?' (this site)':'')),h('td.r.n',h('b',fmt(x.price)))))))));
 a.push(h('div.card',h('details',h('summary','How sure is this, and why?'),h('ul',{style:'margin-top:10px'},r.why.map(t=>h('li',t)),r.tips.map(t=>h('li',h('b',t))),h('li','The app cannot see the car. These are asking prices, and cars often sell for a bit less.')))));
 a.push(h('div.card',h('h2','Similar ads'),scatter(r),r.comps.length?adTable(r.comps):h('p','No similar ads.')));
 return a}
function saveBtn(v){const b=h('button.sec',{onclick:async()=>{b.disabled=true;try{const x=await api('save',v);b.replaceChildren(x.updated?'Updated in My cars':'Saved to My cars')}catch(e){b.textContent=T(e.message);b.disabled=false}}},'Save this car');return b}
const FACT={accident:['over','accident'],needs_work:['over','needs work'],engine_bad:['over','engine'],repaint:['high','repaint'],instalment:['high','instalments'],imported:['high','import'],converted:['high','converted'],orig_paint:['good','original paint'],no_accident:['good','no accident'],one_owner:['good','first owner'],warranty:['good','warranty'],local_spec:['fair','Qatar spec']};
function ticks(lo,hi,n){const st=(hi-lo)/n||1,mag=10**Math.floor(Math.log10(st)),k=[1,2,2.5,5,10].find(m=>m*mag>=st)*mag,o=[];for(let v=Math.floor(lo/k)*k;;v+=k){o.push(v);if(v>=hi-1e-9)break}return o}
function scatter(r){const pts=r.points;if(pts.length<4)return null;const W=370,H=270,L=40,R=12,T=12,B=40,c=r.car;
 const srt=pts.map(p=>p.price).sort((a,b)=>a-b),cap=Math.max(c.price,srt[Math.floor(srt.length*.98)])*1.05;
 const xs=ticks(0,Math.max(c.mileage,...pts.map(p=>p.km))*1.02,4),ys=ticks(Math.min(c.price,srt[0])*.92,cap,4),x=v=>L+(W-L-R)*v/xs.at(-1),y=v=>H-B-(H-T-B)*(v-ys[0])/(ys.at(-1)-ys[0]);
 const g=s('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Price against mileage',style:'min-width:0'},ys.map(v=>[s('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),class:'gl'}),s('text',{x:L-8,y:y(v)+4,'text-anchor':'end'},short(v))]),xs.map(v=>s('text',{x:x(v),y:H-B+18,'text-anchor':'middle'},short(v))),s('text',{x:(L+W)/2,y:H-3,'text-anchor':'middle'},'Mileage (km)'));
 for(const p of pts)if(p.price<=ys.at(-1)){const d=s('circle',{cx:x(p.km),cy:y(p.price),r:5,fill:p.same||!c.trim?'var(--dot)':'var(--card)',stroke:p.same||!c.trim?'var(--card)':'var(--dot)','stroke-width':1.5,'data-tip':`${p.year} ${p.name}\n${fmt(p.price)} QAR, ${fmt(p.km)} km\n${p.site}`});g.append(/^https?:/.test(p.url)?s('a',{href:p.url,target:'_blank',rel:'noopener noreferrer'},d):d)}
 const X=x(c.mileage),Y=y(c.price),end=X>W-110;g.append(s('path',{d:`M${X} ${Y-10}l10 10l-10 10l-10-10z`,fill:'var(--ink)',stroke:'var(--card)','stroke-width':2}),s('text',{x:X+(end?-14:14),y:Y+4,'text-anchor':end?'end':'start',class:'k',style:'paint-order:stroke;stroke:var(--card);stroke-width:4px'},'This car'));
 return h('div',{style:'margin-bottom:14px'},c.trim?h('div.legend',h('span',h('i.swatch'),h('span',{translate:'no'},c.trim)),h('span',h('i.swatch',{style:'background:var(--card);border:1.5px solid var(--dot)'}),'Other or unknown version')):null,h('div.scroll',g))}

// ---------------------------------------------------------------- deals
function filterPage(m,q,title,sub,fields,load){const cf=carFields(q,true),out=h('div');const f=h('form.card',{onsubmit:e=>{e.preventDefault();location.hash=location.hash.slice(1).split('?')[0]+'?'+qs({...values(f),go:Date.now()%1e6})}},h('div.grid',fields(cf,0),h('button',{type:'submit'},'Show')),fields(cf,1));
 f.querySelectorAll('[inputmode]').forEach(i=>i.addEventListener('blur',nice));
 m.append(h('h1',title),h('p.mute',{style:'margin:6px 0 20px;max-width:75ch'},sub),f,out);out.append(h('p.mute','Loading ...'));load(out).catch(e=>out.replaceChildren(oops(e)))}
const BODY=q=>field('Body',sel('body',[['','Any'],...S.bodies],q.body)),SITE=q=>field('Site',sel('source',[['','All sites'],...S.sources.filter(x=>x!=='Facebook Marketplace')],q.source));
function pageDeals(m,q){filterPage(m,q,'Good deals','Ads that ask clearly less than similar cars. Ads that mention an accident, repairs or instalments are left out.',
 (cf,extra)=>!extra?[cf.els[0],cf.els[1],BODY(q),field('Highest price',num('max_price',q.max_price,'Any')),field('Sort by',sel('sort',[['','Best deal first'],['saving','Biggest saving'],['cheap','Lowest price'],['new','Newest ad']],q.sort))]:h('details',{style:'margin-top:16px',open:!!(q.trim||q.min_year||q.max_km||q.source||q.risky||(q.days&&q.days!=='60')||(q.sure&&q.sure!=='ok'))},h('summary','More filters'),h('div.grid',{style:'margin-top:12px'},cf.els[2],field('Oldest year',num('min_year',q.min_year,'Any',{maxlength:4,'data-y':1})),field('Highest mileage',num('max_km',q.max_km,'Any')),SITE(q),
  field('Posted',sel('days',[[14,'Last 2 weeks'],[30,'Last month'],[60,'Last 2 months'],[180,'Last 6 months']],q.days||60)),field('How sure',sel('sure',[['ok','Sure and fairly sure'],['high','Sure only'],['all','All']],q.sure)),
  h('label.f.row',{style:'min-height:46px'},h('input',{type:'checkbox',name:'risky',value:1,checked:q.risky==='1'}),'Show risky ads too'))),
 async out=>{const r=await api('deals?'+qs({...q,go:''}));
  if(!r.rows.length)return out.replaceChildren(h('div.card.empty',h('h2','No deals match'),h('p','Try a higher price, an older ad date or all sites.')));
  out.replaceChildren(h('div.top',h('h2',`${fmt(r.total)} deal${r.total===1?'':'s'}`),r.total>60?h('span.mute','Best 60 shown'):null),h('div.deals',r.rows.map(dealCard)),
   h('p.small.mute',`A photo shows the same class and shape, not the car in the ad. Ages are counted on ${day(r.asof)}, the day of the last update, so a car may be sold since then.`+(r.hidden&&q.risky!=='1'?` ${fmt(r.hidden)} risky ads are hidden.`:'')))})}

// ---------------------------------------------------------------- budget
const WANT=[['best','Best overall'],['new','Newest car'],['km','Lowest mileage'],['value','Keeps its value'],['sell','Easy to sell again']];
const TRY_AR=['60 ألف','باترول 90 الف','كامري','سيدان 50 ألف','سيارة عائلية 80 ألف','لكزس'];
const TRY=['60k','SUV under 80k','Toyota','Patrol or Land Cruiser 100k','Japanese sedan 40 to 60k','Camry','باترول 90 الف'];
function pageBudget(m,q){
 const ask=h('input',{name:'text',dir:'auto',autocomplete:'off',maxlength:300,value:q.text??'',placeholder:'60k, or SUV under 80k, or Toyota, or Patrol 2020 ...','aria-label':'Your budget, a brand, a car, or anything you want'});
 const out=h('div',{'aria-live':'polite'}),move=o=>{const n='budget?'+qs(o);if(location.hash.slice(1)===n)go();else location.hash=n};
 const f=h('form.card',{onsubmit:e=>{e.preventDefault();const v=values(f);move(v.want==='best'?{...v,want:''}:v)}},
  h('div.ask',ask,h('button',{type:'submit'},'Advise me')),
  qs({...q,want:''})?null:h('div.row',{style:'margin-top:11px;gap:6px'},h('span.small.mute',{style:'margin-inline-end:4px'},'Try'),(arabic()?TRY_AR:TRY).map(t=>h('button.sec.s',{type:'button',dir:'auto',onclick:()=>move({text:t})},t))),
  h('div',{style:'margin-top:15px'},h('div.small.mute','What matters most to you?'),h('div.chips.side',WANT.map(([k,t])=>h('label.chip',h('input',{type:'radio',name:'want',value:k,checked:(q.want||'best')===k,onchange:()=>ask.value.trim()&&f.requestSubmit()}),h('span',t))))),
  h('details',{style:'margin-top:14px',open:!!(q.min_year||q.max_km||q.body)},h('summary','More limits'),h('div.grid',{style:'margin-top:10px'},BODY(q),field('Oldest year',num('min_year',q.min_year,'Any',{maxlength:4})),field('Highest mileage (km)',num('max_km',q.max_km,'Any',{onblur:nice})))));
 m.append(h('h1','What should I buy?'),h('p.mute',{style:'margin:6px 0 20px;max-width:75ch'},`Write your budget, a brand, a car, or a mix, in English or Arabic. The answer is worked out from the last 12 months of your ${fmt(S.usable)} ads.`),f,out);
 if(!qs({...q,want:''}))return;
 out.append(h('p.mute','Thinking ...'));
 api('budget?'+qs(q)).then(r=>out.replaceChildren(...advice(r,q))).catch(e=>out.replaceChildren(h('div.card.empty',{role:'alert'},h('h2','No answer yet'),h('p',e.message))))}
const more=(q,x,b)=>'#budget?'+qs({text:[x.make,x.model].join(' ')+(b?' '+b:'')});
const perYear=x=>x.loss==null?h('span.mute','?'):pct(x.loss), days=x=>x.sold_in==null?h('span.mute','?'):x.sold_in+' days';
function advice(r,q){
 const a=[h('div.card.pop',h('div.row',{style:'gap:6px;margin-bottom:12px'},h('span.small.mute','I understood:'),r.said.map(t=>tag('fair',t)),r.unknown.length?h('span.small.mute',{},'I did not use: '+r.unknown.join(', ')):null),h('ul.say',r.text.map(t=>h('li',t))))];
 return a.concat(r.mode==='budget'?forMoney(r,q):r.mode==='car'?oneCar(r):brandGuide(r,q))}
function forMoney(r,q){
 const pick=(x,i)=>{const t=x.trim&&x.trim.name&&x.trim.name!==x.model?x.trim:null;return h('div.pick',h('div.pic',h('span.off',i===0?'First choice':'Choice '+(i+1)),stage(x.make,x.model,x.year,x.trim&&x.trim.name)),h('div.in',h('h3',logo(x.make),h('span',`${x.year} ${x.make} ${x.model}`)),x.body?h('div.small.mute',x.body):null,
  h('div.price.n',`${fmt(x.price)} QAR`),h('div.small.mute',`Half ask ${fmt(x.lo)} to ${fmt(x.hi)}`+(t?`. Best version for your money: ${t.name}, about ${fmt(t.price)}`:'')),
  h('ul',x.good.map(g=>h('li',g)),x.bad.map(b=>h('li.no',b))),
  h('div.foot',h('div.small',x.later==null?h('span.mute','Later price not known'):[h('div.mute','Asking price in 3 years'),h('b.n','about '+fmt(x.later))]),h('a.btn.sec.s',{href:more(q,x,r.budget)},'All years'))))};
 return [h('div.picks',r.picks.map(pick)),sortTable('Everything your money can buy',r.rows,[['Car',x=>x.make+' '+x.model,x=>h('div.wcar',logo(x.make),h('div',h('a',{href:more(q,x,r.budget)},`${x.make} ${x.model}`),h('div.small.mute',x.body)))],['Newest year',x=>-x.year,x=>x.year,1],['Usual price',x=>x.price,x=>fmt(x.price),1],['Usual mileage',x=>x.km,x=>fmt(x.km),1],['Loses per year',x=>x.loss,perYear,1],['Lost in 3 years',x=>x.cost,x=>x.cost==null?h('span.mute','?'):fmt(x.cost),1],['Half sold within',x=>x.sold_in,days,1],['Ads in a year',x=>-x.ads,x=>fmt(x.ads),1],['Score',x=>-x.score,x=>h('b',x.score),1]],8,
  'Newest year is the newest one whose middle price fits your budget. The score (0 to 100) compares these cars with each other on year, mileage, value kept, speed of sale and number of ads, weighted by what matters most to you. It knows prices only: it does not know reliability, repair costs or the state of one car.')]}
function brandGuide(r,q){
 const ys=[];for(let y=Math.max(...r.rows.map(x=>x.year_hi));ys.length<10&&y>=Math.min(...r.rows.map(x=>x.year_lo));y--)ys.push(y);
 return [r.ladder.length?h('div.card',h('h2','What each budget gets you'),h('div.scroll',h('table',r.ladder.map(l=>h('tr',h('td.n',h('a',{href:'#budget?'+qs({...q,text:(q.text||'')+' '+l.budget})},h('b',fmt(l.budget)+' QAR'))),h('td',l.cars.map((c,i)=>[i?', ':null,h('bdi',{translate:'no'},`${c.year} ${c.make} ${c.model}`)])))))),h('p.small.mute',{style:'margin:12px 0 0'},'The best choices first, with the newest usual year for that money. Press a budget for the full advice.')):null,
  sortTable('Usual asking price by class and year (QAR)',r.rows,[['Car',x=>x.make+' '+x.model,x=>h('div.wcar',logo(x.make),h('a',{href:more(0,x)},`${x.make} ${x.model}`))],...ys.map(y=>[String(y),x=>x.years[y]?.mid,x=>x.years[y]?h(x.years[y].n<5?'span.mute':'span',{'data-tip':`${y} ${x.make} ${x.model}\nHalf ask ${fmt(x.years[y].lo)} to ${fmt(x.years[y].hi)}\nUsually ${fmt(x.years[y].km)} km, ${x.years[y].n} ads`},short(x.years[y].mid)):h('span.mute','-'),1]),['Loses per year',x=>x.loss,perYear,1],['Half sold within',x=>x.sold_in,days,1],['Ads in a year',x=>-x.ads,x=>fmt(x.ads),1]],-1,'Each price is the middle asking price. Press a year to sort by it, or a car to see its versions. Grey prices come from only 3 or 4 ads. A dash means fewer than 3.')]}
function oneCar(r){
 const B=r.budget,ys=r.years.map(y=>y.year).slice(0,12),vs=r.versions.filter(v=>ys.some(y=>v.years[y]));
 return [r.model&&shot(r.make,r.model)?h('div.card.head',h('div',h('h2',logo(r.make),r.who),h('p.mute','All years and versions in your ads.')),stage(r.make,r.model)):null,h('div.card',h('h2',`${r.who}: usual price by year (QAR)`),r.years.length>1?bars([...r.years].reverse().slice(-18)):null,h('div.scroll',h('table',h('tr',['Year','Usual price','Half ask','Usual mileage','Ads'].map((t,i)=>h(i?'th.r':'th',t)),B?h('th',''):null),r.years.slice(0,18).map(y=>h('tr',h('td',h('b',y.year)),h('td.r.n',h('b',fmt(y.mid))),h('td.r.n',`${fmt(y.lo)} to ${fmt(y.hi)}`),h('td.r.n',fmt(y.km)),h('td.r.n',fmt(y.n)),B?h('td',y.ok?tag('good','Fits your budget'):null):null))))),
  vs.length?h('div.card',h('h2',`${r.make} ${r.model}: versions and years (QAR)`),h('div.scroll',h('table.mat',h('tr',h('th','Version'),ys.map(y=>h('th.r',y)),h('th.r','Ads')),vs.map(v=>h('tr',h('td',{translate:'no'},v.trim===r.asked?h('b',{translate:'no'},v.trim):v.trim),ys.map(y=>{const c=v.years[y];return h('td.r.n'+(c&&B&&c.mid<=B*1.03?'.ok':''),c?{'data-tip':`${y} ${v.trim}\n${fmt(c.mid)} QAR\n${c.n} ads`}:null,c?short(c.mid):h('span.mute','-'))}),h('td.r.n',fmt(v.n)))))),h('p.small.mute',{style:'margin:12px 0 0'},(B?'Green prices fit your budget. ':'')+'Middle asking price, from at least 2 ads. Prices from very few ads can be off: point at one to see how many. "Standard" is what sellers write when they name no version.')):null]}
// cols: [title, sort value, cell, right?]; press a title to sort, press again to turn it around
function sortTable(title,rows,cols,by,note){let col=by,up=1,all=false;const box=h('div.card');
 const draw=()=>{const v=x=>cols[col][1](x),list=col<0?rows:[...rows].sort((a,b)=>{const p=v(a),q=v(b);if(p==null||q==null)return (p==null)-(q==null);return up*(typeof p==='string'?p.localeCompare(q):p-q)});
  box.replaceChildren(h('h2',title),h('div.scroll',h('table.mat',h('tr',cols.map((c,i)=>h(c[3]?'th.r':'th',{'aria-sort':i===col?(up>0?'ascending':'descending'):null},h('button.th'+(i===col?'.on':''),{type:'button',onclick:()=>{up=col===i?-up:1;col=i;draw()}},T(c[0])+(i===col?(up>0?' ▾':' ▴'):''))))),(all?list:list.slice(0,25)).map(x=>h('tr',cols.map(c=>h(c[3]?'td.r.n':'td',c[2](x))))))),
   rows.length>25&&!all?h('button.sec.s',{style:'margin-top:12px',onclick:()=>{all=true;draw()}},`Show all ${rows.length}`):null,h('p.small.mute',{style:'margin:12px 0 0'},note))};draw();return box}

// ---------------------------------------------------------------- market
function bars(rows){const W=370,H=230,L=38,B=26,T=22,ys=ticks(0,Math.max(...rows.map(r=>r.mid))*1.04,4),y=v=>H-B-(H-T-B)*v/ys.at(-1),w=(W-L-8)/rows.length,bw=Math.min(34,w-3);
 return h('div.scroll',s('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Middle asking price by year',style:'min-width:0'},ys.map(v=>[s('line',{x1:L,x2:W-8,y1:y(v),y2:y(v),class:'gl'}),s('text',{x:L-8,y:y(v)+4,'text-anchor':'end'},short(v))]),
 rows.map((r,i)=>{const x=L+w*i+(w-bw)/2,t=y(r.mid),k=Math.min(4,H-B-t);return [s('path',{d:`M${x} ${H-B}V${t+k}q0 ${-k} ${k} ${-k}h${bw-2*k}q${k} 0 ${k} ${k}V${H-B}z`,fill:'var(--dot)','data-tip':`${r.year}: ${fmt(r.mid)} QAR\nHalf ask ${fmt(r.lo)} to ${fmt(r.hi)}\n${r.n} ads`}),s('text',{x:x+bw/2,y:H-B+18,'text-anchor':'middle'},rows.length>8?((rows.length-1-i)%2&&rows.length>11?'':"'"+String(r.year).slice(2)):r.year),rows.length<=8?s('text',{x:x+bw/2,y:t-6,'text-anchor':'middle'},short(r.mid)):null]})))}
function line(rows){const W=370,H=200,L=42,B=26,T=14,R=14,v=rows.map(r=>r.index),lo=Math.min(94,...v)-1,hi=Math.max(106,...v)+1,x=i=>L+(W-L-R)*i/(rows.length-1),y=a=>H-B-(H-T-B)*(a-lo)/(hi-lo);
 const mon=t=>new Date(t+'-15').toLocaleDateString(tongue(),{month:'short'});
 return h('div.scroll',s('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Price level by month',style:'min-width:0'},ticks(lo,hi,4).filter(a=>a>=lo&&a<=hi).map(a=>[s('line',{x1:L,x2:W-R,y1:y(a),y2:y(a),class:'gl'}),s('text',{x:L-8,y:y(a)+4,'text-anchor':'end'},(a-100>0?'+':'')+(a-100).toFixed(0)+'%')]),
 s('polyline',{points:rows.map((r,i)=>x(i)+','+y(r.index)).join(' '),fill:'none',stroke:'var(--dot)','stroke-width':2}),rows.map((r,i)=>[s('circle',{cx:x(i),cy:y(r.index),r:4.5,fill:'var(--dot)',stroke:'var(--card)','stroke-width':2}),s('rect',{x:x(i)-13,y:T,width:26,height:H-T-B,fill:'transparent','data-tip':`${mon(r.month)} ${r.month.slice(0,4)}: ${(r.index-100).toFixed(1)}%\n${r.n} ads`}),s('text',{x:x(i),y:H-B+18,'text-anchor':'middle'},mon(r.month))])))}
function pageMarket(m,q){filterPage(m,q,'Prices','What sellers ask for a car, by year and version. Choose a brand and class.',(cf,extra)=>extra?null:[...cf.els,SITE(q)],async out=>{
 const r=await api('market?'+qs({...q,go:''}));
 if(r.top)return out.replaceChildren(h('div.card',h('h2','Most advertised cars'),h('div.scroll',h('table',h('tr',h('th','Car'),h('th.r','Ads, last 12 months'),h('th.r','Middle price'),h('th.r','Loses per year'),h('th.r','Sold within')),r.top.map(x=>h('tr.mid',h('td',h('div.wcar',logo(x.make),h('a',{href:'#market?'+qs({make:x.make,model:x.model,source:q.source})},`${x.make} ${x.model}`))),h('td.r.n',fmt(x.n)),h('td.r.n',fmt(x.price)),h('td.r.n',x.loss==null?'?':pct(x.loss)),h('td.r.n',x.sold_in==null?'?':x.sold_in+' days')))))));
 const big=r.years.filter(y=>y.n>=3).slice(-18);
 out.replaceChildren(h('div.card.head',h('div',h('h2',logo(q.make),r.name),h('div.facts',h('div','Ads, last 12 months',h('b',fmt(r.n))),h('div','Middle price (QAR)',h('b',fmt(r.mid))),r.loss!=null?h('div','Loses per year, about',h('b',pct(r.loss))):null,r.sold_in!=null?h('div','Half sold within',h('b',r.sold_in+' days')):null,r.err!=null?h('div','Typical error of the app',h('b',pct(r.err))):null)),stage(q.make,q.model,0,q.trim)),
  h('div.card',h('h2','Middle asking price by year (QAR)'),big.length>1?bars(big):h('p.mute','Not enough ads for a chart.')),
  r.trend.length?h('div.card',h('h2','Is it getting cheaper?'),h('p.small.mute','Asking price level by month on QatarSale, compared with the average of these months, for the same version, year and mileage.'),line(r.trend)):null,
  h('div.pair',r.trims.length?h('div.card',h('h2','By version'),h('table',h('tr',h('th','Version'),h('th.r','Ads'),h('th.r','Middle year'),h('th.r','Middle price')),r.trims.map(t=>h('tr',h('td',{translate:'no'},t.trim),h('td.r.n',t.n),h('td.r.n',t.year),h('td.r.n',fmt(t.mid)))))):null,
   h('div.card',h('h2','By site'),h('table',h('tr',h('th','Site'),h('th.r','Ads'),h('th.r','Middle price')),r.sites.map(t=>h('tr',h('td',t.site),h('td.r.n',fmt(t.n)),h('td.r.n',fmt(t.mid))))))),
  h('div.card',h('h2','Every year'),h('div.scroll',h('table',h('tr',h('th','Year'),h('th.r','Ads'),h('th.r','Middle price'),h('th.r','Half ask between'),h('th.r','Middle mileage')),[...r.years].reverse().map(y=>h('tr',h('td',y.year),h('td.r.n',y.n),h('td.r.n',h('b',fmt(y.mid))),h('td.r.n',`${fmt(y.lo)} to ${fmt(y.hi)}`),h('td.r.n',fmt(y.km))))))))})}

// ---------------------------------------------------------------- my cars
const INSPECT=['Chassis number on the car matches the papers','Registration is valid and the seller is the owner','No unpaid fines or bank loan on the car','Accident record checked','Service book or agency history seen','Paint thickness checked on every panel','Chassis and rails: no welding or bends','Engine: cold start, no smoke, no leaks','Gearbox: smooth, no delay or knocks','AC gets cold and stays cold','Tyres: age and even wear','Screen, sensors, windows and lights work','Computer scan: no hidden fault codes','Independent inspection done before paying'];
function pageCars(m){const out=h('div',h('p.mute','Loading ...')),picked=new Set(),bar=h('div.carbar',{hidden:true});
 m.append(h('h1','My cars'),h('p.mute',{style:'margin:6px 0 20px'},'Cars you saved, priced again with the newest data. Tick 2 to 4 cars to compare them.'),out);
 const load=async()=>{const {rows}=await api('cars');if(!rows.length)return out.replaceChildren(h('div.card.empty',h('h2','Nothing saved yet'),h('p','Check a car and press "Save this car".'),h('a.btn',{href:'#check'},'Check a car')));
  const cmp=h('div'),show=()=>{bar.hidden=!picked.size;bar.replaceChildren(h('span',picked.size<2?'Tick one more car':`${picked.size} cars ticked`),h('button.s',{disabled:picked.size<2,onclick:()=>{cmp.replaceChildren(compare(rows.filter(r=>picked.has(r.id))));cmp.scrollIntoView({behavior:'smooth'})}},'Compare'))};
  out.replaceChildren(cmp,...rows.map(r=>{const n=r.now,edit=o=>api('edit',{id:r.id,...o}).catch(e=>alertBox.replaceChildren(oops(e))),alertBox=h('div');
   const done=new Set(r.checklist),cnt=h('span',`${done.size} of ${INSPECT.length}`);
   const del=h('button.sec.s',{onclick:async()=>{if(del.dataset.sure){await edit({delete:1});picked.delete(r.id);load()}else{del.dataset.sure=1;del.textContent=T('Really delete?');setTimeout(()=>{delete del.dataset.sure;del.textContent=T('Delete')},3500)}}},'Delete');
   return h('div.card',h('div.car-row',stage(r.make,r.model,r.year,r.trim),h('div',h('label.row',{style:'gap:9px'},h('input',{type:'checkbox',checked:picked.has(r.id),'aria-label':'Compare this car',onchange:e=>{e.target.checked?picked.add(r.id):picked.delete(r.id);show()}}),h('b',{style:'font-size:17px'},`${r.year} ${n.name||''}`),tag(n.tone||'unsure',verdict(n.words))),h('div.mute',`${fmt(r.mileage)} km, ${r.source}, saved ${day(r.created_at.slice(0,10))} `,link(r.url))),
    h('div.r.n',h('b',{style:'font-size:19px'},fmt(r.price)+' QAR'),h('div.mute',n.fair?`fair ${fmt(n.fair)}`:'no estimate'))),
    r.ad&&(r.ad.sold||r.ad.price!==r.price)?h('div.note.warn',{style:'margin-top:10px'},r.ad.sold?'This ad is now marked as sold.':`The price in the ad changed from ${fmt(r.price)} to ${fmt(r.ad.price)}.`):null,
    h('div.grid',{style:'margin-top:12px'},field('Status',(()=>{const e=sel('status',S.status,r.status);e.addEventListener('change',()=>edit({status:e.value}));return e})()),field('My offer (QAR)',num('offer',r.offer&&fmt(r.offer),'',{onchange:e=>{nice(e);edit({offer:e.target.value})}})),field('Note',h('input',{value:r.notes||'',dir:'auto',onchange:e=>edit({notes:e.target.value})}),'grid-column:span 2')),
    h('details',{style:'margin-top:12px'},h('summary','Inspection checklist: ',cnt),h('div',{style:'margin-top:8px'},INSPECT.map(t=>h('label.chk',h('input',{type:'checkbox',checked:done.has(t),onchange:e=>{e.target.checked?done.add(t):done.delete(t);cnt.textContent=T(`${done.size} of ${INSPECT.length}`);edit({checklist:[...done]})}}),t)))),
    h('div.row',{style:'margin-top:12px'},h('a.btn.sec.s',{href:'#check?'+qs({source:r.source,make:r.make,model:r.model,trim:r.trim,year:r.year,mileage:r.mileage,price:r.price,url:r.url,condition:r.condition.join(',')})},'Full check'),del),alertBox)}),bar);show()};
 load().catch(e=>out.replaceChildren(oops(e)))}
function compare(rows){const ok=rows.filter(r=>r.now.fair&&r.now.level!=='Low').sort((a,b)=>a.now.ratio-b.now.ratio);
 let head='The data is too thin to pick a winner on price.';if(ok.length>1){const gap=ok[1].now.ratio-ok[0].now.ratio;head=gap<.05?'On price, the best two are too close to call. Choose by condition.':`Best price for what it is: ${ok[0].year} ${ok[0].now.name}.`}
 const line=(t,f)=>h('tr',h('th',t),rows.map(r=>h('td',f(r))));
 return h('div.card.pop',h('h2',head),h('div.scroll',h('table',h('tr',h('th'),rows.map(r=>h('td',h('b',`${r.year} ${r.now.name}`)))),line('Result',r=>tag(r.now.tone,verdict(r.now.words))),line('Asking',r=>fmt(r.price)),line('Fair price',r=>fmt(r.now.fair)),line('Normal range',r=>r.now.fair?`${fmt(r.now.low)} to ${fmt(r.now.high)}`:'?'),line('Against fair',r=>r.now.ratio?`${pct(Math.abs(r.now.ratio-1))} ${r.now.ratio<1?'below':'above'}`:'?'),line('Mileage (km)',r=>fmt(r.mileage)),line('Km per year',r=>fmt(r.mileage/Math.max(1,S.this_year-r.year))),line('How sure',r=>({High:'Sure',Medium:'Fairly sure',Low:'Rough'})[r.now.level]||'?'),line('Status',r=>r.status),line('Inspection',r=>`${r.checklist.length} of ${INSPECT.length}`),line('Note',r=>h('span',{dir:'auto'},r.notes||'')))),h('p.small.mute',{style:'margin:10px 0 0'},'This compares prices only, not the condition of the cars.'))}

// ---------------------------------------------------------------- settings
const THEMES={maroon:['Maroon','#7a1533','#f3e9df'],blue:['Gulf blue','#0b3d62','#e3ecf1'],gold:['Black and gold','#1f1c17','#d6a63c']};
function pageSettings(m){const now=Look.get(),pick=(k,v,...in_)=>h('label.opt'+(k==='theme'?'.look':''),h('input',{type:'radio',name:k,value:v,checked:now[k]===v,onchange:()=>{Look.set(k,v);if(k==='lang'){SAID.clear();labels();go();$(`[name=lang][value=${v}]`)?.focus({preventScroll:true})}}}),h('span',in_));
 m.append(h('h1','Settings'),h('p.mute',{style:'margin:6px 0 20px'},'Choose your language and how Bikam looks.'),
 h('div.card',h('h2','Language'),h('div.opts',{role:'radiogroup','aria-label':'Language'},pick('lang','en',h('span',{lang:'en',translate:'no'},'English')),pick('lang','ar',h('span',{lang:'ar'},'العربية'))),h('p.small.mute',{style:'margin:12px 0 0'},'Car names, versions and site names stay in English.')),
 h('div.card',h('h2','Colors'),h('div.opts',{role:'radiogroup','aria-label':'Colors'},Object.entries(THEMES).map(([k,[t,a,b]])=>pick('theme',k,h('i',{style:`background:${a};--p2:${b}`}),t)))),
 h('div.card',h('h2','Light or dark'),h('div.opts',{role:'radiogroup','aria-label':'Light or dark'},pick('mode','auto','Same as my device'),pick('mode','light','Light'),pick('mode','dark','Dark'))),
 h('div.card',h('h2','About'),h('a.go',{href:'#data'},h('span','Data and accuracy',h('small','Where the prices come from, how accurate they are, and new ads'))),h('a.go',{href:'#credits'},h('span','Photo credits',h('small','Who made the car photos')))))}
// the parts of the page that stay: footer, logo, date
function labels(){$('#foot').replaceChildren('Asking prices from Qatari car sites, not final sale prices.',h('a',{href:'#data'},'Data and accuracy'));back.replaceChildren(icon('back'),'Back');back.setAttribute('aria-label',T('Back'));$('.logo').setAttribute('aria-label',T('Bikam, home page'));badge()}
// the logo always opens the start page, also from a half-filled form or far down the page
$('.logo').addEventListener('click',e=>{if(!S)return;e.preventDefault();if(location.hash==='#check'||!location.hash)go();else location.hash='check';scrollTo(0,0)});

// ---------------------------------------------------------------- data
function pageCredits(m){m.append(h('h1','Photo credits'),h('p.mute',{style:'margin:6px 0 20px;max-width:75ch'},'The car photos come from Wikimedia Commons, and their backgrounds were removed. Each one shows the same class and shape, not the car in an ad. Brand logos belong to their owners.'),
 h('div.card',h('div.scroll',h('table',h('tr',h('th','Car'),h('th','Photo by'),h('th','Licence'),h('th')),S.photos.credits.map(c=>h('tr',h('td',c[0]),h('td',c[1]),h('td.n',c[2]),h('td',link(c[3],'Original'))))))))}

// ---------------------------------------------------------------- Arabic
// Every text of the app, English = Arabic. Car names, versions and site names stay as they are.
// {0} is any text, {0#} a number; {0:day} writes a number with its word, {0:list} translates each part of a list; ~ is an optional "a" or "an".
const NOUN={day:['يوم واحد','يومين','أيام','يومًا'],month:['شهر واحد','شهرين','أشهر','شهرًا'],hour:['ساعة واحدة','ساعتين','ساعات','ساعة'],ad:['إعلان واحد','إعلانين','إعلانات','إعلانًا'],car:['سيارة واحدة','سيارتين','سيارات','سيارة'],cls:['فئة واحدة','فئتين','فئات','فئة'],deal:['فرصة واحدة','فرصتان','فرص','فرصة']};
const ARABIC=`
Check a car = افحص سيارة
Good deals = أفضل الفرص
What to buy = ماذا أشتري
Prices = الأسعار
My cars = سياراتي
Settings = الإعدادات
Data and accuracy = البيانات والدقة
Photo credits = مصادر الصور
Check = افحص
Deals = الفرص
Advice = نصيحة
Back = رجوع
Main = القائمة الرئيسية
Bikam, home page = Bikam، الصفحة الرئيسية
Asking prices from Qatari car sites, not final sale prices. = هذه أسعار معروضة في مواقع السيارات القطرية، وليست أسعار البيع النهائية.
Updated {0} = آخر تحديث {0}
Prices of {0} = أسعار {0}
Learning new prices ... = جارٍ حساب الأسعار الجديدة ...
Loading ... = جارٍ التحميل ...
Thinking ... = لحظة من فضلك ...
Checking ... = جارٍ الفحص ...
new = جديد
sold = مباع
{0#} day = {0:day}
{0#} days = {0:day}
{0#} months = {0:month}
Open ad = افتح الإعلان
Brand = الماركة
Class = الفئة
Version = الإصدار
Year = سنة الصنع
Mileage (km) = الممشى (كم)
Mileage = الممشى
Asking price (QAR) = السعر المطلوب (ريال)
Where is the ad? = أين الإعلان؟
Choose brand = اختر الماركة
Choose class = اختر الفئة
Not sure = لست متأكدًا
All brands = كل الماركات
All classes = كل الفئات
All versions = كل الإصدارات
Automatic = أوتوماتيك
Manual = عادي
Showroom = معرض
Private = مالك
Gearbox = ناقل الحركة
Cylinders = عدد السلندرات
Seller = البائع
Ad link = رابط الإعلان
My note = ملاحظتي
More details = تفاصيل أكثر
What do you know about it? = ماذا تعرف عنها؟
Had an accident = عليها حادث
Repainted parts = فيها صبغ
Needs repair = تحتاج تصليح
Original agency paint = صبغ الوكالة
First owner = المالك الأول
Under warranty = تحت الضمان
Qatar spec = مواصفات قطر
No accidents = بدون حوادث
accident = حادث
needs work = تحتاج تصليح
engine = مشكلة مكينة
repaint = صبغ
instalments = أقساط
import = وارد
converted = محوّلة
original paint = صبغ الوكالة
no accident = بدون حوادث
first owner = المالك الأول
warranty = ضمان
Is it a good price? = هل السعر مناسب؟
Compare any used car in Qatar with {0#} real ads. See the fair price and what to offer. = قارن أي سيارة مستعملة في قطر مع {0:ad} حقيقيًا. اعرف السعر العادل وكم تعرض على البائع.
Paste an ad link or the ad text = الصق رابط الإعلان أو نص الإعلان
Paste the ad text, or a link = الصق نص الإعلان أو الرابط
Link or text of the ad, Arabic or English = رابط الإعلان أو نصه، بالعربية أو الإنجليزية
Check price = افحص السعر
Check the price = افحص السعر
No link? = ليس لديك رابط؟
Choose the car yourself = اختر السيارة بنفسك
The car = السيارة
The ad does not say everything. Please add: {0}. = الإعلان لا يذكر كل شيء. أضف من فضلك: {0:list}.
brand = الماركة
class = الفئة
year = سنة الصنع
mileage = الممشى
price = السعر
Please check that everything is right, then press the button. = تأكد أن كل شيء صحيح، ثم اضغط الزر.
A Facebook link does not say which car it is. = رابط فيسبوك لا يوضح ما هي السيارة.
Facebook shows its ads only to people who are signed in, so Bikam cannot open it. Open the ad, select its text (name, price and "Driven ... km"), copy it, and paste it here. The link is kept. = فيسبوك يعرض إعلاناته فقط لمن سجّل الدخول، لذلك لا يستطيع Bikam فتح الرابط. افتح الإعلان، وحدد النص (الاسم والسعر والممشى)، ثم انسخه والصقه هنا. الرابط محفوظ.
Facebook shows its ads only to people who are signed in, so Bikam cannot open it. Take a screenshot of the ad where you see the name, the price and "Driven ... km". Open it in Photos, hold your finger on the text, press Select All, then Copy, and paste it here. The link is kept. = فيسبوك يعرض إعلاناته فقط لمن سجّل الدخول، لذلك لا يستطيع Bikam فتح الرابط. خذ لقطة شاشة للإعلان يظهر فيها الاسم والسعر والممشى. افتحها في تطبيق الصور، واضغط مطولًا على النص، ثم «تحديد الكل» ثم «نسخ»، والصقه هنا. الرابط محفوظ.
Or fill it in yourself = أو اكتب التفاصيل بنفسك
No sure deals this month. = لا توجد فرص مؤكدة هذا الشهر.
Good deals this month = أفضل الفرص هذا الشهر
See all = عرض الكل
usually {0#} = عادةً {0}
SUV = دفع رباعي
Sedan = سيدان
Pickup = بيك أب
Pick Up = بيك أب
Coupe = كوبيه
Coupe / Sport = كوبيه / رياضية
Hatchback = هاتشباك
Van = فان
Van / Bus = فان / باص
Convertible = مكشوفة
{0} km, {1}, {2} = {0} كم، {1}، {2}
{0#} km, {1} = {0} كم، {1}
{0}, {1#} km = {0}، {1} كم
{0}, example photo = {0}، صورة توضيحية
{0#}% below = أقل بـ {0}%
{0#}% above = أعلى بـ {0}%
Fair price {0#}, {1} = السعر العادل {0}، {1}
Fair price {0#} = السعر العادل {0}
Asking {0#} = المطلوب {0}
Fair {0#} = عادل {0}
sure = مؤكد
fairly sure = شبه مؤكد
rough = تقريبي
Sure = مؤكد
Fairly sure = شبه مؤكد
Rough = تقريبي
Sure of this = مؤكد
Rough estimate = تقدير تقريبي
{0#} QAR, {1#} km = {0} ريال، {1} كم
{0#} QAR = {0} ريال
{0}, sold = {0}، مباعة
Touch the dot again to open the ad = المس النقطة مرة أخرى لفتح الإعلان
Asking {0#}, fair price {1#}, normal range {2#} to {3#} QAR = المطلوب {0}، السعر العادل {1}، النطاق الطبيعي من {2} إلى {3} ريال
Every dot is a real ad for a similar car. Click one to open it. = كل نقطة إعلان حقيقي لسيارة مشابهة. اضغط على أي نقطة لفتحه.
Every dot is a real ad for a similar car. Touch one to see it. = كل نقطة إعلان حقيقي لسيارة مشابهة. المس أي نقطة لرؤيته.
Cheap = رخيص
Normal, half ask this = طبيعي، نصف الإعلانات هنا
High = مرتفع
Check another car = افحص سيارة أخرى
Change details = تعديل التفاصيل
Unusually cheap = أرخص من المعتاد
Good price = سعر جيد
A bit high = مرتفع قليلًا
Overpriced = مبالغ فيه
Hard to judge = يصعب الحكم
Not enough data = البيانات غير كافية
Cannot check = لا يمكن الفحص
There are no ads for this class in your data, so the app cannot say what it is worth. = لا توجد إعلانات لهذه الفئة في بياناتك، لذلك لا يستطيع التطبيق تقدير سعرها.
The price is the same as the fair price. {0} = السعر مساوٍ للسعر العادل. {0}
The seller asks {0#} more than the fair price. {1} = البائع يطلب {0} ريال أكثر من السعر العادل. {1}
The seller asks {0#} less than the fair price. {1} = البائع يطلب {0} ريال أقل من السعر العادل. {1}
It is cheaper than about {0#} in 100 similar cars. = وهي أرخص من حوالي {0} من كل 100 سيارة مشابهة.
It is more expensive than about {0#} in 100 similar cars. = وهي أغلى من حوالي {0} من كل 100 سيارة مشابهة.
Asking (QAR) = المطلوب (ريال)
Normal range = النطاق الطبيعي
{0#} to {1#} = {0} إلى {1}
Above fair = أعلى من العادل
Below fair = أقل من العادل
Fair price = السعر العادل
How sure = درجة التأكد
Message to the seller = رسالة إلى البائع
Copied = تم النسخ
Copy message = انسخ الرسالة
What to offer = كم تعرض
Start with = ابدأ بـ
Aim for = حاول الوصول إلى
Stop above = لا تدفع أكثر من
The ask is above similar cars. Start low, show the seller the similar ads, and be ready to leave. = السعر المطلوب أعلى من السيارات المشابهة. ابدأ بعرض منخفض، وأرِ البائع الإعلانات المشابهة، وكن مستعدًا لترك الصفقة.
The price is normal. A small discount is realistic. = السعر طبيعي. خصم بسيط أمر واقعي.
It is already below similar cars. Be quick, but have the car inspected first. = السعر أقل من السيارات المشابهة أصلًا. أسرع، لكن افحص السيارة أولًا.
Do not negotiate yet. First find out why it is so cheap: accident, engine, papers, instalments or a typing mistake. = لا تفاوض الآن. اعرف أولًا لماذا هي رخيصة: حادث، مكينة، أوراق، أقساط أو خطأ في الكتابة.
The estimate is rough, so use the similar ads more than these numbers. = التقدير تقريبي، لذلك اعتمد على الإعلانات المشابهة أكثر من هذه الأرقام.
Print or save as PDF = اطبع أو احفظ PDF
Which version is it? = أي إصدار هي؟
The version changes the price a lot. What sellers ask for {0#} to {1#}: = الإصدار يغيّر السعر كثيرًا. هذا ما يطلبه البائعون لسنوات {0} إلى {1}:
Probably the same car in another ad = غالبًا نفس السيارة في إعلان آخر
Same class, year and exact mileage. Use the lower price when you negotiate. = نفس الفئة والسنة والممشى بالضبط. استخدم السعر الأقل عند التفاوض.
How the fair price is built = كيف حُسب السعر العادل
Average {0} with {1#} km = متوسط {0} بممشى {1} كم
Version: {0} = الإصدار: {0}
Mileage: {0#} km = الممشى: {0} كم
{0}: no extra change. It is already normal in these ads, counted in another point, or has no clear effect. = {0:list}: لا تغيير إضافي. هذا طبيعي في هذه الإعلانات، أو محسوب في بند آخر، أو ليس له تأثير واضح.
Sellers rarely admit how bad a problem is. Subtract the real repair cost yourself. = نادرًا ما يذكر البائع حجم المشكلة الحقيقي. اخصم تكلفة التصليح الفعلية بنفسك.
Good to know = معلومات مفيدة
Likely asking price after 1, 2 and 3 years = السعر المتوقع بعد سنة وسنتين و3 سنوات
{0} usually loses about {1} a year, with 15,000 km = {0} تخسر عادةً حوالي {1} في السنة، بممشى 15,000 كم
Half of the sold {0} ads were marked sold within = نصف إعلانات {0} المباعة بيعت خلال
{0#} sold QatarSale ads = {0:ad} مباعًا في QatarSale
Same car on {0} (this site) = نفس السيارة في {0} (هذا الموقع)
Same car on {0} = نفس السيارة في {0}
How sure is this, and why? = ما مدى التأكد، ولماذا؟
{0#} ads are close to this car (same class, a year either way, similar mileage), {1#} of them are clearly ~{2}. = {0:ad} قريبة من هذه السيارة (نفس الفئة، بفارق سنة، وممشى مشابه)، منها {1} من إصدار {2} بوضوح.
{0#} ads are close to this car (same class, a year either way, similar mileage). = {0:ad} قريبة من هذه السيارة (نفس الفئة، بفارق سنة، وممشى مشابه).
In testing on cars like this one, half of the estimates were within {0} of the real asking price. = عند الاختبار على سيارات مثل هذه، كان نصف التقديرات ضمن {0} من السعر المطلوب الحقيقي.
No version was chosen, so different versions are mixed in. = لم تختر الإصدار، لذلك اختلطت إصدارات مختلفة.
Choose the exact version. It is the best way to get a sharper answer. = اختر الإصدار بالضبط. هذه أفضل طريقة للحصول على جواب أدق.
No ad near this year says '{0}', so the estimate comes from the class in general. = لا يوجد إعلان قريب من هذه السنة يذكر {0}، لذلك التقدير مبني على الفئة بشكل عام.
Check that '{0}' is the right version. = تأكد أن {0} هو الإصدار الصحيح.
There are no Qatar Living ads in the data yet. Mzad prices are used until you press Quick update. = لا توجد إعلانات Qatar Living في البيانات بعد. نستخدم أسعار Mzad إلى أن تضغط «تحديث سريع».
There are no Facebook ads in the data. Mzad prices are used, because both are mostly private sellers. = لا توجد إعلانات فيسبوك في البيانات. نستخدم أسعار Mzad لأن أغلب البائعين في الموقعين أفراد.
There are few cars like this for sale. Look at the similar ads yourself before you decide. = السيارات المشابهة المعروضة قليلة. راجع الإعلانات المشابهة بنفسك قبل أن تقرر.
The app cannot see the car. These are asking prices, and cars often sell for a bit less. = التطبيق لا يرى السيارة. هذه أسعار معروضة، وغالبًا تُباع السيارات بأقل قليلًا.
Similar ads = إعلانات مشابهة
No similar ads. = لا توجد إعلانات مشابهة.
Only {0#} in 100 similar cars are this cheap. A price like this often hides a problem or a typing mistake. = فقط {0} من كل 100 سيارة مشابهة بهذا السعر المنخفض. سعر كهذا يخفي غالبًا مشكلة أو خطأ في الكتابة.
Only {0#} km a year is very low. Check the service records and the odometer. = {0} كم فقط في السنة رقم منخفض جدًا. تأكد من سجل الصيانة وعداد المسافة.
{0#} km a year is a lot. It may have been a company, taxi or rental car. = {0} كم في السنة رقم كبير. ربما كانت سيارة شركة أو تاكسي أو تأجير.
The ad mentions {0}. = الإعلان يذكر: {0:list}.
an accident = حادثًا
that it needs work = أنها تحتاج تصليح
an engine or gearbox problem = مشكلة في المكينة أو القير
so the price may be only a part = فقد يكون السعر جزءًا من المبلغ فقط
that the body was converted to look newer = أن شكلها محوّل لتبدو أحدث
that it was imported = أنها وارد
The ad says {0#} and {1#} km. That is not what you typed. = الإعلان يقول {0} و{1} كم. هذا غير ما كتبته.
This ad was already marked as sold. = هذا الإعلان معلّم كمباع.
The ad was {0#} days old at the last scrape. That gives you room to negotiate. = كان عمر الإعلان {0:day} عند آخر تحديث. هذا يعطيك مجالًا للتفاوض.
Save this car = احفظ هذه السيارة
Updated in My cars = تم التحديث في سياراتي
Saved to My cars = تم الحفظ في سياراتي
Car = السيارة
Price = السعر
Site = الموقع
Ad age = عمر الإعلان
Price against mileage = السعر مقابل الممشى
This car = هذه السيارة
Other or unknown version = إصدار آخر أو غير معروف
Show = اعرض
Body = نوع السيارة
Any = الكل
All sites = كل المواقع
Ads that ask clearly less than similar cars. Ads that mention an accident, repairs or instalments are left out. = إعلانات سعرها أقل بوضوح من السيارات المشابهة. الإعلانات التي تذكر حادثًا أو تصليحًا أو أقساطًا غير معروضة.
Highest price = أعلى سعر
Sort by = الترتيب
Best deal first = أفضل فرصة أولًا
Biggest saving = أكبر توفير
Lowest price = أقل سعر
Newest ad = أحدث إعلان
More filters = خيارات أكثر
Oldest year = أقدم سنة
Highest mileage = أعلى ممشى
Highest mileage (km) = أعلى ممشى (كم)
Posted = تاريخ النشر
Last 2 weeks = آخر أسبوعين
Last month = آخر شهر
Last 2 months = آخر شهرين
Last 6 months = آخر 6 أشهر
Sure and fairly sure = مؤكد وشبه مؤكد
Sure only = المؤكد فقط
All = الكل
Show risky ads too = اعرض الإعلانات الخطرة أيضًا
No deals match = لا توجد فرص مطابقة
Try a higher price, an older ad date or all sites. = جرّب سعرًا أعلى، أو إعلانات أقدم، أو كل المواقع.
{0#} deal = {0:deal}
{0#} deals = {0:deal}
Best 60 shown = المعروض أفضل 60
A photo shows the same class and shape, not the car in the ad. Ages are counted on {0}, the day of the last update, so a car may be sold since then. {1#} risky ads are hidden. = الصورة لنفس الفئة والشكل، وليست للسيارة المعروضة. عمر الإعلان محسوب بتاريخ {0}، يوم آخر تحديث، فقد تكون السيارة بيعت بعده. الإعلانات الخطرة المخفية: {1}.
A photo shows the same class and shape, not the car in the ad. Ages are counted on {0}, the day of the last update, so a car may be sold since then. = الصورة لنفس الفئة والشكل، وليست للسيارة المعروضة. عمر الإعلان محسوب بتاريخ {0}، يوم آخر تحديث، فقد تكون السيارة بيعت بعده.
Best overall = الأفضل عمومًا
Newest car = الأحدث
Lowest mileage = الأقل ممشى
Keeps its value = تحافظ على سعرها
Easy to sell again = سهلة البيع لاحقًا
60k, or SUV under 80k, or Toyota, or Patrol 2020 ... = 60 ألف، أو Toyota، أو باترول 2020 ...
Your budget, a brand, a car, or anything you want = ميزانيتك أو ماركة أو سيارة أو أي شيء تريده
Advise me = انصحني
Try = جرّب
What matters most to you? = ما الأهم بالنسبة لك؟
More limits = شروط أكثر
What should I buy? = ماذا أشتري؟
Write your budget, a brand, a car, or a mix, in English or Arabic. The answer is worked out from the last 12 months of your {0#} ads. = اكتب ميزانيتك أو ماركة أو سيارة أو كلها معًا، بالعربية أو الإنجليزية. الجواب محسوب من آخر 12 شهرًا من إعلاناتك، وعددها {0}.
No answer yet = لا يوجد جواب بعد
I understood: = فهمت:
I did not use: {0} = لم أستخدم: {0}
Budget {0#} QAR = الميزانية {0} ريال
{0#} to {1#} QAR = {0} إلى {1} ريال
{0#} or newer = {0} أو أحدث
Up to {0#} km = حتى {0} كم
Japanese = يابانية
Korean = كورية
German = ألمانية
American = أمريكية
British = بريطانية
Chinese = صينية
Italian = إيطالية
French = فرنسية
European = أوروبية
Swedish = سويدية
First choice = الخيار الأول
Choice {0#} = الخيار {0}
Half ask {0#} to {1#}. Best version for your money: {2}, about {3#} = النصف يطلب {0} إلى {1}. أفضل إصدار لميزانيتك: {2}، حوالي {3}
Half ask {0#} to {1#} = النصف يطلب {0} إلى {1}
Later price not known = السعر لاحقًا غير معروف
Asking price in 3 years = السعر بعد 3 سنوات
about {0#} = حوالي {0}
All years = كل السنوات
Everything your money can buy = كل ما يمكنك شراؤه بهذا المبلغ
Newest year = أحدث سنة
Usual price = السعر المعتاد
Usual mileage = الممشى المعتاد
Loses per year = تخسر في السنة
Lost in 3 years = تخسر في 3 سنوات
Half sold within = نصفها يباع خلال
Ads in a year = إعلانات السنة
Score = التقييم
Newest year is the newest one whose middle price fits your budget. The score (0 to 100) compares these cars with each other on year, mileage, value kept, speed of sale and number of ads, weighted by what matters most to you. It knows prices only: it does not know reliability, repair costs or the state of one car. = أحدث سنة هي أحدث سنة يناسب سعرها المتوسط ميزانيتك. التقييم (من 0 إلى 100) يقارن هذه السيارات ببعضها في السنة والممشى والمحافظة على السعر وسرعة البيع وعدد الإعلانات، حسب ما يهمك أكثر. التقييم يعرف الأسعار فقط، ولا يعرف الأعطال أو تكلفة التصليح أو حالة سيارة معينة.
What each budget gets you = ماذا تشتري بكل ميزانية
The best choices first, with the newest usual year for that money. Press a budget for the full advice. = أفضل الخيارات أولًا، مع أحدث سنة معتادة بهذا المبلغ. اضغط على الميزانية لترى النصيحة الكاملة.
Usual asking price by class and year (QAR) = السعر المعتاد حسب الفئة والسنة (ريال)
Usually {0#} km, {1#} ads = عادةً {0} كم، {1:ad}
Each price is the middle asking price. Press a year to sort by it, or a car to see its versions. Grey prices come from only 3 or 4 ads. A dash means fewer than 3. = كل سعر هو السعر المتوسط المطلوب. اضغط على سنة للترتيب حسبها، أو على سيارة لترى إصداراتها. الأسعار الرمادية من 3 أو 4 إعلانات فقط. الشرطة تعني أقل من 3.
All years and versions in your ads. = كل السنوات والإصدارات في إعلاناتك.
{0}: usual price by year (QAR) = {0}: السعر المعتاد حسب السنة (ريال)
Half ask = النصف يطلب
Ads = الإعلانات
Fits your budget = يناسب ميزانيتك
{0}: versions and years (QAR) = {0}: الإصدارات والسنوات (ريال)
Green prices fit your budget. {0} = الأسعار الخضراء تناسب ميزانيتك. {0}
Middle asking price, from at least 2 ads. Prices from very few ads can be off: point at one to see how many. "Standard" is what sellers write when they name no version. = السعر المتوسط المطلوب، من إعلانين على الأقل. الأسعار من إعلانات قليلة جدًا قد لا تكون دقيقة: أشر إلى السعر لترى عددها. كلمة Standard تعني أن البائع لم يذكر الإصدار.
Show all {0#} = اعرض الكل ({0})
{0#} ads = {0:ad}
{0#} ad = {0:ad}
For {0#} QAR my first choice is ~{1}. It usually asks about {2#} QAR. = بميزانية {0} ريال، خياري الأول هو {1}. سعرها المعتاد حوالي {2} ريال.
The newest one you can get is ~{0}, about {1#} QAR. = أحدث سيارة يمكنك شراؤها هي {0}، بحوالي {1} ريال.
The {0} keeps its value best: about {1} a year. = الأكثر محافظة على سعرها هي {0}: تخسر حوالي {1} في السنة.
Choose with care: after 3 years ~{0} would lose about {1#} QAR, ~{2} only {3#}. = اختر بعناية: بعد 3 سنوات تخسر {0} حوالي {1} ريال، بينما تخسر {2} {3} فقط.
For these cars of the last 5 years, sellers usually ask {0#} to {1#} QAR. = لهذه السيارات من آخر 5 سنوات، يطلب البائعون عادةً {0} إلى {1} ريال.
A {0} of the last 5 years usually asks {1#} to {2#} QAR. = سعر {0} من آخر 5 سنوات عادةً {1} إلى {2} ريال.
An {0} of the last 5 years usually asks {1#} to {2#} QAR. = سعر {0} من آخر 5 سنوات عادةً {1} إلى {2} ريال.
This comes from {0#} ads of the last 12 months, {1#} class. = هذا من {0:ad} في آخر 12 شهرًا، {1:cls}.
This comes from {0#} ads of the last 12 months, {1#} classes. = هذا من {0:ad} في آخر 12 شهرًا، {1:cls}.
Most common: {0}. = الأكثر انتشارًا: {0:list}.
The cheapest way into a car of the last 5 years is ~{0}, about {1#} QAR. = أرخص سيارة من آخر 5 سنوات هي {0}، بحوالي {1} ريال.
Keeps its value best: {0} ({1} a year). Loses it fastest: {2} ({3} a year). = الأكثر محافظة على سعرها: {0} ({1} في السنة). الأسرع خسارة: {2} ({3} في السنة).
Easiest to sell again: {0}, half of the sold ads went within {1#} days. = الأسهل بيعًا لاحقًا: {0}، نصف الإعلانات المباعة بيعت خلال {1:day}.
With {0#} QAR you can usually get ~{1} from {2#} or older. A {3#} asks about {4#} QAR with {5#} km. = بمبلغ {0} ريال تحصل عادةً على {1} من سنة {2} أو أقدم. سعر موديل {3} حوالي {4} ريال بممشى {5} كم.
The newest version for your money is the {0}: {1#}, about {2#} QAR. = أحدث إصدار بميزانيتك هو {0}: سنة {1}، بحوالي {2} ريال.
{0#} QAR is usually not enough for ~{1} with your other wishes. The cheapest usual year is {2#}, about {3#} QAR. = {0} ريال لا تكفي عادةً لشراء {1} مع شروطك الأخرى. أرخص سنة معتادة هي {2}، بحوالي {3} ريال.
{0#} QAR is usually not enough for ~{1}. The cheapest usual year is {2#}, about {3#} QAR. = {0} ريال لا تكفي عادةً لشراء {1}. أرخص سنة معتادة هي {2}، بحوالي {3} ريال.
Half of the {0} ads ask {1#} to {2#} QAR. The middle price is {3#} QAR, with about {4#} km. = نصف إعلانات {0} تطلب {1} إلى {2} ريال. السعر المتوسط {3} ريال، بممشى حوالي {4} كم.
The {0} usually asks from {1#} QAR to {2#} QAR, depending on the year ({3#} to {4#}). = سعر {0} عادةً من {1} إلى {2} ريال، حسب السنة ({3} إلى {4}).
Biggest price step: a {0#} costs about {1#} QAR less than a {2#} ({3}). Often this is where the shape or engine changed, so {4#} is the year to look at if you do not need the newer one. = أكبر فرق في السعر: موديل {0} أرخص بحوالي {1} ريال من موديل {2} ({3}). غالبًا هنا تغيّر الشكل أو المكينة، لذلك {4} سنة مناسبة إذا كنت لا تحتاج الأحدث.
It loses about {0} a year, and half of the sold ads went within {1#} days. = تخسر حوالي {0} في السنة، ونصف الإعلانات المباعة بيعت خلال {1:day}.
It loses about {0} a year. = تخسر حوالي {0} في السنة.
Mileage matters: 50,000 km more takes about {0#} QAR off a {1#}. = الممشى مهم: زيادة 50,000 كم تخفض سعر موديل {1} بحوالي {0} ريال.
Nearly new: {0#} for this money = شبه جديدة: موديل {0} بهذا المبلغ
Newer than most cars at this price ({0#}) = أحدث من أغلب السيارات بهذا السعر ({0})
Old for this money: {0#} = قديمة بالنسبة لهذا المبلغ: {0}
Low mileage, usually about {0#} km = ممشى قليل، عادةً حوالي {0} كم
Driven less than most at this price, usually about {0#} km = ممشاها أقل من أغلب السيارات بهذا السعر، عادةً حوالي {0} كم
Usually sold unused, at 0 km = تُباع عادةً جديدة بممشى 0 كم
High mileage, usually about {0#} km = ممشى مرتفع، عادةً حوالي {0} كم
Not enough older ones for sale to say how it keeps its value = لا توجد سيارات أقدم كافية لمعرفة هل تحافظ على سعرها
Keeps its value: loses about {0} a year = تحافظ على سعرها: تخسر حوالي {0} في السنة
Loses value fast: about {0} a year = تخسر سعرها بسرعة: حوالي {0} في السنة
Easy to sell again: half of the sold ads went within {0#} days = سهلة البيع لاحقًا: نصف الإعلانات المباعة بيعت خلال {0:day}
Slow to sell again: half took more than {0#} days = بطيئة البيع: نصفها احتاج أكثر من {0:day}
Plenty to choose from ({0#} ads in a year) = خيارات كثيرة ({0:ad} في السنة)
Rare here: only {0#} ads in a year, so finding a good one takes time = نادرة هنا: {0:ad} فقط في السنة، لذلك تحتاج وقتًا لتجد سيارة جيدة
A normal choice at this price, with no single strong point = خيار عادي بهذا السعر، بدون ميزة واضحة
Middle asking price by year = السعر المتوسط المطلوب حسب السنة
Price level by month = مستوى الأسعار حسب الشهر
{0#}: {1#} QAR = {0}: {1} ريال
What sellers ask for a car, by year and version. Choose a brand and class. = ما يطلبه البائعون لكل سيارة، حسب السنة والإصدار. اختر الماركة والفئة.
Most advertised cars = السيارات الأكثر إعلانًا
Ads, last 12 months = الإعلانات، آخر 12 شهرًا
Middle price = السعر المتوسط
Middle price (QAR) = السعر المتوسط (ريال)
Sold within = تُباع خلال
Loses per year, about = تخسر في السنة حوالي
Typical error of the app = الخطأ المعتاد للتطبيق
Middle asking price by year (QAR) = السعر المتوسط المطلوب حسب السنة (ريال)
Not enough ads for a chart. = لا توجد إعلانات كافية للرسم.
Is it getting cheaper? = هل الأسعار تنخفض؟
Asking price level by month on QatarSale, compared with the average of these months, for the same version, year and mileage. = مستوى الأسعار المطلوبة شهريًا في QatarSale مقارنة بمتوسط هذه الأشهر، لنفس الإصدار والسنة والممشى.
By version = حسب الإصدار
By site = حسب الموقع
Middle year = السنة المتوسطة
Every year = كل السنوات
Half ask between = النصف يطلب بين
Middle mileage = الممشى المتوسط
Cars you saved, priced again with the newest data. Tick 2 to 4 cars to compare them. = السيارات التي حفظتها، بأسعار محسوبة من أحدث البيانات. اختر من 2 إلى 4 سيارات لمقارنتها.
Nothing saved yet = لم تحفظ أي سيارة بعد
Check a car and press "Save this car". = افحص سيارة واضغط «احفظ هذه السيارة».
Tick one more car = اختر سيارة أخرى
{0#} cars ticked = اخترت {0:car}
Compare = قارن
Compare this car = قارن هذه السيارة
Really delete? = تأكيد الحذف؟
Delete = حذف
{0#} km, {1}, saved {2} = {0} كم، {1}، حُفظت {2}
fair {0#} = العادل {0}
no estimate = لا يوجد تقدير
This ad is now marked as sold. = هذا الإعلان معلّم الآن كمباع.
The price in the ad changed from {0#} to {1#}. = تغيّر السعر في الإعلان من {0} إلى {1}.
Status = الحالة
Watching = أتابعها
Contacted = تواصلت مع البائع
Seen = شاهدتها
Offer made = قدمت عرضًا
Bought = اشتريتها
Passed = تركتها
My offer (QAR) = عرضي (ريال)
Note = ملاحظة
Inspection checklist: = قائمة الفحص:
{0#} of {1#} = {0} من {1}
Full check = الفحص الكامل
Chassis number on the car matches the papers = رقم الشاصي على السيارة مطابق للأوراق
Registration is valid and the seller is the owner = الاستمارة سارية والبائع هو المالك
No unpaid fines or bank loan on the car = لا توجد مخالفات غير مدفوعة أو قرض على السيارة
Accident record checked = تم التأكد من سجل الحوادث
Service book or agency history seen = شاهدت دفتر الصيانة أو سجل الوكالة
Paint thickness checked on every panel = تم فحص سماكة الصبغ في كل الأجزاء
Chassis and rails: no welding or bends = الشاصي والهيكل: بدون لحام أو انحناء
Engine: cold start, no smoke, no leaks = المكينة: تشغيل بارد، بدون دخان أو تهريب
Gearbox: smooth, no delay or knocks = القير: ناعم، بدون تأخير أو ضرب
AC gets cold and stays cold = المكيف يبرد ويبقى باردًا
Tyres: age and even wear = الإطارات: العمر والتآكل المتساوي
Screen, sensors, windows and lights work = الشاشة والحساسات والنوافذ والأنوار تعمل
Computer scan: no hidden fault codes = فحص الكمبيوتر: لا توجد أعطال مخفية
Independent inspection done before paying = تم فحص مستقل قبل الدفع
The data is too thin to pick a winner on price. = البيانات قليلة ولا تكفي لاختيار الأفضل سعرًا.
On price, the best two are too close to call. Choose by condition. = أفضل سيارتين متقاربتان جدًا في السعر. اختر حسب الحالة.
Best price for what it is: {0}. = الأفضل سعرًا مقارنة بقيمتها: {0}.
Result = النتيجة
Asking = المطلوب
Against fair = مقارنة بالعادل
Km per year = كم في السنة
Inspection = الفحص
This compares prices only, not the condition of the cars. = هذه مقارنة أسعار فقط، وليست لحالة السيارات.
The app is not running. Double-click "Start Car Checker" again. = التطبيق لا يعمل. افتح Start Car Checker مرة أخرى بنقرتين.
Something went wrong. = حدث خطأ ما.
Something went wrong: {0} = حدث خطأ ما: {0}
Please choose where the ad is. = اختر أين الإعلان من فضلك.
Please choose a class. = اختر الفئة من فضلك.
Please enter the {0} ({1#} to {2#}). = اكتب {0} من فضلك (من {1} إلى {2}).
I don't know the brand '{0}'. Did you mean {1}? = لا أعرف الماركة {0}. هل تقصد {1}؟
I don't know the brand '{0}'. = لا أعرف الماركة {0}.
I don't know the brand ''. = اختر الماركة من فضلك.
I can't find '{0}' for {1}. Did you mean {2}? = لا أجد {0} في {1}. هل تقصد {2}؟
Paste a link or the text of an ad first. = الصق رابط الإعلان أو نصه أولًا.
That text is too long. = النص طويل جدًا.
No ads for this car in the last year. = لا توجد إعلانات لهذه السيارة في آخر سنة.
That budget is too low. Write it in QAR, for example 60,000 or 60k. = هذه الميزانية قليلة جدًا. اكتبها بالريال، مثل 60,000 أو 60 ألف.
I did not understand that. Try a budget (60k), a brand (Toyota), a car (Patrol 2020), or a mix: SUV under 80k. = لم أفهم ذلك. جرّب ميزانية (60 ألف)، أو ماركة (Toyota)، أو سيارة (Patrol 2020)، أو سيدان 50 ألف.
Write a budget, a brand or a car first. = اكتب ميزانية أو ماركة أو سيارة أولًا.
There are not enough ads for that car with these limits. Try another year or a higher mileage. = لا توجد إعلانات كافية لهذه السيارة بهذه الشروط. جرّب سنة أخرى أو ممشى أعلى.
There are not enough ads for the {0} in the last 12 months. = لا توجد إعلانات كافية لسيارة {0} في آخر 12 شهرًا.
Nothing usual fits all of that. The cheapest usual price that fits is about {0#} QAR. Try a different budget or fewer limits. = لا يوجد خيار معتاد يناسب كل ذلك. أرخص سعر معتاد مناسب حوالي {0} ريال. جرّب ميزانية مختلفة أو شروطًا أقل.
Nothing usual fits all of that. Try a different budget or fewer limits. = لا يوجد خيار معتاد يناسب كل ذلك. جرّب ميزانية مختلفة أو شروطًا أقل.
There are not enough ads for that in the last 12 months. Try fewer limits. = لا توجد إعلانات كافية لذلك في آخر 12 شهرًا. جرّب شروطًا أقل.
Where the prices come from and how far you can trust them. = من أين تأتي الأسعار وإلى أي حد يمكنك الاعتماد عليها.
Your ads = إعلاناتك
The prices are {0#} days old. Make a new file on your Mac. = عمر الأسعار {0:day}. اصنع ملفًا جديدًا على جهاز Mac.
The prices are {0#} days old. Press Quick update below for current prices. = عمر الأسعار {0:day}. اضغط «تحديث سريع» بالأسفل للأسعار الحالية.
Used for pricing = مستخدمة في التسعير
Last read = آخر قراءة
Last complete read = آخر قراءة كاملة
Load newer ads = حمّل إعلانات أحدث
On your Mac: update the ads, then press "Make the iPhone file" on this same page. Send the file here with AirDrop and choose it. Your saved cars stay. = على جهاز Mac: حدّث الإعلانات، ثم اضغط «اصنع ملف iPhone» في نفس هذه الصفحة. أرسل الملف إلى هنا عبر AirDrop واختره. سياراتك المحفوظة تبقى.
Choose a newer file = اختر ملفًا أحدث
Your saved cars = سياراتك المحفوظة
They are kept on this phone only. Save a copy in Files, so you can bring them back after you delete the app or get a new phone: choose the copy with the button above. = محفوظة على هذا الهاتف فقط. احفظ نسخة في تطبيق الملفات، لتستعيدها إذا حذفت التطبيق أو غيّرت الهاتف: اختر النسخة من الزر أعلاه.
Save a copy of My cars = احفظ نسخة من سياراتي
You have no saved cars yet. = ليس لديك سيارات محفوظة بعد.
How accurate is it? = ما مدى دقته؟
Every ad was priced by a model that had never seen that car, using only what you type on the check page. Half of the estimates were within {0} of the real asking price. {1} of cars fell inside their "normal range"; it should be 50%. = تم تسعير كل إعلان بنموذج لم يرَ تلك السيارة من قبل، باستخدام ما تكتبه في صفحة الفحص فقط. نصف التقديرات كانت ضمن {0} من السعر المطلوب الحقيقي. ووقعت {1} من السيارات داخل «النطاق الطبيعي»، والمفترض 50%.
Typical error = الخطأ المعتاد
Within 10% = ضمن 10%
Within 20% = ضمن 20%
Ads tested = إعلانات الاختبار
Does "how sure" mean something? = هل «درجة التأكد» لها معنى؟
By price (QAR) = حسب السعر (ريال)
Under {0#} = أقل من {0}
Over {0#} = أكثر من {0}
What the ads say condition is worth = تأثير الحالة على السعر حسب الإعلانات
Measured on Mzad, where sellers write free text. = محسوب من Mzad، حيث يكتب البائع نصًا حرًا.
Measured on Mzad, where sellers write free text: the asking price when the ad says so, compared with similar cars. = محسوب من Mzad، حيث يكتب البائع نصًا حرًا: السعر المطلوب عندما يذكر الإعلان ذلك، مقارنة بالسيارات المشابهة.
no clear effect = لا تأثير واضح
Version {0#}-{1} = الإصدار {0}-{1}
Rebuild prices now = أعد حساب الأسعار الآن
less than an hour ago = قبل أقل من ساعة
{0#} hour ago = قبل {0:hour}
{0#} hours ago = قبل {0:hour}
{0#} day ago = قبل {0:day}
{0#} days ago = قبل {0:day}
{0} was read {1}. = {0}: قُرئ {1}.
It is too soon = الوقت مبكر على التحديث
Wait about {0#} days between updates. Before that there are few new ads, and reading a site too often can get you blocked. = انتظر حوالي {0:day} بين التحديثات. قبل ذلك تكون الإعلانات الجديدة قليلة، وقراءة الموقع كثيرًا قد تؤدي إلى حظرك.
Update only {0} = حدّث {0} فقط
Update all anyway = حدّث الكل رغم ذلك
Update anyway = حدّث رغم ذلك
Cancel = إلغاء
Bikam was updated. Close the app and open it again. = تم تحديث Bikam. أغلق التطبيق وافتحه مرة أخرى.
Done = تم
Not finished = لم يكتمل
Reading = جارٍ القراءة
Starting ... = جارٍ البدء ...
Last update = آخر تحديث
No new ads or prices, so nothing had to be calculated again. = لا توجد إعلانات أو أسعار جديدة، لذلك لا حاجة لإعادة الحساب.
Getting new ads = جلب الإعلانات الجديدة
Stop = إيقاف
{0#} new ads = الإعلانات الجديدة: {0}
{0#} new ads. You stopped it, the next update continues. = الإعلانات الجديدة: {0}. أوقفت التحديث، والتحديث التالي يكمل.
{0#} new ads. It did not finish. It said: {1} = الإعلانات الجديدة: {0}. لم يكتمل التحديث. الرسالة: {1}
Choose at least one site. = اختر موقعًا واحدًا على الأقل.
An update is already running. = هناك تحديث يعمل الآن.
The app is still loading. = التطبيق ما زال يفتح.
Making the file ... = جارٍ إنشاء الملف ...
Make the iPhone file = اصنع ملف iPhone
is ready ({0#} MB, {1#} ads, {2#} saved car). It is in your "{3}" folder. Right-click it, choose Share, then AirDrop, and pick your iPhone. On the iPhone, choose it in Bikam. = جاهز ({0} MB، {1:ad}، {2:car} محفوظة). ستجده في مجلد {3}. اضغط عليه بالزر الأيمن، اختر «مشاركة» ثم AirDrop، واختر جهاز iPhone. ثم اختره داخل Bikam على iPhone.
is ready ({0#} MB, {1#} ads, {2#} saved cars). It is in your "{3}" folder. Right-click it, choose Share, then AirDrop, and pick your iPhone. On the iPhone, choose it in Bikam. = جاهز ({0} MB، {1:ad}، السيارات المحفوظة: {2}). ستجده في مجلد {3}. اضغط عليه بالزر الأيمن، اختر «مشاركة» ثم AirDrop، واختر جهاز iPhone. ثم اختره داخل Bikam على iPhone.
Bikam on your iPhone = Bikam على iPhone
The iPhone app works without internet and without this Mac. It needs one file with the ads and prices. Make a new file after each update here. = تطبيق iPhone يعمل بدون إنترنت وبدون هذا الجهاز. يحتاج فقط ملفًا واحدًا فيه الإعلانات والأسعار. اصنع ملفًا جديدًا بعد كل تحديث هنا.
Get new ads = اجلب إعلانات جديدة
Reads all sites at the same time. A quick update stops at the ads it already has, and once every {0#} days is enough. For QatarSale, Mzad and Qatar Living a browser window opens: leave them open, and if you see a "verify you are human" box there, click it. You can keep using the app. = يقرأ كل المواقع في نفس الوقت. التحديث السريع يتوقف عند الإعلانات الموجودة لديك، ومرة كل {0:day} تكفي. في QatarSale وMzad وQatar Living تفتح نافذة متصفح: اتركها مفتوحة، وإذا ظهر مربع «تحقق أنك إنسان» فاضغط عليه. يمكنك متابعة استخدام التطبيق.
Quick update (newest ads) = تحديث سريع (أحدث الإعلانات)
Full update (all ads, takes hours) = تحديث كامل (كل الإعلانات، يستغرق ساعات)
Priced best = الأدق تسعيرًا
Priced worst = الأقل دقة
The car photos come from Wikimedia Commons, and their backgrounds were removed. Each one shows the same class and shape, not the car in an ad. Brand logos belong to their owners. = صور السيارات من Wikimedia Commons بعد إزالة الخلفية. كل صورة لنفس الفئة والشكل، وليست للسيارة المعروضة. شعارات الماركات ملك لأصحابها.
{0}, {1#} to {2#} = {0}، {1} إلى {2}
{0}, {1#} to now = {0}، من {1} حتى الآن
Photo by = المصوّر
Licence = الرخصة
Original = الأصل
The app is not running = التطبيق لا يعمل
Double-click "Start Car Checker" again. = افتح Start Car Checker مرة أخرى بنقرتين.
The app could not load your data = لم يستطع التطبيق تحميل بياناتك
Continue with the old prices = تابع بالأسعار القديمة
Getting the prices ready = جارٍ تجهيز الأسعار
After a new scrape this can take a few minutes. Other days it takes a few seconds. = بعد تحديث جديد قد يستغرق هذا بضع دقائق. في الأيام الأخرى بضع ثوانٍ.
Keep using the old prices meanwhile = استخدم الأسعار القديمة مؤقتًا
Preparing the pages ... = جارٍ تجهيز الصفحات ...
Ready. = جاهز.
Opening ... = جارٍ الفتح ...
Language = اللغة
Colors = الألوان
Maroon = عنابي
Gulf blue = أزرق الخليج
Black and gold = أسود وذهبي
Light or dark = فاتح أو داكن
Same as my device = مثل الجهاز
Light = فاتح
Dark = داكن
Choose your language and how Bikam looks. = اختر اللغة وشكل Bikam.
Car names, versions and site names stay in English. = أسماء السيارات والإصدارات والمواقع تبقى بالإنجليزية.
About = حول التطبيق
Where the prices come from, how accurate they are, and new ads = مصدر الأسعار ودقتها والإعلانات الجديدة
Who made the car photos = من صوّر السيارات
Put Bikam on your Home Screen = أضف Bikam إلى الشاشة الرئيسية
Do this first. Then it opens like a normal app, and works without internet. = افعل هذا أولًا. بعدها يفتح كتطبيق عادي ويعمل بدون إنترنت.
Open this page in = افتح هذه الصفحة في
Press the Share button = اضغط زر المشاركة
. If you do not see it, press = . إذا لم تجده، اضغط
first, then Share. = أولًا، ثم «مشاركة».
Scroll down and press = انزل للأسفل واضغط
Add to Home Screen = إضافة إلى الشاشة الرئيسية
. If you see "Open as Web App", leave it on. Then press Add. = . إذا ظهر خيار «فتح كتطبيق ويب»، اتركه مفعّلًا. ثم اضغط «إضافة».
Close Safari and open Bikam from your Home Screen. = أغلق Safari وافتح Bikam من الشاشة الرئيسية.
Use it here in the browser = استخدمه هنا في المتصفح
Load your car data = حمّل بيانات السيارات
The ads are not on the internet. They come from your Mac, in one file. = الإعلانات ليست على الإنترنت. تأتي من جهاز Mac في ملف واحد.
On your Mac, open Bikam, then = على جهاز Mac، افتح Bikam، ثم
, and press = ، واضغط
Send the file to this iPhone with AirDrop. If the iPhone asks, choose = أرسل الملف إلى هذا iPhone عبر AirDrop. إذا سألك iPhone، اختر
Files = الملفات
and save it. = واحفظه.
Press the button here and choose the file. Its name starts with = اضغط الزر هنا واختر الملف. اسمه يبدأ بـ
Choose the file = اختر الملف
The file stays on this phone. Nothing is sent anywhere. = الملف يبقى على هذا الهاتف. لا يُرسل أي شيء إلى أي مكان.
Bikam cannot save on this phone = لا يستطيع Bikam الحفظ على هذا الهاتف
Private browsing does not let an app keep its data. Open this page in a normal Safari tab. = التصفح الخاص لا يسمح للتطبيق بحفظ بياناته. افتح هذه الصفحة في نافذة Safari عادية.
Saving the car photos ... = جارٍ حفظ صور السيارات ...
Saving the car photos: {0}. Keep Bikam open. = جارٍ حفظ صور السيارات: {0}. اترك Bikam مفتوحًا.
The car photos are not saved yet. They will be, the next time you open Bikam with internet. = لم تُحفظ صور السيارات بعد. ستُحفظ عندما تفتح Bikam مع إنترنت.
This is not a Bikam file. = هذا ليس ملف Bikam.
This is not a Bikam data file. Choose the file that ends with .cardata. = هذا ليس ملف بيانات Bikam. اختر الملف الذي ينتهي بـ .cardata
This iPhone is too old for the app. It needs iOS 16.4 or newer. = هذا iPhone قديم على التطبيق. يحتاج iOS 16.4 أو أحدث.
This file was made by a newer Bikam. Update the iPhone app first. = هذا الملف من نسخة أحدث من Bikam. حدّث تطبيق iPhone أولًا.
The phone could not save this. Is it full? = لم يستطع الهاتف الحفظ. هل الذاكرة ممتلئة؟
{0#} saved car added to My cars. = أُضيفت {0:car} إلى سياراتي.
{0#} saved cars added to My cars. = أُضيفت {0:car} إلى سياراتي.
All cars in that file are already in My cars. = كل السيارات في هذا الملف موجودة في سياراتي.
{0#} ads loaded, from {1}. = تم تحميل {0:ad}، بتاريخ {1}.
`;
const WORDS=new Map(),RULES=[],SAID=new Map(),NOT_YET=new Set();
for(const l of ARABIC.trim().split('\n')){const i=l.indexOf(' = '),en=l.slice(0,i).trim(),ar=l.slice(i+3).trim();
 if(/\{\d#?\}|~/.test(en))RULES.push([RegExp('^'+en.replace(/[.*+?^$()[\]\\|]/g,'\\$&').replace(/~/g,'(?:an? )?').replace(/\{\d#\}/g,'([\\d,.]+[kM%]?|\\?)').replace(/\{\d\}/g,'([^\\n]+?)')+'$'),ar]);else WORDS.set(en,ar)}
RULES.sort((a,b)=>b[0].source.length-a[0].source.length);      // the most exact sentence first
const arabic=()=>document.documentElement.lang==='ar';
const count=(v,k)=>{const n=+v.replace(/,/g,''),w=NOUN[k],r=n%100;return n===1?w[0]:n===2?w[1]:v+' '+(r>=3&&r<=10?w[2]:w[3])};
const apart=x=>/[A-Za-z]/.test(x)&&!/[\u0600-\u06ff]/.test(x)?'\u2068'+x+'\u2069':x;      // English inside an Arabic sentence keeps its own direction
function T(x){
 if(typeof x!=='string'||!/[A-Za-z]/.test(x)||!arabic())return x;
 if(SAID.has(x))return SAID.get(x);
 const [,a,k,z]=x.match(/^(\s*)([^]*?)(\s*)$/),key=k.replace(/\u00a0/g,' ');let r=WORDS.get(key);
 if(r==null&&k.includes('\n'))r=k.split('\n').map(T).join('\n');
 if(r==null)for(const [rx,out] of RULES){const m=key.match(rx);if(!m)continue;
  r=out.replace(/\{(\d)(?::(\w+))?\}/g,(_,i,f)=>{const v=m[+i+1];return f==='list'?v.split(', ').map(y=>apart(T(y))).join('، '):f&&/^[\d,]+$/.test(v)?count(v,f):apart(T(v))});break}
 if(r==null){if(NOT_YET.size<3000)NOT_YET.add(k);r=k}
 r=a+r+z;if(SAID.size>4000)SAID.clear();SAID.set(x,r);return r}


// ================================================================== the iPhone app: storage, first run, files. (build.py puts this after the Mac page's own code.)
const ICON={share:'M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2',dots:'M5 12h.01M12 12h.01M19 12h.01',add:'M4 4h16v16H4zM12 8v8m-4-4h8',
 check:'M4 17a8 8 0 0 1 16 0M12 17l4-5',deals:'M3 12V4h8l10 10-8 8zM7.5 8.5h.01',budget:'M12 3a6 6 0 0 1 4 10.500c-.8.8-1 1.500-1 2.500H9c0-1-.2-1.700-1-2.500A6 6 0 0 1 12 3zM10 20h4',market:'M4 20V11m6 9V5m6 15v-7m5 7H2',cars:'M6 3h12v18l-6-4-6 4z',settings:'M4 7h9m5 0h2M4 17h2m5 0h9M15.500 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.500 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',back:'M15 5l-7 7 7 7'};
const icon=k=>s('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},s('path',{d:ICON[k]}));
const TABS={check:'Check',deals:'Deals',budget:'Advice',market:'Prices',cars:'My cars',settings:'Settings'};

// ---- what is kept on the phone: the data file, your cars, and the cars you deleted (so the Mac's list does not bring them back)
let dbOpen;const db=()=>dbOpen||=new Promise((ok,no)=>{const r=indexedDB.open('bikam',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('cars',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(name,mode,fn)=>{const t=(await db()).transaction(name,mode),q=fn(t.objectStore(name));return new Promise((ok,no)=>{t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||Error('The phone could not save this. Is it full?'))})};
const kv={get:k=>tx('kv','readonly',o=>o.get(k)),set:(k,v)=>tx('kv','readwrite',o=>o.put(v,k))};
const cars={list:()=>tx('cars','readonly',o=>o.getAll()),put:c=>tx('cars','readwrite',o=>o.put(c)),remove:async id=>{await kv.set('gone',[...new Set([...(await kv.get('gone')||[]),id])]);await tx('cars','readwrite',o=>o.delete(id))}};
Bikam.setStore(cars);
async function addCars(list,again){            // adds only cars the phone does not have yet
 const have=new Set((await cars.list()).map(c=>c.id)),gone=new Set(again?[]:await kv.get('gone')||[]);let n=0;
 for(const c of list)if(c&&c.id&&c.make&&!have.has(c.id)&&!gone.has(c.id)){await cars.put(c);n++}
 return n}
const macCars=()=>(Bikam.info().saved||[]).map(({id,...c})=>({...c,id:'mac-'+id+'-'+c.created_at}));

// ---- one file box for both kinds of file: the car data from the Mac, or a copy of your saved cars
async function takeFile(file){
 const buf=await file.arrayBuffer(),b=new Uint8Array(buf);
 if(b[0]===123){let j;try{j=JSON.parse(new TextDecoder().decode(b))}catch(e){}
  if(!j||!Array.isArray(j.bikam_cars))throw Error('This is not a Bikam file.');
  const n=await addCars(j.bikam_cars,true);return {text:n?`${n} saved car${n===1?'':'s'} added to My cars.`:'All cars in that file are already in My cars.'}}
 const i=await Bikam.load(buf);await kv.set('data',buf);await addCars(macCars());
 try{navigator.storage?.persist?.()}catch(e){}
 return {data:true,text:`${fmt(i.n)} ads loaded, from ${day(i.now)}.`}}
function fileButton(label,done,cls='button'){
 const say=h('div',{role:'status','aria-live':'polite',style:'margin-top:12px'}),inp=h('input',{type:'file',hidden:true,'aria-label':label,onchange:async()=>{const f=inp.files[0];inp.value='';if(!f)return;btn.disabled=true;btn.textContent=T('Loading ...');say.replaceChildren();
  try{await done(await takeFile(f),say)}catch(e){say.replaceChildren(oops(e))}btn.disabled=false;btn.textContent=T(label)}});
 const btn=h(cls,{type:'button',onclick:()=>inp.click()},label);return h('div',btn,inp,say)}

// ---- the first screens
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const isPhone=/iPhone|iPad|iPod/.test(navigator.userAgent);
function screen(again,...kids){$('#top').hidden=$('#foot').hidden=$('#tabs').hidden=true;document.body.classList.add('bare');$('#main').replaceChildren(h('div.card',{id:'load'},brand(),...kids,h('button.sec',{type:'button',style:'margin-top:14px',onclick:()=>{Look.set('lang',arabic()?'en':'ar');SAID.clear();again()}},arabic()?h('span',{translate:'no'},'English'):'العربية')))}
function addToHome(){screen(addToHome,h('h1','Put Bikam on your Home Screen'),h('p.mute','Do this first. Then it opens like a normal app, and works without internet.'),
 h('ol.steps',h('li','Open this page in ',h('b','Safari'),'.'),h('li','Press the Share button ',icon('share'),'. If you do not see it, press ',icon('dots'),' first, then Share.'),h('li','Scroll down and press ',h('b','Add to Home Screen'),' ',icon('add'),'. If you see "Open as Web App", leave it on. Then press Add.'),h('li','Close Safari and open Bikam from your Home Screen.')),
 h('button.sec',{onclick:()=>firstData()},'Use it here in the browser'))}
function firstData(){savePhotos();screen(firstData,h('h1','Load your car data'),h('p.mute','The ads are not on the internet. They come from your Mac, in one file.'),
 h('ol.steps',h('li','On your Mac, open Bikam, then ',h('b','Data and accuracy'),', and press ',h('b','Make the iPhone file'),'.'),h('li','Send the file to this iPhone with AirDrop. If the iPhone asks, choose ',h('b','Files'),' and save it.'),h('li','Press the button here and choose the file. Its name starts with ',h('b','Bikam-iPhone'),'.')),
 fileButton('Choose the file',()=>begin()),h('p.small.mute',{style:'margin:16px 0 0'},'The file stays on this phone. Nothing is sent anywhere.'))}
async function start(){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 let data;try{data=await kv.get('data')}catch(e){return screen(start,h('h1','Bikam cannot save on this phone'),h('p','Private browsing does not let an app keep its data. Open this page in a normal Safari tab.'))}
 if(!data)return isPhone&&!standalone()?addToHome():firstData();
 try{await Bikam.load(data);await begin()}catch(e){firstData();$('#load').append(oops(e))}}
async function begin(){
 const photos=await(await fetch('photos.json')).json();S=await Bikam.api('start');S.photos=photos;savePhotos();
 $('#top').hidden=$('#foot').hidden=$('#tabs').hidden=false;document.body.classList.remove('bare');labels();go()}
const badge=()=>{const a=$('#asof');a.textContent=T('Prices of '+day(S.asof));a.classList.toggle('old',S.age>30)};

// ---- car photos: one file on the web, unpacked once into the phone's own store
let saving=false;
async function savePhotos(){
 if(saving||!('caches' in window))return;const name='bikam-photos-'+PHOTOS;
 if(await kv.get('photos')===PHOTOS&&await caches.has(name))return;
 saving=true;const bar=h('i'),t=h('span','Saving the car photos ...'),box=h('div',{id:'photos',role:'status'},t,h('div.bar2',bar));document.body.append(box);
 try{const r=await fetch('photos.pack');if(!r.ok)throw 0;const all=+r.headers.get('content-length')||PHOTOS_SIZE,parts=[],rd=r.body.getReader();let n=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;const p=Math.min(99,Math.round(n/all*100));bar.style.width=p+'%';t.textContent=T(`Saving the car photos: ${p}%. Keep Bikam open.`)}
  const b=new Uint8Array(await new Blob(parts).arrayBuffer()),len=new DataView(b.buffer).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(b.subarray(4,4+len))),c=await caches.open(name);
  if(4+len+list.reduce((s,x)=>s+x[1],0)!==b.length)throw 0;
  let at=4+len;const jobs=list.map(([f,size])=>{const body=b.slice(at,at+size);at+=size;return [f,body]});
  while(jobs.length)await Promise.all(jobs.splice(0,40).map(([f,body])=>c.put(new URL('photos/'+f,location.href).href,new Response(body,{headers:{'Content-Type':'image/webp'}}))));
  for(const k of await caches.keys())if(k.startsWith('bikam-photos-')&&k!==name)await caches.delete(k);
  await kv.set('photos',PHOTOS);await navigator.serviceWorker?.ready;box.remove();
  document.querySelectorAll('img').forEach(i=>{if(!i.complete||!i.naturalWidth){const u=i.getAttribute('src');i.src='';i.src=u}})}
 catch(e){console.warn('photos',e);t.textContent=T('The car photos are not saved yet. They will be, the next time you open Bikam with internet.');bar.parentNode.remove();setTimeout(()=>box.remove(),6000)}
 saving=false}

// ---- data page
function pageData(m){const A=S.accuracy,line=(n,...v)=>h('tr',h('td',n),v.map(x=>h('td.r.n',x))),head=(...t)=>h('tr',t.map((x,i)=>h(i?'th.r':'th',x)));
 const tbl=(t,o)=>h('div.card',h('h2',t),h('table',head('','Ads','Typical error','Within 10%'),Object.entries(o).map(([k,v])=>line(k,fmt(v.n),h('b',pct(v.err,1)),pct(v.in10)))));
 const copy=h('button.sec',{type:'button',onclick:async()=>{const l=await cars.list(),f=new File([JSON.stringify({bikam_cars:l})],'My-Bikam-cars.json',{type:'application/json'});
   if(!l.length)return note.replaceChildren(h('div.note.warn','You have no saved cars yet.'));
   try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=h('a',{href:URL.createObjectURL(f),download:f.name});a.click()}note.replaceChildren()}catch(e){if(e.name!=='AbortError')note.replaceChildren(oops(e))}}},'Save a copy of My cars'),note=h('div',{style:'margin-top:10px'});
 m.append(h('h1','Data and accuracy'),h('p.mute',{style:'margin:6px 0 18px'},'Where the prices come from and how far you can trust them.'),
 h('div.card',h('h2','Your ads'),S.age>30?h('div.note.warn',`The prices are ${S.age} days old. Make a new file on your Mac.`):null,h('table',head('Site','Used for pricing','Last read'),S.sites.map(x=>line(x.site,fmt(x.usable),x.seen?day(x.seen):'?'))),
  h('h3',{style:'margin-top:20px'},'Load newer ads'),h('p','On your Mac: update the ads, then press "Make the iPhone file" on this same page. Send the file here with AirDrop and choose it. Your saved cars stay.'),
  fileButton('Choose a newer file',async(r,say)=>{if(r.data){S={...await Bikam.api('start'),photos:S.photos};badge();go();const c=$('main .card');c&&c.before(h('div.note.fair',{role:'status'},r.text))}else say.replaceChildren(h('div.note.fair',r.text))})),
 h('div.card',h('h2','Your saved cars'),h('p','They are kept on this phone only. Save a copy in Files, so you can bring them back after you delete the app or get a new phone: choose the copy with the button above.'),copy,note),
 h('div.card',h('h2','How accurate is it?'),h('p',`Every ad was priced by a model that had never seen that car, using only what you type on the check page. Half of the estimates were within ${pct(A.all.err,1)} of the real asking price. ${pct(A.inside)} of cars fell inside their "normal range"; it should be 50%.`),h('table',head('Site','Ads','Typical error','Within 10%'),Object.entries({...A.sites,All:A.all}).map(([k,v])=>line(k,fmt(v.n),h('b',pct(v.err,1)),pct(v.in10))))),
 tbl('Does "how sure" mean something?',Object.fromEntries(Object.entries(A.levels).map(([k,v])=>[{High:'Sure',Medium:'Fairly sure',Low:'Rough'}[k],v]))),tbl('By price (QAR)',A.bands),
 h('div.card',h('h2','What the ads say condition is worth'),h('p.mute','Measured on Mzad, where sellers write free text.'),h('table',Object.entries(S.effect).map(([k,e])=>line(S.condition[k],h('b',e.clear?(e.pct>0?'+':'−')+pct(Math.abs(e.pct)):'no clear effect'))))),
 h('p.small.mute','Version '+VERSION))}

// ---- ads as a list instead of a wide table
function adTable(rows){return h('ul.ads',rows.map(p=>h('li',h('b',`${p.year} ${p.name}`),h('div.r.n',h('b',fmt(p.price))),p.site==='Mzad'&&p.title?h('div.t',{dir:'auto'},p.title):null,h('div.t',`${fmt(p.km)} km, ${p.site}, ${p.sold?'sold':ago(p.days)} `,link(p.url)),p.facts.length?h('div.row',{style:'gap:5px'},p.facts.map(f=>tag(...FACT[f]))):null)))}

// ---- back button: remembers where you were on each page
const trail=[];const back=$('#back');
{const old=history.replaceState.bind(history);history.replaceState=(a,b,u)=>{old(a,b,u);if(trail.length)trail.at(-1).at=location.hash}}
function moved(){const top=trail.at(-1);if(top)top.y=lastY;const prev=trail.at(-2);let y=0;
 if(prev&&prev.at===location.hash){trail.pop();y=prev.y||0}else trail.push({at:location.hash});
 go();back.hidden=trail.length<2;if(y)setTimeout(()=>scrollTo(0,y),150)}
let lastY=0;addEventListener('scroll',()=>{lastY=scrollY;$('#tip').hidden=true},{passive:true});
back.addEventListener('click',()=>history.back());
addEventListener('hashchange',()=>S&&moved());trail.push({at:location.hash});
$('#tabs').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)scrollTo({top:0,behavior:'smooth'})});

// ---- charts: touch near a dot to see it, touch it again to open the ad
let tipOf=null;
document.addEventListener('click',e=>{const svg=e.target.closest('svg.chart, .scroll svg'),b=$('#tip');let t=e.target.closest('[data-tip]');
 if(svg&&!t){let d=24;for(const c of svg.querySelectorAll('circle[data-tip]')){const r=c.getBoundingClientRect(),x=Math.hypot(r.x+r.width/2-e.clientX,r.y+r.height/2-e.clientY);if(x<d){d=x;t=c}}}
 if(!t){tipOf=null;b.hidden=true;return}
 if(e.target.closest('a')&&tipOf!==t)e.preventDefault();
 tipOf=t;b.textContent=t.dataset.tip+(t.closest('a')?'\n'+T('Touch the dot again to open the ad'):'');b.hidden=false;
 const r=t.getBoundingClientRect();b.style.left=Math.max(12,Math.min(r.x+r.width/2-b.offsetWidth/2,innerWidth-b.offsetWidth-12))+'px';b.style.top=Math.max(r.y-b.offsetHeight-10,70)+'px'},true);
start();
