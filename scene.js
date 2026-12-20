const W=320, D=320, H=520, K=24, R=8;
let rot=0.6, auto=true, zoom=1, LL=[0,-1,0], geo;
let Out=[], V=[], G=[], GB=[], chunks=[], bushes=[], flowers=[], tiles=[], PK=[], PE, PG2, blades=[], PGY,PBK,PTN,PTR,PLF,PLV,PWD,PWG,PGN,PEW,PY,PSG,PLW,PLS,PLY,PAN,PDP,PDC,PAZ,PAZC,PAL,PBR,PGT,PGT2,PGTW,PGTD;
let PR,PT,PG,PS,PW,PM,PB,PP,PV,PL,TINT,PGm,PSm,PG2m,gMainTop,gFall,gBlades=[],gTier=[];
const MAINS=[0,.42,.57,.72,.86,1];
const tiers=[{r:100,y:-13,h:26},{r:72,y:-52,h:13},{r:54,y:-96,h:13},{r:38,y:-136,h:13},{r:22,y:-172,h:13}];
const GAPW=170, RI=165;
const ISL=[
  {a:270,type:'stones',yo:-26,plant:'lily'},
  {a:210,type:'stumps',yo:-12,plant:'dian'},
  {a:330,type:'leaves',yo:12,plant:'azal'},
  {a:30,type:'planks',yo:-22,plant:'gent'},
  {a:150,type:'stone',yo:0,plant:'edel'}
];
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
const sg=v=>v<0?-1:1;
const inHole=(j,k)=>(j===3||j===4)&&(k===5||k===6||k===17||k===18);

