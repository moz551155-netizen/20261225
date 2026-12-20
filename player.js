// ===== 可操控角色：點地面行走、過橋動畫、噴水池運鏡 =====
const RF=118;                       // 噴水池周圍不可踏入的半徑
const WALK={walk:288,climb:192,balance:136,plank:152};
const P={x:-30,z:142,y:0,yaw:-.7,reg:'M',steps:[],i:0,u:0,ph:0,dest:null,intent:null,startReg:'M',
         pose:null,ready:false,gy:0,mk:null};
let HC=null;
P.sitting=false; P.sit=null;
const HS=2;                         // 角色放大倍率

// ---------- 運鏡：噴水池長出新一層時，鏡頭切過去 ----------
function cineBack(){
  const pend=ISL.filter(o=>o.mainPending);
  if(!pend.length){ focusOff(); return; }
  const t=millis()/1000, lastTier=pend.some(o=>o.plant===ORDER[ORDER.length-1]);
  unlockMain(1.5);
  focusOn(MAINF);
  VW.cineEnd=t+1.5+(lastTier?5.4:3.8);
}

// ---------- 幾何輔助 ----------
function inPoly(x,z,poly,s){
  let c=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i][0]*s, zi=poly[i][1]*s, xj=poly[j][0]*s, zj=poly[j][1]*s;
    if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi) c=!c;
  }
  return c;
}
function clampMain(x,z){
  let r=Math.hypot(x,z), ux=r>1e-3?x/r:0, uz=r>1e-3?z/r:1;
  if(r<RF) r=RF+4;
  let lo=0, hi=r; if(inPoly(ux*r,uz*r,G,.93)) return [ux*r,uz*r];
  for(let k=0;k<24;k++){ const m=(lo+hi)/2; if(inPoly(ux*m,uz*m,G,.93)) lo=m; else hi=m; }
  return [ux*Math.max(lo,RF+4),uz*Math.max(lo,RF+4)];
}
function clampIsl(o,x,z){
  const dx=x-o.cx, dz=z-o.cz, r=Math.hypot(dx,dz), m=124;
  return r>m?[o.cx+dx/r*m,o.cz+dz/r*m]:[x,z];
}
// 螢幕座標 → 指定高度平面上的世界座標（project() 的反運算）
function groundAt(sx,sy,Y){
  const c=Math.cos(VW.rot), s=Math.sin(VW.rot), cs=Math.cos(.55), sn=Math.sin(.55);
  const y1=Y-VW.fy-170, x2=(sx-width/2-VW.sx)/VW.sc, z2=((sy-height/2-VW.sy)/VW.sc-50-y1*cs)/sn;
  return [x2*c-z2*s+VW.fx, x2*s+z2*c+VW.fz, -y1*sn+z2*cs];
}
function pickRegion(sx,sy){
  let best=null;
  let [x,z,d]=groundAt(sx,sy,0);
  if(inPoly(x,z,G,1)) best={reg:'M',x,z,d};
  ISL.forEach((o,i)=>{
    const [x,z,d]=groundAt(sx,sy,o.yo);
    if(Math.hypot(x-o.cx,z-o.cz)<142&&(!best||d>best.d)) best={reg:i,x,z,d};
  });
  return best;
}

// ---------- 橋梁上的踏點（與 drawBridges 的擺放一致） ----------
function bridgeInfo(i){
  const o=ISL[i], ux=Math.cos(o.th), uz=Math.sin(o.th), vx=-uz, vz=ux;
  const at=(k,n,lat)=>{ const d=o.E+GAPW*(k+.5)/n; return [ux*d+vx*lat,uz*d+vz*lat,o.yo*(k+.5)/n]; };
  const A=[ux*(o.E-14),uz*(o.E-14),0], B=[ux*(o.E+GAPW+16),uz*(o.E+GAPW+16),o.yo];
  let kind='walk', pts=[];
  if(o.type==='stones'){ kind='climb'; for(let k=0;k<4;k++) pts.push(at(k,4,(k%2?1:-1)*(8+hs(k,i)*10))); }
  else if(o.type==='stumps'){ kind='hop'; for(let k=0;k<2;k++){ const p=at(k,2,(k?1:-1)*8); p[2]-=.4; pts.push(p); } }
  else if(o.type==='leaves'){ kind='balance'; for(let k=0;k<3;k++){ const p=at(k,3,(k%2?1:-1)*14); p[2]-=4; pts.push(p); } }
  else if(o.type==='planks'){ kind='plank'; for(let k=0;k<4;k++) pts.push(at(k,4,(hs(k,i)-.5)*12)); }
  return {o,kind,A,B,pts};
}
function platPos(o,t){
  const d=lerp(o.E+50,o.E+GAPW-50,.5-.5*Math.cos(t*.5)), ux=Math.cos(o.th), uz=Math.sin(o.th);
  return [ux*d,uz*d,o.yo*(d-o.E)/GAPW,d];
}

