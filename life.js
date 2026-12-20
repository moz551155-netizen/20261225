// ===== 噴水池完成後：瀑布流動、主島周圍的蝴蝶與小鳥 =====
const lastAt=()=>{ const o=islandByPlant(ORDER[ORDER.length-1]); return o&&o.tMain!=null?o.tMain:null; };
const sm01=x=>{ x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x); };
function fallK(t){ const s=lastAt(); return s===null?0:sm01((t-s-1.6)/2.8); }
function lifeK(t){ const s=lastAt(); return s===null?0:Math.min(1,Math.max(0,(t-s-3)/1.6)); }

let MBF=null, BIRDS=null;
function initLife(){
  const cols=Object.values(BCOL);
  MBF=[]; BIRDS=[];
  for(let i=0;i<12;i++) MBF.push({a0:hs(i,31)*TAU,rx:115+hs(i,32)*130,rz:110+hs(i,33)*120,h:18+hs(i,34)*70,sp:(.12+hs(i,35)*.16)*(i%2?1:-1),ph:hs(i,36)*TAU,fl:10+hs(i,37)*4,c:cols[i%5],sz:1.1+hs(i,38)*.4});
  for(let i=0;i<6;i++) BIRDS.push({ax:360+hs(i,41)*260,az:260+hs(i,42)*220,f1:(.07+hs(i,43)*.06)*(i%2?1:-1),f2:.06+hs(i,49)*.06,p1:hs(i,40)*TAU,p2:hs(i,39)*TAU,h:70+hs(i,44)*150,ph:hs(i,45)*TAU,off:hs(i,46)*40,L:17+hs(i,47)*9,seed:i*13+5,fl:7+hs(i,48)*2});
}
function bFly(b,t){ return [b.ax*Math.sin(t*b.f1+b.p1)+40*Math.sin(t*.37+b.ph), -(b.h+26*Math.sin(t*.45+b.ph)), b.az*Math.sin(t*b.f2+b.p2)+30*Math.cos(t*.31+b.ph)]; }
function bPerch(b,c){
  const T=tiers[Math.floor(hs(c,b.seed)*5)%5], a=hs(c,b.seed+1)*TAU;
  return {p:[Math.cos(a)*T.r*.98,T.y-T.h/2-3,Math.sin(a)*T.r*.98],face:hs(c,b.seed+2)*TAU};
}
function bState(b,t){
  const tt=t+b.off, c=Math.floor(tt/b.L), u=(tt-c*b.L)/b.L;
  const perch=hs(c,b.seed+3)<.7;
  let w=0;
  if(perch) w=u<.44?0:u<.66?sm01((u-.44)/.22):u<.86?1:1-sm01((u-.86)/.14);
  const f=bFly(b,t), P=perch?bPerch(b,c):null;
  let p=f; if(P&&w>0) p=[f[0]+(P.p[0]-f[0])*w, f[1]+(P.p[1]-f[1])*w-14*Math.sin(PI*w), f[2]+(P.p[2]-f[2])*w];
  return {p,w,face:P?P.face:0};
}
function drawBird(x,y,z,hd,th,spr,k){
  push(); translate(x,y,z); rotateY(-hd); scale(k); noStroke();
  const W=[255,255,255], S=[208,222,238], O=[255,166,70], E=[52,50,70];
  const tri=(c,a,b,d)=>{ fill(c[0],c[1],c[2]); beginShape(); vertex(a[0],a[1],a[2]); vertex(b[0],b[1],b[2]); vertex(d[0],d[1],d[2]); endShape(CLOSE); };
  const Fp=[8,-1,0],Bk=[-9,0,0],Tp=[0,-4.6,0],Bt=[1,3.2,0],L=[0,-.4,-3.8],R=[0,-.4,3.8];
  tri(W,Fp,Tp,L); tri(W,Fp,Tp,R); tri(W,Bk,Tp,L); tri(W,Bk,Tp,R);
  tri(S,Fp,Bt,L); tri(S,Fp,Bt,R); tri(S,Bk,Bt,L); tri(S,Bk,Bt,R);
  const hx=8,hy=-4.2, hT=[hx,hy-3,0],hB=[hx,hy+3,0],hF=[hx+3,hy,0],hK=[hx-3,hy,0],hL=[hx,hy,-3],hR=[hx,hy,3];
  tri(W,hT,hF,hL); tri(W,hT,hF,hR); tri(W,hT,hK,hL); tri(W,hT,hK,hR);
  tri(S,hB,hF,hL); tri(S,hB,hF,hR); tri(S,hB,hK,hL); tri(S,hB,hK,hR);
  tri(O,[10.6,-4.9,-1],[10.6,-4.9,1],[15,-3.8,0]); tri([232,132,56],[10.6,-3.5,-1],[10.6,-3.5,1],[15,-3.8,0]);
  for(const s of [1,-1]) tri(E,[9,-4.7,s*1.95],[9,-3.9,s*1.95],[9.8,-4.3,s*1.55]);
  tri(S,[-8,-.5,-2],[-8,-.5,2],[-18,-2.8,0]); tri(W,[-8,-1.6,-1.8],[-8,-1.6,1.8],[-18,-3.4,0]);
  for(const sd of [1,-1]){
    push(); rotateX(sd*th);
    const y=-2.2;
    fill(W[0],W[1],W[2]); beginShape(); vertex(3,y,sd*3.2); vertex(-5,y,sd*3.2); vertex(-6,y,sd*11*spr); vertex(2,y,sd*11*spr); endShape(CLOSE);
    fill(S[0],S[1],S[2]); beginShape(); vertex(2,y,sd*11*spr); vertex(-6,y,sd*11*spr); vertex(-12,y-.6,sd*19*spr); vertex(-3,y-.6,sd*19*spr); endShape(CLOSE);
    pop();
  }
  pop();
}
function drawLife(t){
  const lk=lifeK(t); if(lk<=0) return;
  if(!MBF) initLife();
  drawButterflies({cx:0,yo:0,cz:0,bf:MBF},t,lk);
  for(const b of BIRDS){
    const s=bState(b,t), s2=bState(b,t+.05), ws=sm01((s.w-.5)/.5);
    const hm=Math.atan2(s2.p[2]-s.p[2],s2.p[0]-s.p[0]);
    const d=((s.face-hm+PI)%TAU+TAU)%TAU-PI, hd=hm+d*ws;
    const fl=t*b.fl+b.ph, th=(1-ws)*.75*Math.sin(fl)+ws*.1, spr=1-.62*ws;
    drawBird(s.p[0],s.p[1],s.p[2],hd,th,spr,.9*lk);
  }
}

