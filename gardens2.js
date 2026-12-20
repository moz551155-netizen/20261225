// ===== 五座小花園：造型各自不同，材質與主島噴泉一致（奶油色石材、粉彩色塊）=====
function addF(o,type,x,z,s,y){ o.fl.push({type,x,z,y:y===undefined?o.yo:y,s,v:o.fl.length%3,d:0}); }

const GARDEN={
  // 玉山薄雪草：高山岩原。石圈花圃、石堆、巨石與圓柏
  edel(o){
    const f=frameOf(o), gy=o.yo;
    for(let i=0;i<5;i++){ const [x,z]=f(-130+i*17,Math.sin(i*1.6)*7); flat(x,gy,z,8+hs(i,1)*3,5+i%2,hs(i,2)*TAU,PM); }
    const [rx,rz]=f(24,0);
    flat(rx,gy,rz,53,18,0,PSOIL,1.3);
    for(let i=0;i<16;i++){ const a=i*TAU/16; blk(rx+Math.cos(a)*58,gy,rz+Math.sin(a)*58,8.5,10+hs(i,3)*6,5,PM,a); }
    for(let i=0;i<17;i++){ const a=hs(i,4)*TAU, r=Math.sqrt(hs(i,5))*44; addF(o,'edel',rx+Math.cos(a)*r,rz+Math.sin(a)*r,1.55+hs(i,6)*.4); }
    const [cx,cz]=f(86,-66); let y=gy;
    [[17,10],[13,9],[10,8],[6,7]].forEach(([r,h],i)=>{ blk(cx+(i%2?1:-1)*1.5,y,cz,r,h,5,PGY,i); y-=h-1; });
    const rocks=[[-30,60,15],[70,64,12],[100,10,17],[-58,-66,11],[40,-100,14]];
    rocks.forEach(([lu,lv,r],i)=>{ const [x,z]=f(lu,lv); gm(x,gy,z,r,PGY,5,.8,.9,i);
      for(let q=0;q<2;q++){ const a=hs(i,q+9)*TAU; addF(o,'edel',x+Math.cos(a)*(r+9),z+Math.sin(a)*(r+9),1.2); } });
    [[-12,108,15],[62,-24+0,0],[96,-90,13],[-70,-40,13]].forEach(([lu,lv,r],i)=>{ if(!r) return; const [x,z]=f(lu,lv);
      gm(x,gy,z,r,PHDG,7,.5,.3,i); gm(x+r*.7,gy,z+r*.3,r*.65,PHDG,6,.5,.3,i+1); });
    tufts(o,46,o.seed+7,(x,z)=>Math.hypot(x-rx,z-rz)<64);
  },

  // 玉山石竹：花毯草甸。蜿蜒的石磚小徑，通往圓形廣場與石燈籠
  dian(o){
    const f=frameOf(o), gy=o.yo, N=13;
    const pathAt=t=>[-135+t*205, 28*Math.sin(t*TAU*.85)];
    for(let i=0;i<N;i++){
      const t=i/(N-1), [lu,lv]=pathAt(t), [x,z]=f(lu,lv);
      flat(x,gy,z,10.5+hs(i,2)*2,4+i%2,hs(i,3)*TAU,PK[i%3]);
      for(const sg of [-1,1]) for(let q=0;q<2;q++){
        const [px,pz]=f(lu+(hs(i,q+4)-.5)*20,lv+sg*(25+q*17+hs(i,q+6)*9));
        addF(o,'dian',px,pz,1.3+hs(i,q+8)*.5);
      }
    }
    const [px,pz]=f(78,0);
    flat(px,gy,pz,38,16,0,PK[2],1.2);
    for(let i=0;i<6;i++){ const a=i*TAU/6+.3; flat(px+Math.cos(a)*26,gy,pz+Math.sin(a)*26,9,5,a,PK[i%3],1.5); }
    blk(px,gy,pz,8,6,8,PM); blk(px,gy-6,pz,4.5,22,6,PM);
    gm(px,gy-28,pz,10,PY,6,.7,.7); gem(px,gy-45,pz,15,PM,6,.65,.12);
    for(let i=0;i<22;i++){
      const a=hs(i,31)*TAU, r=52+hs(i,32)*52, [x,z]=f(80+Math.cos(a)*r*.9,Math.sin(a)*r);
      if(Math.hypot(x-px,z-pz)<44) continue;
      addF(o,'dian',x,z,1.35+hs(i,33)*.5);
    }
    // 低矮的圓石花圃邊緣
    for(let i=0;i<10;i++){ const a=i*TAU/10+.2, [x,z]=f(-10+Math.cos(a)*108*.5,Math.sin(a)*100); gm(x,gy,z,5,PM,5,.6,.6,a); }
    tufts(o,38,o.seed+9);
  },

  // 台灣百合：白色涼亭。六根石柱撐起淡紫色屋頂，周圍高低錯落的百合
  lily(o){
    const f=frameOf(o), gy=o.yo, [cx,cz]=f(16,0);
    for(let i=0;i<5;i++){ const [x,z]=f(-130+i*14,Math.sin(i*1.3)*6); flat(x,gy,z,8+hs(i,1)*2,5,hs(i,2)*TAU,PM); }
    blk(cx,gy,cz,64,8,6,PM,.2); blk(cx,gy-8,cz,54,5,6,PM,.2);
    for(let i=0;i<6;i++){ const a=i*TAU/6+.2; blk(cx+Math.cos(a)*47,gy-13,cz+Math.sin(a)*47,3.8,64,6,PM,a); }
    blk(cx,gy-77,cz,54,4,6,PM,.2);
    gem(cx,gy-81,cz,62,PRF,6,.62,.08,.2); gem(cx,gy-119,cz,5,PY,5,1.2,.3);
    for(let i=0;i<9;i++){
      const a=i*TAU/9+.35, r=76+hs(i,3)*30, lu=Math.cos(a)*r+16, lv=Math.sin(a)*r;
      if(lu<-55) continue; const [x,z]=f(lu,lv); addF(o,'lily',x,z,1.15+hs(i,4)*.4);
    }
    for(let i=0;i<4;i++){ const a=i*TAU/4+.7, [x,z]=f(16+Math.cos(a)*22,Math.sin(a)*22); addF(o,'lily',x,z,.95); }
    for(let i=0;i<8;i++){ const a=hs(i,50)*TAU, r=108+hs(i,51)*20, [x,z]=f(Math.cos(a)*r*.8+10,Math.sin(a)*r); if(Math.hypot(x-cx,z-cz)<80) continue; gm(x,gy,z,6+hs(i,2)*4,PM,5,.7,.5,a); }
    tufts(o,40,o.seed+11,(x,z)=>Math.hypot(x-cx,z-cz)<66);
  },

  // 烏來杜鵑：溪畔杜鵑園。不規則的小池塘、踏石、蓮葉與蘆葦
  azal(o){
    const f=frameOf(o), gy=o.yo, [pl,pv]=[10,18];
    const rad=a=>44+9*Math.sin(3*a+.5)+6*Math.sin(5*a+2);
    const ring=(k)=>{ const p=[]; for(let i=0;i<20;i++){ const a=i*TAU/20, r=rad(a)*k; p.push(f(pl+Math.cos(a)*r*1.2,pv+Math.sin(a)*r*.92)); } return p; };
    const [wx,wz]=f(pl,pv);
    F(ring(1.2).map(p=>[p[0],gy-1.1,p[1]]),PSOIL,2,0,0,[wx,gy+40,wz]);
    F(ring(1).map(p=>[p[0],gy-1.6,p[1]]),PWTR,2,0,0,[wx,gy+40,wz]);
    ring(1.16).forEach((p,i)=>{ if(i%2) gm(p[0],gy,p[1],5+hs(i,2)*4,PGY,5,.7,.7,i); });
    for(let i=0;i<5;i++){ const [x,z]=f(-130+i*17,Math.sin(i*1.5)*6); flat(x,gy,z,8+hs(i,1)*2,5,hs(i,2)*TAU,PM); }
    for(let i=0;i<4;i++){ const [x,z]=f(-34+i*22,pv-3+Math.sin(i*1.9)*5); blk(x,gy-1.6,z,8,4,6,PM,i); }
    [[-14,-8],[24,-6],[40,26],[-6,40]].forEach(([lu,lv],i)=>{ const [x,z]=f(lu+pl,lv+pv); flat(x,gy,z,7,8,i,PLF,2); });
    for(let i=0;i<6;i++){ const a=i*TAU/6+.4, r=rad(a)*1.38, [x,z]=f(pl+Math.cos(a)*r*1.2,pv+Math.sin(a)*r*.92);
      if(Math.hypot(Math.cos(a)*r*1.2+pl+130,Math.sin(a)*r*.92+pv)<50) continue;
      const R=15+hs(i,4)*4; gm(x,gy,z,R,PB,8,.75,.3,i); gm(x+R*.6,gy,z+R*.3,R*.62,PB2,6,.8,.3,i+1);
      for(let q=0;q<7;q++){ const b=q*1.1+i, rr=(q%3)*R*.3, h=R*(.25+.75*Math.sqrt(Math.max(0,1-Math.pow(rr/R,2))));
        addF(o,'azal',x+Math.cos(b)*rr,z+Math.sin(b)*rr,1.05,gy-h); }
    }
    for(let i=0;i<8;i++){ const a=i*.8+.2, r=rad(a)*1.1, [x,z]=f(pl+Math.cos(a)*r*1.2,pv+Math.sin(a)*r*.92);
      rod([x,gy,z],[x+(hs(i,3)-.5)*8,gy-24-hs(i,4)*10,z+(hs(i,5)-.5)*8],.8,PG2); }
    tufts(o,40,o.seed+13,(x,z)=>Math.hypot(x-wx,z-wz)<62);
  },

  // 阿里山龍膽：星形花圃。圓形石壇與水晶，五道放射狀的龍膽
  gent(o){
    const f=frameOf(o), gy=o.yo, [cx,cz]=f(18,0);
    for(let i=0;i<5;i++){ const [x,z]=f(-130+i*15,Math.sin(i*1.4)*6); flat(x,gy,z,8+hs(i,1)*2,5,hs(i,2)*TAU,PM); }
    blk(cx,gy,cz,36,12,10,PM); blk(cx,gy-12,cz,24,8,10,PM,.3);
    gem(cx,gy-52,cz,18,PCR,6,1.9,.55,.2);
    for(let i=0;i<5;i++){ const a=i*TAU/5+.4; gem(cx+Math.cos(a)*30,gy-24,cz+Math.sin(a)*30,5.5,PCR,5,1.3,.4,a); }
    for(let k=0;k<5;k++){
      const a=k*TAU/5+.12;
      for(let m=0;m<4;m++){ const r=56+m*17, side=(m%2?1:-1)*3; addF(o,'gent',cx+Math.cos(a)*r-Math.sin(a)*side,cz+Math.sin(a)*r+Math.cos(a)*side,1.45-m*.06); }
      const b=a+TAU/10; flat(cx+Math.cos(b)*68,gy,cz+Math.sin(b)*68,8,5,b,PM,1.4); flat(cx+Math.cos(b)*92,gy,cz+Math.sin(b)*92,6,5,b+1,PM,1.4);
    }
    for(let i=0;i<22;i++){ const a=i*TAU/22; const [lu]=[Math.cos(a)*120+18]; if(lu<-70) continue; blk(cx+Math.cos(a)*120,gy,cz+Math.sin(a)*120,4.5,5+hs(i,2)*3,5,PM,a); }
    tufts(o,44,o.seed+15,(x,z)=>Math.hypot(x-cx,z-cz)<42);
  }
};