// ---------- 路徑規劃 ----------
function mainRoute(a,b){
  const dx=b[0]-a[0], dz=b[1]-a[1], dd=dx*dx+dz*dz||1;
  const t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dz)/dd)), d=Math.hypot(a[0]+dx*t,a[1]+dz*t);
  if(d>=RF-2) return [b];
  const a0=Math.atan2(a[1],a[0]), a1=Math.atan2(b[1],b[0]);
  const df=((a1-a0+PI)%TAU+TAU)%TAU-PI, n=Math.max(2,Math.ceil(Math.abs(df)/.3)), out=[];
  for(let k=1;k<=n;k++){ const an=a0+df*k/n; out.push([Math.cos(an)*(RF+8),Math.sin(an)*(RF+8)]); }
  out.push(b); return out;
}
function buildPlan(tg){
  const steps=[]; let cur=[P.x,P.z,P.y], reg=P.reg;
  if(P.sitting){ const f=P.sit; steps.push({k:'stand',a:[P.x,P.z,0],b:[f.fx,f.fz,0]}); cur=[f.fx,f.fz,0]; P.sitting=false; }
  const go=(k,b,ex)=>{ steps.push(Object.assign({k,a:cur,b},ex||{})); cur=b; };
  const landTo=(b2,r)=>{
    if(r==='M'){ for(const w of mainRoute(cur,b2)) go('walk',[w[0],w[1],0],{land:true}); }
    else go('walk',[b2[0],b2[1],ISL[r].yo],{land:true});
  };
  const cross=(i,dir)=>{
    const br=bridgeInfo(i), o=br.o;
    if(br.o.type==='stone'){
      const fwd=dir==='fwd', from=fwd?br.A:br.B, to=fwd?br.B:br.A;
      steps.push({k:'wait',a:from,b:from,land:true,o,fwd,face:Math.atan2(Math.sin(o.th),Math.cos(o.th))+(fwd?0:PI)});
      steps.push({k:'board',a:from,b:from,o,fwd});
      steps.push({k:'ride',a:from,b:from,o,fwd});
      steps.push({k:'alight',a:from,b:to,o,fwd,regAfter:fwd?i:'M'});
      cur=to; return;
    }
    let w=[br.A,...br.pts,br.B]; if(dir==='back') w=w.slice().reverse();
    for(let k=1;k<w.length;k++) go(br.kind==='walk'?'walk':br.kind,w[k],{bridge:true,regAfter:k===w.length-1?(dir==='fwd'?i:'M'):undefined});
  };
  const entry=i=>{ const br=bridgeInfo(i); return br; };
  if(reg===tg.reg){ landTo([tg.x,tg.z],reg); }
  else{
    if(reg!=='M'){ const br=entry(reg); landTo([br.B[0],br.B[1]],reg); cross(reg,'back'); }
    if(tg.reg==='M') landTo([tg.x,tg.z],'M');
    else{
      const br=entry(tg.reg); landTo([br.A[0],br.A[1]],'M'); cross(tg.reg,'fwd');
      go('walk',[tg.x,tg.z,ISL[tg.reg].yo],{land:true});
    }
  }
  return steps;
}
function canReplan(){
  const S=P.steps[P.i]; return !S||S.land;
}
function startWalk(tg,intent,after){
  if(!canReplan()) return false;
  if(typeof tg.reg==='number'){
    const id=ISL[tg.reg].plant;
    if(!canOpen(id)){ quizOpen(id); return false; }
  }
  P.dest=tg; P.intent=intent||null; P.startReg=P.reg;
  P.steps=buildPlan(tg).concat(after||[]); P.i=0; P.mk={x:tg.x,z:tg.z,y:typeof tg.reg==='number'?ISL[tg.reg].yo:0};
  return true;
}
function benchHit(cx,cy){
  if(finishK(millis()/1000)<.95) return 0;
  let best=0, bd=1e9;
  for(const s of [-1,1]){
    const S=seatInfo(s), p=project(S.x,-14,S.z), d=Math.hypot(cx-p[0],cy-p[1]);
    if(d<56*VW.sc+14&&d<bd){ bd=d; best=s; }
  }
  return best;
}
function sitOnBench(s){
  const S=seatInfo(s);
  startWalk({reg:'M',x:S.fx,z:S.fz},null,[{k:'sit',a:[S.fx,S.fz,0],b:[S.x,S.z,0],face:Math.atan2(S.dz,S.dx),front:[S.fx,S.fz]}]);
}
function groundClick(cx,cy){
  if(window.photoLeave) photoLeave();
  if(focusIsland||VW.cineEnd||!P.ready) return;
  if(!P.sitting){ const sd=benchHit(cx,cy); if(sd){ sitOnBench(sd); return; } }
  const h=pickRegion(cx,cy); if(!h) return;
  if(h.reg==='M'){ const c=clampMain(h.x,h.z); startWalk({reg:'M',x:c[0],z:c[1]}); }
  else{ const o=ISL[h.reg], c=clampIsl(o,h.x,h.z); startWalk({reg:h.reg,x:c[0],z:c[1]}); }
}
function chipClick(id){
  if(focusIsland||VW.cineEnd) return;
  if(!canOpen(id)){ quizOpen(id); return; }
  const i=ISL.findIndex(o=>o.plant===id), o=ISL[i];
  if(P.reg===i&&!P.steps[P.i]){ quizOpen(id); return; }
  const ux=Math.cos(o.th), uz=Math.sin(o.th);
  startWalk({reg:i,x:o.cx-ux*72,z:o.cz-uz*72},id);
}
function playerReset(){
  P.x=-30; P.z=142; P.y=0; P.gy=0; P.yaw=-.7; P.reg='M'; P.steps=[]; P.i=0; P.dest=null; P.mk=null; P.sitting=false;
  if(window.trailReset) trailReset();
}
function onArrive(){
  const tg=P.dest; P.dest=null; P.mk=null;
  if(!tg||typeof tg.reg!=='number') return;
  const o=ISL[tg.reg];
  if(P.intent===o.plant||(!o.bloom&&P.startReg!==tg.reg)) quizOpen(o.plant);
}