function setup(){
  const c=createCanvas(windowWidth,windowHeight,WEBGL);
  c.parent('stage'); c.elt.setAttribute('aria-label','三維浮島場景'); pixelDensity(Math.min(2,window.devicePixelRatio||1)); noStroke();
  const P=(a,b)=>[color(...a),color(...b)];
  PR=P([216,206,224],[92,90,128]);  PT=P([128,122,158],[66,64,98]);
  PG=P([168,230,182],[96,184,146]); PS=P([140,212,166],[70,160,130]);
  PW=P([178,232,246],[116,186,224]); PM=P([244,236,230],[168,158,192]);
  PB=P([146,210,168],[58,140,108]);  PP=P([255,150,190],[214,84,140]);
  PV=P([210,150,230],[130,80,170]);  PL=P([255,255,255],[200,210,235]);
  TINT=color(130,142,196);
  PB2=P([180,228,188],[82,162,122]);
  PE=P([150,138,162],[104,94,128]);
  PG2=P([122,204,142],[60,138,100]);
  PGY=P([176,182,184],[102,106,128]); PBK=P([158,104,76],[96,60,56]);
  PTN=P([222,204,162],[154,136,130]); PTR=P([196,174,132],[132,114,112]);
  PLF=P([130,220,160],[62,164,116]); PLV=P([86,178,126],[46,126,94]);
  PWD=P([244,230,200],[170,150,152]); PWG=P([208,188,152],[142,122,126]);
  PGN=P([186,176,250],[104,92,200]); PEW=P([246,248,246],[176,184,186]); PY=P([255,236,150],[214,170,90]);
  PSG=P([196,214,190],[110,134,128]);
  PLW=P([255,252,244],[198,194,214]); PLS=P([176,116,134],[116,74,100]); PLY=P([218,230,150],[150,172,108]); PAN=P([255,198,92],[214,120,48]);
  PDP=P([255,152,198],[212,82,146]); PDC=P([188,44,116],[120,24,84]);
  PAZ=P([240,156,214],[168,84,166]); PAZC=P([156,60,136],[96,34,98]); PAL=P([88,172,122],[40,112,88]); PBR=P([152,132,98],[98,82,72]);
  PGT=P([166,154,246],[88,74,192]); PGT2=P([122,110,222],[62,50,162]); PGTW=P([246,246,255],[178,178,224]); PGTD=P([92,72,172],[52,38,122]);
  initGardenPalettes(P);
  PGm=P([200,226,158],[132,172,108]); PSm=P([174,204,136],[108,146,94]); PG2m=P([164,196,118],[100,142,82]);
  PK=[P([222,208,196],[146,134,160]),P([206,192,186],[132,122,150]),P([232,220,206],[158,146,170])];
  for(let k=0;k<K;k++){
    const a=k*TAU/K, c=cos(a), s=sin(a);
    const m=((a%(PI/3))+PI/3)%(PI/3), hr=cos(PI/6)/cos(m-PI/6);
    const hq=hr*.62+.935*.38; Out[k]=[hq*c, hq*s];
    const j=1+.06*(hs(k,1)-.5);
    G[k]=[Out[k][0]*W*1.18*j, Out[k][1]*D*1.18*j]; GB[k]=44+hs(k,5)*30;
  }
  for(let j=0;j<=R;j++){
    V[j]=[]; const u=j/R;
    const s=j===0?1:(j===R?.03:Math.pow(1-u,.85)*1.1*(1+(j%2?.07:-.05)));
    for(let k=0;k<K;k++){
      const hole=j>=3&&j<=5&&(k>=5&&k<=7||k>=17&&k<=19);
      const nz=(j===0||j===R||hole)?0:(hs(j,k)-.5)*.34;
      const jy=(j===0||j===R||j===3||j===5||hole)?0:(hs(k,j)-.5)*28;
      if(j===0){V[0][k]=[G[k][0]*.98,GB[k],G[k][1]*.98];continue;}
      V[j][k]=[Out[k][0]*W*s*(1+nz)+Math.sin(j*1.3)*22*u, 30+u*H+jy, Out[k][1]*D*s*(1+nz)+Math.cos(j*.9)*14*u];
    }
  }
  for(let i=0;i<9;i++){
    const j=[2,4,5,6,6,2,7,4,6][i], k=(i*5+2)%K;
    if(inHole(j,k)||(j>=3&&j<=5&&(k>=4&&k<=8||k>=16&&k<=20))) continue;
    const v=V[j][k]; chunks.push({x:v[0]*1.06,y:v[1],z:v[2]*1.06,r:16+hs(i,3)*18});
  }
  for(let i=0;i<12;i++){ const a=i*TAU/12+hs(i,2)*.25, r=112+hs(i,4)*10; bushes.push({x:cos(a)*r,z:sin(a)*r,s:10+hs(i,6)*6}); }
  for(let i=0;i<12;i++){ const t=1+i%4,a=hs(i,7)*TAU,T=tiers[t]; flowers.push({x:cos(a)*T.r*.85,y:T.y-T.h/2-2,z:sin(a)*T.r*.85,s:5+hs(i,8)*3}); }
  const inG=(x,z,m)=>{
    let ins=false, md=1e9;
    for(let k=0;k<K;k++){
      const A=G[k], B=G[(k+1)%K], ex=B[0]-A[0], ez=B[1]-A[1];
      if((A[1]>z)!==(B[1]>z) && x<ex*(z-A[1])/ez+A[0]) ins=!ins;
      const tt=constrain(((x-A[0])*ex+(z-A[1])*ez)/(ex*ex+ez*ez),0,1);
      md=Math.min(md,Math.hypot(x-A[0]-tt*ex,z-A[1]-tt*ez));
    }
    return ins&&md>=m;
  };
  for(let i=0;i<40000&&tiles.length<36;i++){
    const x=(hs(i,11)*2-1)*340, z=(hs(i,12)*2-1)*340, d=Math.hypot(x,z);
    if(d<100) continue;
    const f=constrain((d-100)/220,0,1);
    if(hs(i,16)>Math.pow(1-f,2.2)+.03) continue;
    const r=13+20*Math.pow(1-f,1.1)+hs(i,13)*5;
    if(d+r<128||!inG(x,z,r+8)) continue;
    if(bushes.some(bu=>Math.hypot(x-bu.x,z-bu.z)<bu.s+r+4)||tiles.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+r+2+f*10)) continue;
    tiles.push({x,z,r,n:4+(i%2),ph:hs(i,14)*TAU,k:i%3});
  }
  for(let i=0,n=0;i<4000&&n<10;i++){
    const an=n*TAU/10+(hs(i,101)-.5)*.5, d=118+hs(i,102)*45, x=cos(an)*d, z=sin(an)*d, r=17+hs(i,103)*9;
    if(!inG(x,z,r+8)||tiles.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+r+2)) continue;
    tiles.push({x,z,r,n:4+(i%2),ph:hs(i,104)*TAU,k:i%3}); n++;
  }
  for(let i=0;i<5000&&blades.length<150;i++){
    const x=(hs(i,21)*2-1)*340, z=(hs(i,22)*2-1)*340, d=Math.hypot(x,z);
    if(d<124||hs(i,23)>.55||!inG(x,z,10)) continue;
    if(tiles.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+5)||bushes.some(bu=>Math.hypot(x-bu.x,z-bu.z)<bu.s*1.4)) continue;
    const n=1+Math.floor(hs(i,24)*3.4);
    for(let q=0;q<n;q++) blades.push({x:x+(hs(i,30+q)-.5)*9,z:z+(hs(i,40+q)-.5)*9,h:8+hs(i,50+q)*11,lx:(hs(i,60+q)-.5)*5,lz:(hs(i,70+q)-.5)*5,w:1.6+hs(i,80+q)*.9,ph:hs(i,90+q)*TAU});
  }
  for(const o of ISL){
    const g=G[(o.a/15)|0];
    o.th=o.a*PI/180; o.E=Math.hypot(g[0],g[1]); o.Dc=o.E+GAPW+RI*.892;
    o.cx=cos(o.th)*o.Dc; o.cz=sin(o.th)*o.Dc;
  }
  LL=[-.736,-.75,.102]; const ln=Math.hypot(...LL); LL=LL.map(v=>v/ln);
  geo=buildGeometry(()=>{ noStroke(); drawRock(PSm,false); drawGrass(PGm,PSm); drawTiles(); drawBridges(); fountainBase(); });
  gFall=buildGeometry(()=>{ noStroke(); drawWaterfall(0); });
  gFence=buildGeometry(()=>{ noStroke(); drawFence(); });
  gPetalG=buildGeometry(()=>{ noStroke(); drawGroundPetals(); });
  gMainTop=buildGeometry(()=>{ noStroke(); drawGrass(PG,PS); drawRock(PS,true); });
  for(let k=0;k<=5;k++) gBlades.push(buildGeometry(()=>{ noStroke(); drawBlades(k); }));
  for(let i=0;i<5;i++) gTier.push(buildGeometry(()=>{ noStroke(); fountainTier(i); }));
  buildIslands();
  initView();
}
// ---- 平面著色 ----
function nrm(a,b,c){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(n[0],n[1],n[2])||1; return [n[0]/l,n[1]/l,n[2]/l];
}
// mode 0：由中軸向外；mode 1：洞內朝向洞中心；mode 2：以 c0 為中心向外
function F(P,pal,mode=0,tint=0,jit=0,c0){
  let n=nrm(P[0],P[1],P[2]), m=[0,0,0];
  for(const p of P){m[0]+=p[0];m[1]+=p[1];m[2]+=p[2];}
  m=m.map(v=>v/P.length);
  if(mode===0) m[1]=0; else if(mode===1){ m[1]-=V[4][6][1]; m[2]=0; } else { m=[m[0]-c0[0],m[1]-c0[1],m[2]-c0[2]]; }
  let d=n[0]*m[0]+n[1]*m[1]+n[2]*m[2]; if(mode===1) d=-d;
  if(d<0) n=[-n[0],-n[1],-n[2]];
  let q=(n[0]*LL[0]+n[1]*LL[1]+n[2]*LL[2])*.5+.5;
  q=constrain(Math.floor(q*4)/3+jit,0,1);
  let c=lerpColor(pal[1],pal[0],q); if(tint>0) c=lerpColor(c,TINT,tint);
  fill(c); beginShape(); for(const p of P) vertex(p[0],p[1],p[2]); endShape(CLOSE);
}
function gem(cx,cy,cz,r,pal,n=6,rt=.9,rb=.45,ph=0){
  const top=[cx,cy-r*rt,cz], bot=[cx,cy+r*rb,cz], ring=[], c0=[cx,cy,cz];
  for(let i=0;i<n;i++){ const a=ph+i*TAU/n, k=1+(hs(i,cx+cz)-.5)*.3; ring.push([cx+cos(a)*r*k,cy,cz+sin(a)*r*k]); }
  for(let i=0;i<n;i++){ const j=(i+1)%n;
    F([top,ring[i],ring[j]],pal,2,0,0,c0); F([bot,ring[j],ring[i]],pal,2,0,0,c0); }
}
function prism(cx,cy,cz,r,h,n,palT,palS,ph=0){
  const t=[],b=[];
  for(let i=0;i<n;i++){ const a=ph+i*TAU/n; t.push([cx+cos(a)*r,cy-h/2,cz+sin(a)*r]); b.push([cx+cos(a)*r,cy+h/2,cz+sin(a)*r]); }
  F(t,palT,2,0,0,[cx,cy,cz]);
  for(let i=0;i<n;i++){ const j=(i+1)%n; F([t[i],t[j],b[j],b[i]],palS,2,0,0,[cx,cy,cz]); }
}

