// Map, routing, planner. World units: 1 = 2 km on an Albers projection, map is 2450 x 1600.
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const IC={play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',pause:'<path d="M5 4h5v16H5zM14 4h5v16h-5z" fill="currentColor"/>',plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',undo:'<path d="M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12H9"/>',redo:'<path d="m16 4 5 5-5 5M21 9H10a6 6 0 0 0 0 12h5"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',lay:'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>',film:'<path d="M3 5h18v14H3zM8 5v14M16 5v14"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WHO={w:'Will & Hayley',b:'Brady & Meghan'},COL={w:'#ff4b3e',b:'#3a5bff'};
const PRE={w:[
 ['Badlands & Black Hills','Niagara, big lakes, spires, faces',['niagara','indianadunes','badlands','rushmore','devilstower','thermopolis'],'badlands'],
 ['Fastest','Straight shot, no detours',[],'chicago'],
 ['Up north','Superior, bridges, wild horses',['niagara','cuyahoga','mackinac','picturedrocks','duluth','trnp','cody'],'picturedrocks'],
 ['Rockies high road','Gateway Arch, BBQ, Colorado',['pittsburgh','stlouis','kansascity','coloradosprings','estespark','laramie','pinedale'],'estespark'],
 ['Southern swing','Smokies, Nashville, Route 66',['shenandoah','smokies','nashville','memphis','amarillo','santafe','mesaverde','moab'],'smokies']],
b:[
 ['Red rock parks','Vegas, Zion, Bryce, Capitol Reef',['lasvegas','zion','bryce','capitolreef','saltlake'],'bryce'],
 ['Fastest','I-15 most of the way',[],'saltlake'],
 ['Canyon loop','Grand Canyon to Arches',['joshuatree','sedona','grandcanyon','page','monumentvalley','moab','flaminggorge'],'grandcanyon'],
 ['Sierra & lava','Yosemite, Tahoe, Craters',['yosemite','tahoe','reno','twinfalls','craters','driggs'],'tahoe'],
 ['Colorado bend','Mesa Verde, hot springs, Steamboat',['flagstaff','mesaverde','durango','grandjunction','glenwood','steamboat','pinedale'],'mesaverde']]};
const DEF=c=>({start:c=='w'?'bristol':'sandiego',end:'moose',stops:PRE[c][0][2].map(id=>({id,h:2})),max:c=='w'?10:7,leave:8,depart:'2027-05-18',brk:c=='w'?10:6,car:c=='w'?'sedan':'suv',color:COL[c],fuel:c=='w'?'ev':'gas',mpg:28,gas:3.4,wh:280,kwh:.42,nightly:0,food:35,people:2});
const PACK=['Tent or sleeping setup','Sleeping bags rated below freezing','Bear spray (buy in Jackson, you cannot fly with it)','Hard-sided food storage or bear canister','Rain shells and warm layers','Hiking boots and microspikes for snow','Headlamps','Water jugs and filter','Camp stove and fuel','Park pass','Phone mounts and car chargers','Offline maps downloaded','First aid kit','Sunglasses and sunscreen'];
let D,N={},ADJ={},PH={},S={w:DEF('w'),b:DEF('b'),pack:PACK.map(t=>({t,d:false})),meet:'2027-05-22'},R={},cur='w',tab='Route',hist=[],fut=[],sel=null,T=0,playing=false,speed=1,W0=[],filt='all';
const KEY='teton-road-2';
/* ---------- routing ---------- */
const memo={};
function from(a){if(memo[a])return memo[a];const d={[a]:0},p={},q=new Set([a]);while(q.size){let u=null;for(const k of q)if(u===null||d[k]<d[u])u=k;q.delete(u);for(const[e,v,r]of ADJ[u]){const x=d[u]+e.t;if(x<(d[v]??1e9)){d[v]=x;p[v]=[u,e,r];q.add(v)}}}return memo[a]={d,p}}
function hop(a,b){const{p}=from(a),o=[];let v=b;while(v!==a){if(!p[v])return[];const[u,e,r]=p[v];o.unshift({e,r,a:u,b:v});v=u}return o}
const dist=(a,b)=>from(a).d[b]??1e9;
const milesAB=(a,b)=>hop(a,b).reduce((s,h)=>s+h.e.d,0);
function build(c){const s=S[c],ids=[s.start,...s.stops.map(x=>x.id),s.end],r={pts:[],nodes:[],hops:[],el:[],states:[],mi:0,hr:0};
 r.nodes.push({id:ids[0],mi:0,hr:0,stop:0,leg:0});
 for(let i=1;i<ids.length;i++)for(const h of hop(ids[i-1],ids[i])){
  let q=h.e.P;if(h.r)q=[...q].reverse();const el=h.r?[...h.e.e].reverse():h.e.e,st=h.r?[...h.e.s].reverse():h.e.s;
  let L=0;const cum=[0];for(let k=1;k<q.length;k++)cum.push(L+=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]));
  const base=r.mi;q.forEach((p,k)=>{if(k||!r.pts.length)r.pts.push([p[0],p[1],base+(L?cum[k]/L:0)*h.e.d,i-1])});
  el.forEach((e,k)=>r.el.push([base+k/15*h.e.d,e]));st.forEach(x=>{if(r.states.at(-1)!==x)r.states.push(x)});
  r.hops.push({mi:h.e.d,hr:h.e.t});r.mi+=h.e.d;r.hr+=h.e.t;
  const last=h.b===ids[i];r.nodes.push({id:h.b,mi:r.mi,hr:r.hr,stop:last?i:undefined,leg:i-1})}
 r.uniq=[...new Set(r.states)];r.max=r.el.reduce((m,e)=>e[1]>m[1]?e:m,[0,-999]);
 r.climb=0;for(let i=1;i<r.el.length;i++)r.climb+=Math.max(0,r.el[i][1]-r.el[i-1][1]);
 plan(c,r);return r}
const H=36e5,day0=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};
function plan(c,r){const s=S[c],f=1+s.brk/60,seg=[],days=[];let off=N[s.start].o,t=day0(s.depart)+(s.leave-off)*H,dr=0,d;
 const open=mi=>{d={t0:t,from:null,mi0:mi,mi1:mi,hr:0,items:[],off0:off};days.push(d)};open(0);d.from=N[s.start].n;d.fid=s.start;
 const sleep=(id,mi,near)=>{d.sleep=id;d.near=near;d.t1=t;d.off=off=N[id].o;d.mi1=mi;const loc=t+off*H,next=Math.floor(loc/864e5)*864e5+(loc%864e5<4*H?0:864e5)+s.leave*H-off*H;seg.push({k:'z',t0:t,t1:Math.max(next,t+7*H),m0:mi,m1:mi,id});t=Math.max(next,t+7*H);dr=0;open(mi);d.from=(near?'near ':'')+N[id].n;d.fid=id};
 for(let i=0;i<r.hops.length;i++){const h=r.hops[i],n=r.nodes[i+1],m0=r.nodes[i].mi;let left=h.hr;
  if(dr>1.5&&dr+h.hr>s.max+.5&&d.sleep===undefined&&!d.fresh)sleep(r.nodes[i].id,m0);
  while(left>0){const go=Math.min(left,Math.max(.25,s.max+.5-dr)),a=m0+(1-left/h.hr)*h.mi,b=m0+(1-(left-go)/h.hr)*h.mi;seg.push({k:'d',t0:t,t1:t+go*f*H,m0:a,m1:b});t+=go*f*H;dr+=go;d.hr+=go;d.mi1=b;left-=go;if(left>.01){sleep(left/h.hr<.5?n.id:r.nodes[i].id,b,true)}else left=0}
  off=N[n.id].o;
  if(n.stop&&n.stop<=s.stops.length){const st=s.stops[n.stop-1];d.items.push({id:n.id,t,h:st.h,off});
   if(st.h==='z')sleep(n.id,n.mi);else if(+st.h){seg.push({k:'s',t0:t,t1:t+st.h*H,m0:n.mi,m1:n.mi,id:n.id});t+=st.h*H}}
  else if(i<r.hops.length-1)d.items.push({id:n.id,t,h:0,off})}
 d.t1=t;d.off=off;d.mi1=r.mi;d.end=true;r.seg=seg;r.days=days;r.t0=seg[0]?.t0??t;r.t1=t;r.nights=days.length-1}
