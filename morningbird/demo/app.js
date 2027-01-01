{
const $=i=>document.getElementById(i), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const all=(s,e=document)=>[...e.querySelectorAll(s)], wait=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), cap=s=>s[0].toUpperCase()+s.slice(1);
const usd=n=>'$'+Math.round(n).toLocaleString('en-US'), pct=(a,b)=>b?Math.round(a/b*100):0, add=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, today=iso(new Date);
const day=s=>{const [a,b,c]=s.split('-');return new Date(a,b-1,c).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const ago=n=>{const d=new Date;d.setDate(d.getDate()-n);return d}, wk=(d,l)=>d.toLocaleDateString('en-US',{weekday:l});
const SK='<span class="sk"></span>', next=f=>still?f():requestAnimationFrame(()=>requestAnimationFrame(f));
const ROLES=['book','pay','shop','rota','fix','acc'];
const TICK='<span class="lamp"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="var(--ok-ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

let biz='', screen='', C, P, SRC, COLS;            // the client on show and what is worked out from it
let place=-1, kpi='rev', dayAt=7, pick='';  // what is clicked on the dashboard
let panel=null, tab='rev';                           // the item open in the side panel, {kind:'place'|'todo'|'new'|'cell', id}, and its tab
const memory={};                                     // per client: to-dos done and people added
const mine=()=>memory[biz]??={done:new Set,added:[]};
const img=(id,alt='')=>`<img src="icons/${SRC.find(s=>s.id===id).icon}.svg" alt="${alt}">`;
const pk=ids=>pick&&ids.includes(pick)?' pick':'';

/* ---------- data for one client ---------- */
function load(id){
  biz=id; C=CLIENTS[id];
  P=C.places.map(([name,ses,booked,spots,rev,ords,bills,shifts,cost],i)=>({i,name,ses,booked,spots,rev,ords,bills,shifts,cost,fix:C.fixes.filter(f=>f[0]===i).length,open:C.gaps.filter(g=>g[0]===i).length,fail:C.fails.filter(f=>f[0]===i).length}));
  const S=k=>add(P,p=>p[k]), W=C.words, n={book:S('booked'),shop:S('ords'),rota:S('shifts'),fix:S('fix'),acc:S('bills')};
  SRC=C.src.map(([name,icon,unit,eg,num],i)=>({id:ROLES[i],name,icon,unit,eg:eg?` <span class="eg">e.g. ${eg}</span>`:'',n:num??n[ROLES[i]],slow:i===5}));
  const col=(h,s,k,f=x=>x)=>({k,h,s:[s],v:p=>f(p[k]),t:()=>f(S(k))});
  COLS=[col(W.ses,'book','ses'),col(W.booked,'book','booked'),
    {k:'fill',h:W.fill,s:['book'],v:p=>pct(p.booked,p.spots)+'%',t:()=>pct(S('booked'),S('spots'))+'%',f:W.booked.toLowerCase()+' ÷ places available'},
    col('Sales','pay','rev',usd),col(W.fail,'pay','fail'),col(cap(C.src[2][2]),'shop','ords'),
    col(W.shifts,'rota','shifts'),col(W.open,'rota','open'),col(W.cost,'rota','cost',usd),col('Open repairs','fix','fix'),col('Bills to pay','acc','bills'),
    {k:'left',h:W.left,s:['pay','rota'],v:p=>usd(p.rev-p.cost),t:()=>usd(S('rev')-S('cost')),f:'sales − '+W.cost.toLowerCase()}];
}

// One place on one of the last eight days (7 = yesterday, 0 = the same weekday last week).
const CURVE={rev:[.94,.98,.91,1.03,.96,1.05,.99,1],booked:[.96,.93,.98,.95,1.01,.97,1.02,1],cost:[.98,1,.97,1.01,.99,1.02,1,1],ords:[.8,1.1,.9,.7,1.2,.9,1.1,1]};
const at=(p,k,d)=>d===7?p[k]:Math.min(k==='booked'?p.spots:1e9,Math.round(p[k]*(CURVE[k][d]+((p.i*7+d*5+k.length*3)%9-4)*.006)));
const KPI={
  rev:{name:()=>'Sales',s:['pay'],of:(ps,d)=>add(ps,p=>at(p,'rev',d)),f:usd},
  left:{name:()=>C.words.left,s:['pay','rota'],of:(ps,d)=>add(ps,p=>at(p,'rev',d)-at(p,'cost',d)),f:usd},
  fill:{name:()=>C.words.fill,s:['book'],of:(ps,d)=>pct(add(ps,p=>at(p,'booked',d)),add(ps,p=>p.spots)),f:n=>n+'%'},
  orders:{name:()=>cap(C.src[2][2]),s:['shop'],of:(ps,d)=>add(ps,p=>at(p,'ords',d)),f:n=>n}
};
function versus(k,ps){
  const a=KPI[k].of(ps,0),b=KPI[k].of(ps,7),d=b-a;
  const n=k==='fill'?Math.abs(d)+' point'+(Math.abs(d)===1?'':'s'):k==='orders'?Math.abs(d):Math.abs(Math.round((b/a-1)*100))+'%';
  return !d||n==='0%'?'Same as last week':`${d>0?'Up':'Down'} ${n} on last week`;
}
// Share a whole number out so the parts always add back up to it.
const share=(n,ws)=>{const t=add(ws,w=>w),out=ws.map(w=>Math.floor(n*w/t));let r=n-add(out,x=>x);for(let i=0;r>0;i=(i+1)%out.length,r--)out[i]++;return out};

// Places taken per type: near the average, never over what is available, adding up to the total.
const taken=(s,n,seed)=>{const avg=n/add(s,x=>x),out=s.map((x,i)=>Math.max(0,Math.min(x,Math.round(x*(avg+[.07,-.08,.05,-.06,.02][(i+seed)%5])))));let d=n-add(out,x=>x);for(let i=0;d&&i<500;i++){const j=i%s.length,k=Math.sign(d);if(out[j]+k>=0&&out[j]+k<=s[j]){out[j]+=k;d-=k}}return out};

// One measure broken down inside one place: rows of [name, value, label], and the value that fills the bar.
function split(p,k){
  const W=C.words, rows=(l,max)=>({rows:l,max:max??Math.max(...l.map(r=>r[1]))});
  if(k==='rev'){const v=share(p.rev,C.sales.map(s=>s[1]));return rows(C.sales.map((s,i)=>[s[0],v[i],usd(v[i])]))}
  if(k==='left')return rows([['Sales',p.rev,usd(p.rev)],[W.cost,p.cost,usd(p.cost)],['Left over',p.rev-p.cost,usd(p.rev-p.cost)]]);
  if(k==='fill'){const s=share(p.spots,[25,25,20,16,14]),v=taken(s,p.booked,p.i);return rows(C.types.map((n,i)=>[n,pct(v[i],s[i]),`${v[i]} of ${s[i]}`]),100)}
  const v=share(p.ords,[.42,.25,.2,.13]);return rows(C.orders.map((n,i)=>[n,v[i],v[i]]));
}
const GO='<svg class="gt" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const isOpen=(kind,id)=>panel?.kind===kind&&panel.id===id;
// A bar row. No max means the data is not in yet. With a place it is a button that opens that place in the side panel.
function bar(name,parts,label,max,i){
  const inner=`<span>${name}</span><span class="track">${parts.map((v,j)=>`<i class="${parts.length>1&&!j?'a':''}" data-w="${max?v/max*100:0}"></i>`).join('')}</span><span>${max?label:'–'}</span>`;
  return i==null?`<div class="row">${inner}</div>`:`<button type="button" class="row${isOpen('place',i)?' at':''}" data-open="place:${i}" aria-expanded="${isOpen('place',i)}" aria-controls="panel">${inner}${GO}</button>`;
}

/* ---------- the clickable dashboard, drawn in both screens ---------- */
function dash(host,has){
  const ps=place<0?P:[P[place]], K=KPI[kpi], ok=has(K.s), where=place<0?'all '+C.many:P[place].name, W=C.words;
  const tiles=Object.entries(KPI).map(([k,o])=>`<button type="button" data-kpi="${k}" aria-pressed="${k===kpi}" class="${pk(o.s)}">${o.name()}<strong>${has(o.s)?o.f(o.of(ps,7)):SK}</strong>${has(o.s)?versus(k,ps):'Waiting for data'}<span class="from">${o.s.map(s=>img(s,SRC.find(x=>x.id===s).name)).join('')}</span></button>`).join('');
  const vals=[...Array(8).keys()].map(d=>K.of(ps,d)), top=kpi==='fill'?100:Math.max(...vals);
  const days=vals.map((v,d)=>`<button type="button" data-day="${d}" class="${d===dayAt?'on':''}" aria-label="${wk(ago(8-d),'long')}: ${ok?K.f(v):'no data yet'}"><i data-h="${ok?v/top*138:0}"></i>${wk(ago(8-d),'short')}</button>`).join('');

  let rows, key='', max;
  if(place>=0){const x=split(P[place],kpi);rows=x.rows.map(([n,v,t])=>bar(n,[v],t,ok&&x.max))}
  else if(kpi==='left'){max=Math.max(...P.map(p=>p.rev));key=`<p class="key"><span class="a">${W.cost}</span><span>Left over</span></p>`;rows=P.map(p=>bar(p.name,[p.cost,p.rev-p.cost],usd(p.rev-p.cost),ok&&max,p.i))}
  else{max=kpi==='fill'?100:Math.max(...P.map(p=>K.of([p],7)));rows=P.map(p=>bar(p.name,[K.of([p],7)],K.f(K.of([p],7)),ok&&max,p.i))}
  const feed=news(), T=todos(), left=T.filter(t=>!isDone(t)).length;
  host.innerHTML=`<div class="chips" role="group" aria-label="Location">${[-1,...P.keys()].map(i=>`<button type="button" data-place="${i}" aria-pressed="${i===place}">${i<0?'All '+C.many:P[i].name}</button>`).join('')}</div>
  <div class="kpi">${tiles}</div>
  <div class="fresh"><div class="hh"><h3>Latest records</h3><p>Yesterday, from every system</p></div>${feed.length?`<ul class="todo">${feed.map(([f,i])=>{const g=has([f[1]]),o=isOpen('new',i);return `<li class="${pk([f[1]])}${o?' at':''}"><button type="button" class="t"${g?` data-open="new:${i}" aria-expanded="${o}" aria-controls="panel"`:' disabled'}>${img(f[1])}<span>${g?`${f[2]}<small>${sys(f[1])}, ${P[f[3]].name}, ${f[0]}</small>`:SK}</span><span>${g?badge(f[5],f[4]):''}</span>${GO}</button></li>`}).join('')}</ul>`:`<p class="none">Nothing new at ${where}.</p>`}</div>
  <div class="two">
    <div class="box${pk(K.s)}"><div class="hh"><h3>${K.name()}, last 8 days</h3><p>${ok?`${wk(ago(8-dayAt),'long')}: ${K.f(vals[dayAt])}`:'Waiting for data'}</p></div><div class="days">${days}</div></div>
    <div class="box${pk(K.s)}"><div class="hh"><h3>${place<0?`${K.name()} by ${C.one}`:`${K.name()} at ${where}`}</h3>${key}</div>${rows.join('')}</div>
  </div>
  <div><div class="hh" style="margin:0"><h3>Needs you today</h3><p>${T.length?left?`${left} to do`:'All done':''}</p></div>
    ${T.length?`<ul class="todo">${T.map(t=>{const d=isDone(t),g=has([t.s]);return `<li class="${pk([t.s])}${isOpen('todo',t.id)?' at':''}"><button type="button" class="t"${g?` data-open="todo:${t.id}" aria-expanded="${isOpen('todo',t.id)}" aria-controls="panel"`:' disabled'}>${img(t.s)}<span>${g?t.title:SK}</span><span class="${d?'ok':''}">${!g?'':d?t.did:'View'}</span>${GO}</button></li>`}).join('')}</ul>`:`<p class="none">Nothing needs you at ${where} today.</p>`}</div>`;
  next(()=>{all('.track i',host).forEach(e=>e.style.width=e.dataset.w+'%');all('.days i',host).forEach(e=>e.style.height=e.dataset.h+'px')});
}
// What was added, newest first, with its place in the list so it can be opened. A system is one of the six, or a name of its own.
const news=()=>C.feed.map((f,i)=>[f,i]).filter(([f])=>place<0||f[3]===place);
const sys=id=>SRC.find(s=>s.id===id)?.name||id;
// To-dos for one place, or for all of them (-1). Done is kept per place, so one done for all is also done in each.
function todos(where=place){
  const here=i=>where<0||i===where, g=C.gaps.filter(x=>here(x[0])), f=C.fails.filter(x=>here(x[0])), low=P.reduce((a,b)=>a.booked/a.spots<b.booked/b.spots?a:b), out=[];
  const keys=(id,l)=>[...new Set(l.map(x=>id+x[0]))], at=l=>[...new Set(l.map(x=>P[x[0]].name))];
  if(g.length)out.push({id:'gap',keys:keys('gap',g),at:at(g),s:'rota',title:`${g.length} ${C.gapText[g.length>1?1:0]}`,items:g.map(x=>[x[1],P[x[0]].name]),btn:C.gapBtn,did:C.gapDone});
  if(f.length)out.push({id:'fail',keys:keys('fail',f),at:at(f),s:'pay',title:`${f.length} ${C.failText[f.length>1?1:0]}, worth ${usd(add(f,x=>x[2]))}`,items:f.map(x=>[`${x[1]}, ${P[x[0]].name}`,usd(x[2])]),btn:f.length>1?`Send ${f.length} payment links`:'Send a payment link',did:f.length>1?'Links sent':'Link sent'});
  const x=C.fixes.filter(x=>here(x[0])&&!x[2]);
  if(x.length)out.push({id:'fix',keys:keys('fix',x),at:at(x),s:'fix',title:x.length>1?`${x.length} repairs have no date yet`:'A repair has no date yet',items:x.map(x=>[x[1],P[x[0]].name]),btn:x.length>1?'Ask for repair dates':'Ask for a repair date',did:x.length>1?'Dates asked for':'Date asked for'});
  if(here(low.i))out.push({id:'low',keys:['low'],at:[low.name],s:'book',title:`${low.name} filled ${pct(low.booked,low.spots)}% of its places, the lowest ${C.one}`,items:[['Places still open',low.spots-low.booked],['Average across all '+C.many,pct(add(P,p=>p.booked),add(P,p=>p.spots))+'%']],btn:C.lowBtn,did:C.lowDone});
  return out;
}
const isDone=t=>t.keys.every(k=>mine().done.has(k));

/* ---------- the side panel: one item in detail, with the dashboard still in view and in use ---------- */
const onSheet=()=>screen==='sync'&&view==='sheet';
const host=()=>screen==='dashboard'?$('full'):onSheet()?$('grid'):document.querySelector('#mini .dash');
const ready=s=>screen==='dashboard'||has(s);
const items=()=>panel.kind==='cell'?COLS.map((c,i)=>i).filter(i=>has(COLS[i].s)).map(i=>sel[0]+','+i):panel.kind==='place'?P.map(p=>p.i):panel.kind==='new'?news().map(n=>n[1]):todos().map(t=>t.id);
const doBtn=t=>`<button type="button" class="do${isDone(t)?' un':''}" data-do="${t.keys}">${isDone(t)?'Undo':t.btn}</button>`;
const lines=l=>`<ul class="lines">${l.map(([a,b])=>`<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul>`;
const badge=(ok,t)=>`<span class="badge${ok?' ok':''}">${t}</span>`;
function placePanel(p){
  const W=C.words, T=todos(p.i), n=T.filter(t=>!isDone(t)).length, paid=ready(['pay','rota']);
  const facts=Object.entries(KPI).map(([k,o])=>{const g=ready(o.s);return `<div><dt>${o.name()}</dt><dd>${g?o.f(o.of([p],7)):SK}</dd><dd class="vs">${g?versus(k,[p]):'Waiting for data'}</dd></div>`}).join('');
  const tabs={rev:'Sales',fill:W.booked,orders:'Orders',todo:'To do'};
  let body;
  if(tab==='todo')body=T.length?T.map(t=>`<div class="job">${ready([t.s])?`<div class="jh">${img(t.s)}<b>${t.title}</b></div>${lines(t.items)}${isDone(t)?`<p class="did">${t.did}</p>`:''}${doBtn(t)}`:SK}</div>`).join(''):`<p class="none">Nothing needs you at ${p.name} today.</p>`;
  else{const x=split(p,tab),g=ready(KPI[tab].s);body=x.rows.map(([a,v,t])=>bar(a,[v],t,g&&x.max)).join('')}
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${p.name}</h2>${badge(!n,n?`${n} to do`:'Nothing to do')}</div>
    <dl class="facts">${facts}</dl>
    <div class="went"><h3>Where the sales went</h3><div class="split" aria-hidden="true"><i class="a" style="width:${paid?p.cost/p.rev*100:0}%"></i><i style="width:${paid?100-p.cost/p.rev*100:0}%"></i></div>
      <p class="key"><span class="a">${W.cost} ${paid?usd(p.cost):'–'}</span><span>Left over ${paid?usd(p.rev-p.cost):'–'}</span></p></div>
    <div class="ptabs" role="group" aria-label="More about ${p.name}">${Object.entries(tabs).map(([k,t])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>
    <div class="tabbed">${body}</div>
    ${place<0&&!onSheet()?`<button type="button" class="link" data-place="${p.i}">Show only ${p.name}</button>`:''}`;
}
// One new record, and every system it reached.
function newPanel(f){
  const icon=id=>SRC.some(s=>s.id===id)?img(id):'<i class="dot"></i>';
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${f[2]}</h2>${badge(f[5],f[4])}</div>
    <dl class="facts"><div><dt>${cap(C.one)}</dt><dd class="sm">${P[f[3]].name}</dd></div><div><dt>Added</dt><dd class="sm">Yesterday, ${f[0]}</dd></div></dl>
    <div><h3>Where it went</h3><ol class="path">${[[f[1],'Added here, once'],...f[6]].map(([id,t],i)=>`<li style="--i:${i}">${icon(id)}<span><b>${sys(id)}</b>${t}</span></li>`).join('')}</ol></div>`;
}
// One number in the spreadsheet, and what it is made of. The parts always add up to the number.
const DAYPART=['Morning','Afternoon','Evening'], shiftsBy=p=>share(p.shifts,[.4,.35,.25]);
const billsAt=p=>C.bills.slice(0,p.bills).map(([n,a,where],i)=>[n,usd(where===p.i||where==null&&!p.i?a:Math.round(a*(.8+(p.i*3+i*2)%5*.1)/10)*10)]);
function parts(k,p){
  const list=l=>lines(l), bars=l=>{const max=Math.max(...l.map(x=>x[1]));return l.map(([n,v,t])=>bar(n,[v],t??v,max)).join('')}, zip=(n,v,f)=>n.map((x,i)=>[x,v[i],f?.(v[i])]);
  const sp=k=>{const x=split(p,k);return x.rows.map(([n,v,t])=>bar(n,[v],t,x.max)).join('')}, taking=split(p,'fill').rows;
  return {ses:()=>bars(zip(C.sesBy.map(x=>x[0]),share(p.ses,C.sesBy.map(x=>x[1])))), booked:()=>bars(taking.map(([n,,t])=>[n,+t.split(' ')[0]])), fill:()=>sp('fill'), rev:()=>sp('rev'), ords:()=>sp('orders'), left:()=>sp('left'),
    shifts:()=>bars(zip(DAYPART,shiftsBy(p))), cost:()=>bars(zip(DAYPART,share(p.cost,shiftsBy(p)),usd)),
    fail:()=>list(C.fails.filter(x=>x[0]===p.i).map(x=>[x[1],usd(x[2])])), open:()=>list(C.gaps.filter(x=>x[0]===p.i).map(x=>[x[1],'Nobody yet'])),
    fix:()=>list(C.fixes.filter(x=>x[0]===p.i).map(x=>[x[1],x[2]?'Date booked':'No date yet'])), bills:()=>list(billsAt(p))}[k]();
}
function cellPanel(id){
  const [r,i]=id.split(',').map(Number), c=COLS[i], k=c.k, p=P[r], ps=p?[p]:P, val=p?c.v(p):c.t(), W=C.words;
  const old=k==='fill'||k==='left'?KPI[k]:k==='ords'?KPI.orders:CURVE[k]&&{of:(l,d)=>add(l,x=>at(x,k,d)),f:k==='booked'?n=>n:usd};
  const was=old&&old.of(ps,0), how={fill:()=>`${add(ps,x=>x.booked)} ${W.booked.toLowerCase()} out of ${add(ps,x=>x.spots)} places`,left:()=>`${usd(add(ps,x=>x.rev))} in sales, minus ${usd(add(ps,x=>x.cost))} in ${W.cost.toLowerCase()}`}[k];
  const max=Math.max(...P.map(x=>+String(c.v(x)).replace(/[^\d.-]/g,'')))||1, job=p&&todos(r).find(t=>t.id==={open:'gap',fail:'fail',fix:'fix'}[k]);
  const body=p?(+String(val).replace(/[^\d.-]/g,'')?parts(k,p):`<p class="none">None at ${p.name} yesterday.</p>`)
    :P.map(x=>`<button type="button" class="row" data-open="cell:${x.i},${i}"><span>${x.name}</span><span class="track"><i data-w="${+String(c.v(x)).replace(/[^\d.-]/g,'')/(k==='fill'?100:max)*100}"></i></span><span>${c.v(x)}</span>${GO}</button>`).join('');
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${c.h} at ${p?p.name:'all '+C.many}</h2></div>
    <dl class="facts"><div><dt>Yesterday</dt><dd>${val}</dd></div>${old?`<div><dt>A week earlier</dt><dd>${old.f(was)}</dd></div>`:''}</dl>
    ${how?`<p class="how">${how()}.</p>`:''}
    <div class="made"><h3>${p?'What it’s made of':'By '+C.one}</h3>${body}</div>
    ${job?`<div>${isDone(job)?`<p class="did">${job.did}</p>`:''}${doBtn(job)}</div>`:''}
    <div><h3>Where it came from</h3><ul class="src2">${c.s.map(x=>`<li>${img(x)}<span>${SRC.find(s=>s.id===x).name}</span></li>`).join('')}</ul></div>
    ${p?`<button type="button" class="link" data-open="cell:${P.length},${i}">Compare all ${C.many}</button>`:''}`;
}
function todoPanel(t){
  const d=isDone(t), s=SRC.find(x=>x.id===t.s);
  return `<div class="pt"><h2 id="p-title" tabindex="-1">${t.title}</h2>${badge(d,d?t.did:'To do')}</div>
    <dl class="facts"><div><dt>Found in</dt><dd class="sm">${img(t.s)}${s.name}</dd></div><div><dt>${cap(t.at.length>1?C.many:C.one)}</dt><dd class="sm">${t.at.join(', ')}</dd></div></dl>
    ${lines(t.items)}${doBtn(t)}`;
}
function drawPanel(){
  const el=$('panel'), ids=panel?items():[], n=panel?ids.indexOf(panel.id):-1;
  if(n<0)panel=null;
  el.hidden=!panel; document.body.classList.toggle('paneled',!!panel);
  all('[data-open]',$('grid')).forEach(e=>e.classList.toggle('at',!!panel&&e.dataset.open===panel.kind+':'+panel.id));
  if(!panel){el.dataset.now='';return}
  const now=panel.kind+panel.id, body=$('p-body'), y=body.scrollTop, moved=el.dataset.now!==now;
  $('p-count').textContent=panel.kind==='cell'?`Cell ${$('ref').textContent}`:`${panel.kind==='place'?cap(C.one):panel.kind==='new'?'Record':'To do'} ${n+1} of ${ids.length}`;
  all('[data-step]',el).forEach(b=>b.disabled=ids.length<2);
  body.innerHTML=panel.kind==='cell'?cellPanel(panel.id):panel.kind==='place'?placePanel(P[panel.id]):panel.kind==='new'?newPanel(C.feed[panel.id]):todoPanel(todos().find(t=>t.id===panel.id));
  body.scrollTop=moved?0:y; el.dataset.now=now;
  next(()=>all('.track i',body).forEach(e=>e.style.width=e.dataset.w+'%')); seat();
}
// Beside the dashboard on a wide screen, starting level with it; a sheet along the bottom on a phone (see the styles).
function seat(){
  if(!panel)return;
  const s=$('panel').style, left=onSheet()&&innerWidth>1060;   // beside the spreadsheet it sits over the systems, so every column stays in view
  $('panel').classList.toggle('west',left);
  if(left){const r=$('src').getBoundingClientRect();s.setProperty('--top',Math.max(16,r.top)+'px');s.setProperty('--left',r.left+'px');return}
  const r=(screen==='dashboard'?$('board'):$(view)).getBoundingClientRect();
  s.setProperty('--top',Math.max(16,r.top)+'px'); s.setProperty('--right',document.documentElement.clientWidth-r.right+'px');
}
const opener=()=>panel&&host().querySelector(`[data-open="${panel.kind}:${panel.id}"]`);
// Keep the item the panel is about in view, above the sheet on a phone.
function reveal(){
  const e=opener(); if(!e)return;
  if(onSheet()){const b=box(),l=e.offsetLeft-$('grid').querySelector('tbody th').offsetWidth;if(e.tagName==='TD'&&(l<b.scrollLeft||e.offsetLeft+e.offsetWidth>b.scrollLeft+b.clientWidth))b.scrollTo({left:l<b.scrollLeft?l:e.offsetLeft+e.offsetWidth-b.clientWidth+12,behavior:still?'auto':'smooth'})}
  const r=e.getBoundingClientRect(), sheet=$('panel'), end=sheet.offsetLeft<r.right&&!sheet.classList.contains('west')?sheet.offsetTop:innerHeight;  // offsets, not the box: it may still be sliding in
  if(r.top<8||r.bottom>end-8)scrollBy({top:r.top-Math.max(8,(end-r.height)/2),behavior:still?'auto':'smooth'});
}
function openPanel(kind,id){
  const was=panel; if(was&&was.kind===kind&&was.id===id)return closePanel();
  if(!was)tab='rev'; panel={kind,id}; if(onSheet())touched=true; if(kind==='cell')pickCell(id); paint(); reveal();
  was||kind==='cell'?opener()?.focus({preventScroll:true}):$('p-title').focus({preventScroll:true});
}
const pickCell=id=>{sel=id.split(',').map(Number);sheet()};
function closePanel(){const at=panel; panel=null; paint(); if(at)host().querySelector(`[data-open="${at.kind}:${at.id}"]`)?.focus({preventScroll:true})}
function step(by){const l=items(); panel.id=l[(l.indexOf(panel.id)+by+l.length)%l.length]; if(panel.kind==='cell')pickCell(panel.id); paint(); reveal()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)closePanel()});
addEventListener('scroll',seat,{passive:true}); addEventListener('resize',seat);