function drawRock(sk,only){
  for(let j=0;j<(only?1:R);j++) for(let k=0;k<K;k++){
    if(inHole(j,k)) continue;
    const k2=(k+1)%K, u=(j+.5)/R;
    const moss=j===0||(j===1&&hs(j,k*3)>.5)||(j===2&&hs(j,k)>.82);
    F([V[j][k],V[j][k2],V[j+1][k2],V[j+1][k]],moss?sk:PR,0,moss?0:u*.45,(hs(j,k)-.5)*.16);
  }
  if(only) return;
  const L=[[3,5],[3,6],[3,7],[4,7],[5,7],[5,6],[5,5],[4,5]];
  for(let i=0;i<8;i++){
    const a=L[i], b=L[(i+1)%8];
    F([V[a[0]][a[1]],V[b[0]][b[1]],V[b[0]][(K-b[1])%K],V[a[0]][(K-a[1])%K]],PT,1);
  }
  for(const c of chunks) gem(c.x,c.y,c.z,c.r,PR,5,.7,1.1);
  // 底端尖刺
  const tp=V[R][0];
  gem(tp[0],tp[1]-6,tp[2],26,PR,5,.3,2.4);
  gem(tp[0]+34,tp[1]-70,tp[2]+18,18,PR,5,.4,1.8);
  gem(tp[0]-30,tp[1]-90,tp[2]-14,16,PR,5,.4,1.7);
}

function drawGrass(tp,sp){
  for(let k=0;k<K;k++){
    const k2=(k+1)%K, a=G[k], b=G[k2];
    F([[0,0,0],[a[0],0,a[1]],[b[0],0,b[1]]],tp,2,0,(hs(k,9)-.5)*.2,[0,40,0]);
    F([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],GB[k2],b[1]],[a[0],GB[k],a[1]]],sp,0,0,0);
  }
}