function at(r,t){if(t<=r.t0)return{mi:0,k:'w'};if(t>=r.t1)return{mi:r.mi,k:'e'};let lo=0,hi=r.seg.length-1;while(lo<hi){const m=lo+hi+1>>1;r.seg[m].t0<=t?lo=m:hi=m-1}const s=r.seg[lo],u=Math.min(1,(t-s.t0)/(s.t1-s.t0||1));return{mi:s.m0+(s.m1-s.m0)*u,k:s.k,id:s.id}}
function pos(r,mi){const p=r.pts;if(!p.length)return[0,0,0];let lo=0,hi=p.length-1;while(lo<hi){const m=lo+hi+1>>1;p[m][2]<=mi?lo=m:hi=m-1}const a=p[lo],b=p[Math.min(lo+1,p.length-1)],u=b[2]>a[2]?(mi-a[2])/(b[2]-a[2]):0;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,b[0]-a[0]]}
const elAt=(r,mi)=>{const e=r.el;let lo=0,hi=e.length-1;while(lo<hi){const m=lo+hi+1>>1;e[m][0]<=mi?lo=m:hi=m-1}return e[lo]?.[1]??0};
const nodeAt=(r,mi)=>r.nodes.reduce((a,b)=>Math.abs(b.mi-mi)<Math.abs(a.mi-mi)?b:a);
function warp(){const a=Math.min(R.w.t0,R.b.t0),b=Math.max(R.w.t1,R.b.t1),st=10*6e4;W0=[[a,0]];let w=0;for(let t=a;t<b;t+=st){const m=['w','b'].some(c=>at(R[c],t).k=='d');w+=m?1:.13;W0.push([Math.min(b,t+st),w])}W0.forEach(x=>x[1]/=w||1)}
const lerpW=(v,i,j)=>{let lo=0,hi=W0.length-1;while(lo<hi){const m=lo+hi+1>>1;W0[m][i]<=v?lo=m:hi=m-1}const a=W0[lo],b=W0[Math.min(lo+1,W0.length-1)];return b[i]>a[i]?a[j]+(b[j]-a[j])*(v-a[i])/(b[i]-a[i]):a[j]};
const time=()=>lerpW(T,1,0);
/* ---------- formatting ---------- */
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dt=(t,o)=>new Date(t+o*H),fd=(t,o)=>{const x=dt(t,o);return`${DN[x.getUTCDay()]}, ${MN[x.getUTCMonth()]} ${x.getUTCDate()}`},ft=(t,o)=>{const x=dt(t+30e3,o),h=x.getUTCHours();return`${h%12||12}:${String(x.getUTCMinutes()).padStart(2,'0')} ${h<12?'am':'pm'}`};
const iso=t=>{const x=new Date(t);return`${x.getUTCFullYear()}-${String(x.getUTCMonth()+1).padStart(2,'0')}-${String(x.getUTCDate()).padStart(2,'0')}`};
const mi=x=>Math.round(x).toLocaleString('en-US')+' mi',hm=h=>{const m=Math.round(h*60);return m<60?`${m} min`:`${Math.floor(m/60)}h${m%60?' '+m%60+'m':''}`},$$=x=>'$'+Math.round(x).toLocaleString('en-US');
const img=(id,k=0)=>PH[id]?.[k]?'img/'+PH[id][k].f:'';
let tt;function toast(m){$('#toast').textContent=m;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,2600)}
/* ---------- state ---------- */
function calc(){R.w=build('w');R.b=build('b');warp()}
function change(fn,msg){const was=secs();hist.push(JSON.stringify(S));if(hist.length>60)hist.shift();fut=[];fn();mark(was);calc();save();render();dirty();if(msg)toast(msg)}
function step(a,b){if(!a.length)return;const was=secs();b.push(JSON.stringify(S));S=JSON.parse(a.pop());mark(was);calc();save();render();dirty()}
function clean(o){const g=structuredClone(S);for(const c of['w','b']){const x=o?.[c];if(!x)continue;const d={...DEF(c),...x};if(!N[d.start])d.start=DEF(c).start;if(!N[d.end])d.end='moose';d.stops=(Array.isArray(d.stops)?d.stops:[]).filter(s=>N[s?.id]).map(s=>({id:s.id,h:s.h==='z'?'z':Math.min(12,Math.max(0,+s.h||0))}));
  for(const[k,a,b]of[['max',2,16],['leave',0,20],['brk',0,60],['mpg',5,150],['gas',0,20],['wh',100,900],['kwh',0,5],['nightly',0,2000],['food',0,1000],['people',1,12]])d[k]=Math.min(b,Math.max(a,Number.isFinite(+d[k])?+d[k]:DEF(c)[k]));
  if(!/^\d{4}-\d\d-\d\d$/.test(d.depart))d.depart=DEF(c).depart;if(!/^#[0-9a-f]{6}$/i.test(d.color))d.color=COL[c];if(!['sedan','suv','van','truck'].includes(d.car))d.car='sedan';d.fuel=d.fuel=='ev'?'ev':'gas';g[c]=d}
 if(Array.isArray(o?.pack))g.pack=o.pack.slice(0,200).map(p=>({t:String(p.t).slice(0,120),d:!!p.d}));if(/^\d{4}-\d\d-\d\d$/.test(o?.meet))g.meet=o.meet;return g}
/* On the public website TRIP_SHARE is a small shared note holding the plan. Each section is stored with the time it changed. */
const SHARE=window.TRIP_SHARE||'',KEYS=['w','b','pack','meet'],touched=new Set();let busy=false,failed=0,again=0;
const secs=()=>Object.fromEntries(KEYS.map(k=>[k,JSON.stringify(S[k])]));
const mark=was=>KEYS.forEach(k=>{if(JSON.stringify(S[k])!==was[k])touched.add(k)});
async function readShare(){const x=await fetch(SHARE,{cache:'no-store',signal:AbortSignal.timeout?.(9000)});if(!x.ok)throw Error(x.status);const t=await x.text();try{const o=JSON.parse(t);return o&&typeof o=='object'?o:{}}catch{return{}}}
async function syncShare(){if(busy){again=1;return}busy=true;again=0;try{const o=await readShare(),mine=[...touched];
 const inc={};KEYS.forEach(k=>{if(!touched.has(k)&&o[k]?.d!==undefined)inc[k]=o[k].d});const m=clean(inc),diff=Object.keys(inc).filter(k=>JSON.stringify(m[k])!==JSON.stringify(S[k]));
 if(diff.length&&!document.activeElement?.closest?.('#body input:not([type=checkbox]),#body select')&&!drag){diff.forEach(k=>S[k]=m[k]);hist=[];fut=[];try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}calc();render();dirty();if(ready)toast('Someone just updated the trip')}
 if(mine.length){const sent=secs();mine.forEach(k=>o[k]={t:Date.now(),d:JSON.parse(sent[k])});KEYS.forEach(k=>o[k]??={t:Date.now(),d:JSON.parse(sent[k])});
  const x=await fetch(SHARE,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o),signal:AbortSignal.timeout?.(9000)});if(!x.ok)throw Error(x.status);mine.forEach(k=>{if(JSON.stringify(S[k])===sent[k])touched.delete(k)})}
 ready=true;failed=0;stat(touched.size?'Saving for everyone…':'Changes save for everyone with this link.')}catch(e){failed++;stat(touched.size?'Could not reach the shared trip. Your change is on this device and will keep trying.':'Could not reach the shared trip right now. Trying again.')}
 busy=false;if(again)syncShare()}
let db=null,ready=false,sync='',sent={},queue=Promise.resolve();
const parts=()=>({w:S.w,b:S.b,more:{pack:S.pack,meet:S.meet}});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(SHARE){stat('Saving for everyone…');clearTimeout(save.t);save.t=setTimeout(syncShare,500);return}if(!db||!ready)return;for(const[k,v]of Object.entries(parts())){const j=JSON.stringify(v);if(sent[k]===j)continue;sent[k]=j;queue=queue.then(()=>db.doc('trip/'+k).set(JSON.parse(j))).then(()=>stat('Saved. Everyone with edit access sees the same trip.'),()=>stat('Saved on this device only. Ask Will for edit access to change the shared trip.'))}}
function stat(m){sync=m;document.querySelectorAll('.sync').forEach(e=>e.textContent=m)}
async function connect(){if(SHARE){await syncShare();setInterval(()=>{if(!document.hidden&&!window.riding)syncShare()},10000);document.addEventListener('visibilitychange',()=>document.hidden||syncShare());return}try{db=await window.claude?.use?.('db')}catch{}if(!db){stat('Saved on this device.');return}
 let got=false;try{db.collection('trip').onSnapshot(sn=>{const o={};sn.docs.forEach(x=>o[x.id]=x.data());if(!got&&sn.metadata?.fromCache&&!sn.docs.length)return;got=true;ready=true;
  const n=JSON.parse(JSON.stringify({w:o.w,b:o.b,pack:o.more?.pack,meet:o.more?.meet}));const m=clean(n);let diff=false;for(const k of['w','b','pack','meet'])if(n[k]!==undefined&&JSON.stringify(m[k])!==JSON.stringify(S[k])&&!document.activeElement?.closest?.('#body input'))diff=true;
  for(const k of['w','b'])if(o[k])sent[k]??=JSON.stringify(m[k]);
  if(diff){S=m;Object.entries(parts()).forEach(([k,v])=>sent[k]=JSON.stringify(v));calc();render();dirty()}stat('Shared trip is live.')},()=>{db=null;stat('Saved on this device.')})}catch{db=null}}
