// ===== 視角、繪製迴圈、島嶼狀態與互動 =====
const REDUCE=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let ZMIN=.5;   // 平常的縮放下限；拍照模式會放寬
const VW={rot:.6,rotT:null,zoom:1,fo:0,o:null,fx:0,fy:0,fz:0,sx:0,sy:0,sc:1,px:0,pz:0,cineEnd:0};
const PANMAX=360, MAINF={main:true,cx:0,cz:0,yo:-80,th:.6+Math.PI/2};
let focusIsland=null, chipEls={}, SPK=[];
const SPKC={ edel:[214,234,238], dian:[255,150,200], lily:[255,240,186], azal:[240,150,222], gent:[160,164,255] };
const wide=()=>window.innerWidth>=760;
const panelW=()=>Math.min(440,window.innerWidth*.4)+24;
const baseSc=()=>Math.min(width/1500,height/(wide()?1300:1500));

function windowResized(){ resizeCanvas(windowWidth,windowHeight); }
function clamp01(x){ return Math.max(0,Math.min(1,x)); }
function easeOut(x){ x=clamp01(x); return 1-Math.pow(1-x,3); }
function easeBack(x){ x=clamp01(x); const c=1.9; return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2); }

function initView(){
  const cv=document.querySelector('#stage canvas'), ptrs=new Map(); let pinch=0, down=null;
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,btn:e.button}); pinch=0;
    down=ptrs.size===1?{x:e.clientX,y:e.clientY,t:performance.now(),btn:e.button,moved:0}:null;
  });
  cv.addEventListener('pointermove',e=>{
    const p=ptrs.get(e.pointerId); if(!p) return;
    const dx=e.clientX-p.x, dy=e.clientY-p.y;
    if(down) down.moved+=Math.abs(dx)+Math.abs(dy);
    if(ptrs.size===1){ if(p.btn===2) panBy(dx,dy); else { VW.rot+=dx*.008; VW.rotT=null; } }
    p.x=e.clientX; p.y=e.clientY;
    if(ptrs.size===2){ const [a,b]=[...ptrs.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch) VW.zoom=Math.max(ZMIN,Math.min(2.5,VW.zoom*d/pinch)); pinch=d; }
  });
  const up=e=>{
    if(e.type==='pointerup'&&down&&down.btn===0&&ptrs.size===1&&down.moved<8&&performance.now()-down.t<600&&window.groundClick) groundClick(e.clientX,e.clientY);
    ptrs.delete(e.pointerId); pinch=0; down=null;
  };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{ e.preventDefault(); VW.zoom=Math.max(ZMIN,Math.min(2.5,VW.zoom*Math.exp(-e.deltaY*.001))); },{passive:false});
  const host=document.getElementById('chips');
  ISL.forEach(o=>{
    const b=document.createElement('button'); b.type='button'; b.className='chip'; b.dataset.id=o.plant;
    b.innerHTML='<span class="dot"></span><span class="nm"></span><span class="st"></span>';
    b.addEventListener('click',()=>{ if(window.chipClick) chipClick(o.plant); });
    host.appendChild(b); chipEls[o.plant]=b;
  });
  if(window.quizInit) quizInit();
}

function panBy(dx,dy){
  if(focusIsland) return;
  const sc=VW.sc||1, c=Math.cos(VW.rot), s=Math.sin(VW.rot), x2=dx/sc, z2=dy/(sc*Math.sin(.55));
  VW.px-=x2*c-z2*s; VW.pz-=x2*s+z2*c;
  const r=Math.hypot(VW.px,VW.pz); if(r>PANMAX){ VW.px*=PANMAX/r; VW.pz*=PANMAX/r; }
}
function focusOn(o){
  focusIsland=o; VW.o=o;
  let r=o.th-PI/2; while(r-VW.rot>PI) r-=TAU; while(r-VW.rot<-PI) r+=TAU; VW.rotT=r;
}
function focusOff(){ focusIsland=null; VW.rotT=null; }
function burstAt(cx,yo,cz,plant,t,n){
  const o={cx,yo,cz,plant};
  for(let i=0;i<n;i++) SPK.push({o,a:hs(i,3)*TAU,r0:10+hs(i,4)*30,vr:22+hs(i,5)*46,vy:26+hs(i,6)*54,s:2.4+hs(i,7)*2.6,t0:t+hs(i,8)*.7});
}
function bloomIsland(o,instant){
  o.bloom=true; o.t0=instant?-1e9:millis()/1000;
  if(instant){ o.tMain=-1e9; o.mainPending=false; }
  else{ o.mainPending=true; burstAt(o.cx,o.yo,o.cz,o.plant,o.t0,40); if(typeof Music!=='undefined') Music.sfx('bloom',.1); }
}
// 回到全島時，才讓主島的噴水池長出對應的一層、草地變綠
function unlockMain(delay=.9){
  const t=millis()/1000;
  for(const o of ISL) if(o.mainPending){
    o.mainPending=false; o.tMain=t+delay;
    burstAt(0,tiers[ORDER.indexOf(o.plant)].y-8,0,o.plant,o.tMain,36);
    if(typeof Music!=='undefined') Music.sfx('fountain',delay+.12,ORDER.indexOf(o.plant));
  }
}
function resetIslands(){ ISL.forEach(o=>{ o.bloom=false; o.t0=-1e9; o.tMain=null; o.mainPending=false; }); SPK=[]; VW.cineEnd=0; if(window.playerReset) playerReset(); }
function islandByPlant(id){ return ISL.find(o=>o.plant===id); }