function bowl(top,bot,rO,rI,drop,n){
  const P=(r,y,i)=>[cos(i*TAU/n)*r,y,sin(i*TAU/n)*r], c0=[0,(top+bot)/2,0], wy=top+drop;
  for(let i=0;i<n;i++){ const j=i+1, m=P(rI,top,i+.5), o=[m[0]*3,m[1],m[2]*3];
    F([P(rO,top,i),P(rO,top,j),P(rI,top,j),P(rI,top,i)],PM,2,0,0,c0);
    F([P(rO,top,i),P(rO,top,j),P(rO,bot,j),P(rO,bot,i)],PM,2,0,0,c0);
    F([P(rI,top,i),P(rI,top,j),P(rI,wy,j),P(rI,wy,i)],PM,2,0,0,o);
  }
  const w=[]; for(let i=0;i<n;i++) w.push(P(rI,wy,i));
  F(w,PW,2,0,0,[0,wy+10,0]);
}
function ring(rI,rO,y,n){
  beginShape(TRIANGLE_STRIP);
  for(let i=0;i<=n;i++){ const a=i*TAU/n; vertex(cos(a)*rO,y,sin(a)*rO); vertex(cos(a)*rI,y,sin(a)*rI); }
  endShape();
}
function fountainBase(){ prism(0,-2,0,120,4,18,PM,PM); }
function fountainTier(i){
  const T=tiers[i];
  if(i===0){
    bowl(-26,0,100,88,6,18);
    for(let k=0;k<10;k++){ const a=k*TAU/10; prism(cos(a)*94,-30,sin(a)*94,4,9,6,PM,PM); }
    for(let k=0;k<10;k++){ const a=k*TAU/10+TAU/20; edelweiss(cos(a)*94,-26,sin(a)*94,.55,hs(k,2)*TAU); }
    drawBushTier();
    return;
  }
  const ya=tiers[i-1].y, yb=T.y;
  prism(0,(ya+yb)/2,0,5,Math.abs(yb-ya)+4,8,PM,PM);
  bowl(T.y-T.h/2,T.y+T.h/2,T.r,T.r*.84,2,16);
  prism(0,T.y+T.h/2+5,0,T.r*.34,10,10,PM,PM);
  if(i<tiers.length-1) gem(0,T.y-T.h/2-14,0,8,PM,8,.9,.9);
  for(let k=0;k<4;k++){
    const a=k*TAU/4+i*.7, r=T.r, y0=T.y, y1=tiers[i-1].y-tiers[i-1].h/2+3;
    const x=cos(a)*r, z=sin(a)*r, dx=-sin(a)*7, dz=cos(a)*7;
    fill(170,226,246,210); beginShape(); vertex(x+dx,y0,z+dz); vertex(x-dx,y0,z-dz); vertex(x-dx,y1,z-dz); vertex(x+dx,y1,z+dz); endShape(CLOSE);
  }
  fountainFlowers(i);
}
function tierBaseY(i){ return i===0?0:tiers[i].y+tiers[i].h/2; }

function bushOne(b,fs){
  prism(b.x,-2,b.z,b.s*1.3,4,9,PS,PS,b.x);
  for(const p of [[0,0,0,1],[.8,.2,0,.72],[-.75,.3,0,.74],[.15,-.8,0,.68],[-.1,.1,.55,.7],[.45,-.35,.5,.52]]){
    const r=b.s*p[3];
    gem(b.x+p[0]*b.s,-r*.42-p[2]*b.s*1.25,b.z+p[1]*b.s,r,p[2]>.4?PB2:PB,8,1.1,.3);
  }
  const bs=b.s;
  for(let q=0;q<4;q++){
    const rho=q===0?0:.6*bs, ang=q*TAU/3+hs(q,bs)*.6, x=b.x+cos(ang)*rho, z=b.z+sin(ang)*rho;
    const yy=-.42*bs-1.1*bs*Math.sqrt(Math.max(0,1-Math.pow(rho/bs,2)))+2;
    edelweiss(x,yy,z,(q===0?.72:.62)*fs,hs(q,3)*TAU);
  }
}
function drawBushTier(){ for(const b of bushes) bushOne(b,1); }
function drawTiles(){
  for(const t of tiles){
    const pts=(r,y)=>{ const a=[]; for(let i=0;i<t.n;i++){ const q=t.ph+i*TAU/t.n; a.push([t.x+cos(q)*r,y,t.z+sin(q)*r]); } return a; };
    F(pts(t.r,-.5),PK[t.k],2,0,0,[t.x,40,t.z]);
  }
}
function drawBlades(k){
  for(const b of blades){
    const d=Math.hypot(b.x,b.z), kk=Math.round(((Math.atan2(b.z,b.x)+TAU)%TAU)/(TAU/K))%K, rb=Math.hypot(G[kk][0],G[kk][1]);
    const pal=(k>0&&d<MAINS[k]*rb)?PG2:PG2m;
    const tip=[b.x+b.lx,-b.h,b.z+b.lz], c0=[b.x,-b.h*.3,b.z];
    const B=[0,1,2].map(i=>{ const a=b.ph+i*TAU/3; return [b.x+cos(a)*b.w,0,b.z+sin(a)*b.w]; });
    for(let i=0;i<3;i++) F([tip,B[i],B[(i+1)%3]],pal,2,0,0,c0);
  }
}

function drawFloat(t){
  for(let i=0;i<6;i++){
    const a=i*1.05+t*.12, r=480+(i%2)*60, y=80+sin(i*2.3)*190+sin(t*.8+i)*8;
    const x=cos(a)*r, z=sin(a)*r*.8, s=12+(i%3)*5;
    gem(x,y,z,s,PR,5,.6,1.2); prism(x,y-s*.6,z,s*.85,5,6,PG,PS);
  }
}


