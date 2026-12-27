{
const $=i=>document.getElementById(i), all=(s,e=document)=>[...e.querySelectorAll(s)], add=(l,f)=>l.reduce((t,x)=>t+f(x),0);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, isPhone=()=>document.documentElement.classList.contains('phone'), wait=ms=>new Promise(r=>setTimeout(r,ms));
const baht=n=>'฿'+Math.round(n).toLocaleString('en-US'), short=n=>n>=1e6?'฿'+(n/1e6).toFixed(2)+'m':baht(n), pct=(a,b)=>Math.round(a/b*100);
const clock=t=>{const [h,m]=t.split(':');return `${h%12||12}:${m} ${h<12?'am':'pm'}`};
const date=n=>{const d=new Date;d.setDate(d.getDate()+n);return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
const count=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`;
// Any number that opens something
const N=(to,h)=>`<button type="button" class="n" data-open="${to}" aria-haspopup="dialog">${h}</button>`;
const GO='<svg class="go" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>';
const EW='<svg viewBox="0 0 104 48" aria-hidden="true"><path d="M0 0h48v12H0zM0 18h48v12H0zM0 36h48v12H0zM56 0h12v48H56zM74 0h12v48H74zM92 0h12v48H92z"/></svg>';

let me='jasmine', tab=0, panel=null, from=null, fromAt=0, back=[], hour=11, week=WEEKS.length-1, run=0, got=new Set(Object.keys(SOURCES));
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

const change=(now,was)=>{const p=pct(now-was,was);return p?`${p>0?'Up':'Down'} ${Math.abs(p)}%`:'The same'};
const than=n=>change(STREAMS.find(s=>s.name===n).v,BEFORE[n])+' on last month';

// Small pictures of a main number, each drawn from figures that are already here
const trend=n=>[...TREND[n],BEFORE[n],STREAMS.find(s=>s.name===n).v];
const spark=l=>{const a=Math.min(...l),b=Math.max(...l),y=v=>28-(v-a)/(b-a||1)*24;return `<span class="mic sp"><svg viewBox="0 0 100 32" preserveAspectRatio="none"><polyline vector-effect="non-scaling-stroke" points="${l.map((v,i)=>`${i/(l.length-1)*100},${y(v)}`).join(' ')}"/></svg><i style="top:calc(4px + (100% - 8px)*${y(l.at(-1))/32})"></i></span>`};
const pips=l=>`<span class="mic pips">${l.map(c=>`<i class="${c}"></i>`).join('')}</span>`;
const cols=(l,on)=>{const top=Math.max(...l);return `<span class="mic cs">${l.map((v,i)=>`<i class="${on(v,i)?'on':''}" style="height:${v/top*100}%"></i>`).join('')}</span>`};
const split=l=>`<span class="mic split">${l.map(([v,c])=>`<i class="${c||''}" style="flex:${v}"></i>`).join('')}</span>`;
const memberTrend=GROWTH.reduceRight((l,g)=>[l[0]-g[1]+g[2],...l],[members]);
const MICRO={
  jasmine:()=>[pips(PROJECTS.map(p=>p.stage>1?'on':'')),split(live.map(p=>[p.value])),split([[add(live,p=>p.paid)],[owed,'rest']]),spark(trend('Equipment sales'))],
  ron:()=>[cols(HOURS.map(h=>h[0]+h[1]),v=>v>=20),cols(CLASSES.map(c=>(c[4]+c[5])/c[6]),v=>v>=.8),pips(CLASSES.map(c=>c[3]||done.has('coach')?'on':'bad')),pips(REPAIRS.map(r=>r[2]==='Out of use'?'bad':''))],
  kheng:()=>[spark(memberTrend),spark(trend('Memberships')),spark(trend('ClassPass')),pips(SPADAY.map(s=>s[2]?'on':''))]
};

const KPIS={
  jasmine:()=>[['Projects under way',live.length,`${PROJECTS.length-live.length} more being planned`,'orders','num:live'],['Worth',short(add(live,p=>p.value)),'All projects under way','orders','num:worth'],['Still to collect',short(owed),`${pct(owed,add(live,p=>p.value))}% of their value`,'orders','num:owed'],['Equipment sales',short(sum(EQUIPMENT)),than('Equipment sales'),'orders','stream:1']],
  ron:()=>[['Check-ins yesterday',inAll,`${inCp} came with ClassPass`,'app','num:checkins'],['Places booked today',pct(booked,places)+'%',`${booked} of ${places}`,'app','num:places'],['Classes with a coach',`${CLASSES.length-open} of ${CLASSES.length}`,open?`${count(open,'class','classes')} to cover`:'All covered','rota','num:coach'],['Out of use',REPAIRS.filter(r=>r[2]==='Out of use').length,'Machines on the floor','log','num:out']],
  kheng:()=>[['Members',members,`${PLANS[0][1]} on All access`,'app','num:members'],['Members pay',short(plan+drop),than('Memberships'),'app','stream:2'],['ClassPass pays',short(cpay),than('ClassPass'),'cp','stream:3'],['Spa slots booked',`${SPADAY.filter(s=>s[2]).length} of ${SPADAY.length}`,'Today','spa','num:spa']]
};
const SUB={
  jasmine:()=>`${N('num:live',count(live.length,'gym'))} being built, with ${N('num:owed',short(owed))} still to collect.`,
  ron:()=>`${N('board:classes',CLASSES.length+' classes')} today, ${N('num:places',`${booked} of ${places}`)} places booked.`,
  kheng:()=>`${N('num:members',members+' members')}, and ${N('num:cpvisits',VISITS.classpass.toLocaleString('en-US')+' ClassPass visits')} in the last 30 days.`
};

/* ---------- blocks: each returns [heading, right-hand text, html, sources] ---------- */
const at=(k,i)=>panel&&panel.k===k&&String(panel.i)===String(i)?' at':'';
const row=(k,i,html)=>`<li><button type="button" class="r${at(k,i)}" data-open="${k}:${i}" aria-haspopup="dialog">${html}</button></li>`;
const flagged=p=>p.flag&&!TODOS.filter(t=>t.to?.[0]==='project'&&t.to[1]===p.id).every(t=>done.has(t.id));
const bars=(l,k)=>{const top=Math.max(...l.map(x=>x[1]));return l.map(([n,v],i)=>row(k,i,`<b>${n}</b><span class="bar"><i style="width:${v/top*100}%"></i></span><span class="right">${baht(v)}</span>${GO}`)).join('')};
const columns=(l,on,name,kind,label,tick)=>{const top=Math.max(...l.map(x=>x[0]+x[1]));return `<div class="cc many">${l.map(([m,c],i)=>`<button type="button" class="${i===on?'on':''}" data-${name}="${i}" data-open="${kind}:${i}" aria-label="${label(i)}: ${m} members, ${c} ClassPass"><i class="c" style="height:${c/top*140}px"></i><i class="m" style="height:${m/top*140}px"></i><span>${tick(i)}</span></button>`).join('')}</div>`};
// A line over a row of buttons: [value, label under it, its name read aloud, what it opens]
const areaChart=(l,on)=>{const top=Math.max(...l.map(x=>x[0]))*1.12,X=i=>(i+.5)/l.length*100,Y=v=>100-v/top*100,pts=l.map((x,i)=>`${X(i)},${Y(x[0])}`).join(' ');
  return `<div class="cc area many"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon class="fl" points="${X(0)},100 ${pts} ${X(l.length-1)},100"/><polyline class="ln1" vector-effect="non-scaling-stroke" points="${pts}"/></svg>${l.map(([v,t,name,to],i)=>`<button type="button" class="${i===on?'on':''}"${to?` data-open="${to}"`:''} data-say="${name}: ${baht(v)}" aria-label="${name}: ${baht(v)}"><i style="bottom:${28+v/top*160}px"></i><span>${t}</span></button>`).join('')}</div>`};
const KEY='<p class="key"><span>Members</span><span>ClassPass</span></p>';
const hourName=i=>`${clock(i+7+':00')}`, weekName=i=>i===WEEKS.length-1?'This week':count(WEEKS.length-1-i,'week')+' ago';
const hourSay=()=>`${hourName(hour)}: ${HOURS[hour][0]+HOURS[hour][1]} people`, weekSay=()=>`${weekName(week)}: ${WEEKS[week][0]} and ${WEEKS[week][1]}`;
const lines=l=>`<div>${l.map(([a,b,to])=>`<div class="plain"><span>${a}</span><span>${to?N(to,b):b}</span></div>`).join('')}</div>`;
// Lists: [title, small text, right-hand text, flag it, to-do id that clears it, what it opens if not its own place in the list]
const late=n=>n<0?`${count(-n,'day')} late`:n===0?'Today':n===1?'Tomorrow':date(n), inDays=n=>n<60?`${n} days`:`${Math.round(n/30)} months`;
const off=(f,k)=>f&&!(k&&done.has(k));
const list=(l,kind)=>`<ul class="rows">${l.map(([t,x,r,f,k,to],i)=>row(...(to||`${kind}:${i}`).split(':'),`<span><b>${t}</b>${x?`<small>${x}</small>`:''}</span><span class="right">${k&&done.has(k)?`<span class="tag ok">${TODOS.find(t=>t.id===k).did}</span>`:f?`<span class="tag flag">${r}</span>`:r}</span>${GO}`).replace('class="r','class="r ln')).join('')}</ul>`;
const flags=l=>l.filter(([,,,f,k])=>off(f,k)).length;
// Things to tick off. A row with a 1 starts ticked.
const ticked=(id,i,on)=>done.has(`${id}-${i}`)!==!!on;
const ticks=(id,l)=>`<ul class="rows ticks">${l.map(([t,x,on],i)=>{const y=ticked(id,i,on);return `<li class="${y?'done':''}"><button type="button" class="r" data-do="${id}-${i}" aria-pressed="${y}"><span class="tick"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7"/></svg></span><span><b>${t}</b><small>${x}</small></span></button></li>`}).join('')}</ul>`;
const left=(id,l)=>{const n=l.filter((x,i)=>!ticked(id,i,x[2])).length;return n?`${n} left`:'All done'};
const cell=(to,h)=>`<button type="button" class="cell" data-open="${to}" aria-haspopup="dialog">${h}</button>`, staffNo=n=>STAFF.findIndex(p=>p[0]===n);
const pct1=(v,top,c='')=>`<span class="bar"><i class="${c}" style="width:${Math.min(100,v/top*100)}%"></i></span>`;
const measure=(l,kind)=>`<ul class="hb">${l.map(([n,w,r,x,to],i)=>row(...(to||`${kind}:${i}`).split(':'),`<span><b>${n}</b>${x?`<small>${x}</small>`:''}</span>${pct1(w,100)}<span class="right">${r}</span>${GO}`)).join('')}</ul>`;

// Money worked out from pay, income and costs
const extras=p=>add(p[4],e=>e[1]), wage=p=>p[3]+extras(p), wages=add(STAFF,wage), income=add(STREAMS,s=>s.v);
const parts=PARTS.map(([n,from,cost])=>{const i=add(STREAMS.filter(s=>from.includes(s.name)),s=>s.v),w=add(STAFF.filter(p=>p[2]===n),wage);return {n,i,cost,w,left:i-cost-w}}).sort((a,b)=>b.left-a.left);
const shared=sum(RUNNING)+add(STAFF.filter(p=>p[2]==='Shared'),wage), profit=add(parts,p=>p.left)-shared;
let bank=BANK;const balance=CASHFLOW.map(([i,o])=>bank+=i-o), low=balance.indexOf(Math.min(...balance));
const toPay=add(BILLS,b=>b[2]), billsLeft=()=>toPay-(done.has('oil')?8300:0);
const months=n=>{const d=new Date;d.setDate(1);d.setMonth(d.getMonth()-5+n);return d.toLocaleDateString('en-GB',{month:'short'})};
const OWED=[...live.filter(p=>p.value>p.paid).map(p=>[p.name,STAGES[p.stage],baht(p.value-p.paid),0,'','project:'+p.id]),['ClassPass','Monthly payout, '+date(8),baht(cpay),0,'','stream:'+STREAMS.findIndex(s=>s.name==='ClassPass')]];
const owedAll=owed+cpay;
const dayOfMonth=n=>{const t=new Date,d=new Date(t.getFullYear(),t.getMonth()+(t.getDate()>n?1:0),n);return Math.round((d-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)};
const SHIFT={E:'Early',L:'Late',D:'Day',H:'Leave','-':'Off'}, dow=n=>{const d=new Date;d.setDate(d.getDate()+n);return d.toLocaleDateString('en-GB',{weekday:'short'})};
// Today's classes along the clock, one line for each room. The line stands at the time the figures were last updated.
const dayStrip=()=>{const at=t=>{const [h,m]=t.split(':');return (+h+m/60-7)/14*100},now=UPDATED.split(' ')[0];
  return `<div class="day">${[7,9,11,13,15,17,19].map(h=>`<span class="h" style="left:${at(h+':00')}%">${h%12||12} ${h<12?'am':'pm'}</span>`).join('')}${[...new Set(CLASSES.map(c=>c[2]))].map(r=>`<div class="lane">${CLASSES.map((c,i)=>[c,i]).filter(([c])=>c[2]===r).map(([c,i])=>{const n=c[4]+c[5],no=!c[3]&&!done.has('coach');return `<button type="button" class="${no?'none':at(c[0])<at(now)?'past':''}" style="left:calc(${at(c[0])}% + 1px);width:calc(${100/14}% - 2px);--h:${pct(n,c[6])}%" data-open="class:${i}" aria-haspopup="dialog" aria-label="${c[1]}, ${clock(c[0])}, ${n} of ${c[6]}${no?', no coach':''}">${n}/${c[6]}</button>`}).join('')}</div>`).join('')}<i class="nowline" style="left:${at(now)}%"></i></div>`};
// Coming up in the next 7 days, gathered from everything below: [days, what, detail, who it is for, what it opens]
const COMING=[...PROJECTS.map(p=>[p.d,p.next,p.name,'jasmine','project:'+p.id]),...SHIPMENTS.map((s,i)=>[s[2],s[0]+' arrives',s[1],'jasmine','ship:'+i]).slice(1),...AFTERCARE.map((s,i)=>[s[2],s[1],s[0],'jasmine','after:'+i]),
  ...UPKEEP.map((u,i)=>[u[2],u[0],u[1],'ron','upkeep:'+i]),...LEAVE.map((l,i)=>[l[2],l[0]+' is away',l[1],'ron','leave:'+i,l[3]]).filter(l=>l[5]==='Approved'),...CERTS.map((c,i)=>[c[2],c[1]+' runs out',c[0],'ron','cert:'+i]),
  ...BILLS.map((b,i)=>[b[3],b[0]+' bill',baht(b[2]),'kheng','bill:'+i]),...RENEWALS.map((r,i)=>[r[2],r[0]+' can renew',r[1],'kheng','renewal:'+i]),[PAYDAY,'Payday',baht(wages),'jasmine ron kheng','board:payroll']].filter(e=>e[0]>=0&&e[0]<8).sort((a,b)=>a[0]-b[0]);

// Connections: state is ok, part (one item is late) or down
const SYS=Object.keys(SOURCES), opened=new Set, fresh=new Set;
const down=k=>FEEDS[k].stop&&!done.has(FEEDS[k].stop), stale=(k,it)=>down(k)?'Waiting':it[4]||'';
const state=k=>down(k)?'down':FEEDS[k].items.some(it=>it[4])?'part':'ok', rank=k=>FEEDS[k].stop?0:FEEDS[k].items.some(it=>it[4])?1:2;
const when=(k,it)=>it?.[3]?date(-it[3]):!down(k)&&(fresh.has(k)||FEEDS[k].stop)?'Just now':FEEDS[k].at;
const working=()=>SYS.filter(k=>!down(k)).length, pieces=k=>(k?[k]:SYS).flatMap(k=>FEEDS[k].items.map(it=>[k,it,stale(k,it)]));
const plainName=id=>({profit:'Profit',streams:'All income',compare:'Month by month'})[id]||BLOCKS[id]()[0].replace(/<[^>]*>/g,'');
// Some cards take their figures from other cards
const covers=id=>id==='mygoals'?GOALS.filter(g=>g[0]===me).flatMap(g=>MEASURES[g[1]]()[3]):id==='report'?['streams','profit','running','payroll','bills','owed','cash']:[id];
const uses=id=>id==='todo'||id==='morning'?mine().map(t=>t.s):id==='alerts'?alertsFor(me).map(x=>TODOS.find(t=>t.id===x[3])?.s||'books'):id==='week'?['orders','log','books','rota','docs','app','pay']:SYS.filter(k=>FEEDS[k].items.some(it=>it[1].some(x=>covers(id).includes(x))));
// A line on any card whose figures are old, so an old number never passes for a new one
const oldNote=id=>[...new Map(pieces().filter(([,it,x])=>x&&it[1].some(b=>covers(id).includes(b))).map(x=>[x[0],x])).values()].map(([k,it])=>`<button type="button" class="old" data-link="${k}"><i class="lamp part"></i><span>${down(k)?SOURCES[k][0]+' figures are':it[0]+' is'} from ${when(k,it).replace('Yest','yest')}</span>${GO}</button>`).join('');

// Goals: [name, value now, how to write it, the blocks the figure comes from]
const stream=n=>STREAMS.find(s=>s.name===n).v, money=n=>n>=1e6?short(n):baht(n), whole=n=>Math.round(n).toLocaleString('en-US');
const MEASURES={
  income:()=>['Income',income,money,['streams'],'num:income'], profit:()=>['Profit',profit,money,['profit'],'num:profit'],
  projects:()=>['Paid for gym projects',stream('Gym projects'),money,['projects'],'stream:0'], equipment:()=>['Equipment sales',stream('Equipment sales'),money,['equipment']], everywear:()=>['EveryWear sales',stream('EveryWear'),money,['everywear']],
  checkins:()=>['Check-ins this week',WEEKS.at(-1)[0]+WEEKS.at(-1)[1],whole,['visits'],'visitweek:'+(WEEKS.length-1)], full:()=>['How full classes are',add(FILL.flatMap(f=>f[1]),x=>x)/FILL.flatMap(f=>f[1]).length,n=>Math.round(n)+'%',['fill']], upkeep:()=>['Maintenance jobs on time',UPKEEP.filter(u=>u[2]>=0).length,whole,['upkeep']],
  members:()=>['Members',members,whole,['plans'],'num:members'], spa:()=>['Spa sales',stream('Spa'),money,['treatments']], trials:()=>['Trials that join',pct(TRIALS[2][1],TRIALS[0][1]),n=>n+'%',['trials'],'trial:2']
};
const goalRows=who=>`<ul class="hb goals">${GOALS.map((g,i)=>[...g,i]).filter(g=>g[0]===who).map(([,m,goal,i])=>{const [n,v,f]=MEASURES[m]();return row('goal',i,`<b>${n}</b>${pct1(v,goal)}<span class="right"><b>${f(v)}</b> of ${f(goal)}</span>${GO}`)}).join('')}</ul>`;
const twoBars=(now,was,top)=>`<span class="duo"><i style="width:${now/top*100}%"></i><i style="width:${was/top*100}%"></i></span>`;
// The morning message, as it would have gone out at 7 am: ticking things off later does not change it
const MORNING={
  jasmine:()=>[`${live.length} gyms being built, ${short(owed)} still to collect.`,...COMING.filter(e=>e[0]<2&&e[3]==='jasmine').map(e=>`${late(e[0])}: ${e[1]}, ${e[2]}.`)],
  ron:()=>[`${CLASSES.length} classes today, ${booked} of ${places} places booked.`,`${inAll} check-ins yesterday.`,...UPKEEP.filter(u=>u[2]===0).map(u=>`Due today: ${u[0]}.`)],
  kheng:()=>[`Till yesterday: ${baht(sum(TILL))}, and the cash matched.`,`Spa today: ${SPADAY.filter(s=>s[2]).length} of ${SPADAY.length} slots booked.`,`${members} members.`]
};
const message=()=>{const l=mine();return `<div class="chat"><p class="from">Training Ground dashboard, 7:00 am</p><div class="bubble"><p><b>Good morning ${V().name}</b></p>${MORNING[me]().map(x=>`<p>${x}</p>`).join('')}<p>Cash in the bank: ${baht(BANK)}.</p><p><b>${l.length} things need you today</b></p><ul>${l.slice(0,3).map(t=>`<li>${t.t}</li>`).join('')}<li>and ${l.length-3} more</li></ul></div></div>`};
const alertsFor=who=>ALERTS.map((x,i)=>[i,...x]).filter(x=>x[2].includes(who)), alertOn=(i,on)=>done.has('alert-'+i)!==!!on;

// What the accountant gets: the same figures as the screens, as tables
function report(){
  const day=n=>{const x=new Date;x.setDate(x.getDate()+n);return x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}, iso=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const olds=SYS.filter(down).map(k=>`${SOURCES[k][0]} figures are from ${FEEDS[k].at.replace('Yest','yest')}.`);
  return {file:`training-ground-SAMPLE-${iso}`,title:'Training Ground, for the accountant',lines:[`Made on ${day(0)}. The last 30 days start on ${day(-30)}. Amounts in baht.`,'A concept by ryrydev. Every figure, customer and member of staff is made up.','Pay for Jasmine, Ron and Kheng is not included.',...olds],sheets:[
    {name:'Income',cols:['Income','Last 30 days','30 days before'],rows:STREAMS.map(s=>[s.name,s.v,BEFORE[s.name]]),total:[1,2]},
    {name:'Profit',cols:['Part of the business','Income','Direct costs','Pay','Left'],rows:[...parts.map(p=>[p.n,p.i,p.cost,p.w,p.left]),['Shared costs',0,sum(RUNNING),shared-sum(RUNNING),-shared]],total:[1,2,3,4]},
    {name:'Shared costs',cols:['Cost','Last 30 days'],rows:RUNNING,total:[1]},
    {name:'Pay',cols:['Staff','Job','Base pay','Extras','Total before tax'],rows:STAFF.map(p=>[p[0],p[1],p[3],extras(p),wage(p)]),total:[2,3,4]},
    {name:'Bills to pay',cols:['Supplier','For','Due','Amount'],rows:BILLS.filter(b=>!(b[4]&&done.has(b[4]))).map(b=>[b[0],b[1],day(b[3]),b[2]]),total:[3]},
    {name:'Money to come in',cols:['From','Stage','Amount'],rows:[...live.filter(p=>p.value>p.paid).map(p=>[p.name,STAGES[p.stage],p.value-p.paid]),['ClassPass','Monthly payout',cpay]],total:[2]},
    {name:'Cash ahead',cols:['Week ending','Money in','Money out','In the bank'],rows:CASHFLOW.map(([i,o],n)=>[day(n*7+7),i,o,balance[n]]),total:[1,2]}
  ]};
}

const BLOCKS={
  goals:()=>['Goals','Now, and the goal',[['all','The business'],...Object.entries(PEOPLE).map(([k,p])=>[k,p.name])].map(([k,n])=>`<h3 class="g">${n}</h3>${goalRows(k)}`).join('')],
  mygoals:()=>['Your goals','Now, and the goal',goalRows(me)],
  compare:()=>{const top=Math.max(...STREAMS.map(s=>Math.max(s.v,BEFORE[s.name]))),was=add(STREAMS,s=>BEFORE[s.name]);return ['This month and last','Last 30 days, and the 30 before',`<div class="pay first"><div><div class="num">${N('num:income',short(income))}</div><p>Income. ${N('num:income',`${change(income,was)} from ${short(was)}`)}</p></div><div><div class="num">${N('num:profit',short(profit))}</div><p>Profit. ${N('num:profit',`${change(profit,BEFORE.Profit)} from ${short(BEFORE.Profit)}`)}</p></div></div><p class="key two-k"><span>This month</span><span>Last month</span></p><ul class="hb">${STREAMS.map((s,i)=>row('stream',i,`<span><b>${s.name}</b></span>${twoBars(s.v,BEFORE[s.name],top)}<span class="right">${s.v<BEFORE[s.name]?`<span class="tag flag">${change(s.v,BEFORE[s.name])}</span>`:change(s.v,BEFORE[s.name])}</span>${GO}`)).join('')}</ul>`]},
  morning:()=>['Morning summary','Every day at 7:00 am, by LINE',`${message()}<p class="foot">Sample message for ${V().name}. Nothing is sent. Jasmine, Ron and Kheng would each get their own.</p>`],
  alerts:()=>{const l=alertsFor(me),n=l.filter(([i,,,,,on])=>alertOn(i,on)).length;return ['Alerts',`${n} of ${l.length} on`,`<ul class="rows sw">${l.map(([i,t,,todo,at,on])=>{const y=alertOn(i,on),T=TODOS.find(x=>x.id===todo);return `<li><button type="button" class="r" role="switch" data-do="alert-${i}" aria-checked="${y}"><span><b>${t}</b><small>${!y?'Off':T?`Last one ${at}: ${T.t}`:`Lowest point ahead is ${baht(balance[low])}`}</small></span><i class="sw-i"></i></button></li>`}).join('')}</ul><p class="foot">Alerts for ${V().name}, sent by LINE as soon as it happens. Sample only, nothing is sent.</p>`]},
  report:()=>['For the accountant','Last 30 days',`<p>Income, profit, costs, pay, bills, money to come in and cash, in one file.</p><div class="dl"><button type="button" class="do" data-save="xlsx">Download Excel</button><button type="button" class="do un" data-save="pdf">Download PDF</button></div><p class="foot">Real files, made from the sample figures and marked as a sample on every page.</p>`],
  kpis:()=>null,
  index:()=>['Everything you keep track of','',Object.entries(INDEX).map(([g,ids])=>`<h3 class="g">${g}</h3><ul class="rows ix">${ids.map(id=>{const [h,x,,f]=BLOCKS[id]();return row('board',id,`<b>${h.replace(/<[^>]*>/g,'')}</b><span class="right">${f?`<span class="tag flag">${f}</span>`:x.startsWith('<p')?'':x.replace(/<[^>]*>/g,'')}</span>${GO}`)}).join('')}</ul>`).join('')+`<h3 class="g">Connections</h3><ul class="rows ix"><li><button type="button" class="r" data-link=""><b>Business systems</b><span class="right">${working()<SYS.length?`<span class="tag flag">${SYS.length-working()} to fix</span>`:'All working'}</span>${GO}</button></li></ul>`],
  week:()=>{const l=COMING.filter(e=>e[3].includes(me));return ['Next 7 days',count(l.length,'date'),list(l.map(e=>[e[1],e[2],late(e[0]),0,'',e[4]]))]},

  profit:()=>['Profit by part of the business','Last 30 days',`<div class="big"><span class="num">${N('num:profit',baht(profit))}</span><p>left from ${N('num:income',baht(income))} of income</p></div><ul class="hb">${parts.map((p,i)=>row('part',i,`<span><b>${p.n}</b><small>${pct(p.left,p.i)}% kept</small></span>${pct1(Math.max(0,p.left),parts[0].left)}<span class="right"><b>${baht(p.left)}</b></span>${GO}`)).join('')}</ul>${lines([['Shared costs and front desk pay','−'+baht(shared),'num:shared'],['Left over',baht(profit),'num:profit']])}<p class="foot">Each part includes its own pay. Rent and power are in shared costs. Nothing is included for the three of you.</p>`],
  cash:()=>['Cash in the bank',N('num:bank',`${baht(BANK)} today`),areaChart(balance.map((b,i)=>[b,date(i*7+7).replace(/^\w+,? /,''),date(i*7+7),'cash:'+i]),low)+`<p class="foot"><button type="button" class="n say" data-open="cash:${low}">Lowest point: ${baht(balance[low])} on ${date(low*7+7)}</button></p>`],
  bills:()=>{const l=BILLS.map(([n,x,v,d,k])=>[n,x+', '+baht(v),late(d),d<0,k]);return ['Bills to pay',baht(billsLeft()),list(l,'bill'),flags(l)?`${flags(l)} late`:'']},
  owed:()=>{const l=OWED.map(o=>o[0].startsWith('Condo gym, Thong')?[o[0],o[2],'Deposit late',1,'condo',o[5]]:o);return ['Money to come in',baht(owedAll),list(l),flags(l)?`${flags(l)} late`:'']},
  payroll:()=>['Payroll',`${baht(wages)}, paid ${date(PAYDAY)}`,`<ul class="rows pr">${STAFF.map((p,i)=>row('person',i,`<span><b>${p[0]}</b><small>${p[1]}</small></span><span class="right"><b>${baht(wage(p))}</b><small>${extras(p)?baht(extras(p))+' extra':'No extras'}</small></span>${GO}`)).join('')}</ul><p class="foot">Jasmine, Ron and Kheng are not in this list.</p>`],
  tax:()=>['Tax dates','',list(TAXES.map(([n,d])=>[n,'Every month',late(dayOfMonth(d))]),'tax')+'<p class="foot">Check these with your accountant.</p>'],
  running:()=>['Running costs',baht(sum(RUNNING)),`<ul class="hb">${bars(RUNNING,'cost')}</ul>`],
  till:()=>['Till yesterday',baht(sum(TILL)),`<ul class="hb">${bars(TILL,'till')}</ul>`+list([['Cash counted','Matches the till','<span class="tag ok">Correct</span>',0,'','num:cash']])],

  shifts:()=>['Shifts, next 7 days',count(STAFF.length,'person','people'),`<table class="grid"><thead><tr><th scope="col">Staff</th>${[0,1,2,3,4,5,6].map(d=>`<th scope="col">${dow(d)}</th>`).join('')}</tr></thead><tbody>${STAFF.map((p,i)=>`<tr><th scope="row">${N('person:'+i,p[0])}</th>${[...p[6]].map(c=>`<td class="s${c==='-'?'o':c}"><span title="${SHIFT[c]}">${c==='-'?'':c}</span></td>`).join('')}</tr>`).join('')}</tbody></table><p class="foot">E early, D day, L late, H leave.${done.has('coach')?'':' <button type="button" class="tag flag" data-open="class:4">5:30 pm today has no coach</button>'}</p>`,done.has('coach')?'':'1 gap'],
  coaches:()=>['Coaches this week',count(add(COACHES,c=>c[2]),'class','classes'),measure(COACHES.map(c=>[c[0],c[3],c[3]+'% full',`${c[2]} classes, ${c[1]}`,'person:'+staffNo(c[0])]))],
  therapists:()=>['Therapists',baht(add(THERAPISTS,t=>t[3]))+' commission',measure(THERAPISTS.map(t=>[t[0],t[1],t[1]+'% booked',`${baht(t[2])} sold, ${baht(t[3])} commission`,'person:'+staffNo(t[0])]))],
  leave:()=>{const n=LEAVE.filter((l,i)=>l[3]==='Asked'&&!done.has('leave-'+i)).length;return ['Leave',n?`${n} to answer`:'All answered',`<ul class="rows">${LEAVE.map((l,i)=>`<li class="line"><button type="button" class="r ln" data-open="leave:${i}"><span><b>${l[0]}</b><small>${l[1]}, ${date(l[2])}</small></span></button>${l[3]==='Asked'?`<button type="button" class="mini${done.has('leave-'+i)?' un':''}" data-do="leave-${i}">${done.has('leave-'+i)?'Approved, undo':'Approve'}</button>`:`<span class="right">${l[3]}</span>`}</li>`).join('')}</ul>`]},
  certs:()=>{const l=CERTS.map(([n,x,d])=>[x,n,inDays(d),d<30]);return ['Certificates and permits','Time left',list(l,'cert'),flags(l)?`${flags(l)} soon`:'']},

  fill:()=>['How full classes are','Average, last 4 weeks',`<table class="grid heat"><thead><tr><th scope="col">Time</th>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${FILL.map(([n,v],r)=>`<tr><th scope="row">${n}</th>${v.map((x,c)=>`<td style="--h:${Math.round(x*.72)}%">${cell(`full:${r}-${c}`,`<span>${x}</span>`)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="foot">Percent of places taken.</p>`],
  opening:()=>['Open and close',left('open',OPENING),ticks('open',OPENING)],
  upkeep:()=>{const l=UPKEEP.map(([n,x,d,k])=>[n,x,late(d),d<0,k]);return ['Maintenance plan',`${UPKEEP.filter(u=>u[2]===0).length} due today`,list(l,'upkeep'),flags(l)?`${flags(l)} late`:'']},
  cleaning:()=>['Cleaning today',left('clean',CLEANING),ticks('clean',CLEANING)],
  power:()=>['Electricity',baht(POWER[POWER.length-1][1])+' this month',`<ul class="hb">${bars(POWER,'power')}</ul>`],
  safety:()=>{const l=SAFETY.map(([n,x,d,s])=>[n,`${x}, ${date(d)}`,s,s==='Open']);return ['Safety log','',list(l,'safety'),flags(l)?`${flags(l)} open`:'']},

  growth:()=>{const j=add(GROWTH,g=>g[1]),q=add(GROWTH,g=>g[2]);return ['Joined and left',`${j-q} more in 5 months`,`<table class="grid nums"><thead><tr><th scope="col">Month</th><th scope="col">Joined</th><th scope="col">Left</th><th scope="col">Change</th></tr></thead><tbody>${GROWTH.map(([m,a,b],i)=>`<tr><th scope="row">${N('growth:'+i,m)}</th>${[a,b,`<b>+${a-b}</b>`].map(x=>`<td>${cell('growth:'+i,x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`]},
  trials:()=>['Trials this month',`${pct(TRIALS[2][1],TRIALS[0][1])}% joined`,measure(TRIALS.map(([n,v])=>[n,v/TRIALS[0][1]*100,v]),'trial')],
  renewals:()=>['Renewals coming up',count(RENEWALS.length,'member'),list(RENEWALS.map(([n,x,d])=>[n,x,date(d)]),'renewal')],
  pt:()=>{const l=PT.map(([n,x,k])=>[n,x,`${k} left`,k<3]);return ['Personal training packs','Sessions left',list(l,'pt'),`${flags(l)} low`]},
  requests:()=>['What people ask about',`${sum(REQUESTS)} messages this week`,measure(REQUESTS.map(([n,v])=>[n,v/REQUESTS[0][1]*100,v]),'request')],
  ads:()=>['Ads',baht(sum(ADS))+' this month',list(ADS.map(([n,v,t])=>[n,`${baht(v)}, ${t} trials`,`${baht(v/t)} a trial`]),'ad')],
  treatments:()=>['Spa sales',baht(sum(SPA))+' in 30 days',`<ul class="hb">${bars(SPA,'treatment')}</ul>`],
  supplies:()=>{const l=SUPPLIES.map(([n,h,w])=>[n,`Keep ${w}`,`${h} left`,h<w]);return ['Spa supplies','',list(l,'supply'),flags(l)?`${flags(l)} low`:'']},

  budgets:()=>['Budget and actual cost','Spent so far',`<ul class="hb">${live.map(p=>{const [b,s,f]=BUDGETS[p.id],o=f>b;return row('project',p.id,`<span><b>${p.name}</b><small>Budget ${baht(b)}</small></span>${pct1(s,b)}<span class="right"><b>${pct(s,b)}%</b><small>${o?`<span class="tag flag">${pct(f-b,b)}% over</span>`:'On budget'}</small></span>`)}).join('')}</ul>`,'1 over'],
  quotes:()=>['Quotes and enquiries',short(sum(QUOTES)),list(QUOTES.map(([n,v,x])=>[n,x,short(v)]),'quote')],
  shipments:()=>['Shipments',count(SHIPMENTS.length,'on the way','on the way'),list(SHIPMENTS.map((s,i)=>[...s,i]).sort((a,b)=>a[2]-b[2]).map(([n,x,d,i])=>[n,x,late(d),0,'','ship:'+i]))],
  installs:()=>['Install crews',count(INSTALLS.length,'job')+' booked',list(INSTALLS.map(([n,x,d])=>[n,x,late(d)]),'install')],
  aftercare:()=>['Service and warranty',count(AFTERCARE.length,'visit'),list(AFTERCARE.map(([n,x,d])=>[n,x,late(d)]),'after')],
  eqstock:()=>{const l=EQSTOCK.map(([n,h,w])=>[n,`${h} in stock, ${w} sold a week`,`${(h/w).toFixed(1)} weeks`,h/w<2]);return ['Equipment in stock','Time left at this pace',list(l,'stock'),flags(l)?`${flags(l)} low`:'']},
  sizes:()=>{const n=done.has('mint')?0:SIZES.reduce((t,s)=>t+s[1].filter(v=>v<6).length,0);return ['EveryWear sizes','Pieces left',`<table class="grid nums"><thead><tr><th scope="col">Item</th>${['S','M','L','XL'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${SIZES.map(([n,v],r)=>`<tr><th scope="row">${n}</th>${v.map((x,c)=>`<td>${cell(`size:${r}-${c}`,x<6?`<span class="tag ${done.has('mint')?'':'flag'}">${x}</span>`:x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${done.has('mint')?'<p class="foot">Low sizes reordered.</p>':''}`,n?`${n} low`:'']},
  purchase:()=>['Orders to suppliers',baht(add(PURCHASE,p=>p[2])),list(PURCHASE.map(([n,x,v,d])=>[n,`${x}, ${baht(v)}`,date(d)]),'order')],
  papers:()=>{const l=PAPERS.map(([n,x,d])=>[n,x,inDays(d),d<30]);return ['Licences, insurance and contracts','Time left',list(l,'paper'),flags(l)?`${flags(l)} soon`:'']},

  todo:()=>{const l=mine(),n=l.filter(t=>!done.has(t.id)).length;return ['Needs you today',n?`${n} to do`:'All done',`<ul class="rows todo">${l.map(t=>`<li class="${done.has(t.id)?'done':''}"><button type="button" class="r${at('todo',t.id)}" data-open="todo:${t.id}" aria-haspopup="dialog"><span class="box"></span><span><b>${t.t}</b><small>${done.has(t.id)?t.did:t.x}</small></span>${GO}</button><button type="button" class="mini quick${done.has(t.id)?' un':''}" data-do="${t.id}">${done.has(t.id)?'Undo':t.btn}</button></li>`).join('')}</ul>`]},
  projects:()=>['Gym projects',short(add(PROJECTS,p=>p.value))+' in all',`<ul class="rows proj">${PROJECTS.map(p=>row('project',p.id,`<span><b>${p.name}</b><small>${p.next}, ${date(p.d)}</small></span><span><span class="steps">${STAGES.map((s,i)=>`<i class="${i<p.stage?'on':i===p.stage?'now':''}"></i>`).join('')}</span>${flagged(p)?`<span class="tag flag">${p.flag}</span>`:`<small>${STAGES[p.stage]}</small>`}</span><span class="right"><b>${short(p.value)}</b><small>${pct(p.paid,p.value)}% paid</small></span>`)).join('')}</ul>`],
  equipment:()=>[`<span class="ew">${EW}Equipment sales</span>`,`${baht(sum(EQUIPMENT))} in 30 days`,`<ul class="hb">${bars(EQUIPMENT,'gear')}</ul>`],
  everywear:()=>[`<span class="ew">${EW}EveryWear</span>`,`${baht(sum(EVERYWEAR))} in 30 days`,`<ul class="hb">${bars(EVERYWEAR,'wear')}</ul>`],
  classes:()=>['Classes today',KEY,`${dayStrip()}<ul class="rows class">${CLASSES.map((c,i)=>{const n=c[4]+c[5];return row('class',i,`<span class="time">${c[0]}</span><span><b>${c[1]}</b><small>${c[2]}${c[3]?', '+c[3]:''}</small></span><span class="fill"><span class="bar"><i class="m" style="width:${c[4]/c[6]*100}%"></i><i class="c" style="width:${c[5]/c[6]*100}%"></i></span></span><span class="right">${c[3]||done.has('coach')?`<b>${n} of ${c[6]}</b>${c[7]?`<small>${c[7]} waiting</small>`:''}`:'<span class="tag flag">No coach</span>'}</span>`)}).join('')}</ul>`],
  hours:()=>['Busy hours yesterday',`<button type="button" class="n say" data-open="hour:${hour}">${hourSay()}</button>`,columns(HOURS,hour,'hour','hour',hourName,i=>(i+6)%12+1)+KEY.replace('key"','key" style="margin-top:12px"')],
  repairs:()=>['Broken equipment',done.has('rower')?'Repair requested':`${REPAIRS.filter(r=>r[2]==='Out of use').length} out of use`,`<ul class="rows">${REPAIRS.map((r,i)=>row('repair',i,`<span><b>${r[0]}</b><small>${r[1]}</small></span><span class="right">${done.has('rower')&&r[2]==='Out of use'?'Repair requested':r[2]}</span>${GO}`).replace('class="r','class="r ln')).join('')}</ul>`],
  visits:()=>['Visits, week by week',`<button type="button" class="n say" data-open="visitweek:${week}">${weekSay()}</button>`,columns(WEEKS,week,'week','visitweek',weekName,i=>i===WEEKS.length-1?'Now':date((i-WEEKS.length+1)*7).replace(/^\w+,? /,''))+KEY.replace('key"','key" style="margin-top:12px"')+`<div class="pay"><div><div class="num">${N('num:permember',baht(plan/VISITS.members))}</div><p>earned each time a member visits</p></div><div><div class="num">${N('num:percp',baht(VISITS.payout))}</div><p>earned each time a ClassPass guest visits</p></div></div>`],
  plans:()=>['Memberships',`${members} members`,`<ul class="hb">${bars([...PLANS.map(p=>[`${p[0]}, ${p[1]}`,p[1]*p[2]]),...DROPINS.map(p=>[`${p[0]}, ${p[1]}`,p[1]*p[2]])],'plan')}</ul>`],
  spa:()=>['Spa today',baht(add(SPADAY.filter(s=>s[2]),s=>s[3]))+' booked',`<ul class="rows spa">${SPADAY.map((s,i)=>row('slot',i,`<span class="time">${s[0]}</span><b>${s[1]}</b><span class="right">${s[2]||(done.has('spagap')?'<span class="tag">Offered</span>':'<span class="tag flag">Free</span>')}</span>${GO}`)).join('')}</ul>`],
  streams:()=>['The whole business, last 30 days',baht(add(STREAMS,s=>s.v)),`<ul class="hb">${bars(STREAMS.map(s=>[s.name,s.v]),'stream')}</ul>`],
  linksum:()=>{const p=pieces(), n=SYS.find(k=>!got.has(k));return ['Is everything working?','',`<div class="lk"><div class="big"><span class="num">${N('num:systems',`${working()} of ${SYS.length}`)}</span><p>systems connected</p></div><div class="big"><span class="num">${N('num:pieces',`${p.filter(x=>!x[2]).length} of ${p.length}`)}</span><p>pieces of information up to date</p></div><button type="button" class="do" data-check>${n?'Checking '+SOURCES[n][0]:'Update now'}</button></div><div class="strip" aria-hidden="true">${SYS.map(k=>`<i class="${got.has(k)?state(k):'wait'}"></i>`).join('')}</div><p class="foot">Sample page. Nothing is connected yet, and these systems are our guess at what you use.</p>`]},
  links:()=>['Your systems',`<p><button type="button" class="txt" data-sys="*">${opened.size===SYS.length?'Close all':'Open all'}</button></p>`,`<ul class="rows links">${[...SYS].sort((a,b)=>rank(a)-rank(b)).map(k=>{
    const F=FEEDS[k],o=opened.has(k),s=got.has(k)?state(k):'wait',t=TODOS.find(t=>t.to?.[0]==='link'&&t.to[1]===k),l=pieces(k).filter(x=>x[2]).length;
    return `<li><button type="button" class="r" data-sys="${k}" aria-expanded="${o}"><i class="lamp ${s}"></i><span><b>${SOURCES[k][0]}</b><small>${SOURCES[k][1]}</small></span><span class="right">${s==='wait'?'<b>Checking</b>':s==='down'?'<span class="tag flag">Sign in needed</span>':s==='part'?`<span class="tag flag">${l} item late</span>`:'<b class="good">Working</b>'}<small>${s==='wait'?'&nbsp;':when(k)}</small></span>${GO}</button>${o?`<div class="feed">${t?act(t):''}<p>${F.every}, ${F.items.length===1?'1 piece':F.items.length+' pieces'} of information</p><ul>${F.items.map(it=>{const x=stale(k,it);return `<li><span><b>${it[0]}</b><small>${it[2]?it[2]+'. ':''}Used in ${it[1].map(id=>`<button type="button" class="txt" data-open="board:${id}" aria-haspopup="dialog">${plainName(id)}</button>`).join(', ')}</small></span><span class="right">${x?`<span class="tag flag">${x}</span>`:'<span class="good">Up to date</span>'}<small>${when(k,it)}</small></span></li>`}).join('')}</ul></div>`:''}</li>`}).join('')}</ul>`]
};
const loading=s=>s.length&&![...new Set(s)].every(x=>got.has(x))?' load':'';
function block(id){
  if(id==='kpis')return `<dl class="card" id="kpis">${KPIS[me]().map(([n,v,x,s,to],i)=>`<div class="${loading([s])}"><dt>${n}</dt><dd class="num"><button type="button" class="kn" data-open="${to}" aria-haspopup="dialog" aria-label="${n}: ${v}">${v}</button>${GO}</dd><dd><small${/^Up /.test(x)?' class="up"':''}>${x}</small></dd><dd aria-hidden="true">${MICRO[me]()[i]}</dd></div>`).join('')}</dl>`;
  if(id==='brief')return `<ul class="card rows ix" id="b-brief">${[['morning','Morning summary','7:00 am'],['alerts','Alerts',BLOCKS.alerts()[1]]].map(([k,n,x])=>row('board',k,`<b>${n}</b><span class="right">${x}</span>${GO}`)).join('')}</ul>`;
  const [h,x,html]=BLOCKS[id]();
  return `<section class="card${loading(uses(id))}" id="b-${id}"><header><h2>${h}</h2>${!x?'':x.startsWith('<p')?x:`<p>${/^[^<]*฿|^\d/.test(x)&&KINDS.board.ids().includes(id)?N('board:'+id,x):x}</p>`}</header>${html}${oldNote(id)}</section>`;
}
// The way in from Today
const linkBar=()=>{const n=SYS.length-working(),l=pieces().filter(x=>x[2]&&!down(x[0])).length;return `<button type="button" class="card linkbar" data-link=""><i class="lamp ${n?'down':l?'part':'ok'}"></i><span><b>${n?`${working()} of ${SYS.length} systems connected`:`All ${SYS.length} systems connected`}</b><small>${n?SYS.filter(down).map(k=>SOURCES[k][0]).join(', ')+' needs signing in again':l?count(l,'item')+' late':'Everything is up to date'}</small></span>${GO}</button>`};
const ICON={link:'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',today:'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',build:'M4 20V8l8-4 8 4v12M9 20v-7h6v7',shop:'M5 8h14l1 12H4zM9 8a3 3 0 016 0',money:'M5 20v-7M12 20V5M19 20V10',all:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',class:'M4 9v6M7 6v12M7 12h10M17 6v12M20 9v6',floor:'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2',members:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6',spa:'M12 20c-5 0-8-3-8-7 3 0 5 1 8 4 3-3 5-4 8-4 0 4-3 7-8 7zM12 15c-3-3-3-7 0-11 3 4 3 8 0 11z'};
function paint(){
  const v=V(), n=mine().filter(t=>!done.has(t.id)).length, [name,,main,side]=v.tabs[tab];
  document.documentElement.style.setProperty('--a1',v.accent[0]);document.documentElement.style.setProperty('--a2',v.accent[1]);
  document.body.toggleAttribute('data-first',tab===0);
  $('who').innerHTML=Object.entries(PEOPLE).map(([k,p])=>`<button type="button" role="tab" data-who="${k}" aria-selected="${k===me}" tabindex="${k===me?0:-1}">${p.name}</button>`).join('');
  $('hero').hidden=!!tab;$('date').hidden=!!tab;$('name').hidden=!tab;$('name').textContent=name;
  $('date').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  $('h1').textContent=n?`${v.name}, ${count(n,'thing needs','things need')} you today`:`${v.name}, you’re done for today`;
  $('sub').innerHTML=SUB[me]();
  const f=document.activeElement?.closest('#cols')&&['sys','check'].find(k=>k in document.activeElement.dataset), at=f&&`[data-${f}="${document.activeElement.dataset[f]}"]`;
  $('cols').innerHTML=(tab?'':block('kpis')+linkBar())+`<div class="main${side.length?'':' full'}">${main.map(block).join('')}</div>${side.length?`<div class="side">${side.map(block).join('')}</div>`:''}`;
  $('nav').innerHTML=v.tabs.map(([l,i],k)=>`<button type="button" data-tab="${k}"${k===tab?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg>${l}${!k&&n?`<em>${n}</em>`:''}</button>`).join('');
  const l=mine(), t=l.find(t=>!done.has(t.id)), bad=SYS.length-working();
  $('next').innerHTML=t?`<div><small>${n===l.length?'Start with this':`${l.length-n} of ${l.length} done, next up`}</small><b>${t.t}</b><small>${t.x}</small></div><div class="btns"><button type="button" class="go1" data-do="${t.id}">${t.btn}</button><button type="button" data-open="todo:${t.id}" aria-haspopup="dialog">Details</button></div>`:`<div><b>All ${l.length} done</b><small>Nothing else is waiting for you today.</small></div>`;
  wall((l.length-n)/l.length);
  $('links-foot').innerHTML=`<i class="lamp ${bad?'down':'ok'}"></i><span><b>${working()} of ${SYS.length} connected</b><small>${bad?SYS.filter(down).map(k=>SOURCES[k][0]).join(', ')+' needs signing in':'Every system is sending'}</small></span>`;
  if(at)$('cols').querySelector(at)?.focus({preventScroll:true});
  status();
}
function status(){
  const l=Object.keys(SOURCES), next=l.find(k=>!got.has(k)); $('sync').style.setProperty('--in',got.size/l.length*100+'%'); document.body.classList.toggle('busy',!!next);
  $('syncs').textContent=next?SOURCES[next][0]:fresh.size?'Updated just now':'Updated '+UPDATED;
}
async function sync(){
  const id=++run; close(); got=new Set; paint();
  for(const k of Object.keys(SOURCES)){await wait(still?0:380);if(id!==run)return;got.add(k);if(!down(k))fresh.add(k);paint()}
}

/* ---------- details ---------- */
const title=(h,x)=>`<div><h2 id="p-h" tabindex="-1">${h}</h2><p class="lead">${x}</p></div>`;
// Which systems a card's figures come from (or the systems themselves), and when each last sent
const sources=id=>`<div><h3>Where it came from</h3><ul>${[...new Set(Array.isArray(id)?id:uses(id))].map(k=>`<li class="plain"><span>${SOURCES[k][0]}</span><span>${down(k)?'<span class="tag flag">Sign in needed</span>':when(k)}</span></li>`).join('')}</ul></div>`;
const act=(t,here)=>{const d=done.has(t.id);return `<div class="act">${d?`<span class="tag ok">${t.did}</span>`:here?'':`<b>${t.t}</b>`}<button type="button" class="do${d?' un':''}" data-do="${t.id}">${d?'Undo':t.btn}</button><p>Sample only, nothing is sent.</p></div>`};
const linked=(k,i)=>{const t=TODOS.find(t=>t.to&&t.to[0]===k&&String(t.to[1])===String(i));return t?act(t):''};
const KINDS={
  board:{name:'All',ids:()=>Object.values(INDEX).flat(),html:id=>{const [h,x,html]=BLOCKS[id]();return title(h,x.startsWith('<p')?'':x)+(x.startsWith('<p')?x:'')+`<div class="inb">${html}${oldNote(id)}</div>`+(['report','morning','alerts'].includes(id)?'':sources(id))}},
  person:{name:'Staff',ids:()=>STAFF.map((p,i)=>i),html:i=>{const p=STAFF[i],c=CERTS.filter(c=>c[0]===p[0]),w=[...p[6]].filter(x=>!'-H'.includes(x)).length;return title(p[0],`${p[1]}, sample staff`)+`<div><h3>This month</h3>${lines([['Base pay',baht(p[3])],...p[4].map(([a,b])=>[a,baht(b)]),['Total before tax',baht(wage(p))]])}</div><div><h3>Work</h3>${lines([['Shifts in the next 7 days',w],['Leave days left',p[5]],...c.map(c=>[c[1]+' runs out',date(c[2]),'cert:'+CERTS.indexOf(c)]),...COACHES.filter(c=>c[0]===p[0]).flatMap(c=>[['Classes this week',c[2]],['Teaches',c[1]],['How full they are',c[3]+'%','board:coaches']]),...THERAPISTS.filter(t=>t[0]===p[0]).flatMap(t=>[['Hours booked',t[1]+'%'],['Sold in 30 days',baht(t[2]),'board:therapists']])])}</div>`+sources('payroll')}},
  todo:{name:'To do',ids:i=>(TODOS.find(t=>t.id===i).who===me?mine():TODOS).map(t=>t.id),html:i=>{const t=TODOS.find(t=>t.id===i);return title(t.t,t.x)+lines([...t.lines,['Found in',SOURCES[t.s][0]]])+act(t,1)+(t.to?.[0]==='link'?`<button type="button" class="do un" data-link="${t.to[1]}">See its connection</button>`:t.to?`<button type="button" class="do un" data-open="${t.to.join(':')}">${t.to[0]==='board'?'See '+BLOCKS[t.to[1]]()[0].toLowerCase().replace('everywear','EveryWear'):'Open the '+t.to[0]}</button>`:'')}},
  project:{name:'Project',ids:()=>PROJECTS.map(p=>p.id),html:i=>{const p=PROJECTS.find(p=>p.id===i);return title(p.name,`${p.next}, ${date(p.d)}`)+TODOS.filter(t=>t.to?.[0]==='project'&&t.to[1]===i).map(t=>act(t)).join('')
    +`<div><h3>Payments</h3><span class="bar" style="margin:8px 0 4px"><i style="width:${p.paid/p.value*100}%"></i></span>${lines([['Price',baht(p.value)],['Paid',baht(p.paid)],['Still to collect',baht(p.value-p.paid)]])}</div>`
    +`${BUDGETS[i]?`<div><h3>Cost</h3>${lines([['Budget',baht(BUDGETS[i][0])],['Spent',baht(BUDGETS[i][1])],['Likely total',baht(BUDGETS[i][2])],['Likely profit',baht(p.value-BUDGETS[i][2])]])}</div>`:''}<div><h3>Stage</h3><ul class="stage">${STAGES.map((s,k)=>`<li class="${k<p.stage?'on':k===p.stage?'now':''}"><i></i>${s}<span>${k<p.stage?'Done':k===p.stage?'Now':''}</span></li>`).join('')}</ul></div>`
    +`<div><h3>What goes in</h3><ul>${p.kit.map(k=>`<li class="plain">${k}</li>`).join('')}</ul></div>`}},
  class:{name:'Class',ids:()=>CLASSES.map((c,i)=>i),html:i=>{const c=CLASSES[i],n=c[4]+c[5];return title(`${c[1]}, ${clock(c[0])}`,`${c[2]}, ${c[3]?'coach '+c[3]:'no coach yet'}`)+linked('class',i)
    +`<div><span class="bar" style="margin-bottom:8px"><i class="m" style="width:${c[4]/c[6]*100}%"></i><i class="c" style="width:${c[5]/c[6]*100}%"></i></span>${KEY}</div>`
    +lines([['Members booked',c[4]],['ClassPass booked',c[5]],['Places open',c[6]-n],['Waiting',c[7]],['ClassPass pays',baht(c[5]*VISITS.payout)]])}},
  stream:{name:'Income',ids:()=>STREAMS.map((s,i)=>i),html:i=>{const s=STREAMS[i],t=add(STREAMS,x=>x.v);return title(s.name,s.x)+`<div><div class="num" style="font-size:44px;font-weight:700;line-height:1">${baht(s.v)}</div><p class="lead">${pct(s.v,t)}% of all income in the last 30 days</p></div><div><h3>Six months</h3>${areaChart(trend(s.name).map((v,n)=>[v,months(n),n===5?'Last 30 days':months(n)]),5)}<p class="foot say">Last 30 days: ${baht(s.v)}</p></div>`+lines([...s.parts.map(([a,b],i)=>[a,baht(b),{'Gym projects':()=>'project:'+PROJECTS.filter(p=>p.got)[i].id,'Equipment sales':()=>'gear:'+i,Memberships:()=>'plan:'+i,ClassPass:()=>'num:cpvisits',Spa:()=>'treatment:'+i,EveryWear:()=>'wear:'+i}[s.name]?.()]),['The 30 days before',baht(BEFORE[s.name])],['Comes from',s.name==='EveryWear'?'EveryWear shop, Shopee':SOURCES[s.s][0]]])}}
};
Object.assign(KINDS,DETAILS({add,sum,baht,short,pct,date,count,clock,title,lines,act,done,uses,sources,pct1,GO,plainName,change,late,inDays,MEASURES,dayOfMonth,weekName,
  live,STREAMS,parts,plan,drop,cpay,members,booked,places,wage,extras,shared,profit,income,balance,HOURTOTAL:inAll,bookedSpa:SPADAY.filter(s=>s[2]).length,SYS,FRESH:{down,pieces,when}}));
function draw(focus){
  const p=$('panel'); p.hidden=!panel; $('shade').hidden=!panel; document.body.classList.toggle('sheet',!!panel); $("page").inert=!!panel&&isPhone();
  all('.r.at').forEach(e=>e.classList.remove('at')); if(!panel)return;
  const K=KINDS[panel.k], ids=K.ids(panel.i), n=ids.findIndex(x=>String(x)===String(panel.i));
  $('back').hidden=!back.length; $('count').textContent=ids.length>1?`${K.name} ${n+1} of ${ids.length}`:K.name; all('[data-step]',p).forEach(b=>b.hidden=ids.length<2);
  $('body').innerHTML=K.html(ids[n]); if(focus){$('body').scrollTop=0;$('p-h').focus({preventScroll:true})}
  opener()?.classList.add('at');
}
// The button that opened the panel. The same thing can be opened from more than one place, so its place among them is kept.
const opener=()=>{const l=all(`#page [data-open="${from}"]`);return l[fromAt]||l[0]};
function show(k,i){panel={k,i};draw(true)}
function close(){if(!panel)return;panel=null;back=[];draw();opener()?.focus({preventScroll:true})}
function goBack(){panel=back.pop();draw(true)}
function step(by){const ids=KINDS[panel.k].ids(panel.i),n=ids.findIndex(x=>String(x)===String(panel.i));panel.i=ids[(n+by+ids.length)%ids.length];from=`${panel.k}:${panel.i}`;fromAt=0;draw(true)}

/* ---------- moving about ---------- */
const smooth=f=>document.startViewTransition&&!still?document.startViewTransition(f):f();
// Links: #ron opens Ron's first screen, #ron-team his Team screen.
const slug=()=>me+(tab?'-'+V().tabs[tab][0].toLowerCase():''), save=()=>{try{history.replaceState(null,'','#'+slug())}catch{}};
function person(h,keep){const [k,t]=h.split('-');me=PEOPLE[k]?k:Object.keys(PEOPLE)[0];tab=Math.max(0,V().tabs.findIndex(x=>x[0].toLowerCase()===t));panel=null;back=[];paint();draw();if(!keep)scrollTo(0,0)}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(PEOPLE[h.split('-')[0]]&&h!==slug())person(h)});
let shape=isPhone();addEventListener('resize',()=>{if(shape!==isPhone()){shape=isPhone();draw()}});
document.addEventListener('click',e=>{
  if(e.target.id==='shade')return close();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.who)return smooth(()=>{person(d.who);save();$('who').querySelector('[aria-selected=true]').focus({preventScroll:true})});
  if(d.tab!=null)return smooth(()=>{tab=+d.tab;panel=null;back=[];paint();draw();save();scrollTo(0,0);$('nav').querySelector('[aria-current]').focus({preventScroll:true})});
  if(d.sys){if(d.sys==='*'){const all=opened.size===SYS.length;SYS.forEach(k=>all?opened.delete(k):opened.add(k))}else opened.has(d.sys)?opened.delete(d.sys):opened.add(d.sys);return paint()}
  if(d.link!=null){tab=V().tabs.indexOf(LINKS);panel=null;back=[];if(d.link)opened.add(d.link);paint();draw();save();scrollTo(0,0);const y=d.link&&$('cols').querySelector(`[data-sys="${d.link}"]`);(y||$('cols').querySelector('[data-check]')).focus({preventScroll:true});return y&&y.scrollIntoView({block:'start'})}
  if(d.open){const [k,i]=d.open.split(':');const inside=!b.closest('#page');if(inside)back.push(panel);else{if(b.closest('.cc'))pickBar(b);const again=at(k,i)&&opener()===b;from=d.open;fromAt=all(`#page [data-open="${from}"]`).indexOf(b);back=[];if(again)return close()}return show(k,i)}
  if(d.back!=null)return goBack();
  if(d.close!=null)return close();
  if(d.step)return step(+d.step);
  if(d.do){done.has(d.do)?done.delete(d.do):done.add(d.do);const y=$('body').scrollTop,where=['toast','next','cols'].map($).find(e=>e.contains(b))||$('body');paint();draw();$('body').scrollTop=y;said(d.do);if(where===$('next')||where===$('toast'))return ($('next').querySelector('button')||$('nav').querySelector('[aria-current]')).focus({preventScroll:true});return where.querySelector(`[data-do="${d.do}"]`)?.focus({preventScroll:true})}
  if(d.save)return saveReport(d.save,report());
  if(b.id==='theme')return theme();
  if(b.id==='find-open')return find();
  if(b.id==='sync'||d.check!=null)return sync();
});
function pickBar(b){
  const d=b.dataset; if(d.hour)hour=+d.hour;else if(d.week)week=+d.week;
  const s=b.closest('.card,#body').querySelector('.say'); s.textContent=d.hour?hourSay():d.week?weekSay():d.say; if(d.open)s.dataset.open=d.open;
  all('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));
}
document.addEventListener('pointerover',e=>{const b=e.target.closest('.cc button');if(b&&e.pointerType!=='touch')pickBar(b)});
document.addEventListener('focusin',e=>{const b=e.target.closest('.cc button');if(b)pickBar(b)});
$('who').addEventListener('keydown',e=>{const by={ArrowLeft:-1,ArrowRight:1}[e.key];if(!by)return;const l=Object.keys(PEOPLE);$('who').querySelector(`[data-who="${l[(l.indexOf(me)+by+l.length)%l.length]}"]`).click()});
addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return $('find').open?$('find').close():find()}
  if(e.key==='Escape'&&!$('find').open)close();
});
$('keys').textContent=/Mac|iP/.test(navigator.platform)?'⌘K':'Ctrl K';
function theme(){const e=document.documentElement,dark=e.dataset.theme?e.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches,t=dark?'light':'dark';e.dataset.theme=t;try{localStorage.setItem('tg-theme',t)}catch{}}
// What was just done, with a way back
let hush;
function said(id){
  const t=TODOS.find(t=>t.id===id), e=$('toast'); clearTimeout(hush); e.hidden=true; if(!t||!done.has(id))return;
  e.innerHTML=`<span>${t.did}. Sample only.</span><button type="button" data-do="${id}">Undo</button>`; e.hidden=false; hush=setTimeout(()=>e.hidden=true,6000);
}

/* ---------- search: every screen, list and thing that opens ---------- */
let book=null, hits=[], hit=0;
const text=h=>{const e=document.createElement('i');e.innerHTML=h;return e.textContent.trim()};
function entries(){
  const l=[], of=(k,ids)=>ids.forEach(i=>{const h=KINDS[k].html(i);l.push({t:text(h.match(/<h2[^>]*>(.*?)<\/h2>/s)[1]),x:text(h.match(/<p class="lead">(.*?)<\/p>/s)?.[1]||''),g:KINDS[k].name,all:text(h.replace(/</g,' <')).toLowerCase(),go:()=>open1(k,i)})});
  Object.entries(PEOPLE).forEach(([k,p])=>p.tabs.forEach(([n],i)=>{if(k===me||i<3)l.push({t:k===me?n:`${p.name}, ${n.toLowerCase()}`,x:i?'':p.job,g:'Screen',go:()=>smooth(()=>{person(k+'-'+n.toLowerCase());save()})})}));
  l.push({t:'Update now',x:'Check every system again',g:'Action',go:sync},{t:'Light or dark',x:'Change how the screen looks',g:'Action',go:theme},{t:'Download Excel',x:'For the accountant',g:'Action',go:()=>saveReport('xlsx',report())},{t:'Download PDF',x:'For the accountant',g:'Action',go:()=>saveReport('pdf',report())});
  of('todo',[...mine(),...TODOS.filter(t=>t.who!==me)].map(t=>t.id));
  for(const k in KINDS)if(!['num','todo','full','hour','visitweek','cash'].includes(k))of(k,KINDS[k].ids());
  SYS.forEach(k=>l.push({t:SOURCES[k][0],x:SOURCES[k][1],g:'System',go:()=>{const b=document.createElement('button');b.dataset.link=k;$('hits').append(b);b.click()}}));
  return l;
}
function open1(k,i){from=`${k}:${i}`;fromAt=0;back=[];show(k,i)}
function find(){close();book=entries();$('q').value='';look();$('find').showModal();$('q').focus()}
function look(){
  const q=$('q').value.toLowerCase().trim(), w=q.split(/\s+/), rank=e=>{const t=e.t.toLowerCase();return t===q?0:t.startsWith(q)?1:w.every(x=>t.includes(x))?2:w.every(x=>`${t} ${e.x} ${e.g}`.toLowerCase().includes(x))?3:4};
  hits=q?book.filter(e=>w.every(x=>`${e.t} ${e.x} ${e.g} ${e.all||''}`.toLowerCase().includes(x))).map((e,i)=>[rank(e),i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).slice(0,40):[...book.filter(e=>e.g==='To do').slice(0,3),...book.filter(e=>e.g==='Screen'&&!e.t.includes(', ')),...book.filter(e=>e.g==='Action')];
  hit=0;$('hits').innerHTML=hits.length?hits.map((e,i)=>`<button type="button" role="option" id="hit-${i}" data-hit="${i}" tabindex="-1" aria-selected="${!i}"><span><b>${e.t}</b>${e.x?`<small>${e.x}</small>`:''}</span><em>${e.g}</em></button>`).join(''):'<p>Nothing matches. Try a name, a project or a word like “rent”.</p>';
  $('hits').scrollTop=0;$('q').setAttribute('aria-activedescendant',hits.length?'hit-0':'');
}
const pick=i=>{const e=hits[i];if(!e)return;$('find').close();e.go()};
$('q').addEventListener('input',look);
$('find').addEventListener('keydown',e=>{
  const by={ArrowDown:1,ArrowUp:-1}[e.key]; if(e.key==='Enter'){e.preventDefault();return pick(hit)} if(!by||!hits.length)return; e.preventDefault();
  hit=(hit+by+hits.length)%hits.length; all('[data-hit]',$('hits')).forEach((b,i)=>{b.setAttribute('aria-selected',i===hit);if(i===hit)b.scrollIntoView({block:'nearest'})}); $('q').setAttribute('aria-activedescendant','hit-'+hit);
});
$('find').addEventListener('click',e=>{if(e.target===$('find'))return $('find').close();const b=e.target.closest('[data-hit]');if(b){e.stopPropagation();pick(+b.dataset.hit)}});
// Drag the sheet's top down to close it.
let y0=null; const top=document.querySelector('.ph');
top.addEventListener('pointerdown',e=>{if(isPhone()&&!e.target.closest('button')){y0=e.clientY;top.setPointerCapture(e.pointerId)}});
top.addEventListener('pointermove',e=>{if(y0!=null)$('panel').style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
for(const t of ['pointerup','pointercancel'])top.addEventListener(t,e=>{if(y0==null)return;const far=t==='pointerup'&&e.clientY-y0>90;y0=null;$('panel').style.transform='';if(far)close()});

/* ---------- the mural: slashes thrown out from one point, in the colours of the gym's wall ----------
   They light up around the wall as today's things get done; part of it is painted from the start. */
function wall(part){
  const l=$('mural').children, from=isPhone()?.8:.6, lit=from+part*(1-from); for(const p of l){const on=+p.dataset.at<=lit;p.style.setProperty('--d',on?Math.max(0,(+p.dataset.at-from)*.8)+'s':'0s');p.setAttribute('fill',on?p.dataset.on:p.dataset.off)}
}
{
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647, C=['#f0592a','#e0461c','#ff7a45','#f6a57f','#c93a17','#f0592a','#fff1e8','#2d9aa8','#1b1b1b'], D=['#2b2725','#252220','#322d2a','#3a3431','#211e1d','#2b2725','#453e3a','#26302f','#1b1b1b'];
  const START=-2.75, turn=a=>(((a-START)/(Math.PI*2))%1+1)%1, X=520, Y=215, P=(d,t)=>`${(X+Math.cos(t)*d*1.15).toFixed(0)},${(Y+Math.sin(t)*d*.8).toFixed(0)}`, one=(pts,a,on,off)=>`<polygon points="${pts}" data-at="${turn(a).toFixed(3)}" data-on="${on}" data-off="${off}"/>`;
  let g='';
  for(let i=0;i<48;i++){const a=START+i/48*Math.PI*2;g+=one(`${X},${Y} ${P(1100,a)} ${P(1100,a+.14)}`,a+.01,'#e64d20','#1f1c1b')}
  for(let i=0;i<64;i++){
    const a=r()*Math.PI*2, near=20+r()*160, far=near+150+r()*420, w=.02+r()*.075, x=[P(near,a-w*.3),P(far,a-w),P(far*(.86+r()*.2),a+w*.2),P(far*.94,a+w),P(near*1.2,a+w*.5)].join(' '), c=Math.floor(r()*C.length);
    g+=one(x,a,C[c],D[c]);
  }
  $('mural').innerHTML=g;
}
person(location.hash.slice(1),true);
}