const yes=()=>true;
function paint(){
  $('d-title').textContent=place<0?`Yesterday at all ${P.length} ${C.many}`:`Yesterday at ${P[place].name}`;
  if(screen==='dashboard')dash($('full'),yes);
  if(screen==='sync'&&view==='mini')dash(document.querySelector('#mini .dash'),has);
  drawPanel();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return; const d=b.dataset, area=b.closest('.dash,#panel,#grid');
  if(d.go)return to(biz,d.go);
  if(d.src!=null)return choose(pick===d.src?'':d.src);
  if(!area)return;
  if(d.open){const [kind,id]=d.open.split(':');return openPanel(kind,kind==='todo'||kind==='cell'?id:+id)}
  if(d.close!=null)return closePanel();
  if(d.step)return step(+d.step);
  if(d.place!=null){place=+d.place;dayAt=7;panel=null;paint();return host().querySelector(`.chips [data-place="${place}"]`)?.focus({preventScroll:true})}
  if(d.kpi){kpi=d.kpi;dayAt=7} else if(d.day!=null)dayAt=+d.day; else if(d.tab)tab=d.tab;
  else if(d.do){const s=mine().done,k=d.do.split(','),undo=k.every(x=>s.has(x));k.forEach(x=>undo?s.delete(x):s.add(x))} else return;
  const again=Object.keys(d).filter(k=>['kpi','day','tab','do'].includes(k)).map(k=>`[data-${k}="${d[k]}"]`)[0];
  paint(); area.querySelector(again)?.focus({preventScroll:true});
});
document.addEventListener('pointerover',e=>{const b=e.target.closest('.days button');if(!b||e.pointerType==='touch'||+b.dataset.day===dayAt)return;
  dayAt=+b.dataset.day;const box=b.closest('.box'),v=b.getAttribute('aria-label');box.querySelector('.hh p').textContent=v;all('.days button',box).forEach(x=>x.classList.toggle('on',x===b))});