// ---- 小島、橋梁與植物 ----
function ngon(cx,y,cz,r,n,ph){ const a=[]; for(let i=0;i<n;i++){ const q=ph+i*TAU/n; a.push([cx+cos(q)*r,y,cz+sin(q)*r]); } return a; }
function slab(cx,yt,cz,len,wid,th,ang,pal){
  const ca=cos(ang), sa=sin(ang), lx=ca*len/2, lz=sa*len/2, wx=-sa*wid/2, wz=ca*wid/2;
  const T=[[cx-lx-wx,yt,cz-lz-wz],[cx+lx-wx,yt,cz+lz-wz],[cx+lx+wx,yt,cz+lz+wz],[cx-lx+wx,yt,cz-lz+wz]];
  const B=T.map(p=>[p[0],yt+th,p[2]]), c=[cx,yt+th/2,cz];
  F(T,pal,2,0,0,c);
  for(let i=0;i<4;i++) F([T[i],T[(i+1)%4],B[(i+1)%4],B[i]],pal,2,0,0,c);
}
function leaf(x,yt,z,ang,L,Wd){
  const ca=cos(ang), sa=sin(ang), top=[], bot=[], N=7;
  const pt=(t,sg)=>{ const w=Wd*sg*Math.pow(1-t*t,.8); return [x+ca*L*t-sa*w, z+sa*L*t+ca*w]; };
  for(let i=0;i<=N;i++){ const p=pt(-1+2*i/N,1); top.push([p[0],yt-4,p[1]]); bot.push([p[0],yt,p[1]]); }
  for(let i=N-1;i>=1;i--){ const p=pt(-1+2*i/N,-1); top.push([p[0],yt-4,p[1]]); bot.push([p[0],yt,p[1]]); }
  const c=[x,yt+2,z], n=top.length;
  F(top,PLF,2,0,0,c);
  for(let i=0;i<n;i++){ const j=(i+1)%n; F([top[i],top[j],bot[j],bot[i]],PLF,2,0,0,c); }
  slab(x,yt-4.4,z,L*1.7,1.8,.4,ang,PLV);
}
function drawBridges(){
  ISL.forEach((o,idx)=>{
    const ux=cos(o.th), uz=sin(o.th), vx=-uz, vz=ux;
    const at=(i,n,lat)=>{ const d=o.E+GAPW*(i+.5)/n; return [ux*d+vx*lat, uz*d+vz*lat, o.yo*(i+.5)/n]; };
    if(o.type==='stones'){
      for(let i=0;i<4;i++){ const [x,z,yt]=at(i,4,(i%2?1:-1)*(8+hs(i,idx)*10)), r=14+hs(i,7)*5, h=12;
        prism(x,yt+h/2,z,r,h,5+(i%2),PGY,PGY,hs(i,8)*TAU); gem(x,yt+h,z,r*.8,PGY,5,.1,1.2); }
    } else if(o.type==='stumps'){
      for(let i=0;i<2;i++){ const [x,z,yt]=at(i,2,(i?1:-1)*8), r=25, h=18, ph=hs(i,3)*TAU, c=[x,yt+h/2,z];
        prism(x,yt+h/2,z,r,h,10,PTN,PBK,ph);
        [[.78,PTR],[.62,PTN],[.46,PTR],[.3,PTN],[.14,PTR]].forEach(([f,pl],q)=>F(ngon(x,yt-.4-q*.1,z,r*f,10,ph),pl,2,0,0,c));
        gem(x,yt+h,z,r*.7,PBK,6,.05,1.6); }
    } else if(o.type==='leaves'){
      for(let i=0;i<3;i++){ const [x,z,yt]=at(i,3,(i%2?1:-1)*14); leaf(x,yt,z,o.th+(i%2?.6:-.6),38,22); }
    } else if(o.type==='planks'){
      for(let i=0;i<4;i++){ const [x,z,yt]=at(i,4,(hs(i,idx)-.5)*12), ang=o.th+PI/2+(hs(i,3)-.5)*.3;
        slab(x,yt,z,66,24,9,ang,PWD);
        for(const l of [-5,5]) slab(x+cos(o.th)*l,yt-.3,z+sin(o.th)*l,52,1.6,.6,ang,PWG); }
    }
  });
}
function drawMoving(t){
  for(const o of ISL){
    if(o.type!=='stone') continue;
    const e=.5-.5*Math.cos(t*.5), d=lerp(o.E+50,o.E+GAPW-50,e), x=cos(o.th)*d, z=sin(o.th)*d, yt=o.yo*(d-o.E)/GAPW;
    prism(x,yt+7,z,42,14,14,PGY,PGY,0); prism(x,yt+17,z,28,8,10,PGY,PGY,0);
  }
}


