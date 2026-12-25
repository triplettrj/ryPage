/* The lights of the daily sync, drawn on one canvas over the screen. Each system's records stream out of its icon and down its
   wire into MorningBird, which swells, then throws every number to its own cell. Afterwards a light keeps travelling now and
   then, so the finished screen is never frozen. Everything is a function of time: app.js says what flies, and when. */
const Flight=(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, stage=document.getElementById('stage'), hub=document.getElementById('hub');
const canvas=document.getElementById('sky'), pen=canvas.getContext('2d'), PAD=innerWidth<1061?14:30, small=Math.min(innerWidth,innerHeight)<700;
/* the bird from site/bird.js, on a 100 by 100 grid */
const SHAPE='M32.1 20.1L34.4 17L37.4 14.2L40.7 12.2L44.5 10.7L48.3 10.1L52.2 10.1L56.2 10.9L58.6 11.9L61.1 13.2L63.2 14.7L65.1 16.4L67.8 19.9L70.6 25.6L72.8 28.8L75.1 31.2L78.8 34L81.2 36.2L83.1 38.2L85.2 40.9L87 43.9L88.5 46.9L89.8 50.1L90.7 53.5L91.3 56.8L91.5 60.3L91.4 63.7L91 67.1L90.2 70.5L89.1 73.7L87.7 76.8L86 79.8L84 82.6L81.8 85.2L79.3 87.6L76.6 89.7L72.9 91.9L69.2 93.6L65.7 94.8L61.8 95.6L56.6 96L42.8 96L38.5 95.6L34.9 94.9L31.6 93.9L28.4 92.6L24.9 90.6L22.1 88.7L19.5 86.4L17.1 84L14.8 81.1L12.7 77.6L11.1 74.3L9.8 70.5L9 66.9L8.5 62.8L8.5 59.2L8.9 55.7L9.7 51.8L10.8 48.5L11.9 45.9L13.4 43.1L15.3 40.2L17.5 37.6L19.5 35.6L24.9 31.2L26.6 29.5L28.7 26.7zM44 32.4L49.4 40L50 40.3L50.6 40L56 32.4L56.1 32L55.8 31.4L50 27.9L44.2 31.4L43.9 31.9zM32.6 39.9L33.1 39.2L32.8 38.2L32 37.7L31.1 37.8L28.9 39.5L26.9 41.3L23.4 45.3L21.2 48.8L19.6 52.5L18.4 56.3L17.8 60.3L17.7 63.1L18 67.1L18.8 71L19.6 73.6L21.3 77.3L23.4 80.7L26 83.9L27 84.9L27.7 85.2L28.3 85.1L28.9 84.7L29.1 84L29.1 83.4L26.3 80.2L24.2 77.1L22.5 73.8L21.3 70.4L20.4 65.5L20.4 60.6L20.7 58.1L21.6 54.6L23 51.1L24.1 48.9L25.5 46.9L27.8 44L30.5 41.5zM70.4 42.3L72.2 44L74.5 46.9L77 51.1L78.7 55.7L79.3 58.1L79.7 61.8L79.4 66.7L78.4 71.5L77 75L75.2 78.2L73.7 80.2L70.9 83.4L70.9 84L71.1 84.6L71.5 85L72.2 85.2L73.1 84.8L76.6 80.7L78.1 78.4L79.9 74.9L80.8 72.3L81.8 68.4L82.2 65.7L82.3 61.7L82 59L81.2 55L79.9 51.2L78.1 47.6L75.8 44.3L72.2 40.4L68.9 37.8L68.1 37.7L67.5 37.9L66.9 38.7L67.1 39.7z', BIRD=new Path2D(SHAPE);
let seed=7; const rnd=()=>(seed=seed*16807%2147483647)/2147483647, ease=k=>k<.5?2*k*k:1-(2-2*k)**2/2, clamp=k=>Math.max(0,Math.min(1,k));
const dots=[], dot=(x,y,n,lit)=>{const X=(x-50)/42,Y=(y-57)/47,z=Math.sqrt(Math.max(.02,1-X*X-Y*Y));dots.push([x-50,y-56,z*34,n,rnd()*6.3,lit+.75*Math.max(0,-.45*X-.55*Y+.6*z)])};
for(const one of SHAPE.split('z').filter(Boolean)){const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d',one+'z');const long=line.getTotalLength();for(let d=0;d<long;d+=small?2.8:2){const p=line.getPointAtLength(d);dot(p.x,p.y,0,.8)}}      // its outline, beak and wings, drawn dot by dot
while(dots.length<(small?800:1700)){const x=rnd()*100,y=rnd()*100;if(!pen.isPointInPath(BIRD,x,y,'evenodd'))continue;dot(x,y,.05+rnd()*.95,.3)}
/* one small light, ready made */
const spark=document.createElement('canvas'); spark.width=spark.height=32;
{const c=spark.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.22,'rgba(222,252,230,.95)');g.addColorStop(.45,'rgba(180,239,196,.35)');g.addColorStop(1,'rgba(180,239,196,0)');c.fillStyle=g;c.fillRect(0,0,32,32)}

let W=0,H=0,dpr=1,o=null,fed=0,level=0,hits=[],flying=[],on=false,seen=false,frame=0,look=0,want=0,last=0,slow=16;
const box=e=>{const r=e.getBoundingClientRect();return {l:r.left-o.left+PAD,r:r.right-o.left+PAD,x:(r.left+r.right)/2-o.left+PAD,y:(r.top+r.bottom)/2-o.top+PAD,w:r.width,h:r.height}};
function size(){
  o=stage.getBoundingClientRect(); if(!o.width)return;
  dpr=Math.min(devicePixelRatio||1,small?1.5:2); const w=o.width+PAD*2,h=Math.min(o.height,small?820:680)+PAD*2;
  if(w!==W||h!==H){W=w;H=h;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';canvas.style.left=canvas.style.top=-PAD+'px'}
  if(still){on=seen=true;level=fed=1;draw(0)}
}
const put=(x,y,r,a)=>{if(a<=.01)return;pen.globalAlpha=Math.min(1,a);pen.drawImage(spark,x-r,y-r,r*2,r*2)};
/* a light on its way: at(k) is where it is, tail how far its trail reaches back */
const fly=(at,ms,late=0,r=4,tail=.16,a=1)=>new Promise(done=>{flying.push({at,ms,t0:performance.now()+late,r,tail,a});setTimeout(done,late+ms);wake()});
function draw(now){
  frame=0; if(!on||!seen||document.hidden)return;
  slow+=(Math.min(80,now-last)-slow)*.05; last=now;      // a slow device gets shorter trails, not a slower story
  o=stage.getBoundingClientRect(); const t=now/1000, b=box(hub);
  pen.setTransform(dpr,0,0,dpr,0,0); pen.clearRect(0,0,W,H); pen.globalCompositeOperation='lighter';
  /* the bird: breathes, looks about, turns to what comes in, and swells as each light lands */
  hits=hits.filter(h=>now-h[0]<900); const gulp=hits.reduce((n,h)=>{const k=(now-h[0])/900;return n+h[1]*Math.sin(Math.min(1,k*5)*Math.PI/2)*(1-k)**2},0);
  level+=(fed-level)*.08; want*=.97; look+=((Math.abs(want)>.12?want:.26*Math.sin(t*.9)*Math.sin(t*.37+1))-look)*.09;
  const g=Math.min(1.4,gulp), s=b.w/96*(1+.02*Math.sin(t*1.7)+.14*g), sx=s*(1+.05*g), sy=s*(1-.02*g), cs=Math.cos(look), ss=Math.sin(look), px=small?1.15:1.2;
  for(const [x,y,z,n,p,lit] of dots){
    const back=n>.9, a=(.4+.5*level+.14*Math.sin(t*2+p)*level+.75*g)*lit*(back?.4:1); if(!back&&n>.62+.24*level+.2*g)continue;
    pen.globalAlpha=Math.min(1,a); pen.fillStyle=g>.35&&n<.4?'#fff':'#b4efc4'; pen.fillRect(b.x+(x*cs+(back?-z:z)*ss)*sx,b.y+y*sy,px,px)}
  if(g>.02){put(b.x,b.y+4,24*s,.55*g)}
  /* what is in the air */
  flying=flying.filter(f=>now<f.t0+f.ms*(1+f.tail));
  for(const f of flying){const k=(now-f.t0)/f.ms; if(k<0)continue; const n=slow>26?4:small?7:10;
    for(let i=0;i<n;i++){const q=k-f.tail*i/n; if(q<0||q>1)continue; const p=f.at(q); if(p)put(p[0],p[1],f.r*(1-.6*i/n)*(p[2]??1),f.a*(1-i/n)**1.5*(p[3]??1))}}
  if(!still)frame=requestAnimationFrame(draw);
}
const wake=()=>{if(!frame&&on&&seen&&!still)frame=requestAnimationFrame(draw)};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake()}).observe(stage); document.addEventListener('visibilitychange',wake);
/* from a system's icon, across its card and along its wire to the bird, as 40 places to step through */
function road(button,wire){
  const i=box(button.querySelector('.ico')), b=box(hub), len=wire.getTotalLength(), pts=[[i.x,i.y]];
  for(let n=0;n<=26;n++){const p=wire.getPointAtLength(len*n/26);pts.push([p.x+PAD,p.y+PAD])} pts.push([b.x,b.y+4]);
  const far=[0]; for(let n=1;n<pts.length;n++)far.push(far[n-1]+Math.hypot(pts[n][0]-pts[n-1][0],pts[n][1]-pts[n-1][1])); const all=far[far.length-1];
  return k=>{const d=k*all;let n=1;while(n<far.length-1&&far[n]<d)n++;const u=(d-far[n-1])/(far[n]-far[n-1]||1);return [pts[n-1][0]+(pts[n][0]-pts[n-1][0])*u,pts[n-1][1]+(pts[n][1]-pts[n-1][1])*u]};
}
const hit=(power=1)=>{hits.push([performance.now(),power])};
return {
  still, size, hit,
  start(){on=true;size();wake()}, stop(){on=false}, clear(){flying=[];hits=[];fed=level=0},
  feed(k){fed=k},
  /* while it signs in: lights gather onto the icon from around the card */
  gather(button,ms){if(still)return;const c=box(button),i=box(button.querySelector('.ico'));
    for(let n=0;n<(small?14:24);n++){const x=c.l+rnd()*c.w,y=c.y+(rnd()<.5?-1:1)*c.h*(.3+rnd()*.25),turn=(rnd()-.5)*50;fly(k=>{const e=k*k;return [x+(i.x-x)*e+turn*Math.sin(Math.PI*k),y+(i.y-y)*e,1,Math.min(1,k*4)]},ms*(.55+rnd()*.4),rnd()*ms*.35,2.6+rnd()*1.6,.12,.8)}},
  /* its records, a stream of small lights behind one bright one */
  stream(button,wire,ms){if(still||!wire)return;const way=road(button,wire),trip=ms*.62,count=small?26:46; want=-.5;
    fly(k=>way(ease(k)),trip,0,small?11:14,.34); 
    for(let n=0;n<count;n++){const side=(rnd()-.5)*30,wave=rnd()*6.3,late=n/count*(ms-trip);fly(k=>{const p=way(ease(k)),w=Math.sin(Math.PI*k);return [p[0]+side*w*.5+Math.sin(wave+k*7)*3*w,p[1]+side*w]},trip*(.9+rnd()*.2),late,3+rnd()*4,.12,.9)}
    for(let n=0;n<4;n++)setTimeout(()=>hit(.35),trip+n*(ms-trip)/4); wake()},
  /* one number to one place. where() is asked on every frame, because the sheet can be scrolled while it flies */
  throwTo(where,late,ms=760,r=small?8:10){if(still)return Promise.resolve();want=.5;const lift=30+rnd()*70,b=()=>box(hub);let last;
    return fly(k=>{const f=b(),to=where()||last;if(!to)return;last=to;const e=ease(k);return [f.x+(to[0]-f.x)*e,f.y+(to[1]-f.y)*e-lift*Math.sin(Math.PI*k)*(1-.4*k),1+.5*Math.sin(Math.PI*k)]},ms,late,r,.3)},
  spot(e,inside){const r=box(e);if(!inside)return [r.x,r.y];const c=box(inside);return [Math.max(c.l,Math.min(c.r,r.x)),r.y]},
  /* now and then, one light from a system through the bird */
  async drift(button,wire){if(still||!wire||!on||!seen||document.hidden)return;const way=road(button,wire);want=-.4;await fly(k=>way(ease(k)),1100,0,8,.26);hit(.45)},
  /* all six are in */
  burst(){if(still)return;const b=box(hub);hit(1.6);for(let n=0;n<(small?60:130);n++){const a=rnd()*6.3,far=60+rnd()*(small?120:230);fly(k=>{const e=1-(1-k)**3;return [b.x+Math.cos(a)*far*e,b.y+Math.sin(a)*far*e+30*k*k,1,1-k]},700+rnd()*600,0,2.5+rnd()*3.5,.08)}}
};
})();
