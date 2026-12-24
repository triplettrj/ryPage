{
const $=i=>document.getElementById(i), all=(s,e=document)=>[...e.querySelectorAll(s)], add=(l,f)=>l.reduce((t,x)=>t+f(x),0);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, phone=matchMedia('(max-width:700px)'), wait=ms=>new Promise(r=>setTimeout(r,ms));
const baht=n=>'฿'+Math.round(n).toLocaleString('en-US'), short=n=>n>=1e6?'฿'+(n/1e6).toFixed(2)+'m':baht(n), pct=(a,b)=>Math.round(a/b*100);
const clock=t=>{const [h,m]=t.split(':');return `${h%12||12}:${m} ${h<12?'am':'pm'}`};
const date=n=>{const d=new Date;d.setDate(d.getDate()+n);return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
const count=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`;
const GO='<svg class="go" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>';
const EW='<svg viewBox="0 0 104 48" aria-hidden="true"><path d="M0 0h48v12H0zM0 18h48v12H0zM0 36h48v12H0zM56 0h12v48H56zM74 0h12v48H74zM92 0h12v48H92z"/></svg>';

let me='jasmine', tab=0, panel=null, from=null, hour=11, week=WEEKS.length-1, run=0, got=new Set(Object.keys(SOURCES));
const done=new Set, V=()=>PEOPLE[me], mine=()=>TODOS.filter(t=>t.who===me);

/* ---------- worked out from the sample data ---------- */
const sum=l=>add(l,x=>x[1]), live=PROJECTS.filter(p=>p.stage>1), owed=add(live,p=>p.value-p.paid);
const plan=add(PLANS,p=>p[1]*p[2]), drop=add(DROPINS,p=>p[1]*p[2]), cpay=VISITS.classpass*VISITS.payout, members=add(PLANS,p=>p[1]);
const STREAMS=[
  ['Gym projects','orders',PROJECTS.filter(p=>p.got).map(p=>[p.name,p.got]),'Payments from customers'],
  ['Equipment sales','orders',EQUIPMENT,'East West Fitness'],
  ['Memberships','app',[...PLANS.map(p=>[p[0],p[1]*p[2]]),...DROPINS.map(p=>[p[0],p[1]*p[2]])],'Through the member app'],
  ['ClassPass','cp',[[`${VISITS.classpass.toLocaleString('en-US')} visits at ฿${VISITS.payout}`,cpay]],'Paid by ClassPass'],
  ['Spa','spa',SPA,'Front of the building'],
  ['EveryWear','web',EVERYWEAR,'East West clothing'],
  ['Yoga studio','app',YOGA,'Back of the building']
].map(([name,s,parts,x])=>({name,s,parts,x,v:sum(parts)}));
const booked=add(CLASSES,c=>c[4]+c[5]), places=add(CLASSES,c=>c[6]), open=CLASSES.filter(c=>!c[3]).length;
const inAll=add(HOURS,h=>h[0]+h[1]), inCp=add(HOURS,h=>h[1]);

const KPIS={
  jasmine:()=>[['Projects under way',live.length,`${PROJECTS.length-live.length} more being planned`,'orders'],['Worth',short(add(live,p=>p.value)),'All projects under way','orders'],['Still to collect',short(owed),`${pct(owed,add(live,p=>p.value))}% of their value`,'orders'],['Equipment sales',short(sum(EQUIPMENT)),'Last 30 days','orders']],
  ron:()=>[['Check-ins yesterday',inAll,`${inCp} came with ClassPass`,'app'],['Places booked today',pct(booked,places)+'%',`${booked} of ${places}`,'app'],['Classes with a coach',`${CLASSES.length-open} of ${CLASSES.length}`,open?`${count(open,'class','classes')} to cover`:'All covered','rota'],['Out of use',REPAIRS.filter(r=>r[2]==='Out of use').length,'Machines on the floor','rota']],
  kheng:()=>[['Members',members,`${PLANS[0][1]} on All access`,'app'],['Members pay',short(plan+drop),'Last 30 days','app'],['ClassPass pays',short(cpay),'Last 30 days','cp'],['Spa slots booked',`${SPADAY.filter(s=>s[2]).length} of ${SPADAY.length}`,'Today','spa']]
};
const SUB={
  jasmine:()=>`${count(live.length,'gym')} being built, with ${short(owed)} still to collect.`,
  ron:()=>`${CLASSES.length} classes today, ${booked} of ${places} places booked.`,
  kheng:()=>`${members} members, and ${VISITS.classpass.toLocaleString('en-US')} ClassPass visits in the last 30 days.`
};

/* ---------- blocks: each returns [heading, right-hand text, html, sources] ---------- */
const at=(k,i)=>panel&&panel.k===k&&String(panel.i)===String(i)?' at':'';
const row=(k,i,html)=>`<li><button type="button" class="r${at(k,i)}" data-open="${k}:${i}" aria-haspopup="dialog">${html}</button></li>`;
const flagged=p=>{const t=TODOS.find(t=>t.to?.[0]==='project'&&t.to[1]===p.id);return p.flag&&!(t&&done.has(t.id))};
const bars=(l,k)=>{const top=Math.max(...l.map(x=>x[1]));return l.map(([n,v],i)=>{const h=`<b>${n}</b><span class="bar"><i style="width:${v/top*100}%"></i></span><span class="right">${baht(v)}</span>`;return k?row(k,i,h):`<li><div class="r" style="background:none">${h}</div></li>`}).join('')};
const columns=(l,on,name,label,tick)=>{const top=Math.max(...l.map(x=>x[0]+x[1]));return `<div class="cc many">${l.map(([m,c],i)=>`<button type="button" class="${i===on?'on':''}" data-${name}="${i}" aria-label="${label(i)}: ${m} members, ${c} ClassPass"><i class="c" style="height:${c/top*140}px"></i><i class="m" style="height:${m/top*140}px"></i><span>${tick(i)}</span></button>`).join('')}</div>`};
const KEY='<p class="key"><span>Members</span><span>ClassPass</span></p>';
const hourName=i=>`${clock(i+7+':00')}`, weekName=i=>i===WEEKS.length-1?'This week':count(WEEKS.length-1-i,'week')+' ago';
const hourSay=()=>`${hourName(hour)}: ${HOURS[hour][0]+HOURS[hour][1]} people`, weekSay=()=>`${weekName(week)}: ${WEEKS[week][0]} and ${WEEKS[week][1]}`;
const BLOCKS={
  kpis:()=>null,
  todo:()=>{const l=mine(),n=l.filter(t=>!done.has(t.id)).length;return ['Needs you today',n?`${n} to do`:'All done',`<ul class="rows todo">${l.map(t=>`<li class="${done.has(t.id)?'done':''}"><button type="button" class="r${at('todo',t.id)}" data-open="todo:${t.id}" aria-haspopup="dialog"><span class="box"></span><span><b>${t.t}</b><small>${done.has(t.id)?t.did:t.x}</small></span>${GO}</button></li>`).join('')}</ul>`,['orders','app','rota','line','spa','web']]},
  projects:()=>['Gym projects',short(add(PROJECTS,p=>p.value))+' in all',`<ul class="rows proj">${PROJECTS.map(p=>row('project',p.id,`<span><b>${p.name}</b><small>${p.next}, ${date(p.d)}</small></span><span><span class="steps">${STAGES.map((s,i)=>`<i class="${i<p.stage?'on':i===p.stage?'now':''}"></i>`).join('')}</span>${flagged(p)?`<span class="tag flag">${p.flag}</span>`:`<small>${STAGES[p.stage]}</small>`}</span><span class="right"><b>${short(p.value)}</b><small>${pct(p.paid,p.value)}% paid</small></span>`)).join('')}</ul>`,['orders']],
  equipment:()=>[`<span class="ew">${EW}Equipment sales</span>`,`${baht(sum(EQUIPMENT))} in 30 days`,`<ul class="hb">${bars(EQUIPMENT)}</ul>`,['orders']],
  everywear:()=>[`<span class="ew">${EW}EveryWear</span>`,`${baht(sum(EVERYWEAR))} in 30 days`,`<ul class="hb">${bars(EVERYWEAR)}</ul>`,['web','shopee']],
  classes:()=>['Classes today',KEY,`<ul class="rows class">${CLASSES.map((c,i)=>{const n=c[4]+c[5];return row('class',i,`<span class="time">${c[0]}</span><span><b>${c[1]}</b><small>${c[2]}${c[3]?', '+c[3]:''}</small></span><span class="fill"><span class="bar"><i class="m" style="width:${c[4]/c[6]*100}%"></i><i class="c" style="width:${c[5]/c[6]*100}%"></i></span></span><span class="right">${c[3]||done.has('coach')?`<b>${n} of ${c[6]}</b>${c[7]?`<small>${c[7]} waiting</small>`:''}`:'<span class="tag flag">No coach</span>'}</span>`)}).join('')}</ul>`,['app','cp','rota']],
  hours:()=>['Busy hours yesterday',`<span id="hs">${hourSay()}</span>`,columns(HOURS,hour,'hour',hourName,i=>(i+6)%12+1)+KEY.replace('key"','key" style="margin-top:12px"'),['app','cp']],
  repairs:()=>['Equipment on the floor','',`<ul class="rows">${REPAIRS.map(r=>`<li class="plain"><span><b style="font-weight:600">${r[0]}</b><br>${r[1]}</span><span>${done.has('rower')&&r[2]==='Out of use'?'Repair requested':r[2]}</span></li>`).join('')}</ul>`,['rota']],
  visits:()=>['Visits, week by week',`<span id="ws">${weekSay()}</span>`,columns(WEEKS,week,'week',weekName,i=>i===WEEKS.length-1?'Now':date((i-WEEKS.length+1)*7).replace(/^\w+,? /,''))+KEY.replace('key"','key" style="margin-top:12px"')+`<div class="pay"><div><div class="num">${baht(plan/VISITS.members)}</div><p>earned each time a member visits</p></div><div><div class="num">${baht(VISITS.payout)}</div><p>earned each time a ClassPass guest visits</p></div></div>`,['app','cp']],
  plans:()=>['Memberships',`${members} members`,`<ul class="hb">${bars([...PLANS.map(p=>[`${p[0]}, ${p[1]}`,p[1]*p[2]]),...DROPINS.map(p=>[`${p[0]}, ${p[1]}`,p[1]*p[2]])])}</ul>`,['app']],
  spa:()=>['Spa today',baht(add(SPADAY.filter(s=>s[2]),s=>s[3]))+' booked',`<ul class="rows spa">${SPADAY.map(s=>`<li><div class="r" style="background:none"><span class="time">${s[0]}</span><b>${s[1]}</b><span class="right">${s[2]||(done.has('spagap')?'<span class="tag">Offered</span>':'<span class="tag flag">Free</span>')}</span></div></li>`).join('')}</ul>`,['spa']],
  streams:()=>['The whole business, last 30 days',baht(add(STREAMS,s=>s.v)),`<ul class="hb">${bars(STREAMS.map(s=>[s.name,s.v]),'stream')}</ul>`,STREAMS.map(s=>s.s)],
  sources:()=>['Where the numbers come from','',`<ul class="rows src">${Object.entries(SOURCES).map(([k,[n,x]])=>`<li class="${got.has(k)?'':'wait'}"><span>${n}<small>${x}</small></span><i class="lamp"></i></li>`).join('')}</ul>`]
};
const loading=s=>s&&![...new Set(s)].every(x=>got.has(x))?' load':'';
function block(id){
  const t=V().tabs.findIndex(x=>x[2].includes(id)), off=t===tab?'':' off';
  if(id==='kpis')return `<dl class="card${off}" id="kpis">${KPIS[me]().map(([n,v,x,s])=>`<div class="${loading([s])}"><dt>${n}</dt><dd class="num">${v}</dd><dd><small>${x}</small></dd></div>`).join('')}</dl>`;
  const [h,x,html,s]=BLOCKS[id]();
  return `<section class="card${off}${loading(s)}" id="b-${id}"><header><h2>${h}</h2>${x?x[0]==='<'&&x.startsWith('<p')?x:`<p>${x}</p>`:''}</header>${html}</section>`;
}
const ICON={today:'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',build:'M4 20V8l8-4 8 4v12M9 20v-7h6v7',shop:'M5 8h14l1 12H4zM9 8a3 3 0 016 0',all:'M5 20v-7M12 20V5M19 20V10',class:'M4 9v6M7 6v12M7 12h10M17 6v12M20 9v6',floor:'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2',members:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6',spa:'M12 20c-5 0-8-3-8-7 3 0 5 1 8 4 3-3 5-4 8-4 0 4-3 7-8 7zM12 15c-3-3-3-7 0-11 3 4 3 8 0 11z'};
function paint(){
  const v=V(), n=mine().filter(t=>!done.has(t.id)).length, ids=v.tabs.flatMap(t=>t[2]), side=ids.filter(i=>v.side.includes(i)), main=ids.filter(i=>i!=='kpis'&&!side.includes(i));
  document.documentElement.style.setProperty('--a1',v.accent[0]);document.documentElement.style.setProperty('--a2',v.accent[1]);
  document.body.toggleAttribute('data-first',tab===0);
  $('who').innerHTML=Object.entries(PEOPLE).map(([k,p])=>`<button type="button" role="tab" data-who="${k}" aria-selected="${k===me}" tabindex="${k===me?0:-1}">${p.name}</button>`).join('');
  $('h1').textContent=phone.matches&&tab?v.tabs[tab][0]:n?`${v.name}, ${count(n,'thing needs','things need')} you today`:`${v.name}, you’re done for today`;
  $('sub').textContent=SUB[me]();
  // Two columns on a computer; the phone shows only the blocks of the open tab.
  $('cols').innerHTML=block('kpis')+`<div class="main">${main.map(block).join('')}</div><div class="side">${side.map(block).join('')}</div>`;
  $('nav').innerHTML=v.tabs.map(([l,i],k)=>`<button type="button" data-tab="${k}"${k===tab?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg>${l}${!k&&n?`<em>${n}</em>`:''}</button>`).join('');
  status();
}
function status(){
  const l=Object.keys(SOURCES), next=l.find(k=>!got.has(k)); document.body.classList.toggle('busy',!!next);
  $('syncs').textContent=next?`Reading ${SOURCES[next][0]}, ${got.size} of ${l.length} in`:`Updated 6:00 am, ${l.length} systems`;
}
async function sync(){
  const id=++run; close(); got=new Set; paint();
  for(const k of Object.keys(SOURCES)){await wait(still?0:520);if(id!==run)return;got.add(k);paint()}
}

/* ---------- details ---------- */
const lines=l=>`<div>${l.map(([a,b])=>`<div class="plain"><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
const title=(h,x)=>`<div><h2 id="p-h" tabindex="-1">${h}</h2><p class="lead">${x}</p></div>`;
const act=(t,here)=>{const d=done.has(t.id);return `<div class="act">${d?`<span class="tag ok">${t.did}</span>`:here?'':`<b>${t.t}</b>`}<button type="button" class="do${d?' un':''}" data-do="${t.id}">${d?'Undo':t.btn}</button><p>Sample only, nothing is sent.</p></div>`};
const linked=(k,i)=>{const t=TODOS.find(t=>t.to&&t.to[0]===k&&String(t.to[1])===String(i));return t?act(t):''};
const KINDS={
  todo:{name:'To do',ids:()=>mine().map(t=>t.id),html:i=>{const t=TODOS.find(t=>t.id===i);return title(t.t,t.x)+lines([...t.lines,['Found in',SOURCES[t.s][0]]])+act(t,1)+(t.to?`<button type="button" class="do un" data-open="${t.to.join(':')}">Open the ${t.to[0]}</button>`:'')}},
  project:{name:'Project',ids:()=>PROJECTS.map(p=>p.id),html:i=>{const p=PROJECTS.find(p=>p.id===i);return title(p.name,`${p.next}, ${date(p.d)}`)+linked('project',i)
    +`<div><h3>Payments</h3><span class="bar" style="margin:8px 0 4px"><i style="width:${p.paid/p.value*100}%"></i></span>${lines([['Price',baht(p.value)],['Paid',baht(p.paid)],['Still to collect',baht(p.value-p.paid)]])}</div>`
    +`<div><h3>Stage</h3><ul class="stage">${STAGES.map((s,k)=>`<li class="${k<p.stage?'on':k===p.stage?'now':''}"><i></i>${s}<span>${k<p.stage?'Done':k===p.stage?'Now':''}</span></li>`).join('')}</ul></div>`
    +`<div><h3>What goes in</h3><ul>${p.kit.map(k=>`<li class="plain">${k}</li>`).join('')}</ul></div>`}},
  class:{name:'Class',ids:()=>CLASSES.map((c,i)=>i),html:i=>{const c=CLASSES[i],n=c[4]+c[5];return title(`${c[1]}, ${clock(c[0])}`,`${c[2]}, ${c[3]?'coach '+c[3]:'no coach yet'}`)+linked('class',i)
    +`<div><span class="bar" style="margin-bottom:8px"><i class="m" style="width:${c[4]/c[6]*100}%"></i><i class="c" style="width:${c[5]/c[6]*100}%"></i></span>${KEY}</div>`
    +lines([['Members booked',c[4]],['ClassPass booked',c[5]],['Places open',c[6]-n],['Waiting',c[7]],['ClassPass pays',baht(c[5]*VISITS.payout)]])}},
  stream:{name:'Income',ids:()=>STREAMS.map((s,i)=>i),html:i=>{const s=STREAMS[i],t=add(STREAMS,x=>x.v);return title(s.name,s.x)+`<div><div class="num" style="font-size:44px;font-weight:700;line-height:1">${baht(s.v)}</div><p class="lead">${pct(s.v,t)}% of all income in the last 30 days</p></div>`+lines([...s.parts.map(([a,b])=>[a,baht(b)]),['Comes from',s.name==='EveryWear'?'EveryWear shop, Shopee':SOURCES[s.s][0]]])}}
};
function draw(focus){
  const p=$('panel'); p.hidden=!panel; $('shade').hidden=!panel; document.body.classList.toggle('sheet',!!panel); $('page').inert=$('nav').inert=!!panel&&phone.matches;
  all('.r.at').forEach(e=>e.classList.remove('at')); if(!panel)return;
  const K=KINDS[panel.k], ids=K.ids(), n=ids.findIndex(x=>String(x)===String(panel.i));
  $('count').textContent=`${K.name} ${n+1} of ${ids.length}`;
  $('body').innerHTML=K.html(ids[n]); if(focus){$('body').scrollTop=0;$('p-h').focus({preventScroll:true})}
  document.querySelector(`#cols [data-open="${panel.k}:${panel.i}"]`)?.classList.add('at');
}
function show(k,i){panel={k,i};draw(true)}
function close(){if(!panel)return;panel=null;draw();document.querySelector(`#cols [data-open="${from}"]`)?.focus({preventScroll:true})}
function step(by){const ids=KINDS[panel.k].ids(),n=ids.findIndex(x=>String(x)===String(panel.i));panel.i=ids[(n+by+ids.length)%ids.length];from=`${panel.k}:${panel.i}`;draw(true)}

/* ---------- moving about ---------- */
function person(k,keep){me=PEOPLE[k]?k:Object.keys(PEOPLE)[0];tab=0;panel=null;paint();draw();if(!keep)scrollTo(0,0)}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(PEOPLE[k]&&k!==me)person(k)});
phone.addEventListener('change',()=>{paint();draw()});
document.addEventListener('click',e=>{
  if(e.target.id==='shade')return close();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.who){person(d.who);try{history.replaceState(null,'','#'+me)}catch{}return $('who').querySelector('[aria-selected=true]').focus({preventScroll:true})}
  if(d.tab!=null){tab=+d.tab;paint();scrollTo(0,0);return $('nav').querySelector('[aria-current]').focus({preventScroll:true})}
  if(d.open){const [k,i]=d.open.split(':');if(b.closest('#cols'))from=d.open;if(at(k,i))return close();return show(k,i)}
  if(d.close!=null)return close();
  if(d.step)return step(+d.step);
  if(d.do){done.has(d.do)?done.delete(d.do):done.add(d.do);paint();draw();return $('body').querySelector(`[data-do="${d.do}"]`)?.focus({preventScroll:true})}
  if(b.id==='sync')return sync();
  if(d.hour||d.week)pickBar(b);
});
function pickBar(b){
  const d=b.dataset; if(d.hour){hour=+d.hour;$('hs').textContent=hourSay()}else{week=+d.week;$('ws').textContent=weekSay()}
  all('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));
}
document.addEventListener('pointerover',e=>{const b=e.target.closest('.cc button');if(b&&e.pointerType!=='touch')pickBar(b)});
document.addEventListener('focusin',e=>{const b=e.target.closest('.cc button');if(b)pickBar(b)});
$('who').addEventListener('keydown',e=>{const by={ArrowLeft:-1,ArrowRight:1}[e.key];if(!by)return;const l=Object.keys(PEOPLE);$('who').querySelector(`[data-who="${l[(l.indexOf(me)+by+l.length)%l.length]}"]`).click()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
// Drag the sheet's top down to close it.
let y0=null; const top=document.querySelector('.ph');
top.addEventListener('pointerdown',e=>{if(phone.matches&&!e.target.closest('button')){y0=e.clientY;top.setPointerCapture(e.pointerId)}});
top.addEventListener('pointermove',e=>{if(y0!=null)$('panel').style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
for(const t of ['pointerup','pointercancel'])top.addEventListener(t,e=>{if(y0==null)return;const far=t==='pointerup'&&e.clientY-y0>90;y0=null;$('panel').style.transform='';if(far)close()});

/* ---------- the mural: slashes thrown out from one point, in the colours of the gym's wall ---------- */
{
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647, C=['#f0592a','#e0461c','#ff7a45','#f6a57f','#c93a17','#f0592a','#fff1e8','#2d9aa8','#1b1b1b'];
  let g='<rect width="800" height="420" fill="#e64d20"/>';
  for(let i=0;i<64;i++){
    const a=r()*Math.PI*2, near=20+r()*160, far=near+150+r()*420, w=.02+r()*.075, P=(d,t)=>`${(520+Math.cos(t)*d*1.15).toFixed(0)},${(215+Math.sin(t)*d*.8).toFixed(0)}`;
    g+=`<polygon points="${P(near,a-w*.3)} ${P(far,a-w)} ${P(far*(.86+r()*.2),a+w*.2)} ${P(far*.94,a+w)} ${P(near*1.2,a+w*.5)}" fill="${C[Math.floor(r()*C.length)]}"/>`;
  }
  $('mural').innerHTML=g;
}
person(location.hash.slice(1),true);
}
