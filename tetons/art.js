// Cartoon artwork: every sprite is a 64x64 drawing with a dark ink outline.
const INK='#1d2440';
const ART={
pine:'<path d="M32 4 15 27h8L10 45h17v13h10V45h17L41 27h8z" fill="#1fa35b"/><path d="M32 4 15 27h8L10 45h10l14-28z" fill="#5fd07a" stroke="none"/><path d="M32 4 15 27h8L10 45h17v13h10V45h17L41 27h8z" fill="none"/>',
oak:'<path d="M28 58V38h8v20z" fill="#a5623a"/><path d="M14 38c-12-3-9-19 2-19 2-12 20-17 28-5 14-2 18 17 5 22-5 9-15 7-18 3-4 5-13 5-17-1z" fill="#57c354"/><path d="M19 23c4-8 13-9 17-6" fill="none" stroke="#c9f59a" stroke-width="4"/>',
cactus:'<path d="M27 59V12c0-8 11-8 11 0v23h5V24c0-6 9-6 9 0v13c0 5-3 7-7 7h-7v15zM27 46h-7c-4 0-7-2-7-7V29c0-6 8-6 8 0v8h6z" fill="#3cbf6b"/><path d="M32 14v40" stroke="#b7f0a0" stroke-width="2.5" stroke-dasharray="4 5"/><circle cx="33" cy="7" r="4" fill="#ff5fa2"/>',
peak:'<path d="M3 56 25 14l9 15 7-9 20 36z" fill="#8d7bd8"/><path d="M25 14 14 35l7-3 4 6 5-7 5 2z" fill="#fff"/><path d="m25 14 9 15-5 27h32L41 20l-7 9z" fill="#5a4aa6" stroke="none" opacity=".45"/><path d="M3 56 25 14l9 15 7-9 20 36z" fill="none"/>',
mesa:'<path d="M4 57 14 24h36l10 33z" fill="#f4703f"/><path d="M11 34h42l3 9H8z" fill="#ffb067" stroke="none"/><path d="M4 57 14 24h36l10 33zM24 24l-3 33M41 24l2 20" fill="none"/>',
bison:'<path d="M6 34c0-12 14-22 28-15 14-3 24 5 24 16 0 5-2 7-2 7v14h-7V45H27v11h-7l-2-9C10 48 6 42 6 34z" fill="#8a4b2d"/><path d="M6 34c0-12 14-22 28-15-1 10-4 24-14 28-8 1-14-5-14-13z" fill="#5a2e1d"/><path d="M12 22c-5-1-6-6-4-9" fill="none"/><circle cx="14" cy="33" r="2.6" fill="#fff" stroke-width="2"/>',
cow:'<path d="M10 24h38c6 0 7 5 7 12v20h-7V45H25v11h-7V44c-8 0-12-4-12-11z" fill="#fff"/><path d="M30 24h14c1 9-12 12-14 0zM22 36h9v9h-9z" fill="#1d2440" stroke="none"/><path d="M6 33h12v9c-7 2-12-2-12-9z" fill="#ffb3c1"/><circle cx="14" cy="28" r="2" fill="#1d2440" stroke="none"/><path d="M10 24 6 17M18 24l3-6"/>',
wheat:'<path d="M20 58V22M33 58V14M46 58V24" stroke-width="3.5"/><g fill="#ffc52e" stroke-width="2.5"><path d="M20 10c7 7 7 24 0 30-7-6-7-23 0-30zM33 4c8 8 8 27 0 33-8-6-8-25 0-33zM46 12c7 7 7 24 0 30-7-6-7-23 0-30z"/></g>',
barn:'<path d="M8 57V29L20 13h24l12 16v28z" fill="#e5383b"/><path d="M4 30 19 9h26l15 21" fill="none" stroke-width="5"/><path d="M23 57V38h18v19zM23 38l18 19M41 38 23 57" fill="#fff"/>',
cloud:'<path d="M14 46c-13-1-12-18 1-18 1-14 21-16 26-3 14-4 21 20 4 21z" fill="#fff" stroke-width="3"/>',
city:'<path d="M5 57V30h13V14h13v14h9V8h10v24h9v25z" fill="#ff8fb1"/><path d="M31 28h9v29h-9zM50 32h9v25h-9z" fill="#8c6cff"/><path d="M23 20v4M23 30v4M23 41v4M45 14v4M45 26v4M45 38v4M11 36v4M11 46v4M54 40v3" stroke="#fff6b0" stroke-width="4"/>',
park:'<path d="M32 4c9 5 19 5 25 4 1 26-6 44-25 53C13 52 6 34 7 8c6 1 16 1 25-4z" fill="#9b5a2e"/><path d="m12 43 13-20 6 9 5-7 14 19c-5 8-10 12-18 16-8-4-15-9-20-17z" fill="#fff" stroke-width="2.5"/><path d="M24 58V38l-4 3 6-13 6 13-4-3v20z" fill="#2fb866" stroke-width="2"/>',
sight:'<path d="m32 4 8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z" fill="#ffd23f"/><path d="m32 13 4 12" stroke="#fff" stroke-width="4"/>',
nature:'<path d="M4 52 22 17l10 16 7-10 21 29z" fill="#3fc2a8"/><path d="m22 17-8 16 8-3 5 5 3-5z" fill="#fff" stroke-width="2.5"/><circle cx="48" cy="13" r="7" fill="#ffd23f"/>',
arch:'<path d="M4 57h12c1-20 5-30 16-30s14 11 15 30h13C59 26 49 8 32 8S5 27 4 57z" fill="#ff7a3d"/><path d="M13 32c4-10 11-15 20-15" fill="none" stroke="#ffc58a" stroke-width="4"/>',
tower:'<path d="M12 57 21 14c7-6 16-6 22 0l9 43z" fill="#a6785a"/><path d="M25 14 20 57M32 11v46M39 14l5 43" stroke-width="2.5"/><path d="M4 58h56" stroke-width="5" stroke="#2fa35b"/>',
geyser:'<path d="M23 50c-1-14-12-14-10-26 2-10 12-8 14-14 6-9 17-2 14 6 13 1 13 16 5 20-5 3-5 8-5 14z" fill="#d8f7ff"/><path d="M8 58c4-9 13-10 24-10s20 1 24 10z" fill="#ffb067"/><path d="M29 44c0-11-4-13-3-22" fill="none" stroke="#7bd6ee"/>',
falls:'<path d="M4 14h15v44H4zM45 14h15v44H45z" fill="#7b8a6d"/><path d="M19 12h26v40H19z" fill="#4cc9f0"/><path d="M26 14v32M33 18v30M39 14v30" stroke="#fff" stroke-width="3"/><path d="M12 58c2-10 9-9 11-6 3-6 11-6 13-1 4-5 14-3 14 7z" fill="#fff"/>',
corn:'<path d="M32 5c13 9 12 38 0 48C20 43 19 14 32 5z" fill="#ffc52e"/><path d="M25 20h14M23 28h18M23 36h18M32 8v40" stroke-width="2"/><path d="M32 58C18 55 13 42 15 29c9 4 16 15 17 29zM32 58c14-3 19-16 17-29-9 4-16 15-17 29z" fill="#54bf4f"/>',
faces:'<path d="M3 57V34c4-12 11-14 16-6 4-9 13-9 16 0 5-7 13-6 15 2 7-1 11 5 11 13v14z" fill="#d9d3e4"/><path d="M14 36h3M28 35h3M43 37h3M14 45h4M28 45h4M43 46h3" stroke-width="3.5"/><path d="M22 32v14M37 32v14" stroke-width="2.5"/>',
dino:'<path d="M5 57c1-18 9-26 20-24 6-9 6-23 18-23 9 0 15 3 15 9 0 4-7 5-13 5 3 10 2 19-5 25v8h-8v-8h-8v8h-8l-2-9-9 9z" fill="#62c64d"/><circle cx="45" cy="16" r="2.4" fill="#1d2440" stroke="none"/>',
dice:'<rect x="6" y="18" width="30" height="30" rx="6" fill="#ff4b3e" transform="rotate(-12 21 33)"/><rect x="30" y="22" width="28" height="28" rx="6" fill="#fff" transform="rotate(14 44 36)"/><g fill="#fff" stroke="none"><circle cx="15" cy="28" r="3"/><circle cx="21" cy="33" r="3"/><circle cx="27" cy="38" r="3"/></g><g fill="#1d2440" stroke="none"><circle cx="39" cy="31" r="3"/><circle cx="49" cy="42" r="3"/></g>',
surf:'<path d="M4 46C6 20 27 8 46 17c-12 0-13 12-5 17 7 4 14 2 19-2v18H4z" fill="#27a5e4"/><path d="M46 17c-12 0-13 12-5 17" fill="none" stroke="#fff" stroke-width="5"/><path d="M4 50c8-6 13 5 20 0s12 5 19 0 11 3 17 0v9H4z" fill="#8be6f5"/>',
boat:'<path d="M7 42h50l-8 14H16z" fill="#ff4b3e"/><path d="M31 5v36H11z" fill="#fff"/><path d="M36 13v28h17z" fill="#ffd23f"/>',
sleeping:'<path d="M4 56 28 14h8l24 42z" fill="#ff9d2e"/><path d="M24 56 32 20l8 36z" fill="#1d2440"/><path d="M28 14l4-7 4 7" fill="none"/>',
star:'<path d="M32 3v58M3 32h58M12 12l40 40M52 12 12 52" stroke="#ffd23f" stroke-width="7"/>',
flag:'<path d="M14 60V5" stroke-width="5"/><path d="M14 7h40l-9 13 9 13H14z" fill="#ff4b3e"/>'
};
const PIN={moose:'peak',badlands:'mesa',rushmore:'faces',devilstower:'tower',mitchell:'corn',moab:'arch',stlouis:'arch',oldfaithful:'geyser',niagara:'falls',watkins:'falls',twinfalls:'falls',lasvegas:'dice',sandiego:'surf',bristol:'boat',wall:'dino',joshuatree:'cactus',tucson:'cactus',monumentvalley:'mesa',grandcanyon:'mesa',page:'mesa',zion:'mesa',bryce:'mesa',trnp:'bison',glacier:'peak',estespark:'peak',jackson:'bison',losangeles:'surf',burlington:'boat',tahoe:'boat'};
const svg=(k,s=64)=>`<svg viewBox="0 0 64 64" width="${s}" height="${s}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ART[k]}</svg>`;
const head=(x,y,cap)=>`<path d="M${x-7} ${y+17}q0-9 7-9t7 9z" fill="${cap}"/><circle cx="${x}" cy="${y}" r="8" fill="#ffd23f"/><path d="M${x-8} ${y-2}q1-9 9-8t7 7z" fill="${cap}"/><path d="M${x-1} ${y}h8v3h-7z" fill="${INK}" stroke-width="1.5"/><path d="M${x+1} ${y+5}q2 1.5 4-.5" stroke-width="1.8"/>`;
function car(color,type='sedan'){
 const c=/^#[0-9a-f]{6}$/i.test(color)?color:'#ff4b3e';
 const top={sedan:'M26 40 38 20q2-3 7-3h26q5 0 8 4l13 19z',suv:'M20 40l6-21q1-3 6-3h46q5 0 7 4l9 20z',van:'M12 42V17q0-5 6-5h58q6 0 9 5l12 25z',truck:'M48 40V21q0-4 5-4h21q5 0 7 4l9 19z'}[type]||'';
 const hs={sedan:[48,70],suv:[42,70],van:[46,74],truck:[60,75]}[type];
 const load={sedan:'<path d="M40 17h28v-7H40z" fill="#3fc2a8"/><path d="M47 10v7M60 10v7"/>',suv:'<path d="M32 16h40V7H32z" fill="#ff9d2e"/><path d="M42 7v9M60 7v9"/>',van:'<path d="M18 8q28-9 60 0-30 7-60 0z" fill="#fff"/>',truck:'<path d="M12 40V28l8-7 9 7v-5h13v17z" fill="#3fc2a8"/>'}[type];
 return `<svg viewBox="0 0 120 72" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${load}<path d="${top}" fill="#c9f3ff"/>${head(hs[0],29,'#ff7ab0')}${head(hs[1],29,'#2fb866')}<path d="${top}"/><path d="M59 17v23"/><path d="M6 57V46q0-7 8-7h78q18 1 21 9l2 9z" fill="${c}"/><path d="M9 49h100" stroke="#fff" stroke-width="4" opacity=".55"/><path d="M104 44h8" stroke="#fff6b0" stroke-width="6"/><path d="M7 47h5" stroke="#ff9d2e" stroke-width="6"/><circle cx="30" cy="58" r="11" fill="#2b3155"/><circle cx="90" cy="58" r="11" fill="#2b3155"/><circle cx="30" cy="58" r="4" fill="#fff"/><circle cx="90" cy="58" r="4" fill="#fff"/></svg>`}