// ---- 五種台灣特有種花朵（細緻低多邊形） ----
function V3add(a,b,k){ return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]; }
function basis(ph,tilt){
  const d=[Math.sin(tilt)*Math.cos(ph),-Math.cos(tilt),Math.sin(tilt)*Math.sin(ph)], u1=[-Math.sin(ph),0,Math.cos(ph)];
  const u2=[d[1]*u1[2]-d[2]*u1[1],d[2]*u1[0]-d[0]*u1[2],d[0]*u1[1]-d[1]*u1[0]];
  return {d,u1,u2};
}
function radv(B,a){ const c=Math.cos(a), sn=Math.sin(a); return [B.u1[0]*c+B.u2[0]*sn,B.u1[1]*c+B.u2[1]*sn,B.u1[2]*c+B.u2[2]*sn]; }
function ringAt(B,c,r,n,off){ const o=[]; for(let i=0;i<n;i++) o.push(V3add(c,radv(B,off+i*TAU/n),r)); return o; }
function petal(bL,bR,out,d,L,W,flare,curl,sh,pal,c0){
  const cb=[(bL[0]+bR[0])/2,(bL[1]+bR[1])/2,(bL[2]+bR[2])/2];
  let tg=[bR[0]-bL[0],bR[1]-bL[1],bR[2]-bL[2]]; const tl=Math.hypot(tg[0],tg[1],tg[2])||1; tg=tg.map(v=>v/tl);
  const P=(o,w,dd)=>[cb[0]+out[0]*o+tg[0]*w+d[0]*dd, cb[1]+out[1]*o+tg[1]*w+d[1]*dd, cb[2]+out[2]*o+tg[2]*w+d[2]*dd];
  F([bL,P(L*.45,-W/2,L*.35*flare),P(L*.85,-W*sh,L*.6*flare),P(L,0,L*(.7*flare-curl)),P(L*.85,W*sh,L*.6*flare),P(L*.45,W/2,L*.35*flare),bR],pal,2,0,0,c0);
}
function rod(a,b,r,pal){
  let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]; const l=Math.hypot(d[0],d[1],d[2])||1; d=d.map(v=>v/l);
  const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];
  let u=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]]; const ul=Math.hypot(u[0],u[1],u[2]); u=u.map(v=>v/ul);
  const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]], A=[], Bq=[];
  for(let i=0;i<3;i++){ const q=i*TAU/3, c=Math.cos(q), sn=Math.sin(q), o=[u[0]*c+v[0]*sn,u[1]*c+v[1]*sn,u[2]*c+v[2]*sn]; A.push(V3add(a,o,r)); Bq.push(V3add(b,o,r*.8)); }
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  for(let i=0;i<3;i++){ const j=(i+1)%3; F([A[i],A[j],Bq[j],Bq[i]],pal,2,0,0,m); }
}
function leafK(b,ang,L,W,rise,pal){
  const out=[Math.cos(ang),0,Math.sin(ang)], tg=[-out[2],0,out[0]];
  const P=(o,w,u)=>[b[0]+out[0]*o+tg[0]*w, b[1]+u, b[2]+out[2]*o+tg[2]*w];
  F([b,P(L*.4,-W/2,-rise*L*.5),P(L,0,-rise*L),P(L*.4,W/2,-rise*L*.5)],pal,2,0,0,[b[0],b[1]+6,b[2]]);
}
function trumpet(fb,B,o){
  const n=o.n, A=ringAt(B,fb,o.r0,n,0), mc=V3add(fb,B.d,o.Lt), M=ringAt(B,mc,o.r1,n,0), mid=V3add(fb,B.d,o.Lt*.5);
  for(let i=0;i<n;i++){ const j=(i+1)%n; F([A[i],A[j],M[j],M[i]],o.stripe&&o.stripe.includes(i)?o.palB:o.palA,2,0,0,mid); }
  for(let i=0;i<n;i++){ const j=(i+1)%n; petal(M[i],M[j],radv(B,(i+.5)*TAU/n),B.d,o.L,o.W,o.flare,o.curl,o.sh,o.pal,mid); }
  F(ringAt(B,V3add(mc,B.d,-.7*o.r1),o.r1*.55,n,0),o.thr,2,0,0,mid);
  return {M,mc,mid};
}
// 玉山薄雪草：銀白絨毛的星形苞片，中央黃色頭狀花
function edelweiss(x,y,z,s,ph){
  const B=basis(0,0), top=[x,y-5*s,z], c=[x,y-5.6*s,z];
  rod([x,y,z],top,.55*s,PSG);
  for(let i=0;i<4;i++) leafK([x,y-s,z],ph+i*PI/2,8*s,2.6*s,.12,PSG);
  const R1=ringAt(B,c,1.5*s,8,0);
  for(let i=0;i<8;i++){ const j=(i+1)%8; petal(R1[i],R1[j],radv(B,(i+.5)*TAU/8),B.d,9.5*s,3.8*s,.12,0,.4,PEW,c); }
  const R2=ringAt(B,V3add(c,B.d,.9*s),s,5,.3);
  for(let i=0;i<5;i++){ const j=(i+1)%5; petal(R2[i],R2[j],radv(B,(i+.5)*TAU/5+.3),B.d,6.5*s,3.2*s,.5,0,.4,PEW,c); }
  gem(c[0],c[1]-s,c[2],1.7*s,PY,4,.7,.3);
}
// 玉山石竹：五瓣粉紅花，花瓣前緣有細齒
function dianthus(x,y,z,s,ph){
  const c=[x,y-7.2*s,z], Bu=basis(0,0), A=ringAt(Bu,[x,y-4.6*s,z],s,4,0), M=ringAt(Bu,c,1.5*s,4,0);
  rod([x,y,z],[x,y-7*s,z],.7*s,PG2);
  for(let i=0;i<5;i++) leafK([x,y-.5*s,z],ph+i*TAU/5,10*s,1.8*s,.35,PG2);
  for(let i=0;i<4;i++){ const j=(i+1)%4; F([A[i],A[j],M[j],M[i]],PG2,2,0,0,[x,y-5.9*s,z]); }
  const PT=[[.3,-.3],[3,-1.5],[4.2,-1.55],[4.7,-1.2],[4.3,-.9],[4.8,-.55],[4.3,-.25],[4.8,0],[4.3,.25],[4.8,.55],[4.3,.9],[4.7,1.2],[4.2,1.55],[3,1.5],[.3,.3]];
  for(let i=0;i<5;i++){
    const a=ph+i*TAU/5, o=[Math.cos(a),Math.sin(a)], t=[-o[1],o[0]];
    F(PT.map(([r,w])=>[c[0]+(o[0]*r+t[0]*w)*1.5*s, c[1]-r*.57*s, c[2]+(o[1]*r+t[1]*w)*1.5*s]),PDP,2,0,i%2?.06:0,[c[0],c[1]+4*s,c[2]]);
  }
  F(ngon(c[0],c[1]-.6*s,c[2],1.6*s,5,ph),PDC,2,0,0,[c[0],c[1]+4*s,c[2]]);
}
// 台灣百合：長喇叭形白花，花被片外翻，背面帶紫褐色條紋，橘色花藥
function lily(x,y,z,s,ph,tilt,stemH){
  const top=[x,y-stemH*s,z], B=basis(ph,tilt);
  rod([x,y,z],top,.9*s,PG2);
  for(let i=0;i<3;i++) leafK([x,y-stemH*(.25+.22*i)*s,z],ph+PI*.5+i*2.1,15*s,3.4*s,-.12,PG2);
  const T=trumpet(top,B,{n:6,r0:1.3*s,r1:4.3*s,Lt:21*s,palA:PLW,palB:PLS,stripe:[1,4],pal:PLW,L:12*s,W:6.4*s,flare:.3,curl:.55,sh:.38,thr:PLY});
  for(let i=0;i<5;i++){
    const tip=V3add(V3add(T.mc,B.d,5*s),radv(B,i*TAU/5+.2),1.6*s);
    rod(V3add(top,B.d,3*s),tip,.35*s,PLW); gem(tip[0],tip[1],tip[2],1.4*s,PAN,4,.6,.4);
  }
}
// 烏來杜鵑：鮮紅漏斗形花，五裂，喉部深紅，雄蕊外伸
function azalea(x,y,z,s,ph,tilt){
  const top=[x,y-5*s,z], B=basis(ph,tilt);
  rod([x,y,z],top,.8*s,PBR);
  for(let i=0;i<4;i++) leafK([x,y-3*s,z],ph+i*1.6,8*s,4.2*s,.25,PAL);
  const T=trumpet(top,B,{n:5,r0:s,r1:2.6*s,Lt:6.5*s,palA:PAZ,palB:PAZ,pal:PAZ,L:8.2*s,W:7.4*s,flare:.55,curl:0,sh:.46,thr:PAZC});
  for(let i=0;i<5;i++){
    const tip=V3add(V3add(T.mc,B.d,4.5*s),radv(B,i*TAU/5+.3),1.8*s);
    rod(T.mc,tip,.28*s,PAZC); gem(tip[0],tip[1],tip[2],.9*s,PAZC,4,.6,.4);
  }
}
// 龍膽：藍紫色鐘形花，五裂，裂片間有白色褶片，莖上有對生葉
function gentian(x,y,z,s,ph){
  const top=[x,y-11*s,z], B=basis(ph,.12);
  rod([x,y,z],top,.7*s,PG2);
  for(const h of [3,6.5]){ leafK([x,y-h*s,z],ph,6*s,3*s,.3,PG2); leafK([x,y-h*s,z],ph+PI,6*s,3*s,.3,PG2); }
  const T=trumpet(top,B,{n:5,r0:1.5*s,r1:3.5*s,Lt:12*s,palA:PGT,palB:PGT2,stripe:[1,3],pal:PGT,L:5.2*s,W:4.6*s,flare:.5,curl:0,sh:.3,thr:PGTD});
  for(let i=0;i<5;i++){
    const m=T.M[i], o=radv(B,i*TAU/5);
    F([m,V3add(V3add(m,B.d,3*s),o,1.2*s),V3add(V3add(m,B.d,.4*s),o,2.2*s)],PGTW,2,0,0,T.mid);
  }
}
function fountainFlowers(i){
  const skip=(a)=>{ for(let k=0;k<4;k++){ const d=Math.abs((((a-(k*TAU/4+i*.7))%TAU)+TAU+PI)%TAU-PI); if(d<.2) return true; } return false; };
  const ring=(n,off,fn)=>{ const T=tiers[i], rr=T.r*.92, y=T.y-T.h/2;
    for(let k=0;k<n;k++){ const a=off+k*TAU/n; if(skip(a)) continue; fn(cos(a)*rr,y,sin(a)*rr,a,k); } };
  if(i===1) ring(16,.1,(x,y,z,a,k)=>dianthus(x,y,z,.95,hs(k,5)*TAU));
  if(i===2) ring(8,.3,(x,y,z,a)=>lily(x,y,z,.78,a,.95,7));
  if(i===3) ring(8,.2,(x,y,z,a)=>azalea(x,y,z,.8,a,.55));
  if(i===4){ ring(6,0,(x,y,z,a)=>gentian(x,y,z,.62,a)); const T=tiers[4]; gentian(0,T.y-T.h/2+2,0,1.1,.4); }
}
// 水面漂浮的花瓣（每層對應各自的花）
const PCOL=[[246,248,244],[255,150,196],[255,250,240],[240,70,96],[150,140,238]];
function drawPetals(t){
  const cnt=[12,10,8,7,5];
  for(let i=0;i<5;i++){
    if(!tierOn(i,t)) continue;
    const T=tiers[i], wy=(i===0?-20:T.y-T.h/2+2)-.8, rI=i===0?88:T.r*.84, sz=i===0?6.5:(i===4?4.2:5.4);
    fill(PCOL[i][0],PCOL[i][1],PCOL[i][2],235);
    for(let k=0;k<cnt[i];k++){
      const dir=i%2?1:-1, ang=hs(k,i+30)*TAU+t*dir*(.05+.02*(k%3)), r=(.22+.62*hs(k,i+40))*(rI-sz);
      const rr=hs(k,i+50)*TAU+t*.15, px=cos(ang)*r, pz=sin(ang)*r, c=cos(rr), sn=sin(rr);
      beginShape();
      for(const [u,v] of [[-1,0],[-.4,.46],[.5,.42],[1,0],[.5,-.42],[-.4,-.46]]) vertex(px+(u*c-v*sn)*sz, wy, pz+(u*sn+v*c)*sz);
      endShape(CLOSE);
    }
  }
}