// ===== 蝴蝶 =====
const BCOL={ edel:[[236,242,246],[186,198,216]], dian:[[255,170,208],[226,112,172]], lily:[[255,246,200],[246,214,122]], azal:[[255,168,98],[232,100,72]], gent:[[150,172,255],[98,114,224]] };
function makeButterflies(o){
  const arr=[], c=BCOL[o.plant];
  for(let i=0;i<7;i++) arr.push({a0:hs(i,o.seed)*TAU,rx:48+hs(i,o.seed+1)*66,rz:42+hs(i,o.seed+2)*60,h:16+hs(i,o.seed+3)*40,sp:(.16+hs(i,o.seed+4)*.18)*(i%2?1:-1),ph:hs(i,o.seed+5)*TAU,fl:10+hs(i,o.seed+6)*4,c:i%3===2?[c[1],c[0]]:c,sz:.9+hs(i,o.seed+7)*.35});
  return arr;
}

// ===== 組裝所有島嶼與花朵模型 =====
function buildIslands(){
  const FB={ edel:ph=>edelweiss(0,0,0,1,ph), dian:ph=>dianthus(0,0,0,1,ph), lily:ph=>lily(0,0,0,1,ph,.9,30), azal:ph=>azalea(0,0,0,1,ph,.5), gent:ph=>gentian(0,0,0,1,ph) };
  for(const k in FB) FG[k]=[0,1,2].map(v=>buildGeometry(()=>{ noStroke(); FB[k](v*2.1+.3); }));
  ISL.forEach((o,idx)=>{
    o.idx=idx; o.seed=idx*5+1; o.fl=[]; o.bloom=false; o.t0=-1e9; o.tMain=null; o.mainPending=false;
    o.gBarren=buildGeometry(()=>{ noStroke(); drawIslet(o.cx,o.yo,o.cz,o.seed,PGm,PSm,'full'); });
    o.gTop=buildGeometry(()=>{ noStroke(); drawIslet(o.cx,o.yo,o.cz,o.seed,PG,PS,'top'); });
    o.gDead=buildGeometry(()=>{ noStroke(); deadDecor(o); });
    o.gGarden=buildGeometry(()=>{ noStroke(); GARDEN[o.plant](o); });
    o.gRail=buildGeometry(()=>{ noStroke(); drawIsletRail(o); });
    o.fl.forEach((f,i)=>{ f.d=Math.hypot(f.x-o.cx,f.z-o.cz)/150*.9+hs(i,o.seed)*.3; });
    o.bf=makeButterflies(o);
  });
}