// ===== 全部完成後：主島邊緣的白色柵欄與長椅 =====
let gFence=null, gPetalG=null, _bench=null;
const BENCH_L=200, SEAT_OFF=48;
function petalK(t){ const s=lastAt(); return s===null?0:sm01((t-s-5.9)/2.6); }   // 柵欄長出後，白色花瓣從噴水池向外飄散鋪開
function finishK(t){ const s=lastAt(); return s===null?0:easeBack((t-s-5.2)/1.3); }
function edgeR(th){
  const ux=Math.cos(th), uz=Math.sin(th); let lo=0, hi=400;
  for(let k=0;k<30;k++){ const m=(lo+hi)/2; if(inPoly(ux*m,uz*m,G,1)) lo=m; else hi=m; }
  return lo;
}
// 唯一沒有小島的方向（90 度）：長椅朝外，面向風景
function benchInfo(){
  if(_bench) return _bench;
  const th=PI/2, R=edgeR(th), r=R*.72, dx=Math.cos(th), dz=Math.sin(th);
  _bench={th,x:dx*r,z:dz*r,dx,dz};
  return _bench;
}
function box3(cx,cy,cz,sx,sy,sz,ang,pal){
  const ca=Math.cos(ang), sa=Math.sin(ang), hx=sx/2, hy=sy/2, hz=sz/2, c=[cx,cy,cz];
  const q=(i,j,k)=>{ const lx=i*hx, lz=k*hz; return [cx+ca*lx-sa*lz, cy+j*hy, cz+sa*lx+ca*lz]; };
  const f=(a,b,c2,d)=>F([a,b,c2,d],pal,2,0,0,c);
  f(q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1)); f(q(-1,1,-1),q(1,1,-1),q(1,1,1),q(-1,1,1));
  f(q(-1,-1,-1),q(1,-1,-1),q(1,1,-1),q(-1,1,-1)); f(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1));
  f(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1)); f(q(1,-1,-1),q(1,-1,1),q(1,1,1),q(1,1,-1));
}
// 長椅左、右兩個座位（s=-1 或 1）
function seatInfo(s){
  const B=benchInfo(), tx=-B.dz, tz=B.dx, x=B.x+tx*s*SEAT_OFF, z=B.z+tz*s*SEAT_OFF;
  return {x,z,fx:x+B.dx*44,fz:z+B.dz*44,dx:B.dx,dz:B.dz};
}
function drawBench(){
  const B=benchInfo(), angT=B.th+PI/2, tx=-B.dz, tz=B.dx, L=BENCH_L, D=30, hl=L/2;
  // a：沿椅長方向；d：朝外（正）或朝椅背（負）；cy 為中心高度
  const bx=(a,d,cy,sx,sy,sz)=>box3(B.x+tx*a+B.dx*d,cy,B.z+tz*a+B.dz*d,sx,sy,sz,angT,PL);
  // 座面：木條之間留縫
  for(const d of [-12,-6,0,6,12]) bx(0,d,-15.7,L,2.6,4.2);
  // 椅腳與底部橫桿（鏤空）
  for(const a of [-hl+4,-hl/2,0,hl/2,hl-4]) for(const d of [-12,12]) bx(a,d,-7.3,3.4,14.6,3.4);
  for(const d of [-12,12]) bx(0,d,-5,L-6,2,2);
  // 椅背：上、中橫桿與直立欄杆
  bx(0,-13.5,-39,L,3.2,3.4); bx(0,-13.5,-29,L,2.2,2.4);
  const n=Math.round(L/13);
  for(let k=0;k<=n;k++){ const a=-hl+4+(L-8)*k/n; bx(a,-13.5,-28,2.2,22,2.4); }
  for(const sd of [-1,1]) bx(sd*(hl-2),-13.5,-23,4,36,4);          // 兩端較高的後柱
  // 扶手
  for(const sd of [-1,1]){ bx(sd*(hl-3),-1,-27,3.6,2.8,26); bx(sd*(hl-3),11,-21.5,3,12,3); }
}
function drawFence(){
  const gaps=ISL.map(o=>({a:o.th,w:Math.atan(46/edgeR(o.th))}));
  const n=G.length, S=.96, pts=[];
  for(let k=0;k<n;k++){
    const a=G[k], b=G[(k+1)%n], L=Math.hypot(b[0]-a[0],b[1]-a[1]), m=Math.max(1,Math.ceil(L/56));
    for(let q=0;q<m;q++){ const f=q/m; pts.push([(a[0]+(b[0]-a[0])*f)*S,(a[1]+(b[1]-a[1])*f)*S]); }
  }
  const keep=pts.map(p=>{ const an=Math.atan2(p[1],p[0]); return !gaps.some(g=>Math.abs(((an-g.a+PI)%TAU+TAU)%TAU-PI)<g.w); });
  const N=pts.length;
  for(let i=0;i<N;i++){
    if(!keep[i]) continue; const p=pts[i];
    prism(p[0],-12.75,p[1],3.9,25.5,4,PL,PL,PI/4);
    gem(p[0],-25.5,p[1],5.7,PL,4,.9,.05,PI/4);
    const q=pts[(i+1)%N];
    if(keep[(i+1)%N]){
      const dx=q[0]-p[0], dz=q[1]-p[1], len=Math.hypot(dx,dz), ang=Math.atan2(dz,dx), cx=(p[0]+q[0])/2, cz=(p[1]+q[1])/2;
      slab(cx,-19.5,cz,len,2.7,2.7,ang,PL); slab(cx,-9,cz,len,2.7,2.7,ang,PL);
    }
  }
  // 柵欄內側：與噴水池第一層相同的灌木叢（長著玉山薄雪草），不規則地一叢一叢分布
  let skip=Math.floor(hs(3,3)*3);
  for(let i=0;i<N;i++){
    if(!keep[i]||--skip>0) continue;
    skip=3+Math.floor(hs(i,41)*4);
    const p=pts[i], cnt=hs(i,43)>.7?2:1;
    for(let q=0;q<cnt;q++){
      const f=(.84+hs(i*5+q,42)*.1)/.96, an=hs(i*5+q,44)*TAU, r=q?14+hs(i*5+q,45)*20:0, s=11+hs(i*5+q,46)*7;
      bushOne({x:p[0]*f+Math.cos(an)*r,z:p[1]*f+Math.sin(an)*r,s},s/13);
    }
  }
  drawBench();
}