const sprites={};
function spr(key,make){if(sprites[key])return sprites[key];const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(make().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));i.onload=()=>window.dirty&&dirty();return sprites[key]=i}
const sp=k=>spr(k,()=>svg(k,192));
const carS=(c,t)=>spr('car'+c+t,()=>car(c,t).replace('<svg ','<svg width="360" height="216" '));
const ok=i=>i&&i.complete&&i.naturalWidth;
// The Teton skyline, drawn as faceted cartoon peaks. x,y,w,h is the box it fills.
const RANGE=[[0,.12],[.05,.3],[.1,.22],[.15,.46],[.19,.38],[.24,.6],[.27,.5],[.31,.44],[.35,.66],[.375,.6],[.41,.78],[.435,.72],[.485,1],[.52,.76],[.55,.7],[.585,.8],[.625,.58],[.665,.69],[.71,.42],[.76,.52],[.81,.3],[.87,.38],[.93,.18],[1,.1]];
function tetons(g,x,y,w,h,night){
 const P=RANGE.map(([a,b])=>[x+a*w,y+h-b*h]),B=y+h,lw=Math.max(1.5,h/55);
 g.lineJoin='round';g.beginPath();g.moveTo(x,B);P.forEach(p=>g.lineTo(...p));g.lineTo(x+w,B);g.closePath();
 g.fillStyle=night?'#5b4f97':'#8f7be0';g.fill();g.save();g.clip();
 P.forEach((p,i)=>{if(!i||i==P.length-1)return;const H=B-p[1];const up=p[1]<P[i-1][1]&&p[1]<P[i+1][1];if(!up)return;
  g.fillStyle=night?'#3d3470':'#5f4db8';g.beginPath();g.moveTo(...p);g.lineTo(p[0]+H*.12,p[1]+H*.35);g.lineTo(p[0]+H*.02,p[1]+H*.55);g.lineTo(p[0]+H*.16,B);g.lineTo(p[0]+H*1.1,B);g.closePath();g.fill()});
 P.forEach((p,i)=>{if(!i||i==P.length-1)return;const H=B-p[1];if(!(p[1]<P[i-1][1]&&p[1]<P[i+1][1])||H<h*.4)return;
  g.fillStyle='#fff';g.beginPath();g.moveTo(...p);g.lineTo(p[0]-H*.26,p[1]+H*.42);g.lineTo(p[0]-H*.15,p[1]+H*.33);g.lineTo(p[0]-H*.1,p[1]+H*.52);g.lineTo(p[0]-H*.01,p[1]+H*.32);g.lineTo(p[0]+H*.06,p[1]+H*.45);g.lineTo(p[0]+H*.11,p[1]+H*.27);g.lineTo(p[0]+H*.24,p[1]+H*.36);g.closePath();g.fill();
  g.fillStyle='#cfc4ff';g.beginPath();g.moveTo(...p);g.lineTo(p[0]+H*.03,p[1]+H*.2);g.lineTo(p[0]+H*.06,p[1]+H*.45);g.lineTo(p[0]+H*.11,p[1]+H*.27);g.lineTo(p[0]+H*.24,p[1]+H*.36);g.closePath();g.fill()});
 g.restore();g.strokeStyle=INK;g.lineWidth=lw*1.4;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();
}
