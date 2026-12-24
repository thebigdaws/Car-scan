// Photo ride: a pseudo-3D cartoon highway where every photo is a billboard you drive through.
{const el=$('#ride'),c=$('#ride canvas'),q=c.getContext('2d');let who='w',items=[],stops=[],cam=0,vel=0,auto=true,zip=1,end=1,W=1,Hh=1,F=1,hy=1,capt=-1,held=0,lt=0,dn=null;const CAM=1.9,GAP=15,ims={};
const REG={desert:['#ffc95c','#ffb648','#2fb3d6','#c9f3ff',['cactus','mesa','cactus']],mount:['#a6df6a','#8fd05c','#2f9be0','#d8f7ff',['pine','pine','peak']],plain:['#f6e06f','#eacd52','#38bfd2','#e9fbff',['wheat','cow','bison','wheat']],east:['#8fd86b','#7bc858','#38bfd2','#e9fbff',['oak','pine','oak','barn']],teton:['#8fd86b','#7bc858','#6a5fd8','#ffb3a8',['pine','pine','bison','pine']]};
const reg=n=>n.i=='moose'||n.i=='jackson'||n.i=='driggs'?'teton':'AZ NV NM UT CA'.includes(n.s)&&!['tahoe','yosemite','logan','bearlake','sanfrancisco'].includes(n.i)?'desert':'WY CO MT ID WA OR'.includes(n.s)?'mount':'ND SD NE KS OK TX IA'.includes(n.s)?'plain':'east';
const photo=f=>{if(!ims[f]){const i=ims[f]=new Image();i.src='img/'+f}return ims[f]};
window.startRide=k=>{who=k;const seq=k=='t'?[]:R[k].nodes.map(n=>n.id).filter((x,i,a)=>PH[x]&&x!='moose'&&a.indexOf(x)==i);items=[];stops=[];let z=9;
 for(const id of seq){const p=PH[id],n=N[id];stops.push({z,n:n.n+', '+n.s,b:n.b,id,r:reg(n),x:p[0]});items.push({z,x:0,x0:p[0],c:1});p.slice(1,4).forEach((x,i)=>items.push({z:z+3.8+i*3.4,x:i%2?-4.1:4.1,x0:x}));z+=GAP+Math.max(0,p.length-3)*3}
 const all=PH.moose||[],t=k=='t'?all:all.slice(0,14);t.forEach((x,i)=>{if(i%3==0||k=='t'&&i%2==0){stops.push({z,n:x.t,b:i?'':N.moose.b,id:'moose',r:'teton',x});items.push({z,x:0,x0:x,c:1});z+=4.6}else{items.push({z:z,x:i%2?-4.1:4.1,x0:x});z+=k=='t'?6:4.6}});
 end=z+2;cam=0;vel=0;capt=-1;auto=!calm;window.riding=true;el.hidden=false;ui();size();lt=performance.now();requestAnimationFrame(tick)};
window.endRide=()=>{window.riding=false;el.hidden=true;dirty()};
function ui(){$('#rtop').innerHTML=[['w','Will<i> & Hayley</i>'],['b','Brady<i> & Meghan</i>'],['t','Tetons']].map(([k,t])=>`<button data-k="${k}" aria-pressed="${k==who}">${t}</button>`).join('')+'<button class="sp" data-k="x">Close</button>';$('#rplay').textContent=auto?'Pause':'Go';$('#rspd').textContent={.6:'Cruise',1:'Zip',2.2:'Warp'}[zip]}
$('#rtop').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)k=='x'?endRide():startRide(k)};
$('#rplay').onclick=()=>{if(cam>=end-1)cam=0;auto=!auto;ui()};$('#rspd').onclick=()=>{zip=zip==.6?1:zip==1?2.2:.6;ui()};
$('#rpos').oninput=e=>{cam=e.target.value/1000*end;vel=0};
el.onwheel=e=>{e.preventDefault();vel+=e.deltaY*.012};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);dn=[e.clientY,e.clientX]};c.onpointermove=e=>{if(!dn)return;const d=(e.clientY-dn[0])+(dn[1]-e.clientX)*.7;dn=[e.clientY,e.clientX];cam+=d*.022;vel=d*.5};c.onpointerup=c.onpointercancel=()=>dn=null;
addEventListener('keydown',e=>{if(!window.riding||/INPUT/.test(e.target.tagName))return;if(['ArrowUp','ArrowRight','w'].includes(e.key))held=1;else if(['ArrowDown','ArrowLeft','s'].includes(e.key))held=-1;else if(e.key==' '&&e.target.tagName!='BUTTON'){e.preventDefault();$('#rplay').click()}});addEventListener('keyup',()=>held=0);
function size(){const d=Math.min(2,devicePixelRatio||1);W=el.clientWidth;Hh=el.clientHeight;c.width=W*d;c.height=Hh*d;q.setTransform(d,0,0,d,0,0);F=W>Hh?Hh*1.02:W*1.12;hy=W>Hh?Hh*.42:Hh*.41}
new ResizeObserver(()=>window.riding&&size()).observe(el);
const dims=x=>{const a=Math.min(1.9,Math.max(.72,x.w/x.h));let w=5.2,h=w/a;if(h>3.5){h=3.5;w=h*a}return[w,h]};
const dwell=x=>{const[w,h]=dims(x);return Math.max(w*F/(W*.93),h*F/(Hh*.6))};
const bend=z=>Math.sin((cam+z)*.045)*z*z*.0042;
const mix=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return`rgb(${x.map((v,i)=>v+(y[i]-v)*u|0)})`};
function rr(x,y,w,h,r){q.beginPath();q.roundRect(x,y,w,h,r)}
function cover(i,x,y,w,h){const s=Math.max(w/i.naturalWidth,h/i.naturalHeight),a=w/s,b=h/s;q.drawImage(i,(i.naturalWidth-a)/2,(i.naturalHeight-b)/2,a,b,x,y,w,h)}
function tick(ts){if(!window.riding)return;requestAnimationFrame(tick);const dt=Math.min(.05,(ts-lt)/1000);lt=ts;
 const k0=stops.findIndex(s=>s.z-cam>.45),nx=stops[k0<0?stops.length-1:k0];
 if(auto&&!dn){const d=nx.z-cam,D=dwell(nx.x),e=d-D;let v=e>0?.55+Math.min(1,e/5)*8.5:e>-.5?.5:5+(-e)*3;if(d<.4)v=7;cam+=v*zip*dt;if(cam>=end){cam=end;auto=false;ui()}}
 cam+=(vel+held*8)*dt;vel*=Math.pow(.04,dt);cam=Math.max(0,Math.min(end,cam));if(document.activeElement!=$('#rpos')||auto)$('#rpos').value=cam/end*1000;
 if(k0!=capt){capt=k0;const s=nx,x=s.x;$('#rcap').innerHTML=(who!='t'&&s.id!='moose'?`<button data-a="ridestop" data-i="${s.id}">${has(who,s.id)?'On the route':'Add stop'}</button>`:'')+`<div class="big">${esc(s.n)}</div>${s.b?`<div>${esc(s.b)}</div>`:''}<small class="note">${x.t==s.n?'':esc(x.t)+'. '}Photo: ${esc(x.a)}, ${esc(x.l)}. <a href="${esc(x.u)}" target="_blank" rel="noopener">Source</a></small>`}
 paint(nx,k0)}