function choose(id){
  pick=id; all('[data-src]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.src===id)); sheet(); paint();
  if(id&&screen==='sync'&&view==='sheet'&&finished){Flight.hit(.7);deal(SRC.find(s=>s.id===id),run,true)}
}
function side(){
  $('conns').innerHTML=SRC.map(s=>`<button type="button" class="conn" data-src="${s.id}" aria-pressed="${pick===s.id}">${img(s.id)}<span>${s.name}${s.eg}<small>${s.n} ${s.unit}</small></span><i title="Connected"></i></button>`).join('');
  const a=mine().added;
  $('added').innerHTML=a.length?a.map(m=>`<div class="new1"><b>${esc(m.name)}</b><p>${esc(m.plan)}, ${esc(m.place)}. In all ${C.add.copies.length+1} systems.</p></div>`).join(''):`<p>No new ${C.person} yet. Add one and it goes to every system.</p>`;
  $('addlink').textContent='Add '+(/^[aeiou]/.test(C.person)?'an ':'a ')+C.person;
}

/* ---------- daily sync ---------- */
let got=new Set, view='sheet', run=0, touched=false, sel=[0,0], played='';
const soon=new Set;                                  // cells whose number is still in the air, as 'row,column'
const has=s=>s.every(x=>got.has(x));
function sheet(){
  const cell=(c,i,r,val)=>{const ok=has(c.s)&&!soon.has(r+','+i),on=sel[0]===r&&sel[1]===i;return `<td class="${pk(c.s)}${on?' sel':''}" tabindex="${on?0:-1}" data-r="${r}" data-c="${i}"${ok?` data-open="cell:${r},${i}"`:''}>${ok?val():SK}</td>`};
  const n=P.length;
  $('grid').innerHTML=`<thead><tr class="grp"><th></th>${SRC.map(s=>`<th colspan="${COLS.filter(c=>c.s.length===1&&c.s[0]===s.id).length}" class="${pk([s.id])}">${img(s.id)}${s.name}</th>`).join('')}<th>Worked out</th></tr>
    <tr class="hd"><th scope="col">Location</th>${COLS.map(c=>`<th scope="col">${c.h}</th>`).join('')}</tr></thead>
    <tbody>${P.map((p,r)=>`<tr><th scope="row"><button type="button" data-open="place:${r}" aria-controls="panel">${p.name}</button></th>${COLS.map((c,i)=>cell(c,i,r,()=>c.v(p))).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">All ${C.many}</th>${COLS.map((c,i)=>cell(c,i,n,c.t)).join('')}</tr></tfoot>`;
  const [r,i]=sel,c=COLS[i];
  $('ref').textContent=String.fromCharCode(66+i)+(r+2);
  $('fx').textContent=(r<n?P[r].name:'All '+C.many)+', '+c.h.toLowerCase()+(c.f?` = ${c.f}`:'')+', from '+c.s.map(x=>SRC.find(s=>s.id===x).name).join(' and ');
}
function show(v){
  view=v; panel=null; for(const n of ['sheet','mini']){$(n).hidden=n!==v;$('t-'+n).setAttribute('aria-selected',n===v);$('t-'+n).tabIndex=n===v?0:-1} paint();
}
function status(t,ok){$('state').textContent=t;$('state').className=ok?'ok':''}
function light(s,st,t){const b=$('s-'+s.id);b.dataset.s=st;b.querySelector('small').textContent=t}
function ring(id,n,of,what){$(id).style.setProperty('--p',n/of*100+'%');$(id).firstElementChild.textContent=`${n} of ${of}`;$(id).setAttribute('aria-label',`${n} of ${of} ${what}`)}
const hub=()=>ring('hub',got.size,SRC.length,'systems connected');
const mark=()=>{for(const s of SRC)$('w-'+s.id)?.classList.toggle('on',got.has(s.id));$('w-out')?.classList.toggle('on',got.size>0)};

// Wires: side by side they fan out per system; stacked they are one line down.
const spot=(e,o)=>{const r=e.getBoundingClientRect();return {l:r.left-o.left,r:r.right-o.left,t:r.top-o.top,b:r.bottom-o.top,x:(r.left+r.right)/2-o.left,y:(r.top+r.bottom)/2-o.top,h:r.height}};
function wires(){
  if(!$('stage').offsetWidth)return; Flight.size();
  const o=$('stage').getBoundingClientRect(), h=spot($('hub'),o), w=spot(document.querySelector('#stage .win'),o), wide=w.t<10, up=spot($('src'),o).b;
  $('wires').innerHTML=SRC.map(s=>{const r=spot($('s-'+s.id),o),m=(r.r+h.l-5)/2;return `<path id="w-${s.id}" d="${wide?`M${r.r} ${r.y}C${m+3} ${r.y} ${m-3} ${h.y} ${h.l-5} ${h.y}`:`M${h.x} ${up}V${h.t-5}`}"/>`}).join('')+`<path id="w-out" d="${wide?`M${h.r+5} ${h.y}H${w.l}`:`M${h.x} ${h.b+5}V${w.t}`}"/>`;
  mark();
}
function pulse(id,ms){
  const p=$('w-'+id); if(!p||still)return;
  const c=document.createElementNS('http://www.w3.org/2000/svg','circle'),len=p.getTotalLength(),t0=performance.now(),S=5;c.setAttribute('r',S);c.setAttribute('cx',-40);p.parentNode.append(c);
  const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/ms)),q=p.getPointAtLength(len*k);c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);k<1&&c.isConnected&&p.isConnected?requestAnimationFrame(step):c.remove()};
  requestAnimationFrame(step);
}
/* a system's numbers, thrown by the bird into their own cells; until one lands, its cell stays blank */
const cellAt=(r,i)=>$('grid').querySelector(`td[data-r="${r}"][data-c="${i}"]`), box=()=>$('grid').parentNode;
function deal(s,me,quiet){
  const mine=COLS.map((c,i)=>i).filter(i=>COLS[i].s.includes(s.id)&&has(COLS[i].s)), out=[];
  if(!quiet){for(const i of mine)for(let r=0;r<=P.length;r++)soon.add(r+','+i);sheet()}
  const first=cellAt(0,mine[0]);
  const last=first&&cellAt(0,mine.filter(i=>COLS[i].s.length===1).pop()??mine[0]), side=first&&$('grid').querySelector('tbody th').offsetWidth;
  if(first&&(last.offsetLeft+last.offsetWidth>box().scrollLeft+box().clientWidth||first.offsetLeft-side<box().scrollLeft))box().scrollTo({left:Math.max(0,first.offsetLeft-side-8),behavior:'smooth'});
  mine.forEach((i,n)=>{for(let r=0;r<=P.length;r++)out.push(Flight.throwTo(()=>{const t=cellAt(r,i);return t&&t.offsetWidth?Flight.spot(t,box()):null},r*70+n*55).then(()=>{
    if(me!==run)return; soon.delete(r+','+i); const t=cellAt(r,i); if(!t)return;
    if(!quiet){t.innerHTML=r<P.length?COLS[i].v(P[r]):COLS[i].t();t.dataset.open=`cell:${r},${i}`}
    t.classList.remove('land'); void t.offsetWidth; t.classList.add('land')}))});
  return Promise.all(out);
}
async function pull(s,me){
  const b=$('s-'+s.id);
  light(s,'wait','Signing in'); Flight.gather(b,620); await wait(620); if(me!==run)return;
  if(s.slow){light(s,'wait','Slow, trying again');await wait(700);if(me!==run)return;Flight.gather(b,500);await wait(500);if(me!==run)return}
  const w=$('w-'+s.id); w?.classList.add('hot'); b.classList.add('giving'); Flight.stream(b,w,1300);
  for(let i=1;i<=8;i++){light(s,'pull',`${Math.round(s.n*i/8)} ${s.unit}`);await wait(150);if(me!==run)return}
  got.add(s.id); Flight.feed(got.size/SRC.length); Flight.hit(1); light(s,'ok',`${s.n} ${s.unit}`); hub(); mark(); b.classList.remove('giving'); $('w-'+s.id)?.classList.remove('hot');
  status(got.size<SRC.length?`${got.size} of ${SRC.length} systems in`:'Adding it up');
  paint(); await wait(120); if(me!==run)return; await deal(s,me);
}
async function play(){
  const me=++run; got=new Set; soon.clear(); touched=false; played=biz; panel=null; finished=false; Flight.clear(); choose('');
  $('stage').classList.remove('done'); SRC.forEach(s=>{light(s,'off','Not started');$('s-'+s.id).classList.remove('giving')}); hub(); mark(); show('sheet'); status('Starting');
  if(still){SRC.forEach(s=>{got.add(s.id);light(s,'ok',`${s.n} ${s.unit}`)});hub();mark();sheet();show('mini');return status('Ready at 6:00 am',true)}
  if(innerWidth<641)$('v-sync').scrollIntoView({behavior:'smooth',block:'start'});
  await wait(500);
  await Promise.all(SRC.map(async(s,i)=>{await wait(i*950);if(me===run)await pull(s,me)}));
  if(me!==run)return; await wait(250); if(me!==run)return;
  Flight.burst(); $('stage').classList.add('done'); box().scrollTo({left:0,behavior:'smooth'}); status('Ready at 6:00 am',true);
  await wait(2000); if(me!==run)return;
  if(!touched){show('mini');$('mini').classList.add('arrive');setTimeout(()=>$('mini').classList.remove('arrive'),1500)}
  finished=true; idle(me);
}
/* the finished screen stays alive: every so often one more light goes from a system, through the bird, to where its numbers are */
let finished=false;
async function idle(me){
  for(let n=0;me===run;n++){
    await wait(1300); if(me!==run)return; if(screen!=='sync')continue;
    const s=SRC[n*5%SRC.length]; await Flight.drift($('s-'+s.id),$('w-'+s.id)); if(me!==run)return;
    if(view==='sheet'){const cols=COLS.map((c,i)=>i).filter(i=>COLS[i].s[0]===s.id),i=cols[n%cols.length],r=n%P.length;await Flight.throwTo(()=>{const t=cellAt(r,i);return t&&t.offsetWidth?Flight.spot(t,box()):null},0);const t=cellAt(r,i);if(t&&view==='sheet'){t.classList.remove('land');void t.offsetWidth;t.classList.add('land')}}
    else{const e=all('#mini .kpi .from img').find(e=>e.src.endsWith('/'+s.icon+'.svg'));if(e){const where=()=>e.isConnected&&e.offsetWidth?Flight.spot(e):null;await Flight.throwTo(where,0);const k=e.closest('button');k?.classList.add('glint');setTimeout(()=>k?.classList.remove('glint'),500)}}
  }
}
$('again').onclick=play;
/* on a phone the button sits beside the bird, so the sheet is on the first screen */
const phone=matchMedia('(max-width:640px)'), seatAgain=()=>(phone.matches?document.querySelector('#stage .mid'):document.querySelector('#v-sync .top')).append($('again')); phone.addEventListener('change',seatAgain); seatAgain();
// Press a number to open what is behind it. Arrow keys move about, and take the open panel along; Enter opens.
const openCell=t=>{const [r,i]=[+t.dataset.r,+t.dataset.c];if(has(COLS[i].s)&&!soon.has(r+','+i))openPanel('cell',r+','+i);else{sel=[r,i];sheet()}};
$('grid').onclick=e=>{const t=e.target.closest('td');if(t){openCell(t);document.querySelector('td.sel')?.focus({preventScroll:true})}};
$('grid').onkeydown=e=>{
  const t=e.target.closest('td'); if(!t)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();openCell(t);return (panel?$('p-title'):document.querySelector('td.sel'))?.focus({preventScroll:true})}
  const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key]; if(!m)return; e.preventDefault();
  const r=Math.min(P.length,Math.max(0,sel[0]+m[0])), i=Math.min(COLS.length-1,Math.max(0,sel[1]+m[1]));
  if(panel?.kind==='cell'&&r+','+i!==panel.id&&has(COLS[i].s))openPanel('cell',r+','+i);else{sel=[r,i];sheet()}
  document.querySelector('td.sel').focus();
};

