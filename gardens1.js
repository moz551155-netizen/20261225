// ===== 小島：貧瘠版、綻放版與共用工具 =====
let PGd,PSd,PDRY,PTWG,PWTR,PCR,PHDG,PRF,PSOIL,PCRK,FG={};

function initGardenPalettes(P){
  PGd=P([236,216,140],[182,154,96]);   PSd=P([208,174,110],[136,108,80]);
  PDRY=P([228,202,130],[164,134,86]);  PTWG=P([176,136,100],[104,78,66]);
  PWTR=P([190,238,250],[110,186,228]); PCR=P([208,214,255],[104,120,232]);
  PHDG=P([96,172,120],[44,112,88]);    PRF=P([204,194,242],[116,108,176]);
  PSOIL=P([206,184,156],[138,118,108]); PCRK=P([150,116,84],[110,84,66]);
}

// 島上的局部座標：lu 朝外（遠離主島），lv 為側向
function frameOf(o){ const ux=Math.cos(o.th), uz=Math.sin(o.th); return (lu,lv)=>[o.cx+ux*lu-uz*lv, o.cz+uz*lu+ux*lv]; }

// 貼地平面多邊形（不凸出草地）
function flat(x,gy,z,r,n,ph,pal,lift=1.2){ F(ngon(x,gy-lift,z,r,n,ph),pal,2,0,0,[x,gy+40,z]); }
// 立在地面上的柱體 / 寶石形
function blk(x,gy,z,r,h,n,pal,ph=0){ prism(x,gy-h/2+.5,z,r,h,n,pal,pal,ph); }
function gm(x,gy,z,r,pal,n=6,rt=.9,rb=.45,ph=0){ gem(x,gy-r*rb*.55,z,r,pal,n,rt,rb,ph); }
function blade(x,gy,z,h,lx,lz,w,pal,ph){
  const tip=[x+lx,gy-h,z+lz], c0=[x,gy-h*.3,z];
  const B=[0,1,2].map(i=>{ const a=ph+i*TAU/3; return [x+Math.cos(a)*w,gy,z+Math.sin(a)*w]; });
  for(let i=0;i<3;i++) F([tip,B[i],B[(i+1)%3]],pal,2,0,0,c0);
}
function twig(x,gy,z,h,ang,r=1.3){
  const a=[x,gy,z], b=[x+Math.cos(ang)*h*.3,gy-h,z+Math.sin(ang)*h*.3];
  rod(a,b,r,PTWG);
  for(let i=0;i<2;i++){
    const t=.45+i*.25, m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], q=ang+(i?1:-1)*1.1;
    rod(m,[m[0]+Math.cos(q)*h*.28,m[1]-h*.22,m[2]+Math.sin(q)*h*.28],r*.7,PTWG);
  }
}
function tufts(o,n,seed,skip){
  for(let i=0;i<n;i++){
    const a=hs(i,seed)*TAU, r=Math.sqrt(hs(i,seed+1))*138, x=o.cx+Math.cos(a)*r, z=o.cz+Math.sin(a)*r;
    if(skip&&skip(x,z)) continue;
    const m=1+Math.floor(hs(i,seed+2)*3);
    for(let q=0;q<m;q++) blade(x+(hs(i,seed+3+q)-.5)*8,o.yo,z+(hs(i,seed+9+q)-.5)*8,7+hs(i,seed+5+q)*9,(hs(i,seed+6+q)-.5)*5,(hs(i,seed+7+q)-.5)*5,1.5+hs(i,seed+8+q),PG2,hs(i,q)*TAU);
  }
}