// ===== 小島上的局部欄杆：只圍兩段弧線，橋口與最遠端都留空 =====
function isletOutline(o){
  const n=12, pts=[];
  for(let k=0;k<n;k++){
    const a=k*TAU/n, m=((a%(PI/3))+PI/3)%(PI/3), hr=Math.cos(PI/6)/Math.cos(m-PI/6), q=(hr*.62+.355)*(1+.06*(hs(k,o.seed)-.5));
    pts.push([o.cx+Math.cos(a)*q*RI,o.cz+Math.sin(a)*q*RI]);
  }
  return pts;
}
function drawIsletRail(o){
  const O=isletOutline(o), n=O.length, pts=[], gy=o.yo, sd=o.seed*7;
  // 取樣：間距與離邊緣的距離都不固定
  for(let k=0;k<n;k++){
    const a=O[k], b=O[(k+1)%n], m=1+Math.floor(hs(k,sd+1)*3);
    for(let q=0;q<m;q++){
      const f=(q+(hs(k*3+q,sd+2)-.5)*.5*(q?1:0))/m, S=.86+hs(k*3+q,sd+3)*.1, x=a[0]+(b[0]-a[0])*f, z=a[1]+(b[1]-a[1])*f;
      pts.push([o.cx+(x-o.cx)*S,o.cz+(z-o.cz)*S,.85+hs(k*3+q,sd+4)*.3]);
    }
  }
  const N=pts.length, bridgeA=o.th+PI, keep=new Array(N).fill(false);
  // 一段一段隨機開關：每段長短不同，空隙也不同；橋口一帶一律留空
  let i=Math.floor(hs(sd,9)*N), cnt=0, on=hs(sd,10)>.4, run=2+Math.floor(hs(sd,11)*4);
  for(let c=0;c<N;c++,i=(i+1)%N){
    const ph=Math.abs(((Math.atan2(pts[i][1]-o.cz,pts[i][0]-o.cx)-bridgeA+PI)%TAU+TAU)%TAU-PI);
    keep[i]=on&&ph>52*PI/180;
    if(++cnt>=run){ cnt=0; on=!on; run=on?2+Math.floor(hs(c,sd+12)*4):1+Math.floor(hs(c,sd+13)*3); }
  }
  for(let k=0;k<N;k++){
    if(!keep[k]) continue; const p=pts[k], hk=p[2];
    prism(p[0],gy-12.75*hk,p[1],3.9,25.5*hk,4,PL,PL,PI/4+hs(k,sd)*.3);
    gem(p[0],gy-25.5*hk,p[1],5.7,PL,4,.9,.05,PI/4);
    const j=(k+1)%N, q=pts[j];
    if(keep[j]&&Math.hypot(q[0]-p[0],q[1]-p[1])<90){
      const dx=q[0]-p[0], dz=q[1]-p[1], len=Math.hypot(dx,dz), ang=Math.atan2(dz,dx), cx=(p[0]+q[0])/2, cz=(p[1]+q[1])/2, hm=(hk+q[2])/2;
      slab(cx,gy-19.5*hm,cz,len,2.7,2.7,ang,PL); slab(cx,gy-9*hm,cz,len,2.7,2.7,ang,PL);
    }
  }
}