function project(x,y,z){
  const x1=x-VW.fx, y1=y-VW.fy-170, z1=z-VW.fz, c=Math.cos(VW.rot), s=Math.sin(VW.rot);
  const x2=x1*c+z1*s, z2=-x1*s+z1*c, y3=y1*Math.cos(-.55)-z2*Math.sin(-.55);
  return [width/2+VW.sx+VW.sc*x2, height/2+VW.sy+VW.sc*(y3+50)];
}

function updateChips(){
  for(const o of ISL){
    const b=chipEls[o.plant]; if(!b) continue;
    let [x,y]=project(o.cx,o.yo-96,o.cz); const hw=b.offsetWidth/2+6; x=Math.max(hw,Math.min(width-hw,x));
    b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)';
    b.classList.toggle('on',o.bloom); b.classList.toggle('dim',!!focusIsland);
  }
}

// ---- 蝴蝶與光點 ----
function drawButterfly(x,y,z,hd,fl,c,sz){
  push(); translate(x,y,z); rotateY(-hd); scale(sz);
  const th=.25+.95*Math.abs(Math.sin(fl)), sgn=[1,-1];
  noStroke();
  for(const sd of sgn){
    push(); rotateX(sd*th);
    fill(c[0][0],c[0][1],c[0][2]); beginShape(); vertex(1.5,0,sd*.5); vertex(3.2,0,sd*7); vertex(-1.6,0,sd*8.6); vertex(-1.2,0,sd*.6); endShape(CLOSE);
    fill(c[1][0],c[1][1],c[1][2]); beginShape(); vertex(-1,0,sd*.5); vertex(-2.6,0,sd*6.4); vertex(-5,0,sd*4.6); vertex(-3.6,0,sd*.4); endShape(CLOSE);
    pop();
  }
  fill(74,58,84); beginShape(); vertex(4,-.4,0); vertex(-4.6,-.4,.7); vertex(-4.6,-.4,-.7); endShape(CLOSE);
  pop();
}
function drawButterflies(o,t,k){
  for(const b of o.bf){
    const a=b.a0+t*b.sp, pos=tt=>{ const aa=b.a0+tt*b.sp; return [o.cx+Math.cos(aa)*b.rx+12*Math.sin(aa*2.3+b.ph), o.yo-b.h-6*Math.sin(tt*1.9+b.ph), o.cz+Math.sin(aa)*b.rz]; };
    const p=pos(t), q=pos(t+.05);
    drawButterfly(p[0],p[1],p[2],Math.atan2(q[2]-p[2],q[0]-p[0]),t*b.fl+b.ph,b.c,b.sz*k);
  }
}
function drawSparkles(t){
  SPK=SPK.filter(s=>t-s.t0<2.8);
  noStroke();
  for(const s of SPK){
    const age=t-s.t0; if(age<0) continue; const p=age/2.8, col=SPKC[s.o.plant];
    const x=s.o.cx+Math.cos(s.a)*(s.r0+s.vr*age), z=s.o.cz+Math.sin(s.a)*(s.r0+s.vr*age), y=s.o.yo-6-s.vy*age+18*age*age, h=s.s*(1-p*.5);
    fill(col[0],col[1],col[2],255*Math.sin(Math.PI*Math.min(1,p*1.15)));
    beginShape(); vertex(x,y-h*1.5,z); vertex(x+h,y,z); vertex(x,y+h*1.5,z); vertex(x-h,y,z); endShape(CLOSE);
    beginShape(); vertex(x,y-h*1.5,z); vertex(x,y,z+h); vertex(x,y+h*1.5,z); vertex(x,y,z-h); endShape(CLOSE);
  }
}