// ===== 小島本體（mode: full 完整；top 只含草皮、草皮側面與第一圈岩石）=====
function drawIslet(cx,cy,cz,seed,topP,skirtP,mode){
  const n=12, O=[], GBi=[], c0=[cx,cy+110,cz], S=[1,.8,.58,.36,.16,.03];
  for(let k=0;k<n;k++){
    const a=k*TAU/n, m=((a%(PI/3))+PI/3)%(PI/3), hr=cos(PI/6)/cos(m-PI/6), q=(hr*.62+.355)*(1+.06*(hs(k,seed)-.5));
    O.push([cos(a)*q*RI,sin(a)*q*RI]); GBi.push(30+hs(k,seed+3)*20);
  }
  const Vi=[[]];
  for(let k=0;k<n;k++) Vi[0].push([cx+O[k][0],cy+GBi[k],cz+O[k][1]]);
  for(let j=1;j<S.length;j++){ Vi[j]=[];
    for(let k=0;k<n;k++){
      const rj=S[j]*(1+(hs(j+seed,k)-.5)*.3), jy=j<5?(hs(k,j+seed)-.5)*16:0;
      Vi[j].push([cx+O[k][0]*rj+Math.sin(j*1.7+seed)*10, cy+34+j*38+jy, cz+O[k][1]*rj+Math.cos(j*1.1+seed)*8]);
    }
  }
  const top=mode==='top';
  for(let k=0;k<n;k++){
    const k2=(k+1)%n;
    F([[cx,cy,cz],[cx+O[k][0],cy,cz+O[k][1]],[cx+O[k2][0],cy,cz+O[k2][1]]],topP,2,0,(hs(k,seed+9)-.5)*.2,[cx,cy+40,cz]);
    F([[cx+O[k][0],cy,cz+O[k][1]],[cx+O[k2][0],cy,cz+O[k2][1]],Vi[0][k2],Vi[0][k]],skirtP,2,0,0,[cx,cy,cz]);
    for(let j=0;j<(top?1:S.length-1);j++)
      F([Vi[j][k],Vi[j][k2],Vi[j+1][k2],Vi[j+1][k]],j===0?skirtP:PR,2,j===0?0:(j+.5)/5*.45,(hs(j,k+seed)-.5)*.16,c0);
  }
  if(top) return;
  const kc=(seed*3)%n, v=Vi[2][kc];
  gem(cx+(v[0]-cx)*1.06,v[1],cz+(v[2]-cz)*1.06,15,PR,5,.7,1.1);
  const tp=Vi[5][0]; gem(tp[0],tp[1]-4,tp[2],20,PR,5,.3,2.2);
}

// ===== 貧瘠的裝飾：枯草、枯枝、裂縫、碎石、枯灌叢 =====
function deadDecor(o){
  const gy=o.yo, sd=o.seed*3, R0=136;
  const pt=(i,s,rm=R0)=>{ const a=hs(i,s+1)*TAU, r=Math.sqrt(hs(i,s+2))*rm; return [o.cx+Math.cos(a)*r,o.cz+Math.sin(a)*r]; };
  for(let i=0;i<60;i++){
    const [x,z]=pt(i,sd), h=5+hs(i,sd+3)*7, m=2+Math.floor(hs(i,sd+4)*2.6);
    for(let q=0;q<m;q++) blade(x+(hs(i,q+8)-.5)*6,gy,z+(hs(i,q+9)-.5)*6,h*(.7+hs(i,q)*.6),(hs(i,q+3)-.5)*9,(hs(i,q+5)-.5)*9,1.2,PG2m,hs(i,q)*TAU);
  }
  // 枯灌叢
  for(let i=0;i<4;i++){ const [x,z]=pt(i,sd+40,118); gm(x,gy,z,9+hs(i,3)*6,PG2m,6,.6,.35,hs(i,2)*TAU); }
  // 碎石
  for(let i=0;i<12;i++){ const [x,z]=pt(i,sd+60); gm(x,gy,z,2.5+hs(i,5)*3.5,PGY,5,.6,.8,hs(i,1)*TAU); }
  // 乾裂的地面
  for(let c=0;c<4;c++){
    let [x,z]=pt(c,sd+80,100), a=hs(c,sd+82)*TAU;
    for(let s=0;s<5;s++){
      const L=14+hs(c,s+85)*10, na=a+(hs(c,s+90)-.5)*1.1, x2=x+Math.cos(na)*L, z2=z+Math.sin(na)*L;
      const dx=-Math.sin(na)*1.1, dz=Math.cos(na)*1.1, y=gy-.55;
      F([[x-dx,y,z-dz],[x2-dx,y,z2-dz],[x2+dx,y,z2+dz],[x+dx,y,z+dz]],PCRK,2,0,0,[x,gy+40,z]);
      x=x2; z=z2; a=na;
    }
  }
}