/* ---------- add one record: a primary and five copies ---------- */
const KEYS=['name','phone','email','plan','place','start'], FROM={first:'name',price:'plan',day:'start'};
const read=()=>Object.fromEntries(KEYS.map(k=>[k,$('i-'+k).value.trim()])), fillIn=m=>KEYS.forEach(k=>{if(m[k]!=null)$('i-'+k).value=m[k]});
const paid=m=>m.start<=today?'Paid':'Due '+day(m.start);
const say=(t,m)=>t.replace(/\{(\w+)\}/g,(_,k)=>({first:m.name.split(/\s+/)[0],price:usd(C.add.plans[m.plan])+C.add.per,day:day(m.start),paid:paid(m)})[k]??(m[k]||'None'));
const srcOf=t=>[...new Set([...t.matchAll(/\{(\w+)\}/g)].map(x=>FROM[x[1]]||x[1]))];
let COPY=[], held={}, main=null, job=0, busy=false, over={}, hot='', FIELDS={};
const hits=(s,f)=>s.c.some(c=>c.f.includes(f));

function setup(){
  const A=C.add; hot='';
  COPY=A.copies.map(([name,icon,does,c],i)=>({id:'k'+i,name,icon,does,c:c.map(([l,t])=>({l,t,f:srcOf(t)}))}));
  FIELDS={name:'Name',phone:'Phone',email:'Email',plan:A.plan,place:A.place,start:A.start==='Starts'?'Start date':A.start,paid:'Payment status'};
  $('a-title').textContent=A.title; $('a-sub').textContent=`The primary source is ${'the '+SRC[0].name.toLowerCase()+' system'}. The other five keep copies, and a change to the primary changes the copies.`;
  $('p-name').textContent=SRC[0].name; $('p-icon').src=`icons/${SRC[0].icon}.svg`;
  $('l-plan').textContent=A.plan; $('l-place').textContent=A.place; $('l-start').textContent=A.start;
  $('i-plan').innerHTML=Object.entries(A.plans).map(([k,v])=>`<option value="${k}">${k}, ${usd(v)}</option>`).join('');
  $('i-place').innerHTML=P.map(p=>`<option>${p.name}</option>`).join('');
  $('rows').innerHTML=COPY.map(s=>`<div class="sys" id="r-${s.id}" data-s="off"><span class="ico"><img src="icons/${s.icon}.svg" alt=""></span><span><b>${s.name}</b><small></small></span><dl></dl>${TICK}</div>`).join('');
  const cols=[{id:'main',name:SRC[0].name,icon:SRC[0].icon},...COPY], k=(f,s)=>f==='paid'?(s.id==='k0'?2:s.id==='main'||hits(s,f)?1:0):s.id==='main'?2:hits(s,f)?1:0;
  $('map').innerHTML=`<div class="scroll"><table><thead><tr class="hd"><th scope="col">Detail</th>${cols.map(s=>`<th scope="col"><img src="icons/${s.icon}.svg" alt="">${s.name}</th>`).join('')}</tr></thead><tbody>${Object.entries(FIELDS).map(([f,n])=>`<tr><th scope="row">${n}</th>${cols.map(s=>`<td>${['–','Copy','<span class="tag">Primary</span>'][k(f,s)]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  reset();
}
function row(s,fresh=[]){
  const m=held[s.id];
  $('r-'+s.id).querySelector('dl').innerHTML=s.c.map((c,i)=>{const bad=over[s.id]?.[i];
    return `<div class="copy${c.f.length>1?' wide':''}${fresh.some(f=>c.f.includes(f))?' new':''}${bad?' bad':''}" data-f="${c.f.join(' ')}"><dt>${c.l}${s.id==='k0'&&c.f[0]==='paid'?' <span class="tag">Primary</span>':''}</dt><dd>${m?esc(bad||say(c.t,m)):SK}</dd></div>`}).join('');
  if(fresh.length)next(()=>all('.new',$('r-'+s.id)).forEach(e=>e.classList.remove('new')));
}
const live=s=>$('r-'+s.id).dataset.s==='ok';
function lamp(s,st,t){const e=$('r-'+s.id);e.dataset.s=st;e.querySelector('small').textContent=t;$('w-'+s.id)?.classList.toggle('on',st==='ok');ring('hub2',COPY.filter(live).length,COPY.length,'copies match the primary')}
function tell(t,ok){$('state2').textContent=t;$('state2').className=ok?'ok':''}
function trace(f){
  hot=f; const fs=f?f.split(' '):[];
  all('#stage2 [data-f]').forEach(e=>e.classList.toggle('pick',e.dataset.f.split(' ').some(x=>fs.includes(x))));
  const n=COPY.filter(s=>fs.some(x=>hits(s,x))).length;
  $('hint').textContent=!main?`Press Add ${C.person} to send the copies.`:!f?'Pick a detail to see everywhere it goes.':fs.includes('paid')?`Payment status starts in ${COPY[0].name}, which takes the payment.`:`${fs.map(x=>FIELDS[x]).join(', ')}: starts in ${SRC[0].name}, copied to ${n} ${n===1?'system':'systems'}.`;
}
function wires2(){
  if(!$('stage2').offsetWidth)return;
  const o=$('stage2').getBoundingClientRect(), h=spot($('hub2'),o), w=spot(document.querySelector('#stage2 .win'),o), p=spot($('form'),o), wide=w.t<10;
  $('wires2').innerHTML=`<path id="w-main" d="${wide?`M${p.r} ${h.y}H${h.l}`:`M${h.x} ${p.b}V${h.t}`}"/>`+COPY.map(s=>{const r=spot($('r-'+s.id),o),y=r.h?r.y:h.y,m=(h.r+w.l)/2;return `<path id="w-${s.id}" d="${wide?`M${h.r} ${h.y}C${m+4} ${h.y} ${m-4} ${y} ${w.l} ${y}`:`M${h.x} ${h.b}V${w.t}`}"/>`}).join('');
  $('w-main').classList.toggle('on',!!main); COPY.forEach(s=>$('w-'+s.id).classList.toggle('on',live(s)));
}
function tabs2(v){for(const n of ['rows','map']){$(n).hidden=n!==v;$('t-'+n).setAttribute('aria-selected',n===v);$('t-'+n).tabIndex=n===v?0:-1}wires2()}
async function send(list,changed,me){
  await Promise.all(list.map(async(s,i)=>{
    if(!still)await wait(i*420); if(me!==job)return;
    lamp(s,'wait','Copying');
    if(!still){for(let k=0;k<3;k++){pulse('main',260);setTimeout(()=>me===job&&pulse(s.id,380),260);await wait(210);if(me!==job)return}await wait(320);if(me!==job)return}
    held[s.id]=main;delete over[s.id];row(s,changed);lamp(s,'ok',s.does);trace(hot);
    if(s.id==='k0')$('paid').innerHTML=`Payment status: <b>${paid(main)}</b>, copied back from ${s.name}`;
  }));
}
async function save(e){
  e.preventDefault(); if(busy)return;
  const m=read(); $('err').textContent=!m.name?'Add a name first.':!m.phone?'Add a phone number first.':!m.start?'Pick a date.':'';
  if($('err').textContent)return;
  const was=main, changed=KEYS.filter(k=>!was||was[k]!==m[k]);
  if(!changed.length)return tell('Nothing changed, so nothing to copy',true);
  if(!was||changed.includes('start'))changed.push('paid');
  main=m; busy=true; const me=++job, list=COPY.filter(s=>changed.some(f=>hits(s,f))), n=list.length;
  $('stray').disabled=true; $('w-main')?.classList.add('on');
  tell(was?`Copying the change to ${n} of ${COPY.length} systems`:`Copying to ${COPY.length} systems`);
  const a=mine().added; was?a[0]=m:a.unshift(m); side();
  await send(list,changed,me); if(me!==job)return;
  busy=false; $('stray').disabled=false; $('save').textContent='Save change';
  tell(was?`Changed once, updated in ${n} ${n===1?'system':'systems'}`:`Added once, copied to all ${COPY.length} systems`,true); dirty();
}
function dirty(){if(main&&!busy&&KEYS.some(k=>main[k]!==read()[k]))tell('Not saved yet')}
async function stray(){
  if(busy)return; busy=true; $('stray').disabled=true; tabs2('rows'); const me=++job, s=COPY[3], i=s.c.findIndex(c=>c.t==='{phone}');
  over[s.id]={[i]:'555-0199'}; row(s); lamp(s,'wait','Does not match');
  tell(`Someone changed the phone number in ${s.name}. ${SRC[0].name} is primary, so it wins`);
  await wait(3200); if(me!==job)return;
  await send([s],['phone'],me); if(me!==job)return;
  busy=false; $('stray').disabled=false; tell('Copy corrected from the primary',true);
}
function reset(){
  job++; busy=false; main=null; held={}; over={}; const A=C.add;
  fillIn({name:A.name,phone:'555-0142',email:A.email,plan:Object.keys(A.plans)[0],place:P[0].name,start:today});
  $('err').textContent=''; $('save').textContent='Add '+C.person; $('stray').disabled=true; $('paid').textContent='Payment status: comes from '+COPY[0].name;
  COPY.forEach(s=>{row(s);lamp(s,'off',s.does)}); $('w-main')?.classList.remove('on'); tell('Waiting for a new '+C.person); trace(''); tabs2('rows');
}
$('form').onsubmit=save; $('form').oninput=dirty; $('stray').onclick=stray; $('reset').onclick=reset;
$('form').addEventListener('focusin',e=>trace(e.target.closest('[data-f]')?.dataset.f||''));
$('rows').onclick=e=>{const c=e.target.closest('.copy');trace(c&&c.dataset.f!==hot?c.dataset.f:'')};

/* ---------- which client, which screen: each pair has its own link, such as #dental-sync ---------- */
const SCREENS=['dashboard','sync','add'];
function go(id,s){
  const fresh=id!==biz, moved=s!==screen; if(!fresh&&!moved)return;
  screen=s; panel=null;
  if(fresh){
    run++; load(id); place=-1; kpi='rev'; dayAt=7; pick=''; sel=[0,0]; got=new Set; played='';
    $('client').value=id; $('m-add').textContent=C.person==='event booking'?'New booking':'New '+C.person;
    $('src').innerHTML=SRC.map(x=>`<li><button type="button" id="s-${x.id}" data-src="${x.id}" aria-pressed="false" data-s="off"><span class="ico"><img src="icons/${x.icon}.svg" alt=""></span><span><b>${x.name}</b>${x.eg}<small></small></span>${TICK}</button></li>`).join('');
    $('d-sub').textContent=ago(1).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'. Ready at 6:00 am from six systems. Press any number to look closer.';
    $('when').textContent='Daily report, '+ago(1).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    hub(); sheet(); setup();
  }
  for(const n of SCREENS){$('v-'+n).hidden=n!==s;$('m-'+n).setAttribute('aria-selected',n===s);$('m-'+n).tabIndex=n===s?0:-1}
  $('doors').hidden=s!=='dashboard'; side(); paint();
  Flight.stop(); if(s==='sync'){wires();Flight.start();if(played!==biz)play()} if(s==='add')wires2();
}
function to(id,s){const h='#'+id+'-'+s;if(location.hash!==h)location.hash=h;go(id,s);if(scrollY>200)scrollTo(0,0)}
function route(){if(Worlds.has()&&biz)return; // a themed business is on show
  const [a,b]=location.hash.slice(1).split('-');go(CLIENTS[a]?a:biz||'gyms',SCREENS.includes(b)?b:screen||'dashboard')}
$('client').innerHTML=Object.entries(CLIENTS).map(([k,c])=>`<option value="${k}">${c.tab}</option>`).join('');
$('client').onchange=e=>to(e.target.value,screen);
function tabs(ids,act){for(const [i,n] of ids.entries()){n.onclick=()=>act(i);n.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+ids.length)%ids.length;act(j);ids[j].focus()}}}}
tabs(SCREENS.map(n=>$('m-'+n)),i=>to(biz,SCREENS[i]));
tabs([$('t-sheet'),$('t-mini')],i=>{touched=true;show(['sheet','mini'][i])});
tabs([$('t-rows'),$('t-map')],i=>tabs2(['rows','map'][i]));
addEventListener('hashchange',route);
const sizes=new ResizeObserver(()=>{wires();wires2()}); [$('stage'),$('stage2'),$('rows')].forEach(e=>sizes.observe(e));
const hotApi=window.claude?.hot; hotApi?.snapshot?.(()=>({form:read()}));
route(); hotApi?.ready?.(d=>{if(d?.form)fillIn(d.form)});
}