// ---------- 角色模型 ----------
function frus(cx,cy,cz,rb,rt,h,n,pal,ph=0){
  const t=[],b=[];
  for(let i=0;i<n;i++){ const a=ph+i*TAU/n; t.push([cx+Math.cos(a)*rt,cy-h/2,cz+Math.sin(a)*rt]); b.push([cx+Math.cos(a)*rb,cy+h/2,cz+Math.sin(a)*rb]); }
  const c=[cx,cy,cz];
  F(t,pal,2,0,0,c);
  for(let i=0;i<n;i++){ const j=(i+1)%n; F([t[i],t[j],b[j],b[i]],pal,2,0,0,c); }
}
// ---------- 換裝：斗篷、髮色、圍巾三處可自選顏色 ----------
const HERO_KEY='tw-flower-garden-hero-v1';
const HERO_DEF={cloak:[104,200,194],hair:[140,100,86],scarf:[255,156,146]};
const HERO_SW=[['青綠',[104,200,194]],['珊瑚粉',[255,156,146]],['薰衣草',[178,160,236]],['天藍',[118,176,246]],['檸檬黃',[255,226,136]],['薄荷綠',[150,214,150]],['奶白',[250,246,240]],['靛藍',[96,108,176]]];
const HERO_HSW=[['墨黑',[58,48,60]],['栗棕',[140,100,86]],['蜜金',[244,206,120]],['杏橘',[238,150,96]],['酒紅',[196,78,100]],['粉櫻',[255,172,202]],['薰衣草',[178,160,236]],['天藍',[118,176,246]],['薄荷綠',[150,214,150]],['銀白',[236,236,244]]];
const heroSw=k=>k==='hair'?HERO_HSW:HERO_SW;     // 髮色有自己的一組色票
const HERO_PARTS=[['cloak','斗篷與袖子'],['hair','髮色'],['scarf','圍巾與下擺']];
let heroCol=JSON.parse(JSON.stringify(HERO_DEF));
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const palOf=rgb=>[color(...rgb.map(Math.round)),color(...mixc(rgb,[70,60,120],.4).map(v=>Math.round(v*.86)))];
const toHex=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const fromHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function applyHero(){
  HC.cloak=palOf(heroCol.cloak); HC.sleeve=palOf(mixc(heroCol.cloak,[40,70,100],.14));
  HC.hem=palOf(heroCol.scarf);
  if(window.applyWardrobe) applyWardrobe();
}
function loadHero(){}   // 每次載入都使用預設顏色
function saveHero(){}
function initPlayer(){
  const C=(a,b)=>[color(...a),color(...b)];
  HC={ cloak:C([104,200,194],[54,130,150]), hem:C([255,156,146],[214,96,112]), skin:C([255,230,208],[228,172,156]),
       hat:C([255,226,136],[216,164,92]), leg:C([120,100,150],[76,62,108]), boot:C([96,78,116],[60,48,88]), sleeve:C([92,184,184],[48,118,140]) };
  loadHero(); initWardrobe(); applyHero(); buildDress();
  const hint=document.createElement('p'); hint.id='ctltip';
  hint.textContent=matchMedia('(pointer:coarse)').matches?'點地面讓角色走過去，拖曳旋轉，雙指縮放。':'點地面讓角色走過去。左鍵拖曳旋轉，右鍵拖曳平移，滾輪縮放。';
  const tip=document.getElementById('hudtip'); tip.insertAdjacentElement('afterend',hint);
  P.ready=true;
}
function drawHero(x,y,z,yaw,po){
  const cr=po.crouch;
  push(); translate(x,y,z); rotateY(-yaw); rotateX(po.roll); scale(HS);
  for(const sd of [1,-1]){
    push(); translate(0,-9+cr,sd*2.7); rotateZ(sd>0?po.legA:po.legB); scale(1,(9-cr)/9,1);
    frus(0,4.5,0,2,1.8,9,6,HC.leg); frus(.9,8.5,0,2.6,2.3,3,6,HC.boot);
    pop();
  }
  frus(0,-12.4+cr,0,7.2,4.4,12.6,7,HC.cloak,.3);
  frus(0,-6.6+cr,0,7.8,7.4,1.8,7,HC.hem,.3);
  frus(0,-19.4+cr,0,4.9,4.5,2.2,7,HC.hem,.3);
  for(const sd of [1,-1]){
    push(); translate(0,-17.2+cr,sd*5.4); rotateZ(sd>0?po.armA:po.armB); rotateX(sd*po.spread);
    frus(0,3.6,0,1.7,1.6,7.2,5,HC.sleeve); gem(0,8.2,0,1.9,HC.skin,5,1,1);
    pop();
  }
  const hy=-24.8+cr, hr=5, ph=-PI/8;
  frus(0,hy+2.1,0,hr*.72,hr,2.6,8,HC.skin,ph); frus(0,hy-.2,0,hr,hr,2.8,8,HC.skin,ph); frus(0,hy-2.4,0,hr,hr*.66,2.2,8,HC.skin,ph);
  fill(48,42,66); noStroke();
  for(const s of [1,-1]){ beginShape(); vertex(4.75,hy-.8,s*1.2); vertex(4.75,hy+.9,s*1.2); vertex(4.75,hy+.9,s*2.5); vertex(4.75,hy-.8,s*2.5); endShape(CLOSE); }
  fill(255,160,160,150); for(const s of [1,-1]){ beginShape(); vertex(4.74,hy+1.5,s*3); vertex(4.74,hy+2.4,s*3); vertex(4.74,hy+2.4,s*3.9); vertex(4.74,hy+1.5,s*3.9); endShape(CLOSE); }
  drawHair(hy,po); drawHeadwear(hy,po); drawBackItem(po);
  pop();
}