// ---- 五座小島：貧瘠 → 綻放 ----
function tierOn(i,t){ const o=islandByPlant(ORDER[i]); return !!o&&o.tMain!=null&&t>o.tMain+.9; }
function mainS(t){
  let s=0;
  ORDER.forEach((id,j)=>{ const o=islandByPlant(id); if(o.tMain!=null) s=Math.max(s,MAINS[j]+(MAINS[j+1]-MAINS[j])*easeOut((t-o.tMain)/2.4)); });
  return s;
}
function mainStage(t){ let k=0; ORDER.forEach((id,j)=>{ const o=islandByPlant(id); if(o.tMain!=null&&t>o.tMain+.6) k=j+1; }); return k; }
function drawMain(t){
  model(geo);
  const s=mainS(t);
  if(s>.001){ push(); translate(0,-.3,0); scale(s*1.02,1,s*1.02); model(gMainTop); pop(); }
  model(gBlades[mainStage(t)]);
  const fz=finishK(t);
  if(fz>.001&&gFence){ push(); scale(1,Math.max(fz,.001),1); model(gFence); pop(); }
  const pk=petalK(t);
  if(pk>.001&&gPetalG){ push(); scale(pk,1,pk); model(gPetalG); pop(); }
  const fk=fallK(t);
  if(fk>.001){ const y5=V[5][6][1]; push(); translate(0,y5,0); scale(1,fk,1); translate(0,-y5,0); model(gFall); pop(); }
  for(let i=0;i<5;i++){
    const o=islandByPlant(ORDER[i]); if(o.tMain==null) continue;
    const k=easeBack((t-o.tMain-.15)/1.3); if(k<=.001) continue;
    const y=tierBaseY(i); push(); translate(0,y,0); scale(1,k,1); translate(0,-y,0); model(gTier[i]); pop();
  }
}
function drawIslands(t){
  for(const o of ISL){
    model(o.gBarren);
    if(!o.bloom){ model(o.gDead); continue; }
    const e=clamp01((t-o.t0)/1.8), age=t-o.t0, cx=o.cx, cy=o.yo, cz=o.cz;
    const dy=1-clamp01(e*3.2);
    if(dy>0){ push(); translate(0,cy,0); scale(1,Math.max(dy,.001),1); translate(0,-cy,0); model(o.gDead); pop(); }
    const s=Math.max(.001,easeOut(e));
    push(); translate(cx,cy-.6,cz); scale(s*1.02,1,s*1.02); translate(-cx,-cy,-cz); model(o.gTop); pop();
    const g=easeOut((e-.2)/.6);
    if(g>0){ push(); translate(0,cy,0); scale(1,Math.max(g,.001),1); translate(0,-cy,0); model(o.gGarden); model(o.gRail); pop(); }
    for(const f of o.fl){
      const k=easeBack((age-.45-f.d)/.95); if(k<=.001) continue;
      push(); translate(f.x,f.y,f.z); scale(f.s*k); model(FG[f.type][f.v]); pop();
    }
    const bk=easeOut((age-1.2)/1.6); if(bk>0) drawButterflies(o,t,bk);
  }
}

function draw(){
  clear(); noStroke();
  const t=millis()/1000, dt=Math.min(.05,deltaTime/1000), tgt=focusIsland?1:0;
  VW.fo+=(tgt-VW.fo)*(1-Math.exp(-dt*(REDUCE?40:4)));
  if(focusIsland&&VW.rotT!==null) VW.rot+=(VW.rotT-VW.rot)*(1-Math.exp(-dt*(REDUCE?40:3.2)));
  if(VW.cineEnd&&t>VW.cineEnd){ VW.cineEnd=0; focusOff(); }
  if(focusIsland&&focusIsland.hero) heroFocusUpdate();
  const o=VW.o, fo=VW.fo, mf=!!(o&&o.main), hf=!!(o&&o.hero);
  VW.fx=(o?o.cx*fo:0)+VW.px*(1-fo); VW.fy=o?(o.yo-30)*fo:0; VW.fz=(o?o.cz*fo:0)+VW.pz*(1-fo);
  VW.sc=baseSc()*VW.zoom*(1+(hf?(o.z||3.9):mf?1.1:1.2)*fo);
  VW.sx=hf?(wide()&&!o.cen?175*fo:0):(wide()&&!mf?-panelW()/2*fo:0);
  VW.sy=hf?(wide()?0:height*.07*(1-fo)+height*.2*fo):(wide()?0:height*.07*(1-fo)-(mf?0:height*.17*fo));
  ortho(-width/2,width/2,-height/2,height/2,-4000,4000);
  translate(VW.sx,VW.sy,0); scale(VW.sc); translate(0,50,0);
  rotateX(-.55); rotateY(VW.rot); translate(0,-170,0); translate(-VW.fx,-VW.fy,-VW.fz);
  drawMain(t);
  drawIslands(t);
  drawUpdraft(t); drawWaterDyn(t); drawMoving(t); drawPetals(t); drawLife(t); drawPlayer(t,dt);
  drawSparkles(t);
  updateChips();
}