function wfL(v,g){ return wfW(v)+g+2*Math.sin(v*.05+1); }
function wfR(v,g){ return wfW(v)+g+2*Math.sin(v*.041+3); }
function drawWaterfall(t){
  const y5=V[5][6][1], zf=V[5][6][2], zb=V[5][18][2], zA=zb-4, zB=zf+4, N=32, Ln=zB-zA;
  const LY=[
    {g:4, bump:8, y:y5-1,   top:[196,238,248], end:[186,224,244], al:.55, zo:0},
    {g:-3,bump:6, y:y5-2.5, top:[166,220,244], end:[224,245,252], al:.92, zo:.8}
  ];
  for(const L of LY){
    // 池面：兩端寬度與瀑布頂端完全相同，並延伸到瀑布起點
    fill(L.top[0],L.top[1],L.top[2],255); beginShape(TRIANGLE_STRIP);
    for(let i=0;i<=N;i++){
      const u=i/N, z=zA+u*Ln, e=Math.pow(Math.sin(PI*u),.7);
      const wl=wfL(0,L.g)+(L.bump+4*sin(u*11+1))*e, wr=wfR(0,L.g)+(L.bump+4*sin(u*9+4))*e, cx=3*sin(u*6)*e;
      vertex(cx-wl,L.y,z); vertex(cx+wr,L.y,z);
    }
    endShape();
    // 瀑布：頂端顏色、寬度、位置都與池面相同，再漸變
    for(const d of [1,-1]){
      const zl=d>0?zB:zA;
      beginShape(TRIANGLE_STRIP);
      for(let i=0;i<=40;i++){
        const v=i*14, g=Math.min(1,v/90), e=Math.pow(1-v/560,.8);
        const zz=zl+d*(wfZ(v)+L.zo*Math.min(1,v/20));
        fill(lerp(L.top[0],L.end[0],g),lerp(L.top[1],L.end[1],g),lerp(L.top[2],L.end[2],g),255*(1-g*(1-L.al))*e);
        vertex(-wfL(v,L.g),L.y+v,zz); vertex(wfR(v,L.g),L.y+v,zz);
      }
      endShape();
    }
  }
}
function wfZ(v){ return 5*(1-Math.exp(-v/50)); }
function wfW(v){ return 20+v*.018+2.5*Math.sin(v*.035); }