// ---------- 草地上不規律的白色花瓣 ----------
function drawGroundPetals(){
  const PLP=[color(255,238,246),color(238,208,226)], PLW=[color(255,255,252),color(222,226,238)];
  let seed=20261221; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const bi=benchInfo(), gaps=ISL.map(o=>o.th);
  const ok=(x,z)=>{ const r=Math.hypot(x,z); if(r<132||!inPoly(x,z,G,.9)) return false;
    return !(Math.hypot(x-bi.x,z-bi.z)<70); };                       // 避開噴水池和長椅正下方
  const petal=(x,z,s)=>{
    const a=rnd()*TAU, w=(4.2+rnd()*3.4)*s, l=(6.4+rnd()*4.6)*s, pal=rnd()<.28?PLP:PLW, tilt=(rnd()-.5)*.5, ca=Math.cos(a), sa=Math.sin(a);
    const T=(u,v,h)=>[x+ca*u-sa*v, -.95-h-tilt*u*.4, z+sa*u+ca*v];          // 局部座標轉世界座標
    const c0=[x,12,z];
    F([T(0,0,0),T(-w*.5,l*.3,.5),T(0,l*.55,1.1)],pal,2,0,0,c0);               // 花瓣略微拱起，兩片三角面呈現立體
    F([T(0,0,0),T(0,l*.55,1.1),T(w*.5,l*.3,.5)],pal,2,0,0,c0);
    F([T(-w*.5,l*.3,.5),T(0,l,0),T(0,l*.55,1.1)],pal,2,0,0,c0);
    F([T(0,l*.55,1.1),T(0,l,0),T(w*.5,l*.3,.5)],pal,2,0,0,c0);
  };
  // 幾叢花瓣＋零星散落
  for(let c=0;c<34;c++){
    let cx=0,cz=0,tries=0; do{ const a=rnd()*TAU, r=136+Math.pow(rnd(),.8)*230; cx=Math.cos(a)*r; cz=Math.sin(a)*r; }while(!ok(cx,cz)&&++tries<40);
    if(tries>=40) continue;
    const n=2+Math.floor(rnd()*rnd()*9), sp=10+rnd()*18;
    for(let k=0;k<n;k++){ const a=rnd()*TAU, r=Math.pow(rnd(),.7)*sp, x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; if(ok(x,z)) petal(x,z,.8+rnd()*.5); }
  }
  for(let k=0;k<70;k++){ const a=rnd()*TAU, r=136+rnd()*240, x=Math.cos(a)*r, z=Math.sin(a)*r; if(ok(x,z)) petal(x,z,.7+rnd()*.5); }
}