// ---------- 逐幀更新 ----------
const angDiff=(a,b)=>((b-a+PI)%TAU+TAU)%TAU-PI;
function poseFor(kind,u,ph,t,moving){
  const s=Math.sin(ph), po={legA:0,legB:0,armA:0,armB:0,spread:.1,crouch:0,roll:0,bob:0};
  if(kind==='walk'&&moving){ po.legA=.75*s; po.legB=-.75*s; po.armA=-.6*s; po.armB=.6*s; po.bob=Math.abs(s)*1.1; }
  else if(kind==='climb'){ po.legA=1.0*s; po.legB=-1.0*s; po.armA=-.9*s; po.armB=.9*s; po.spread=.35; po.bob=Math.abs(s)*.8; po.crouch=1.2*Math.max(0,-Math.cos(ph*2)); }
  else if(kind==='hop'||kind==='board'||kind==='alight'){
    const sq=u<.18?(1-u/.18)*3.2:u>.84?((u-.84)/.16)*3.2:0;       // 起跳前與落地時下蹲
    po.crouch=sq; const air=u>.18&&u<.84;
    po.legA=air?-.75:0; po.legB=air?-.45:0; po.spread=air?2.5:.3; po.armA=air?-.3:.5; po.armB=air?-.3:.5;
  }
  else if(kind==='balance'){ po.legA=.4*s; po.legB=-.4*s; po.spread=1.5; po.roll=.17*Math.sin(ph*.5)+.04*Math.sin(t*5); po.bob=Math.abs(s)*.5; po.crouch=.6; }
  else if(kind==='plank'){ po.legA=.5*s; po.legB=-.5*s; po.spread=.85; po.roll=.07*Math.sin(ph*1.3)+.05*Math.sin(t*14); po.crouch=1.5+.5*Math.sin(ph*2); po.bob=0; po.armA=.25*s; po.armB=-.25*s; }
  else if(kind==='ride'){ po.spread=.6; po.crouch=1.8; po.roll=.07*Math.sin(t*2.2); po.legA=.12; po.legB=-.12; }
  else if(kind==='sit'){ po.legA=po.legB=-1.25*u; po.armA=po.armB=-.7*u; po.spread=.1+.2*u; po.crouch=1.6*u; }
  else if(kind==='stand'){ po.legA=po.legB=-1.25*(1-u); po.armA=po.armB=-.7*(1-u); po.spread=.3-.2*u; po.crouch=1.6*(1-u); }
  else if(kind==='sitting'){ po.legA=-1.25; po.legB=-1.25+.06*Math.sin(t*1.6); po.armA=po.armB=-.7; po.spread=.3; po.crouch=1.6; po.bob=-.25*(.5+.5*Math.sin(t*2)); }
  else if(kind==='wait'){ po.spread=.18+.05*Math.sin(t*3); po.armA=.2*Math.sin(t*2); po.armB=-.2*Math.sin(t*2); po.bob=-.4*Math.abs(Math.sin(t*3)); }
  else{ po.spread=.1+.015*Math.sin(t*2); po.bob=-.25*(.5+.5*Math.sin(t*2)); }          // 待機呼吸
  return po;
}
function drawPlayer(t,dt){
  if(!P.ready){ if(!HC||!G.length){ if(G.length) initPlayer(); } if(!P.ready) return; }
  let S=P.steps[P.i], kind='idle', moving=false, u=0;
  const px=P.x, pz=P.z;
  if(S){
    kind=S.k;
    if(!S.on){
      S.on=true; S.a=[P.x,P.z,P.y]; S.u=0;
      const dx=S.b[0]-S.a[0], dz=S.b[1]-S.a[1], dist=Math.hypot(dx,dz);
      if(kind==='hop') S.dur=.3+dist/920;
      else if(kind==='board'||kind==='alight') S.dur=.55;
      else if(kind==='sit'||kind==='stand') S.dur=.6;
      else if(WALK[kind]) S.dur=Math.max(.2,dist/WALK[kind]);
      S.hop=kind==='hop'?10+dist*.12:kind==='climb'?4.5:(kind==='board'||kind==='alight')?9:(kind==='sit'||kind==='stand')?3:0;
      if(S.bridge||kind==='board'||kind==='alight') P.reg='B';
    }
    if(kind==='wait'){
      const pp=platPos(S.o,t), near=S.fwd?pp[3]<=S.o.E+66:pp[3]>=S.o.E+GAPW-66;
      if(!S.told&&!near){ S.told=true; toast('等石臺靠近了，再踏上去。'); }
      P.yaw+=angDiff(P.yaw,S.face)*(1-Math.exp(-dt*8));
      if(near){ P.i++; }
    } else if(kind==='ride'){
      const pp=platPos(S.o,t); P.x=pp[0]; P.z=pp[1]; P.y=pp[2]; P.gy=pp[2];
      const arrive=S.fwd?pp[3]>=S.o.E+GAPW-66:pp[3]<=S.o.E+66;
      if(arrive) P.i++;
    } else {
      if(kind==='board'){ const pp=platPos(S.o,t); S.b=[pp[0],pp[1],pp[2]]; }
      S.u=Math.min(1,S.u+dt/S.dur); u=S.u;
      const a=S.a, b=S.b, e=u;
      P.x=a[0]+(b[0]-a[0])*e; P.z=a[1]+(b[1]-a[1])*e; P.gy=a[2]+(b[2]-a[2])*e;
      P.y=P.gy-S.hop*4*u*(1-u)-(kind==='sit'?2*u:kind==='stand'?2*(1-u):0);
      const dx=b[0]-a[0], dz=b[1]-a[1];
      if(S.face!==undefined) P.yaw+=angDiff(P.yaw,S.face)*(1-Math.exp(-dt*14));
      else if(Math.hypot(dx,dz)>.5) P.yaw+=angDiff(P.yaw,Math.atan2(dz,dx))*(1-Math.exp(-dt*14));
      moving=true;
      if(S.u>=1){
        if(S.regAfter!==undefined) P.reg=S.regAfter;
        P.x=b[0]; P.z=b[1]; P.y=b[2]; P.gy=b[2]; P.i++;
        if(kind==='sit'){ P.sitting=true; const B=benchInfo(); P.sit={fx:S.front[0],fz:S.front[1],dx:B.dx,dz:B.dz}; P.y=P.gy-2; }
      }
    }
    if(P.i>=P.steps.length){ P.steps=[]; P.i=0; onArrive(); }
  } else { P.y=P.gy-(P.sitting?2:0); }
  if(kind==='walk'&&moving) P.ph+=Math.hypot(P.x-px,P.z-pz)/40*PI;     // 平地：擺動放慢
  else if(moving&&WALK[kind]) P.ph+=Math.hypot(P.x-px,P.z-pz)/9*PI;
  else if(kind==='plank'||kind==='balance') P.ph+=Math.hypot(P.x-px,P.z-pz)/9*PI;
  const po=poseFor(S?kind:(P.sitting?'sitting':'idle'),u,P.ph,t,moving); P.pose=po;
  po.t=t; po.sway=moving&&WALK[kind]?Math.sin(P.ph*2)*.3:Math.sin(t*1.6)*.05;
  trailStep(px,pz);
  // 影子與目的地標記
  noStroke();
  fill(60,70,130,70); beginShape(); for(let i=0;i<10;i++){ const a=i*TAU/10; vertex(P.x+Math.cos(a)*8.5*HS,P.gy-1.3,P.z+Math.sin(a)*8.5*HS); } endShape(CLOSE);
  if(P.mk&&P.steps.length){
    const k=.5+.5*Math.sin(t*5), r=7+2*k, y=P.mk.y-1.4;
    fill(255,255,255,200); beginShape(); vertex(P.mk.x,y,P.mk.z-r); vertex(P.mk.x+r,y,P.mk.z); vertex(P.mk.x,y,P.mk.z+r); vertex(P.mk.x-r,y,P.mk.z); endShape(CLOSE);
    fill(255,170,200,230); const q=r*.55; beginShape(); vertex(P.mk.x,y-.2,P.mk.z-q); vertex(P.mk.x+q,y-.2,P.mk.z); vertex(P.mk.x,y-.2,P.mk.z+q); vertex(P.mk.x-q,y-.2,P.mk.z); endShape(CLOSE);
  }
  drawHero(P.x,P.y-po.bob*HS,P.z,P.yaw,po);
  drawPet(t,dt);
  if(window.updateTag) updateTag();
}