// ---- 動態水流（每幀只畫少量小形狀） ----
function quadXZ(x,y,z,hx,hz,hy){
  beginShape(); vertex(x-hx,y-hy,z-hz); vertex(x+hx,y-hy,z+hz); vertex(x+hx,y+hy,z+hz); vertex(x-hx,y+hy,z-hz); endShape(CLOSE);
}
function drawWaterDyn(t){
  const y5=V[5][6][1], zf=V[5][6][2], zb=V[5][18][2];
  const fk=fallK(t);
  if(fk>.001){ push(); translate(0,y5,0); scale(1,fk,1); translate(0,-y5,0);
  // 洞內水池：水紋由中央向兩端流動
  for(let k=0;k<8;k++){
    const d=k%2?1:-1, ph=(t*.22+k*.173)%1, z=ph*(d>0?zf:zb), x=((k*53)%24)-12;
    fill(255,255,255,190*Math.sin(PI*ph));
    beginShape(); vertex(x-1.5,y5-4,z-8); vertex(x+1.5,y5-4,z-8); vertex(x+1.5,y5-4,z+8); vertex(x-1.5,y5-4,z+8); endShape(CLOSE);
  }
  // 兩側瀑布：亮紋與水霧
  for(const d of [1,-1]){
    const zl=d>0?zf+4:zb-4;
    for(let k=0;k<14;k++){
      const f=(t*(.12+(k%4)*.03)+k*.37)%1, v=f*540, len=14+(k%3)*10;
      const x=(((k*41)%30)-15)*wfW(v)/20+1.5*Math.sin(v*.04+k), zz=zl+d*(wfZ(v)+2.2);
      fill(245,252,255,230*Math.min(1,v/30)*(1-f*f));
      beginShape(); vertex(x-1.5,y5+v,zz); vertex(x+1.5,y5+v,zz); vertex(x+1.5,y5+v+len,zz); vertex(x-1.5,y5+v+len,zz); endShape(CLOSE);
    }
    for(let k=0;k<6;k++){
      const f=(t*.35+k/6)%1, sx=(((k*29)%40)-20+Math.sin(k*3)*8*f)*(1+f*.6);
      push(); translate(sx,y5+560+f*30,zl+d*(wfZ(560)+6+f*14)); fill(255,255,255,100*(1-f)); sphere(10+f*18,6,4); pop();
    }
  }
  pop(); }
  // 噴泉：水簾上的亮紋往下流
  for(let i=1;i<tiers.length;i++) for(let k=0;k<4;k++){
    if(!tierOn(i,t)) continue;
    const a=k*TAU/4+i*.7, r=tiers[i].r+1.2, y0=tiers[i].y, y1=tiers[i-1].y-tiers[i-1].h/2+3;
    const ph=(t*.9+k*.25+i*.13)%1;
    fill(255,255,255,230*Math.sin(PI*ph));
    quadXZ(cos(a)*r,lerp(y0,y1,ph),sin(a)*r,-sin(a)*3,cos(a)*3,4);
  }
  // 大水池漣漪
  if(tierOn(0,t)) for(let k=0;k<2;k++){ const ph=(t*.35+k*.5)%1, r=20+ph*62; fill(255,255,255,150*(1-ph)); ring(r,r+2.5,-20.6,32); }
}