// ---------- 島嶼底下的上升氣流 ----------
let _UD=null;
function initUpdraft(){
  let seed=1219; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const st=[], mo=[];
  const add=(x0,z0,ybot,H)=>st.push({x0,z0,ybot,H,sp:.045+rnd()*.05,ph:rnd()*TAU,u0:rnd(),sw:8+rnd()*16,len:.3+rnd()*.2,wid:6+rnd()*5,a:120+rnd()*70});
  for(let i=0;i<18;i++){ const a=rnd()*TAU, r=230+rnd()*300; add(Math.cos(a)*r,Math.sin(a)*r,900+rnd()*80,430+rnd()*60); }          // 主島下方
  for(const o of ISL){ for(let i=0;i<2;i++){ const a=rnd()*TAU, r=30+rnd()*120; add(o.cx+Math.cos(a)*r,o.cz+Math.sin(a)*r,640+rnd()*60,330+rnd()*60); } }  // 各小島下方
  for(let i=0;i<34;i++){ const a=rnd()*TAU, r=120+rnd()*560; mo.push({x:Math.cos(a)*r,z:Math.sin(a)*r,sp:.03+rnd()*.05,ph:rnd(),sz:3+rnd()*3,sw:6+rnd()*12,y0:900,H:480+rnd()*120}); }
  _UD={st,mo};
}
function drawUpdraft(t){
  if(!_UD) initUpdraft();
  const gl=drawingContext, rx=Math.cos(VW.rot), rz=Math.sin(VW.rot), M=8;
  gl.depthMask(false); noStroke();
  for(const s of _UD.st){
    const u=(t*s.sp+s.u0)%1, s0=Math.max(0,u-s.len); if(u-s0<.05) continue;
    beginShape(TRIANGLE_STRIP);
    for(let k=0;k<=M;k++){
      const f=s0+(u-s0)*k/M, y=s.ybot-f*s.H, x=s.x0+s.sw*Math.sin(f*7+s.ph)+s.sw*.4*Math.sin(t*.5+s.ph), z=s.z0+s.sw*Math.cos(f*6+s.ph*1.3);
      const env=Math.pow(Math.sin(Math.PI*k/M),.8), edge=sm01(f/.12)*sm01((1-f)/.2), w=s.wid*(.35+.65*env);
      fill(232,244,255,s.a*env*edge);
      vertex(x-rx*w/2,y,z-rz*w/2); vertex(x+rx*w/2,y,z+rz*w/2);
    }
    endShape();
  }
  beginShape(TRIANGLES);
  for(const m of _UD.mo){
    const f=(t*m.sp+m.ph)%1, y=m.y0-f*m.H, x=m.x+m.sw*Math.sin(f*9+m.ph*6), z=m.z+m.sw*Math.cos(f*8+m.ph*5), a=150*sm01(f/.1)*sm01((1-f)/.25), h=m.sz;
    fill(255,255,255,a);
    vertex(x-rx*h,y,z-rz*h); vertex(x+rx*h,y,z+rz*h); vertex(x,y-h*1.8,z);
    vertex(x-rx*h,y,z-rz*h); vertex(x+rx*h,y,z+rz*h); vertex(x,y+h*1.8,z);
  }
  endShape();
  gl.depthMask(true);
}