/* ---------- edits ---------- */
function best(c,id){const s=S[c],a=[s.start,...s.stops.map(x=>x.id),s.end];let b={x:1e9,i:0};for(let i=0;i<a.length-1;i++){const x=dist(a[i],id)+dist(id,a[i+1])-dist(a[i],a[i+1]);if(x<b.x-1e-9)b={x,i}}const u=a[b.i],v=a[b.i+1];b.mi=milesAB(u,id)+milesAB(id,v)-milesAB(u,v);return b}
const has=(c,id)=>S[c].start==id||S[c].end==id||S[c].stops.some(s=>s.id==id);
function add(c,id,i,h=2){if(has(c,id)){toast(N[id].n+' is already on that route');return}const b=best(c,id);change(()=>S[c].stops.splice(i??b.i,0,{id,h}),`${N[id].n} added for ${WHO[c]}`)}
const drop=(c,id)=>change(()=>S[c].stops=S[c].stops.filter(s=>s.id!=id),N[id].n+' removed');
function together(){change(()=>{for(const c of['w','b']){const s=S[c];for(let i=0;i<3;i++){const r=build(c),arr=Math.floor((r.t1+N[s.end].o*H)/864e5)*864e5;s.depart=iso(day0(s.depart)+day0(S.meet)-arr)}}},'Departures set so both crews roll in the same day')}
function meetups(){const o=[];for(const n of D.nodes){if(has('w',n.i)||has('b',n.i)||n.i=='jackson'||dist(n.i,'moose')<.9)continue;const a=best('w',n.i),b=best('b',n.i);o.push([n.i,a.x+b.x,a,b])}return o.sort((a,b)=>a[1]-b[1]).slice(0,5)}
function surprise(){const c=cur,o=D.nodes.filter(n=>!has(c,n.i)&&n.c!='city').map(n=>[n.i,best(c,n.i).x]).filter(x=>x[1]<2.5&&x[1]>.02);if(!o.length)return toast('Every good detour is already on the route');const p=o[Math.random()*o.length|0];add(c,p[0]);fly(N[p[0]],3.2);pick(p[0])}
const gmap=ids=>{const p=i=>N[i].lat+','+N[i].lon,m=ids.slice(1,-1).slice(0,9);return'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+p(ids[0])+'&destination='+p(ids.at(-1))+(m.length?'&waypoints='+encodeURIComponent(m.map(p).join('|')):'')};
let sheet='peek',dl=null,lastTab='';const sheetH=()=>sheet=='peek'?118:Math.round(innerHeight*(sheet=='half'?.56:.9));
/* ---------- map ---------- */
const cv=$('#map'),g=cv.getContext('2d');let V={x:1225,y:720,k:.5},CW=1,CH=1,DPR=1,need=true,anim=null,L={night:matchMedia('(prefers-color-scheme:dark)').matches||document.documentElement.dataset.theme=='dark',auto:true,pins:true,decor:true,lines:true,names:true,roads:false,follow:false},drag=null,IMG={},feather={},hits=[];
if(document.documentElement.dataset.theme=='light')L.night=false;
window.dirty=()=>{need=true};
const X=x=>(x-V.x)*V.k+CW/2,Y=y=>(y-V.y)*V.k+CH/2,ux=x=>(x-CW/2)/V.k+V.x,uy=y=>(y-CH/2)/V.k+V.y;
function load(k){if(IMG[k])return IMG[k];const i=IMG[k]=new Image();i.src=k+'.jpg';i.onload=()=>{if(k[0]=='t'){const c=document.createElement('canvas');c.width=c.height=1800;const q=c.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='destination-in';for(const v of[0,1]){const G=q.createLinearGradient(0,0,v?1800:0,v?0:1800);G.addColorStop(0,'#0000');G.addColorStop(.07,'#000');G.addColorStop(.93,'#000');G.addColorStop(1,'#0000');q.fillStyle=G;q.fillRect(0,0,1800,1800)}feather[k]=c}need=true};return i}
function clampV(){const mn=Math.max(CW/2850,(CH-(phone()?178:0))/3000,Math.min(CW/2450,CH/1600)*.98);V.k=Math.min(26,Math.max(mn,V.k));const hw=CW/2/V.k,hh=CH/2/V.k;V.x=Math.min(2650-hw,Math.max(-200+hw,V.x));V.y=Math.min(2300-hh+(phone()?178/V.k:0),Math.max(-700+hh,V.y))}
const phone=()=>innerWidth<=820;
function view(pts){let a=1e9,b=1e9,c=-1e9,d=-1e9;pts.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});const ph=phone(),top=ph?86:70,bot=ph?Math.min(sheetH(),CH*.6)+80:140,k=Math.min((CW-(ph?30:210))/(c-a||1),(CH-top-bot)/(d-b||1),9);return{x:(a+c)/2+(ph?0:28)/k,y:(b+d)/2+(bot-top)/2/k,k}}
function to(v,ms=900){if(calm)ms=1;anim={a:{...V},b:v,t:performance.now(),ms};need=true}
const fly=(n,k)=>to({x:n.x,y:n.y,k:Math.max(k,V.k)});
const fit=c=>to(view(c?R[c].pts:[...R.w.pts,...R.b.pts]));
function resize(){const r=cv.getBoundingClientRect(),first=CW==1;DPR=Math.min(2,devicePixelRatio||1);CW=r.width;CH=r.height;cv.width=CW*DPR;cv.height=CH*DPR;if(first&&R.w)V=view([...R.w.pts,...R.b.pts]);need=true;drawBar()}
const sun=(t,o)=>{const h=((t/H+o)%24+24)%24;return h<4.8||h>21.2?1:h<6.3?(6.3-h)/1.5:h>19.7?(h-19.7)/1.5:0};
function poly(p,w){g.beginPath();let lx=-1e4,ly=-1e4;p.forEach((q,i)=>{const x=X(q[0]),y=Y(q[1]);if(!i||i==p.length-1||Math.abs(x-lx)+Math.abs(y-ly)>1.6){i?g.lineTo(x,y):g.moveTo(x,y);lx=x;ly=y}})}
function text(s,x,y,sz,fill,o,font='"Lilita One"'){g.font=`${sz}px ${font},sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=sz/4+1.5;g.strokeStyle=o;g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y)}
function draw(){
 g.setTransform(DPR,0,0,DPR,0,0);const t=time(),pw=pos(R[cur],at(R[cur],t).mi);let nt=L.night?1:0;if(L.auto&&(playing||T>0&&T<1)){const r=R[cur],n=nodeAt(r,at(r,t).mi);nt=sun(t,N[n.id].o)}
 g.fillStyle=nt>.5?'#0e334d':'#1c8fb5';g.fillRect(0,0,CW,CH);g.imageSmoothingQuality='high';
 const im=(k,x,y,w,h,al)=>{const i=load(k),s=k[0]=='t'?feather[k]:ok(i)&&i;if(s&&al>0){g.globalAlpha=al;g.drawImage(s,X(x),Y(y),w*V.k,h*V.k);g.globalAlpha=1}};
 const ta=Math.min(1,Math.max(0,(V.k-1.6)/1.4));
 if(nt<1){im('base-day',-200,-700,2850,3000,1);if(ta)im('teton-day',583.31,331.28,220,220,ta)}
 if(nt>0){im('base-night',-200,-700,2850,3000,nt);if(ta)im('teton-night',583.31,331.28,220,220,ta*nt)}
 const nite=nt>.5;g.lineJoin=g.lineCap='round';
 g.strokeStyle=nite?'#2f8fb0':'#2fb3d6';g.lineWidth=Math.min(4,1+V.k*.8);for(const r of D.riv)if(vis(r.b)){poly(r.p);g.stroke()}
 if(L.lines){g.strokeStyle=nite?'#ffffff66':'#1d244066';g.lineWidth=Math.min(3,1.1+V.k*.4);g.setLineDash([7,6]);for(const r of D.bor)if(vis(r.b)){poly(r.p);g.stroke()}g.setLineDash([])}
 if(L.roads){g.strokeStyle=nite?'#ffffff44':'#1d244055';g.lineWidth=1.6+V.k*.3;for(const e of D.edges){poly(e.P);g.stroke()}}
 if(L.decor){const s=Math.min(44,17*Math.pow(V.k/.6,.62)),lim=phone()&&V.k<.3?4:V.k<.42?2:1;D.decor.forEach(([x,y,k],i)=>{if(i%lim)return;const a=X(x),b=Y(y);if(a<-40||b<-40||a>CW+40||b>CH+40)return;const m=sp(k);if(ok(m)){g.globalAlpha=nite?.75:1;g.drawImage(m,a-s/2,b-s*.8,s,s)}});g.globalAlpha=1}
 if(L.names&&V.k>.5)for(const[n,x,y,a]of D.names)if(a*V.k>9||V.k>1.6)text(n.toUpperCase(),X(x),Y(y),Math.min(24,9+V.k*4),nite?'#ffffff99':'#ffffffdd',nite?'#0a0e2099':'#1d244077');
 // routes
 const rw=Math.min(11,4.2+V.k*1.5);for(const c of cur=='w'?['b','w']:['w','b']){const p=R[c].pts,on=c==cur,w=on?rw*1.15:rw;const off=0;poly(p);g.strokeStyle=INK;g.lineWidth=w+5;g.stroke();g.strokeStyle=S[c].color;g.lineWidth=w;g.stroke();g.strokeStyle='#fff';g.lineWidth=Math.max(1.3,w*.2);g.setLineDash([w*1.1,w*1.5]);g.stroke();g.setLineDash([])}
 // pins
 const box=[];hits=[];const onR={};for(const c of['w','b'])R[c].nodes.forEach(n=>{if(n.stop!==undefined)onR[n.id]=(onR[n.id]||'')+c});
 const pr=n=>(onR[n.i]?0:1)*10+({moose:0}[n.i]??(n.c=='park'?1:n.c=='sight'?2:n.c=='nature'?3:4));
 for(const n of D.sorted=[...D.nodes].sort((a,b)=>pr(a)-pr(b))){const x=X(n.x),y=Y(n.y);if(x<-40||y<-40||x>CW+40||y>CH+50)continue;const r=onR[n.i],big=n.i=='moose';if(!r&&(!L.pins||V.k<.75&&n.c=='city'||V.k<.36))continue;
  if(phone()&&V.k<.3&&!big&&!(n.i==S.w.start||n.i==S.b.start)&&box.some(q=>q[0]<x+15&&q[2]>x-15&&q[1]<y&&q[3]>y-28)){g.fillStyle=r?S[r[0]].color:'#fff';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,5,0,7);g.fill();g.stroke();hits.push([n.i,x,y,12]);continue}const tiny=V.k<.3,s=big?(tiny?44:Math.min(74,48+V.k*4)):r?(tiny?25:Math.min(46,31+V.k*4)):Math.min(38,17+V.k*8);const bb=[x-s*.6,y-s*1.05,x+s*.6,y+4];if(!r&&box.some(q=>q[0]<bb[2]&&q[2]>bb[0]&&q[1]<bb[3]&&q[3]>bb[1])){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(x,y,3.6,0,7);g.fill();g.stroke();hits.push([n.i,x,y,10]);continue}
  box.push(bb);g.fillStyle='#1d244044';g.beginPath();g.ellipse(x,y,s*.34,s*.11,0,0,7);g.fill();
  const cy=y-s*.62;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-s*.52,y-s*.3,x-s*.5,cy);g.arc(x,cy,s*.5,Math.PI,0);g.quadraticCurveTo(x+s*.52,y-s*.3,x,y);g.closePath();g.fillStyle=big?'#ffd23f':r?S[r[0]].color:'#fff';g.fill();if(r&&r.length>1&&!big){g.save();g.clip();g.fillStyle=S.b.color;g.fillRect(x,y-s*1.2,s,s*1.3);g.restore()}g.strokeStyle=INK;g.lineWidth=sel==n.i?5:2.6;g.stroke();
  g.fillStyle='#e9f8fb';g.beginPath();g.arc(x,cy,s*.4,0,7);g.fill();const m=sp(PIN[n.i]||n.c);if(ok(m))g.drawImage(m,x-s*.34,cy-s*.34,s*.68,s*.68);hits.push([n.i,x,cy,s*.55]);
  if((r&&!(phone()&&V.k<.3&&!big&&n.i!=S.w.start&&n.i!=S.b.start))||V.k>1.15||n.c=='park'&&V.k>.8){const z=big?17:r?14:13;g.font=z+'px "Lilita One"';const tw=g.measureText(n.n).width/2+3,tx=x>0&&x<CW?Math.max(tw+3,Math.min(CW-tw-3,x)):x,lb=[tx-tw,y+3,tx+tw,y+z+7];if(!box.some(q=>q!==bb&&q[0]<lb[2]&&q[2]>lb[0]&&q[1]<lb[3]&&q[3]>lb[1])){box.push(lb);text(n.n,tx,y+z+3,z,'#fff',INK)}}}
 // photo bubbles? cars
 for(const c of cur=='w'?['b','w']:['w','b']){const a=at(R[c],t),p=pos(R[c],a.mi),s=S[c],im=carS(s.color,s.car),w=(c==cur?78:66)*(V.k<.3?.72:1),x0=X(p[0]),x=x0>0&&x0<CW?Math.max(w/2,Math.min(CW-w/2,x0)):x0,y=Y(p[1]);if(!ok(im))continue;const bob=a.k=='d'&&playing?Math.sin(performance.now()/70)*1.6:0;const dx=(R.w&&Math.hypot(X(pos(R.w,at(R.w,t).mi)[0])-X(pos(R.b,at(R.b,t).mi)[0]),Y(pos(R.w,at(R.w,t).mi)[1])-Y(pos(R.b,at(R.b,t).mi)[1]))<50)?(c=='w'?34:-34):0;
  g.save();g.translate(x+dx,y+bob-6);if(p[2]<-.01||c=='w'&&p[2]<=0)g.scale(-1,1);g.shadowColor='#0005';g.shadowOffsetY=4*DPR;g.drawImage(im,-w/2,-w*.45,w,w*.6);g.restore();
  if(a.k=='z')text('Zzz',x+dx+26,y-32+Math.sin(performance.now()/300)*3,17,'#fff',INK)}
 // clouds
 if(L.decor&&V.k<2.2){const cl=sp('cloud'),o=calm?0:performance.now()/9000;if(ok(cl))for(let i=0;i<(phone()?V.k<.3?3:5:9);i++){const s=(60+i%3*34)*Math.min(1.5,V.k<.3?.4:.6+V.k),x=X(((i*311+o*(14+i*3))%2700)-120),y=Y(60+(i*487)%1450);g.globalAlpha=nite?.25:.72;g.drawImage(cl,x,y,s*1.5,s)}g.globalAlpha=1}
 if(drag?.ghost){const q=drag.ghost;g.setLineDash([9,8]);g.strokeStyle='#fff';g.lineWidth=8;const a=N[drag.a],b=N[drag.b];for(const[z,c]of[[9,INK],[5,'#fff']]){g.strokeStyle=c;g.lineWidth=z;g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(q[0],q[1]);g.lineTo(X(b.x),Y(b.y));g.stroke()}g.setLineDash([]);if(drag.near){const n=N[drag.near];g.strokeStyle='#ffd23f';g.lineWidth=6;g.beginPath();g.arc(X(n.x),Y(n.y)-16,30,0,7);g.stroke();text(n.n,q[0],q[1]-46,20,'#fff',INK)}}
}
const vis=b=>X(b[2])>0&&X(b[0])<CW&&Y(b[3])>0&&Y(b[1])<CH;
function drawBar(){const c=$('#scr canvas');if(!R.w||!c)return;const w=c.clientWidth,h=c.clientHeight,q=c.getContext('2d');if(c.width!=w*DPR){c.width=w*DPR;c.height=h*DPR}q.setTransform(DPR,0,0,DPR,0,0);q.clearRect(0,0,w,h);
 for(const k of cur=='w'?['b','w']:['w','b']){const r=R[k];q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=2){const t=lerpW(x/w,1,0),a=at(r,t);q.lineTo(x,h-4-elAt(r,a.mi)/11000*(h-6))}q.lineTo(w,h);q.closePath();q.globalAlpha=k==cur?1:.45;q.fillStyle=S[k].color;q.fill();q.globalAlpha=1;q.strokeStyle=INK;q.lineWidth=2;q.stroke()}
 const r=R[cur];q.fillStyle='#1d244055';r.seg.forEach(s=>{if(s.k=='z'){const a=lerpW(s.t0,0,1)*w,b=lerpW(s.t1,0,1)*w;q.fillRect(a,0,Math.max(2,b-a),h)}});
 const x=T*w;q.fillStyle='#ffd23f';q.strokeStyle=INK;q.lineWidth=2.5;q.beginPath();q.roundRect(Math.min(w-9,Math.max(1,x-4)),1,8,h-2,4);q.fill();q.stroke()}
function now(){const t=time();$('#now').innerHTML=['w','b'].map(c=>{const r=R[c],a=at(r,t),n=N[nodeAt(r,a.mi).id],st=a.k=='w'?'leaves '+fd(r.t0,N[S[c].start].o):a.k=='e'?'at the finish':a.k=='z'?'asleep near '+n.n:a.k=='s'?'exploring '+n.n:'driving near '+n.n+', '+n.s;return`<span><i class="dot" style="background:${esc(S[c].color)}"></i><b>${WHO[c].split(' ')[0]}</b> ${esc(st)}</span>`}).join('')+`<span>${fd(t,N[nodeAt(R[cur],at(R[cur],t).mi).id].o)}, ${ft(t,N[nodeAt(R[cur],at(R[cur],t).mi).id].o)}</span>`;$('#scr').setAttribute('aria-valuenow',Math.round(T*100))}
let lt=0,lb=0;function frame(ts){requestAnimationFrame(frame);if(window.riding)return;const d=Math.min(60,ts-lt);lt=ts;
 if(playing){T=Math.min(1,T+d/52e3*speed);if(T>=1){playing=false;$('#play').innerHTML=ic('play');toast('Everybody made it to the Tetons!')}need=true;if(ts-lb>90){lb=ts;drawBar();now()}
  if(L.follow){const p=pos(R[cur],at(R[cur],time()).mi);const f=1-Math.pow(.002,d/1000);V.x+=(p[0]-V.x)*f;V.y+=(p[1]-V.y+(CH<500?28:20)/V.k)*f;V.k+=((V.k<2.2?2.4:V.k)-V.k)*f*.5}}
 if(anim){const u=Math.min(1,(ts-anim.t)/anim.ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,a=anim.a,b=anim.b;V.k=a.k*Math.pow(b.k/a.k,e);V.x=a.x+(b.x-a.x)*e;V.y=a.y+(b.y-a.y)*e;if(u>=1)anim=null;need=true}
 if(!calm&&L.decor&&ts-(frame.c||0)>66){frame.c=ts;need=true}
 if(need){need=false;clampV();draw()}}
/* ---------- map input ---------- */
const PT=new Map();let mv=0,hold,pinch;
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function near(q){let b=null,bd=18;for(const p of R[cur].pts){const d=Math.hypot(X(p[0])-q[0],Y(p[1])-q[1]);if(d<bd){bd=d;b=p}}return b}
function grab(q){const p=near(q);if(!p)return false;const s=S[cur],a=[s.start,...s.stops.map(x=>x.id),s.end];drag={i:p[3],a:a[p[3]],b:a[p[3]+1],ghost:q};need=true;return true}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const q=loc(e);PT.set(e.pointerId,q);anim=null;mv=0;if(PT.size==1){const h=hits.some(h=>Math.hypot(h[1]-q[0],h[2]-q[1])<h[3]);if(!h&&near(q)){if(e.pointerType=='mouse')drag={wait:q};else hold=setTimeout(()=>{if(mv<8&&PT.size==1){grab(q);navigator.vibrate?.(20);toast('Now drag the road to a new stop')}},380)}}else{clearTimeout(hold);drag=null;pinch=null}};
cv.onpointermove=e=>{const q=loc(e),o=PT.get(e.pointerId);if(!o){if(e.pointerType=='mouse')cv.style.cursor=hits.some(h=>Math.hypot(h[1]-q[0],h[2]-q[1])<h[3])?'pointer':near(q)?'copy':'grab';return}
 mv+=Math.hypot(q[0]-o[0],q[1]-o[1]);PT.set(e.pointerId,q);
 if(PT.size==2){const[a,b]=[...PT.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){const wx=ux(pinch.m[0]),wy=uy(pinch.m[1]);V.k*=d/pinch.d;clampV();V.x=wx-(m[0]-CW/2)/V.k;V.y=wy-(m[1]-CH/2)/V.k}pinch={m,d};need=true;return}
 if(drag?.wait&&mv>5)grab(drag.wait);
 if(drag?.ghost){drag.ghost=q;let b=null,bd=48;for(const n of D.nodes){const z=Math.hypot(X(n.x)-q[0],Y(n.y)-q[1]);if(z<bd&&!has(cur,n.i)){bd=z;b=n.i}}drag.near=b;need=true;return}
 if(mv>6){clearTimeout(hold);V.x-=(q[0]-o[0])/V.k;V.y-=(q[1]-o[1])/V.k;need=true}};
cv.onpointerup=cv.onpointercancel=e=>{const q=loc(e);PT.delete(e.pointerId);pinch=null;clearTimeout(hold);if(drag?.ghost){const d=drag;drag=null;need=true;if(d.near&&e.type=='pointerup'){add(cur,d.near,d.i);pick(d.near)}return}drag=null;if(mv<8&&e.type=='pointerup'){let b=null,bd=1e9;for(const h of hits){const z=Math.hypot(h[1]-q[0],h[2]-q[1]);if(z<h[3]+7&&z<bd){bd=z;b=h[0]}}b?pick(b):pick(null)}};
cv.addEventListener('wheel',e=>{e.preventDefault();const q=loc(e),wx=ux(q[0]),wy=uy(q[1]);V.k*=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016));clampV();V.x=wx-(q[0]-CW/2)/V.k;V.y=wy-(q[1]-CH/2)/V.k;anim=null;need=true},{passive:false});
cv.onkeydown=e=>{const m={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(m){V.x+=m[0]/V.k;V.y+=m[1]/V.k}else if(e.key=='+'||e.key=='=')V.k*=1.3;else if(e.key=='-')V.k/=1.3;else return;e.preventDefault();need=true};
/* ---------- place card ---------- */
function pick(id){if(id&&phone()&&sheet!='peek')setSheet('peek');sel=id;need=true;const p=$('#pop');if(!id){p.hidden=true;return}const n=N[id],ph=PH[id]||[];
 p.innerHTML=(ph.length?`<div class="ph">${ph.map((x,i)=>`<img src="img/${x.f}" alt="${esc(x.t)}" data-lb="${id}:${i}" loading="lazy">`).join('')}</div>`:'')+`<button class="x" data-a="close" aria-label="Close">${ic('x')}</button><div class="in"><h2>${esc(n.n)}</h2><p>${esc(n.b)}</p><p class="note">${n.s}, ${n.e.toLocaleString('en-US')} ft${ph.length>1?`. Swipe for ${ph.length} photos.`:''}</p>`+
 ['w','b'].map(c=>{const s=S[c];if(s.start==id||s.end==id)return`<button disabled>${WHO[c]} ${s.start==id?'start':'finish'} here</button>`;if(has(c,id))return`<button data-a="drop" data-c="${c}" data-i="${id}">Remove from ${WHO[c]}</button>`;const b=best(c,id);return`<button class="go" style="--ac:${esc(s.color)}" data-a="add" data-c="${c}" data-i="${id}">Add for ${phone()?WHO[c].split(' ')[0]:WHO[c]} ${b.x<.05&&b.mi<4?'(on the way)':`+${mi(Math.max(0,b.mi))}, +${hm(Math.max(0,b.x))}`}</button>`}).join('')+'</div>';p.hidden=false;p.scrollTop=0}
function lbox(v){const[i,k]=v.split(':'),x=PH[i][k];$('#lb').innerHTML=`<div><img src="img/${x.f}" alt="${esc(x.t)}"><p>${esc(x.t)}<br><small>Photo: ${esc(x.a)}, ${esc(x.l)}. <a href="${esc(x.u)}" target="_blank" rel="noopener">Source</a></small></p></div><button data-a="lbx">Close</button>`;$('#lb').hidden=false}
/* ---------- panel ---------- */
const TABS=['Route','Days','Photo ride','Costs','Tetons','Pack','Setup'];
const opts=(sel)=>[...D.nodes].sort((a,b)=>a.n.localeCompare(b.n)).map(n=>`<option value="${n.i}"${n.i==sel?' selected':''}>${esc(n.n)}, ${n.s}</option>`).join('');
function arrive(){const o=c=>N[S[c].end].o,a=R.w.t1,b=R.b.t1,same=S.w.end==S.b.end,dA=fd(a,o('w')),dB=fd(b,o('b')),d=Math.abs(a-b)/H;return{same:dA==dB&&same,txt:dA==dB?`Both crews arrive ${dA}. ${a<b?'Will and Hayley':'Brady and Meghan'} get there first, by ${hm(d)}.`:`${a<b?'Will and Hayley arrive '+dA+', Brady and Meghan '+dB:'Brady and Meghan arrive '+dB+', Will and Hayley '+dA}.`}}
function cost(c){const s=S[c],r=R[c],fuel=s.fuel=='ev'?r.mi*s.wh/1000*s.kwh:r.mi/s.mpg*s.gas,sleep=r.nights*s.nightly,food=r.days.length*s.food*s.people;return{fuel,sleep,food,total:fuel+sleep+food}}
function sugg(q=''){const s=q.trim().toLowerCase();let o=D.nodes.filter(n=>!has(cur,n.i)&&(filt=='all'||n.c==filt)&&(!s||(n.n+' '+n.s+' '+n.b).toLowerCase().includes(s))).map(n=>[n,best(cur,n.i)]).sort((a,b)=>a[1].x-b[1].x);if(!s&&filt=='all')o=o.filter(x=>x[0].c!='city');return o.slice(0,s?8:6).map(([n,b])=>`<button data-a="see" data-i="${n.i}">${img(n.i)?`<img src="${img(n.i)}" alt="" loading="lazy">`:'<i></i>'}<span>${esc(n.n)}, ${n.s}<small>${esc(n.b)}</small></span><b>${b.x<.05?'On the way':'+'+hm(b.x)}</b></button>`).join('')||'<p>No match. Try a state or a nearby city.</p>'}
const VIEW={
Route(){const s=S[cur],r=R[cur],key=s.stops.map(x=>x.id).join();
 return`<div class="stats"><div><b>${mi(r.mi)}</b><span>${r.uniq.length} states</span></div><div><b>${hm(r.hr)}</b><span>driving</span></div><div><b>${r.days.length} ${r.days.length>1?'days':'day'}</b><span>${r.nights} ${r.nights==1?'night':'nights'} out</span></div></div>
 <div><h3>Pick a style, then change anything</h3><p class="note sync">${esc(sync)}</p></div><div class="pre">${PRE[cur].map((p,i)=>`<button data-a="pre" data-n="${i}" aria-pressed="${p[2].join()==key}">${`<img src="${img(p[3])}" alt="">`}<span>${p[0]}</span><small>${p[1]}</small></button>`).join('')}</div>
 <ol class="st">${stop(s.start,'start')}${s.stops.map((x,i)=>stop(x.id,i,x.h)).join('')}${stop(s.end,'end')}</ol>
 <div class="row"><button data-a="surprise" class="sun">Surprise detour</button><button data-a="rev">Flip stop order</button><button data-a="opt">Tidy order</button></div>
 <div><h3>Add a stop</h3><p class="note">Or drag the road on the map onto any pin. On a phone, press and hold the road first.</p></div>
 <input id="q" type="search" placeholder="Search parks, cities, states" aria-label="Search for a stop"><div class="chips">${[['all','Near the route'],['park','Parks'],['nature','Nature'],['sight','Oddities'],['city','Cities']].map(([k,t])=>`<button data-a="filt" data-k="${k}" aria-pressed="${filt==k}">${t}</button>`).join('')}</div><div class="sg" id="sg">${sugg()}</div>
 <div class="row"><a class="btn" target="_blank" rel="noopener" href="${gmap([s.start,...s.stops.map(x=>x.id),s.end])}">Open in Google Maps</a><button data-a="gpx" id="gpx"${dl?'':' hidden'}>Download GPX</button></div>${s.stops.length>9?'<p class="note">Google Maps takes nine stops, so later ones are left out of that link.</p>':''}
 <p class="note">Drive times are estimates at a typical highway pace, with no traffic. Check a live map before you leave. Highest point: ${Math.round(r.max[1]).toLocaleString('en-US')} ft. States in order: ${r.uniq.join(', ')}.</p>`},
Days(){const s=S[cur],r=R[cur],a=arrive();return`<div class="fact"><h3>${a.same?'Same-day arrival':'Different arrival days'}</h3><p>${a.txt}</p></div>
 <div class="g2"><label>Meet at the Tetons<input type="date" id="meet" value="${S.meet}"></label><label>&nbsp;<button data-a="sync" class="go">Sync both crews</button></label>
 <label>${WHO[cur]} leave<input type="date" id="f-depart" data-f="depart" value="${s.depart}"></label><label>Wheels roll at<select id="f-leave" data-f="leave">${[4,5,6,7,8,9,10,11,12].map(h=>`<option value="${h}"${h==s.leave?' selected':''}>${h%12||12}:00 ${h<12?'am':'pm'}</option>`).join('')}</select></label></div>
 <label>Longest driving day: ${s.max} hours<input type="range" id="f-max" data-f="max" min="3" max="15" value="${s.max}"></label>
 ${r.days.map((d,i)=>{const ids=[d.fid,...d.items.filter(x=>x.h).map(x=>x.id),d.sleep||S[cur].end].filter((x,k,z)=>x!=z[k-1]),tot=24*H,dayStart=Math.floor((d.t0+d.off0*H)/864e5)*864e5-d.off0*H;const tl=r.seg.filter(x=>x.t0>=d.t0-1&&x.t1<=d.t1+1&&x.k!='z');let last=dayStart;const bars=tl.map(x=>{const gap=(x.t0-last)/tot*100;last=x.t1;return(gap>.05?`<i style="width:${gap}%"></i>`:'')+`<i class="${x.k}" style="width:${(x.t1-x.t0)/tot*100}%"></i>`}).join('');
 return`<div class="day"><header><h3>Day ${i+1}, ${fd(d.t0,d.off0)}</h3><b>${mi(d.mi1-d.mi0)}</b></header><div class="in"><div class="tl" aria-hidden="true">${bars}</div><p><b>${ft(d.t0,d.off0)}</b> leave ${esc(d.from)}</p>${d.items.filter(x=>x.h).map(x=>`<p><b>${ft(x.t,x.off)}</b> ${esc(N[x.id].n)}${x.h=='z'?'':', '+hm(+x.h)}</p>`).join('')}<p><b>${ft(d.t1,d.off)}</b> ${d.end?'arrive at '+esc(N[S[cur].end].n):'sleep '+(d.near?'near ':'in ')+esc(N[d.sleep].n)+', '+N[d.sleep].s}</p><p class="note">${hm(d.hr)} of driving${d.items.some(x=>!x.h)?'. Passing '+d.items.filter(x=>!x.h).map(x=>esc(N[x.id].n)).join(', '):''}.</p>
 <div class="row"><a class="btn" target="_blank" rel="noopener" href="${gmap(ids.length>1?ids:[d.fid,S[cur].end])}">Navigate</a>${d.end?'':`<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent('free camping near '+N[d.sleep].n+' '+N[d.sleep].s)}">Find camping</a>`}</div></div></div>`}).join('')}
 <button data-a="copy">Copy this itinerary</button>
 <div><h3>Meet up before the Tetons</h3><p class="note">Places that cost the two crews the least extra driving combined. Adding one puts it on both routes.</p></div><div class="sg">${meetups().map(([id,,a,b])=>`<button data-a="both" data-i="${id}">${img(id)?`<img src="${img(id)}" alt="" loading="lazy">`:'<i></i>'}<span>${esc(N[id].n)}, ${N[id].s}<small>Will +${hm(Math.max(0,a.x))}, Brady +${hm(Math.max(0,b.x))}</small></span><b>Add</b></button>`).join('')}</div>`},
'Photo ride'(){const fly=!!window.startFly&&!!SHARE,btn=(a,k,t)=>`<button class="go" style="--ac:${k=='t'?'#7a5fd6':esc(S[k].color)};min-height:58px;font-size:18px" data-a="${a}" data-k="${k}">${ic('film')} ${t}</button>`;return(fly?`<h2>Zoom ride</h2><p>Real driving footage and satellite flights between stops, then a walk through each place. The drives are shuffled every time.</p>${btn('zoom','w','Will & Hayley')}${btn('zoom','b','Brady & Meghan')}${btn('zoom','t','Just the Tetons')}`:'')+`<h2>Cartoon billboard ride</h2><p>Every place on the route is a billboard. Drag or scroll to drive through them.</p>${btn('ride','w','Will & Hayley')}${btn('ride','b','Brady & Meghan')}${btn('ride','t','Just the Tetons')}
 <details><summary>Photo credits (${Object.values(PH).flat().length} photos)</summary><div class="note">${Object.values(PH).flat().map(x=>`<p><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>, ${esc(x.a)}, ${esc(x.l)}</p>`).join('')}<p>Photos are cropped, framed and given camera movement. Driving footage is by NPS/Brian Whitehead, filmed in Zion, sped up and blurred. Satellite imagery is from the USGS, terrain from the public Terrain Tiles dataset.</p></div></details>`},
Costs(){const s=S[cur],r=R[cur],k=cost(cur),o={w:cost('w'),b:cost('b')},mx=Math.max(o.w.total,o.b.total,1);const f=(n,l,st)=>`<label>${l}<input type="number" inputmode="decimal" id="f-${n}" data-f="${n}" min="0" step="${st}" value="${s[n]}"></label>`;
 return`<div class="fact"><h2>${$$(k.total)} for ${WHO[cur]}</h2><p>${$$(k.total/s.people)} each, one way.</p></div>
 <div class="bars"><div><span>${s.fuel=='ev'?'Charging':'Gas'}</span><u style="width:${k.fuel/k.total*100}%;background:var(--ac)"></u><b>${$$(k.fuel)}</b></div><div><span>Food</span><u style="width:${k.food/k.total*100}%;background:var(--sun)"></u><b>${$$(k.food)}</b></div><div><span>Sleeping</span><u style="width:${k.sleep/k.total*100}%;background:#7a5fd6"></u><b>${$$(k.sleep)}</b></div></div>
 <h3>Crew against crew</h3><div class="bars">${['w','b'].map(c=>`<div><span>${WHO[c].split(' ')[0]}</span><u style="width:${o[c].total/mx*100}%;background:${esc(S[c].color)}"></u><b>${$$(o[c].total)}</b></div>`).join('')}</div>
 <h3>Change the numbers</h3><div class="g2"><label>Runs on<select id="f-fuel" data-f="fuel"><option value="gas"${s.fuel=='gas'?' selected':''}>Gas</option><option value="ev"${s.fuel=='ev'?' selected':''}>Electric</option></select></label>${f('people','People in the car',1)}${s.fuel=='ev'?f('kwh','Dollars per kWh','.01')+f('wh','Watt-hours per mile',5):f('gas','Dollars per gallon','.01')+f('mpg','Miles per gallon',1)}${f('nightly','Sleeping, per night',5)}${f('food','Food, per person a day',5)}</div>
 <p class="note">Starting prices are AAA national averages from mid-December 2026: about $3.40 a gallon and 42 cents per kWh at public chargers. California gas runs well above that. Sleeping starts at $0 for free campsites. Park entry fees are not counted.</p>`},
Tetons(){const d=Math.ceil((day0(S.meet)-Date.now())/864e5),a=arrive();return`<canvas id="scene" aria-label="Both cars meeting under the Teton range"></canvas><div class="fact"><h2>${d>0?d+' days to go':'It is Teton time'}</h2><p>${a.txt}</p></div><button class="go" style="--ac:#7a5fd6" data-a="${SHARE&&window.startFly?'zoom':'ride'}" data-k="t">${ic('film')} Zip through the Tetons</button>
 <div><h3>Hikes to argue about</h3>${[['Taggart Lake','3 mi','Easy. The best short payoff, with the Grand right over the water.'],['Hidden Falls and Inspiration Point','5.8 mi','2.2 miles if you take the Jenny Lake boat. Moderate with a steep finish.'],['Taggart and Bradley Lakes','5.9 mi','Two moraine lakes in one loop. Moderate.'],['Jenny Lake Loop','7.1 mi','1,040 ft of climbing spread around the whole shore.'],['Cascade Canyon to the forks','9 mi','Using the boat. Moose country, walls on both sides.'],['Amphitheater Lake','10.1 mi','2,958 ft up. Strenuous, and usually still buried in snow in May.']].map(h=>`<div class="hike"><b>${h[0]}</b><b>${h[1]}</b><small>${h[2]}</small></div>`).join('')}</div>
 <div class="fact"><h3>What late May is like</h3><p>Teton Park Road normally opens to cars May 1. Lower lakes are usually clear, but high trails hold snow into summer. Moose-Wilson Road has construction scheduled into June 2027. Colter Bay and other services open in stages through May.</p></div>
 <div class="row"><a class="btn" href="https://home.nps.gov/grte/planyourvisit/road-construction.htm" target="_blank" rel="noopener">Road status</a><a class="btn" href="https://www.nps.gov/grte/planyourvisit/hours.htm" target="_blank" rel="noopener">Opening dates</a></div><button data-a="zoomt">Show the Tetons on the map</button>`},
Pack(){const n=S.pack.filter(p=>p.d).length;return`<h2>${n} of ${S.pack.length} packed</h2><p class="note">One shared list for both crews.</p><div>${S.pack.map((p,i)=>`<label class="chk"><input type="checkbox" id="pk${i}" data-p="${i}"${p.d?' checked':''}><span>${esc(p.t)}</span><button data-a="unpack" data-n="${i}" aria-label="Remove ${esc(p.t)}">${ic('x')}</button></label>`).join('')}</div><form id="pf" class="row"><input id="pi" placeholder="Add something" aria-label="Add something to pack" maxlength="120" style="flex:3"><button class="go">Add</button></form>`},
Setup(){const s=S[cur];return`<h2>${WHO[cur]}'s ride</h2><div style="background:var(--card);border:3px solid var(--ink);border-radius:18px;padding:14px;text-align:center"><div style="max-width:260px;margin:auto">${car(s.color,s.car)}</div></div>
 <div class="g2"><label>Vehicle<select id="f-car" data-f="car">${[['sedan','Sedan'],['suv','SUV'],['van','Van'],['truck','Pickup']].map(([k,t])=>`<option value="${k}"${k==s.car?' selected':''}>${t}</option>`).join('')}</select></label><label>Paint and route color<input type="color" id="f-color" data-f="color" value="${s.color}"></label>
 <label>Start<select id="f-start" data-f="start">${opts(s.start)}</select></label><label>Finish<select id="f-end" data-f="end">${opts(s.end)}</select></label></div><label>Breaks: ${s.brk} minutes per hour driven<input type="range" id="f-brk" data-f="brk" min="0" max="30" value="${s.brk}"></label><p class="note">Covers fuel or charging, food and bathrooms. It moves every arrival time.</p>
 <button data-a="reset">Reset both routes to the originals</button><p class="note sync">${esc(sync)}</p>`}};
const HR=[[0,'Drive past'],[.5,'30 min'],[1,'1 hour'],[2,'2 hours'],[3,'3 hours'],[5,'Half day'],[8,'Full day'],['z','Sleep here']];
function stop(id,i,h){const n=N[id],e=typeof i=='string',s=S[cur].stops.length;return`<li><button class="pin" data-a="see" data-i="${id}" aria-label="Show ${esc(n.n)}" style="background-image:url(${img(id)})"></button><div>${esc(n.n)}<small>${e?(i=='start'?'Start':'Finish'):n.s}</small>${e?'':`<select data-h="${i}" id="h${i}" aria-label="Time at ${esc(n.n)}">${HR.map(([v,t])=>`<option value="${v}"${String(v)==String(h)?' selected':''}>${t}</option>`).join('')}</select>`}</div>${e?'':`<span class="ctl"><button data-a="mv" data-n="${i}" data-d="-1" aria-label="Move up"${i?'':' disabled'}>${ic('up')}</button><button class="dn" data-a="mv" data-n="${i}" data-d="1" aria-label="Move down"${i<s-1?'':' disabled'}>${ic('down')}</button><button data-a="drop" data-c="${cur}" data-i="${id}" aria-label="Remove">${ic('x')}</button></span>`}</li>`}

function setSheet(k){sheet=k;const s=$('#side');s.classList.toggle('peek',k=='peek');s.classList.toggle('full',k=='full');document.documentElement.style.setProperty('--sh',sheetH()+'px');if(phone()&&k!='peek')$('#pop').hidden=true,sel=null;need=true}
function render(){document.documentElement.style.setProperty('--w',S.w.color);document.documentElement.style.setProperty('--b',S.b.color);document.documentElement.style.setProperty('--ac',S[cur].color);
 $('#crew').innerHTML=['w','b'].map(c=>`<button data-a="crew" data-c="${c}" aria-pressed="${cur==c}">${car(S[c].color,S[c].car)}<span>${WHO[c]}<small>${mi(R[c].mi)}</small></span></button>`).join('');
 $('#tabs').innerHTML=TABS.map(t=>`<button role="tab" data-a="tab" data-t="${t}" aria-selected="${t==tab}">${t}</button>`).join('');
 const b=$('#body'),y=b.scrollTop,tx=$('#tabs').scrollLeft,px=$('.pre')?.scrollLeft||0,f=document.activeElement?.id;b.innerHTML=VIEW[tab]();b.scrollTop=lastTab==tab+cur?y:0;$('#tabs').scrollLeft=tx;if($('.pre'))$('.pre').scrollLeft=lastTab==tab+cur?px:0;lastTab=tab+cur;if(f&&b.querySelector('#'+CSS.escape(f)))$('#'+CSS.escape(f)).focus({preventScroll:true});
 $('#undo')&&($('#undo').disabled=!hist.length,$('#redo').disabled=!fut.length);if(tab=='Tetons')scene();if(sel&&!(phone()&&sheet!='peek'))pick(sel);drawBar();now()}
function scene(){const c=$('#scene');if(!c)return;const w=c.clientWidth,h=c.clientHeight,q=c.getContext('2d');c.width=w*2;c.height=h*2;q.scale(2,2);const G=q.createLinearGradient(0,0,0,h);G.addColorStop(0,'#5a4fd0');G.addColorStop(.45,'#ff8fb1');G.addColorStop(.75,'#ffd23f');q.fillStyle=G;q.fillRect(0,0,w,h);q.fillStyle='#fff6b0';q.beginPath();q.arc(w*.82,h*.42,22,0,7);q.fill();tetons(q,-w*.04,h*.1,w*1.08,h*.58);
 q.fillStyle='#1fa35b';q.beginPath();q.moveTo(0,h*.72);for(let i=0;i<=24;i++){q.lineTo(i/24*w,h*.68);q.lineTo((i+.5)/24*w,h*(.6-.05*(i*7%3)))}q.lineTo(w,h);q.lineTo(0,h);q.fill();q.strokeStyle=INK;q.lineWidth=2.5;q.stroke();q.fillStyle='#8fd86b';q.fillRect(0,h*.72,w,h);q.fillStyle='#27a5e4';q.beginPath();q.moveTo(w*.3,h*.72);q.bezierCurveTo(w*.7,h*.75,w*.2,h*.8,w*.6,h*.84);q.lineTo(w*.75,h*.84);q.bezierCurveTo(w*.4,h*.79,w*.8,h*.76,w*.36,h*.72);q.fill();q.stroke();q.fillStyle='#4b4a6b';q.fillRect(0,h*.86,w,h*.14);q.strokeRect(-5,h*.86,w+10,h);q.strokeStyle='#ffd23f';q.lineWidth=4;q.setLineDash([16,14]);q.beginPath();q.moveTo(0,h*.94);q.lineTo(w,h*.94);q.stroke();
 const put=()=>{const a=carS(S.b.color,S.b.car),b=carS(S.w.color,S.w.car),m=sp('moose')&&0;if(ok(a))q.drawImage(a,w*.18,h*.7,96,58);if(ok(b)){q.save();q.translate(w*.82,h*.7);q.scale(-1,1);q.drawImage(b,0,0,96,58);q.restore()}const z=sp('bison');if(ok(z))q.drawImage(z,w*.04,h*.68,32,32)};put();setTimeout(put,250)}
function itin(){const s=S[cur],r=R[cur];return`${WHO[cur]}: ${N[s.start].n} to ${N[s.end].n}\n${mi(r.mi)}, ${hm(r.hr)} of driving\n\n`+r.days.map((d,i)=>`Day ${i+1}, ${fd(d.t0,d.off0)} (${mi(d.mi1-d.mi0)}, ${hm(d.hr)})\n  ${ft(d.t0,d.off0)} leave ${d.from}\n${d.items.filter(x=>x.h).map(x=>`  ${ft(x.t,x.off)} ${N[x.id].n}\n`).join('')}  ${ft(d.t1,d.off)} ${d.end?'arrive '+N[s.end].n:'sleep '+(d.near?'near ':'in ')+N[d.sleep].n+', '+N[d.sleep].s}`).join('\n\n')}
function gpx(){const r=R[cur],s=S[cur];return`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Road to the Tetons" xmlns="http://www.topografix.com/GPX/1/1"><rte><name>${esc(WHO[cur])} to the Tetons</name>${r.nodes.map(n=>`<rtept lat="${N[n.id].lat}" lon="${N[n.id].lon}"><name>${esc(N[n.id].n)}</name></rtept>`).join('')}</rte></gpx>`}
const ACT={crew:d=>{cur=d.c;render();fit(cur)},tab:d=>{const c=phone()&&tab==d.t&&sheet!='peek';tab=d.t;if(phone())setSheet(c?'peek':sheet=='peek'?'half':sheet);render()},pre:d=>{const p=PRE[cur][d.n];change(()=>{S[cur].stops=p[2].map(id=>({id,h:2}));S[cur].start=DEF(cur).start;S[cur].end='moose'},p[0]);fit(cur)},see:d=>{if(phone())setSheet('peek');fly(N[d.i],2.2);pick(d.i)},close:()=>pick(null),
 mv:d=>change(()=>{const a=S[cur].stops,i=+d.n,j=i+ +d.d;[a[i],a[j]]=[a[j],a[i]]}),drop:d=>drop(d.c,d.i),add:d=>{if(cur!=d.c)cur=d.c;add(d.c,d.i)},filt:d=>{filt=d.k;render()},surprise,rev:()=>change(()=>S[cur].stops.reverse(),'Stop order flipped'),
 opt:()=>change(()=>{const s=S[cur],l=s.stops;s.stops=[];[...l].sort((a,b)=>dist(s.start,b.id)-dist(s.start,a.id)).forEach(x=>s.stops.splice(best(cur,x.id).i,0,x))},'Stops put in the shortest sensible order'),
 sync:together,both:d=>change(()=>{for(const c of['w','b'])if(!has(c,d.i))S[c].stops.splice(best(c,d.i).i,0,{id:d.i,h:2})},'Meetup added to both routes: '+N[d.i].n),copy:()=>navigator.clipboard.writeText(itin()).then(()=>toast('Itinerary copied'),()=>toast('Copying was blocked here')),
 gpx:()=>dl?.save({filename:'teton-route-'+(cur=='w'?'bristol':'san-diego')+'.gpx',data:new Blob([gpx()],{type:'application/gpx+xml'})}).catch(()=>toast('Download was cancelled')),ride:d=>startRide(d.k),zoom:d=>startFly(d.k),zoomt:()=>(phone()&&setSheet('peek'),0)||to({x:N.moose.x,y:N.moose.y-8,k:6}),unpack:d=>change(()=>S.pack.splice(+d.n,1)),
 reset:()=>change(()=>{S.w=DEF('w');S.b=DEF('b')},'Routes reset. Undo brings yours back.'),lbx:()=>$('#lb').hidden=true};
document.addEventListener('click',e=>{const i=e.target.closest('[data-lb]');if(i)return lbox(i.dataset.lb);if(e.target.id=='lb')return ACT.lbx();const b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a]){e.preventDefault();ACT[b.dataset.a](b.dataset)}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.f)change(()=>{const n=clean({[cur]:{...S[cur],[d.f]:t.value}});S[cur]=n[cur]});else if(d.h!==undefined)change(()=>S[cur].stops[d.h].h=t.value=='z'?'z':+t.value);else if(d.p!==undefined)change(()=>S.pack[d.p].d=t.checked);else if(t.id=='meet'&&t.value)change(()=>S.meet=t.value);else if(d.l)(L[d.l]=t.checked,need=true)});
document.addEventListener('input',e=>{if(e.target.id=='q')$('#sg').innerHTML=sugg(e.target.value)});
document.addEventListener('submit',e=>{e.preventDefault();const v=$('#pi').value.trim();if(v)change(()=>S.pack.push({t:v,d:false}));$('#pi')?.focus()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('#lb').hidden)ACT.lbx();else if(window.riding)endRide();else pick(null)}if((e.ctrlKey||e.metaKey)&&e.key=='z'&&!/INPUT/.test(e.target.tagName)){e.preventDefault();e.shiftKey?step(fut,hist):step(hist,fut)}});
$('#tools').innerHTML=[['in','plus','Zoom in'],['out','minus','Zoom out'],['fit','fit','Show both routes'],['lay','lay','Map layers'],['undo','undo','Undo'],['redo','redo','Redo']].map(([i,k,t])=>`<button id="${i}" aria-label="${t}" title="${t}">${ic(k)}</button>`).join('');
$('#in').onclick=()=>to({...V,k:Math.min(26,V.k*1.7)},260);$('#out').onclick=()=>to({...V,k:V.k/1.7},260);$('#fit').onclick=()=>fit();$('#undo').onclick=()=>step(hist,fut);$('#redo').onclick=()=>step(fut,hist);
$('#layers').innerHTML=[['pins','Places'],['decor','Critters and clouds'],['names','State names'],['lines','State lines'],['roads','Every road option'],['auto','Real day and night'],['night','Night map'],['follow','Follow the car']].map(([k,t])=>`<label><input type="checkbox" id="l-${k}" data-l="${k}"${L[k]?' checked':''}>${t}</label>`).join('');
$('#lay').onclick=()=>$('#layers').hidden=!$('#layers').hidden;
$('#play').innerHTML=ic('play');$('#play').onclick=()=>{if(T>=1)T=0;playing=!playing;$('#bar').classList.toggle('on',playing||T>0);$('#play').innerHTML=ic(playing?'pause':'play');$('#play').setAttribute('aria-label',playing?'Pause':'Play the trip');need=true};
$('#spd').onclick=()=>{speed=speed==1?2:speed==2?4:speed==4?.5:1;$('#spd').textContent=speed+'x'};
{const s=$('#scr'),mvT=e=>{const r=s.getBoundingClientRect();T=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));need=true;drawBar();now()};s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);mvT(e);s.onpointermove=mvT};s.onpointerup=s.onpointercancel=()=>s.onpointermove=null;s.onkeydown=e=>{const d={ArrowRight:.01,ArrowLeft:-.01}[e.key];if(d){T=Math.min(1,Math.max(0,T+d));need=true;drawBar();now()}}}
/* ---------- phone sheet ---------- */
$('#grab').onclick=()=>{if(!$('#grab').moved)setSheet(sheet=='peek'?'half':'peek')};
{const s=$('#side');let d=null;for(const e of[$('#grab'),$('#crew')]){e.addEventListener('pointerdown',v=>{if(phone())d={y:v.clientY,h:sheetH(),m:0};$('#grab').moved=false});}
 addEventListener('pointermove',v=>{if(!d)return;const dy=d.y-v.clientY;if(Math.abs(dy)<7&&!d.m)return;d.m=1;$('#grab').moved=true;s.classList.add('drag');document.documentElement.style.setProperty('--sh',Math.max(118,Math.min(innerHeight*.9,d.h+dy))+'px')});
 const up=v=>{if(!d)return;const q=d;d=null;s.classList.remove('drag');if(!q.m)return;const h=q.h+q.y-v.clientY,dy=q.y-v.clientY,o=['peek','half','full'],i=o.indexOf(sheet);setSheet(Math.abs(dy)>40?o[Math.max(0,Math.min(2,i+(dy>0?1:-1)*(Math.abs(dy)>innerHeight*.45?2:1)))]:sheet)};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
addEventListener('resize',()=>setSheet(sheet));setSheet('peek');
/* ---------- boot ---------- */
(async()=>{try{const[d,p]=await Promise.all([fetch('data.json').then(r=>r.json()),fetch('photos.json').then(r=>r.json()).catch(()=>[])]);D=d;p.forEach((x,i)=>{x.i=i;(PH[x.n]??=[]).push(x)});
 D.nodes.forEach(n=>{N[n.i]=n;ADJ[n.i]=[]});D.edges.forEach(e=>{const q=e.p;let x=q[0],y=q[1];e.P=[[x/20,y/20]];for(let i=2;i<q.length;i+=2)e.P.push([(x+=q[i])/20,(y+=q[i+1])/20]);const[a,b]=e.k.split('>');ADJ[a].push([e,b,false]);ADJ[b].push([e,a,true])});
 const pk=a=>a.map(r=>{const p=[];for(let i=0;i<r.length;i+=2)p.push([r[i],r[i+1]]);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return{p,b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}});D.riv=pk(D.rivers);D.bor=pk(D.borders);
 let sv=null;try{sv=JSON.parse(localStorage.getItem(KEY))}catch{}S=clean(sv||{});if(!sv){calc();const m=msg=>0;for(const c of['w','b'])for(let i=0;i<3;i++){const r=build(c),arr=Math.floor((r.t1-6*H)/864e5)*864e5;S[c].depart=iso(day0(S[c].depart)+day0(S.meet)-arr)}}
 calc();render();const ro=new ResizeObserver(resize);ro.observe(cv);resize();document.fonts?.ready.then(dirty);requestAnimationFrame(frame);
 $('#hint').textContent='Tap a pin or drag a road';$('#hint').hidden=false;setTimeout(()=>$('#hint').hidden=true,6500);
 connect();try{dl=await window.claude?.use?.('downloads')}catch{}dl??={save:async({filename,data})=>{const l=document.createElement('a');l.href=URL.createObjectURL(data);l.download=filename;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),9e3)}};if(dl&&$('#gpx'))$('#gpx').hidden=false;
}catch(e){console.error(e);$('#load').textContent='The map data did not load. Refresh to try again.'}})();