ACT.ridestop=d=>{if(!has(who,d.i)){add(who,d.i);capt=-2}};
function paint(nx,k0){const pv=stops[Math.max(0,(k0<0?stops.length:k0)-1)],A=REG[pv.r],B=REG[nx.r],u=Math.min(1,Math.max(0,1-(nx.z-cam)/GAP));
 const sky=q.createLinearGradient(0,0,0,hy);sky.addColorStop(0,mix(A[2],B[2],u));sky.addColorStop(1,mix(A[3],B[3],u));q.fillStyle=sky;q.fillRect(0,0,W,hy+2);
 q.fillStyle='#fff6b0';q.beginPath();q.arc(W*.8,hy*.34,Math.min(W,Hh)*.06,0,7);q.fill();
 const cl=sp('cloud');if(ok(cl))for(let i=0;i<6;i++){const s=60+i%3*50,x=((i*263-cam*(3+i%3*2))%(W+300)+W+300)%(W+300)-150;q.globalAlpha=.9;q.drawImage(cl,x,hy*(.12+.13*(i*3%5)),s*1.5,s)}q.globalAlpha=1;
 // the Tetons grow on the horizon as the ride goes on
 const pr=who=='t'?.75+.25*cam/end:Math.pow(cam/end,1.6),tw=Math.max(80,W*(.12+pr*1.0)),th=Math.min(hy*.8,tw*.32),sx=-bend(26)*F/26*.4;tetons(q,W/2-tw/2+sx,hy-th,tw,th+2);
 q.fillStyle=mix(A[1],B[1],u);q.strokeStyle=INK;q.lineWidth=2.5;q.beginPath();q.moveTo(-5,hy+4);for(let i=0;i<=40;i++){const x=i/40*W;q.lineTo(x,hy-7-6*Math.sin(i*.9+cam*.05)-4*Math.sin(i*2.1))}q.lineTo(W+5,hy+4);q.fill();q.stroke();
 const g1=mix(A[0],B[0],u),g2=mix(A[1],B[1],u);q.fillStyle=g1;q.fillRect(0,hy,W,Hh);
 const px=(x,z)=>W/2+(x+bend(z))*F/z,py=(y,z)=>hy+(CAM-y)*F/z,quad=(x0,x1,za,zb,col)=>{q.fillStyle=col;q.beginPath();q.moveTo(px(x0,za),py(0,za));q.lineTo(px(x1,za),py(0,za));q.lineTo(px(x1,zb),py(0,zb));q.lineTo(px(x0,zb),py(0,zb));q.fill()};
 const st=1.5;for(let i=Math.floor(cam/st)+34;i>=Math.floor(cam/st);i--){const a=Math.max(.85,i*st-cam),b=(i+1)*st-cam;if(b<=.85)continue;if(i%2){q.fillStyle=g2;q.fillRect(0,py(0,b),W,py(0,a)-py(0,b)+1)}quad(-2.05,2.05,a,b,INK);quad(-1.95,1.95,a,b,i%2?'#fff':'#ff4b3e');quad(-1.78,1.78,a,b,INK);quad(-1.72,1.72,a,b,i%2?'#56557c':'#4d4c72');if(i%2)quad(-.09,.09,a,b,'#ffd23f')}
 const L=[];for(const it of items){const z=it.z-cam;if(z>.3&&z<52)L.push([z,it]);if(z>.2&&z<62)photo(it.x0.f)}
 const sp0=1.15;for(let i=Math.floor(cam/sp0)+36;i>cam/sp0;i--){const z=i*sp0-cam;if(z<.7)continue;const h=Math.abs(Math.sin(i*91.7)*43758.5)%1,r=(i*sp0>pv.z+GAP/2?B:A)[4];L.push([z,{s:r[h*97%r.length|0],x:(i%2?1:-1)*(3+h*9),h:.9+h*1.1}])}
 L.sort((a,b)=>b[0]-a[0]);q.lineJoin='round';
 for(const[z,it]of L){const s=F/z,fog=Math.min(1,(50-z)/12);q.globalAlpha=Math.max(0,fog);
  if(it.s){const m=sp(it.s),h=it.h*s*(it.s=='peak'||it.s=='mesa'?2.4:1.35);if(ok(m)){if(z<1.6)q.globalAlpha=Math.max(0,(z-.7)/.9);q.drawImage(m,px(it.x,z)-h/2,py(0,z)-h*.93,h,h)}continue}
  let[w,h]=dims(it.x0);if(!it.c){w*=.62;h*=.62}if(z<1.7&&it.c)q.globalAlpha=Math.max(0,(z-.35)/1.35);if(!it.c&&z<1.2)q.globalAlpha=Math.max(0,(z-.3)/.9);
  const y0=it.c?CAM+h/2+.12:1.05+h,X0=px(it.x,z)-w*s/2,Y0=py(y0,z),ww=w*s,hh=h*s,b=Math.min(16,.09*s),o=Math.max(1.2,Math.min(7,.035*s));
  q.fillStyle='#a5623a';q.strokeStyle=INK;q.lineWidth=o;for(const t of[.12,.88]){const x=X0+ww*t-.07*s,yb=py(0,z);if(yb>Y0+hh){q.fillRect(x,Y0+hh,.14*s,yb-Y0-hh);q.strokeRect(x,Y0+hh,.14*s,yb-Y0-hh)}}
  rr(X0-b+o,Y0-b+o*2.2,ww+b*2,hh+b*2,b*1.4);q.fillStyle=INK;q.fill();rr(X0-b,Y0-b,ww+b*2,hh+b*2,b*1.4);q.fillStyle='#fff';q.fill();q.stroke();
  const im=photo(it.x0.f);if(ok(im))cover(im,X0,Y0,ww,hh);else{q.fillStyle='#38bfd2';q.fillRect(X0,Y0,ww,hh)}q.lineWidth=o*.8;q.strokeRect(X0,Y0,ww,hh)}
 q.globalAlpha=1;const v=Math.abs(vel)+(auto?0:held?8:0);if(v>9&&!calm){q.strokeStyle='#ffffffaa';q.lineWidth=3;for(let i=0;i<14;i++){const a=i*2.4+cam,r=Math.max(W,Hh)*(.42+.1*(i%3));q.beginPath();q.moveTo(W/2+Math.cos(a)*r,hy+Math.sin(a)*r);q.lineTo(W/2+Math.cos(a)*r*1.35,hy+Math.sin(a)*r*1.35);q.stroke()}}
 if(cam>=end-.5&&who!='t'){text('You made it!',W/2,hy*.55,Math.min(70,W*.12),'#ffd23f',INK)}}
}
