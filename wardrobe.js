// ===== 花幣、商店、換裝：帽子、髮型、背飾、跟寵 =====
const WK='tw-flower-garden-wallet-v1', PRICE=10, REWARD=10;
const ITEMS={
  hat:[['crown','皇冠','閃亮的小金冠'],['straw','草帽','寬邊遮陽草帽'],['cap','鴨舌帽','跟著圍巾顏色'],['wreath','花環','小花與葉子編成']],
  hair:[['short','初始短髮','預設，免費'],['bowl','西瓜頭','圓圓的齊瀏海'],['twin','雙馬尾','兩側各一束'],['braid','單辮子','一條長辮子'],['long','長髮','披在背後']],
  back:[['shovel','鏟子','園丁的好夥伴'],['boat','紙船','摺紙小帆船'],['rose','玫瑰花枝','三朵紅玫瑰'],['kite','風箏','跟在身後飛']],
  pet:[['cat','貓咪','跟在腳邊的小貓'],['dog','小狗','搖著尾巴的小狗']]
};
const SLOTS=[['color','顏色'],['hat','帽子'],['hair','髮型'],['back','背飾'],['pet','跟寵']];
let WL={coins:0,owned:['short'],eq:{hat:null,hair:'short',back:null,pet:null},rewarded:[]}, WC=null, dressTab='color';
const HEROF={hero:true,cx:0,cz:0,yo:0,th:0,auto:true};

function loadWallet(){
  return;   // 每次載入都從 0 花幣、預設裝扮開始
  try{
    const s=JSON.parse(localStorage.getItem(WK)||'null'); if(!s) return;
    WL.coins=Math.max(0,Number(s.coins)||0); WL.rewarded=Array.isArray(s.rewarded)?s.rewarded.map(String):[];
    WL.owned=['short',...(Array.isArray(s.owned)?s.owned.map(String):[])].filter((v,i,a)=>a.indexOf(v)===i);
    for(const k of ['hat','hair','back','pet']){ const v=s.eq&&s.eq[k]; WL.eq[k]=(v&&WL.owned.includes(v))?v:(k==='hair'?'short':null); }
  }catch(e){}
}
function saveWallet(){}
function renderWallet(){
  const n=document.getElementById('coinN'); if(n){ n.textContent=WL.coins; const w=document.getElementById('wallet'); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); }
  const d=document.getElementById('dressCoins'); if(d) d.textContent=WL.coins;
}
// 每道題只會領一次花幣，重新挑戰同一題不會重複發放
function awardCoins(id,qi){
  const key=id+':'+qi; if(WL.rewarded.includes(key)) return 0;
  WL.rewarded.push(key); WL.coins+=REWARD; saveWallet(); renderWallet(); return REWARD;
}

// ---------- 配色 ----------
const hp=(a,b)=>[color(...a),color(...b)];
function initWardrobe(){
  loadWallet();
  WC={ hair:hp([140,100,86],[86,60,68]), gold:hp([255,224,112],[214,152,54]), straw:hp([246,224,152],[198,162,98]),
       pink:hp([255,172,202],[226,112,162]), yellow:hp([255,234,132],[222,172,72]), red:hp([240,86,110],[172,36,74]),
       silver:hp([228,236,246],[140,152,178]), paperW:hp([255,255,255],[206,216,238]), paperB:hp([96,150,224],[58,100,180]),
       kiteA:hp([255,152,156],[214,92,112]), kiteB:hp([255,246,218],[226,198,152]), leaf:hp([150,214,150],[70,150,108]),
       cat:hp([255,192,114],[214,132,74]), catIn:hp([255,176,190],[226,122,150]), dog:hp([240,190,126],[186,126,80]),
       dogEar:hp([160,106,72],[106,68,56]), snout:hp([255,240,214],[216,188,162]), dark:hp([72,60,86],[46,38,62]) };
  const el=document.getElementById('hud'), row=el.querySelector('.row');
  const w=document.createElement('span'); w.id='wallet'; w.title='花幣';
  w.innerHTML='<i class="coin"></i><b id="coinN">0</b>'; row.appendChild(w);
  renderWallet(); trailReset();
}
function applyWardrobe(){
  if(!WC) return;
  const sc=heroCol.scarf;
  WC.capB=hp(sc.map(v=>Math.round(v*.82)),mixc(sc,[60,50,110],.55).map(Math.round));
  const hc=heroCol.hair; WC.hair=hp(hc.map(Math.round),mixc(hc,[50,40,90],.38).map(v=>Math.round(v*.84)));   // 髮色
}

// ---------- 模型輔助 ----------
function arcBand(cy,h,rb,rt,a0,a1,n,pal){
  const c=[0,cy,0];
  for(let i=0;i<n;i++){
    const t0=a0+(a1-a0)*i/n, t1=a0+(a1-a0)*(i+1)/n;
    F([[Math.cos(t0)*rt,cy-h/2,Math.sin(t0)*rt],[Math.cos(t1)*rt,cy-h/2,Math.sin(t1)*rt],[Math.cos(t1)*rb,cy+h/2,Math.sin(t1)*rb],[Math.cos(t0)*rb,cy+h/2,Math.sin(t0)*rb]],pal,2,0,0,c);
  }
}
const tri=(pal,a,b,c)=>F([a,b,c],pal,2,0,0,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3-6,(a[2]+b[2]+c[2])/3]);
function ball(cx,cy,cz,r,pal,ph=-PI/8){
  frus(cx,cy+r*.5,cz,r*.72,r,r*.9,8,pal,ph); frus(cx,cy-.05*r,cz,r,r,r*.95,8,pal,ph); frus(cx,cy-r*.6,cz,r,r*.66,r*.7,8,pal,ph);
}

// ---------- 髮型 ----------
function drawHair(hy,po){
  const h=WL.eq.hair||'short';
  const HW=WC.hair, sw=po.sway||0, D=PI/180;
  frus(0,hy-2.3,0,6.0,5.9,2.6,10,HW,.2); frus(0,hy-4.2,0,5.9,3.2,1.5,10,HW,.2);
  if(h==='short'){ arcBand(hy+.6,1.8,6.0,6.0,72*D,288*D,9,HW); gem(1.2,hy-6.2,-1.4,1.5,HW,5,1,1); gem(-.4,hy-6.4,1.6,1.3,HW,5,1,1); }
  else if(h==='bowl') arcBand(hy+.4,2.8,6.0,6.0,50*D,310*D,12,HW);
  else if(h==='twin'){
    arcBand(hy+.2,2.2,6.0,6.0,60*D,300*D,10,HW);
    for(const sd of [1,-1]){
      push(); translate(0,hy-.4,sd*6.3); rotateX(sd*.32); rotateZ(sw*.9);
      gem(0,0,0,1.6,HC.hem,5,1,1);
      frus(0,3.4,0,2.9,2.5,6,7,HW); frus(0,8.6,0,2.3,1.6,5,7,HW); frus(0,12.6,0,1.4,.25,4,6,HW);
      pop();
    }
  } else if(h==='braid'){
    arcBand(hy+.2,2.4,6.0,6.0,60*D,300*D,10,HW);
    push(); translate(-5.4,hy+1.6,0); rotateZ(-.12+sw*.8);
    for(let k=0;k<5;k++) gem(-.2*k,k*3.9,k%2?.9:-.9,2.7-k*.26,HW,6,1,1);
    gem(-1,20.6,0,1.5,HC.hem,5,1,1);
    pop();
  } else if(h==='long'){
    arcBand(hy+.4,2.8,6.0,6.0,50*D,310*D,12,HW);
    arcBand(hy+8.4,13.6,7.6,6.2,102*D,258*D,8,HW);
    for(const sd of [1,-1]) arcBand(hy+4,6,6.4,6.0,sd>0?55*D:-55*D,sd>0?100*D:-100*D,3,HW);
  }
}

// ---------- 帽子 ----------
function drawHeadwear(hy,po){
  const e=WL.eq.hat, hb=hy-4.9;
  if(e==='crown'){
    frus(0,hb-1,0,5.8,5.6,2,10,WC.gold,.2);
    for(let k=0;k<5;k++){ const a=k*TAU/5, x=Math.cos(a)*4.9, z=Math.sin(a)*4.9;
      frus(x,hb-3.7,z,1.6,.15,3.4,5,WC.gold); gem(x,hb-5.9,z,.95,WC.red,5,1,1); }
    gem(5.7,hb-1,0,1.2,WC.red,5,1,1); gem(-5.7,hb-1,0,1.2,WC.red,5,1,1);
  } else if(e==='straw'){
    frus(0,hb-.6,0,11.6,10.6,1.2,12,WC.straw,.2); frus(0,hb-3,0,6.2,5.2,3.6,10,WC.straw,.2); frus(0,hb-1.6,0,6.3,6.2,1.3,10,HC.hem,.2);
  } else if(e==='cap'){
    frus(0,hb-1.4,0,6.1,5.9,2.8,10,HC.hem,.2); frus(0,hb-3.7,0,5.9,3.2,1.8,10,HC.hem,.2); gem(0,hb-5,0,1,WC.capB,5,1,1);
    F([[5.2,hb-.2,-4.6],[5.2,hb-.2,4.6],[11,hb+1,3.8],[11,hb+1,-3.8]],WC.capB,2,0,0,[6,hb+8,0]);
  } else if(e==='wreath'){
    const hair=!!WL.eq.hair, rr=hair?6.5:5.1, wy=hair?hy-3.2:hy-2.6, cols=[WC.pink,HC.hem,WC.yellow];
    for(let k=0;k<12;k++){
      const a=k*TAU/12, x=Math.cos(a)*rr, z=Math.sin(a)*rr;
      if(k%2===0){ gem(x,wy-.7,z,2.1,cols[(k/2)%3],6,.8,.4); gem(x*1.04,wy-1.5,z*1.04,.8,WC.yellow,5,1,1); }
      else gem(x,wy,z,1.8,WC.leaf,5,.8,.5);
    }
  }
}

// ---------- 背飾 ----------
function drawBackItem(po){
  const b=WL.eq.back; if(!b) return;
  const sw=po.sway||0, t=po.t||0;
  if(b==='shovel'){
    rod([-8,-8,-3.4],[-9.4,-36,3.4],.9,PWD);
    rod([-9.4,-36,-1.4],[-9.4,-36,7.2],.8,PWD);
    F([[-8.3,-8.5,-6.4],[-8.3,-8.5,.2],[-8.5,-4,.7],[-8.6,-1.5,-3.1],[-8.5,-4,-6.8]],WC.silver,2,0,0,[-4,-8,-3]);
  } else if(b==='boat'){
    // 摺紙帆船：梯形船身（上寬下窄）＋一大一小兩片帆，帆有對折的明暗面
    const X=-9.6, T=3.2, bob=Math.sin(t*2)*.5+sw*2, c0=[-4,-14,0];
    push(); translate(X-T/2,-6,0); scale(.66); translate(-(X-T/2),6,0);
    const hullPts=(x,k)=>[[x,-4,-8*k],[x,-4,8*k],[x,-12,14*k],[x,-12,-14*k]];
    F(hullPts(X,1),WC.paperB,2,0,0,c0);                       // 船身外側
    F(hullPts(X-T,1),WC.paperB,2,0,0,c0);                     // 船身內側
    F([[X,-12,-14],[X,-12,14],[X-T,-12,14],[X-T,-12,-14]],WC.paperW,2,0,0,c0);   // 船沿
    F([[X,-4,-8],[X,-4,8],[X-T,-4,8],[X-T,-4,-8]],WC.paperB,2,0,0,c0);            // 船底
    F([[X,-4,-8],[X,-12,-14],[X-T,-12,-14],[X-T,-4,-8]],WC.paperB,2,0,0,c0);      // 船頭側面
    F([[X,-4,8],[X,-12,14],[X-T,-12,14],[X-T,-4,8]],WC.paperB,2,0,0,c0);          // 船尾側面
    F([[X-T-.3,-8.2,-11],[X-T-.3,-8.2,11],[X-T-.3,-10.6,12.4],[X-T-.3,-10.6,-12.4]],WC.red,2,0,0,c0); // 紅色飾帶
    // 大帆：沿中線對折，左右兩個面明暗不同
    const pk=[X-T/2+bob*.1,-32+bob*.3,-1.5], bl=[X-T/2,-12,-11], br=[X-T/2,-12,10], bm=[X-T/2-1.4,-12,-.5];
    F([pk,bl,bm],WC.paperW,2,0,0,[-4,-20,0]);
    F([pk,bm,br],WC.paperW,2,0,0,[-14,-20,0]);
    // 小帆：靠船頭
    const pk2=[X-T/2,-24+bob*.2,-10], c2=[X-T/2,-12,-13.4], d2=[X-T/2,-12,-5];
    F([pk2,c2,d2],WC.paperB,2,0,0,[-4,-16,-10]);
    rod([X-T/2,-12,-1.5],[X-T/2,-33,-1.5],.45,WC.silver);
    pop();
  } else if(b==='rose'){
    rod([-8,-5,4.6],[-9.6,-29,-1.6],.8,WC.leaf); rod([-9,-17,1.8],[-10,-27,-6],.6,WC.leaf);
    for(const [x,y,z,s] of [[-9.6,-30,-1.6,1],[-10.2,-28,-6.4,.82],[-8.6,-22,4.2,.74]]){
      gem(x,y,z,3.1*s,WC.red,7,.9,.7); gem(x-.5,y-1.3*s,z,1.9*s,hp([255,120,140],[190,50,90]),6,1,.6);
    }
    for(const [x,y,z] of [[-9.4,-14,3.4],[-9.8,-21,.2],[-10,-24,-4.4]]) gem(x,y,z,2.5,WC.leaf,5,.6,.6);
  } else if(b==='kite'){
    const sa=Math.sin(t*1.8)*.12+sw*.25, cx=-22, cy=-46, tp=[cx-2+sa*8,cy-14,0], bt=[cx+2-sa*8,cy+12,0], lf=[cx,cy-2,-11+sa*3], rt=[cx,cy-2,11+sa*3], ce=[cx,cy-2,0];
    rod([-8,-16.5,0],[cx+1,cy+11,0],.28,WC.silver);
    F([tp,lf,ce],WC.kiteA,2,0,0,[ce[0]-3,ce[1],ce[2]]); F([tp,rt,ce],WC.kiteB,2,0,0,[ce[0]-3,ce[1],ce[2]]);
    F([bt,lf,ce],WC.kiteB,2,0,0,[ce[0]-3,ce[1],ce[2]]); F([bt,rt,ce],WC.kiteA,2,0,0,[ce[0]-3,ce[1],ce[2]]);
    rod(tp,bt,.4,PWG); rod(lf,rt,.4,PWG);
    for(let k=0;k<4;k++){ const y=bt[1]+3+k*4.2, z=Math.sin(t*3+k*1.3)*2.2; gem(bt[0]-1.2*k,y,z,1.7,k%2?WC.kiteA:WC.kiteB,5,1,1); }
  }
}

// ---------- 跟寵：沿著角色走過的路徑跟在後面 ----------
const FOLLOW=44, PET_S=1.7, TR=[], pet={x:0,z:0,y:0,yaw:0,ph:0,init:false};
let trS=0;
function trailReset(){
  TR.length=0; trS=0;
  for(let k=-FOLLOW-8;k<=0;k+=6) TR.push({s:k,x:P.x+Math.cos(P.yaw)*k,z:P.z+Math.sin(P.yaw)*k,y:P.gy});
  pet.init=false;
}
function trailStep(px,pz){
  const d=Math.hypot(P.x-px,P.z-pz); trS+=d;
  const L=TR[TR.length-1];
  if(!L||trS-L.s>=2.5){ TR.push({s:trS,x:P.x,z:P.z,y:P.y}); if(TR.length>700) TR.shift(); }
}
function trailAt(s){
  let i=TR.length-1; while(i>0&&TR[i].s>s) i--;
  const a=TR[i], b=TR[Math.min(i+1,TR.length-1)], f=b.s>a.s?Math.max(0,Math.min(1,(s-a.s)/(b.s-a.s))):0;
  return [a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,a.y+(b.y-a.y)*f];
}
function drawPet(t,dt){
  const kind=WL.eq.pet; if(!kind||!TR.length) return;
  const p=trailAt(trS-FOLLOW);
  if(!pet.init){ pet.x=p[0]; pet.z=p[1]; pet.y=p[2]; pet.yaw=P.yaw; pet.init=true; }
  const dx=p[0]-pet.x, dz=p[1]-pet.z, mv=Math.hypot(dx,dz);
  if(mv>.05) pet.yaw+=angDiff(pet.yaw,Math.atan2(dz,dx))*(1-Math.exp(-dt*12));
  pet.x=p[0]; pet.z=p[1]; pet.y=p[2]; pet.ph+=mv/5*PI;
  const moving=mv>.15, sw=moving?Math.sin(pet.ph):0;
  noStroke(); fill(60,70,130,70); beginShape();
  for(let i=0;i<10;i++){ const a=i*TAU/10; vertex(pet.x+Math.cos(a)*9*PET_S/1.3,pet.y+1.2*0-1.3,pet.z+Math.sin(a)*6*PET_S/1.3); } endShape(CLOSE);
  push(); translate(pet.x,pet.y,pet.z); rotateY(-pet.yaw); scale(PET_S);
  if(kind==='cat') drawCat(sw,moving,t); else drawDog(sw,moving,t);
  pop();
}
function leg4(pal,xs,len,r,sw,moving){
  for(const [x,z,ph] of xs){ push(); translate(x,-len,z); rotateZ((moving?.9:0)*Math.sin(ph)*sw); frus(0,len/2,0,r,r*.9,len,5,pal); pop(); }
}
function drawCat(sw,moving,t){
  const C=WC.cat;
  push(); translate(0,-6.2,0+0); rotateZ(PI/2); frus(0,0,0,3.5,3.1,11.5,7,C); pop();
  const bob=moving?-Math.abs(sw)*.5:0;
  push(); translate(0,bob,0);
  ball(7.2,-9.8,0,3.2,C);
  for(const s of [1,-1]){ tri(C,[5.6,-12.4,s*.9],[7.8,-12.4,s*2.7],[6.5,-15.6,s*2]); tri(WC.catIn,[6.2,-12.6,s*1.2],[7.4,-12.6,s*2.3],[6.7,-14.6,s*1.9]); }
  fill(48,40,66); noStroke();
  for(const s of [1,-1]){ beginShape(); vertex(10.2,-10.8,s*.9); vertex(10.2,-9.7,s*.9); vertex(10.2,-9.7,s*1.9); vertex(10.2,-10.8,s*1.9); endShape(CLOSE); }
  tri(WC.catIn,[10.25,-9.1,-.7],[10.25,-9.1,.7],[10.25,-8.2,0]);
  pop();
  leg4(C,[[3.6,1.9,0],[3.6,-1.9,PI],[-3.6,1.9,PI],[-3.6,-1.9,0]],5.4,1.15,sw,moving);
  push(); translate(-6.2,-6.6,0); rotateZ(-1.15+Math.sin(t*2.2)*.12+(moving?Math.sin(t*9)*.08:0));
  frus(0,-3,0,1.15,.95,6,5,C); translate(0,-6,0); rotateZ(.55+Math.sin(t*2.2+1)*.2); frus(0,-3,0,.95,.8,6,5,C); translate(0,-6,0); rotateZ(.5); frus(0,-2,0,.8,.3,4,5,C);
  pop();
}
function drawDog(sw,moving,t){
  const C=WC.dog;
  push(); translate(0,-7,0); rotateZ(PI/2); frus(0,0,0,4,3.6,13.5,7,C); pop();
  const bob=moving?-Math.abs(sw)*.5:0;
  push(); translate(0,bob,0);
  ball(8.6,-11,0,3.5,C);
  push(); translate(12.2,-9.9,0); rotateZ(PI/2); frus(0,0,0,1.9,1.5,4.2,6,WC.snout); pop();
  gem(14.3,-10.4,0,1.1,WC.dark,5,1,1);
  fill(48,40,66); noStroke();
  for(const s of [1,-1]){ beginShape(); vertex(11.2,-12,s*1.6); vertex(11.2,-11,s*1.6); vertex(11.2,-11,s*2.6); vertex(11.2,-12,s*2.6); endShape(CLOSE); }
  for(const s of [1,-1]){ push(); translate(8.2,-13,s*3.1); rotateX(s*(.55+(moving?Math.sin(t*10)*.1:0))); frus(0,2.4,0,1.7,1.3,5,5,WC.dogEar); pop(); }
  pop();
  leg4(C,[[4,2.1,0],[4,-2.1,PI],[-4,2.1,PI],[-4,-2.1,0]],6.4,1.3,sw,moving);
  push(); translate(-7,-9,0); rotateZ(-.95); rotateX(Math.sin(t*(moving?16:9))*.35); frus(0,-3.2,0,1.2,.7,6.4,5,C); pop();
}

// ---------- 服裝商店面板：商店與顏色 ----------
function faceRot(){ let r=Math.atan2(-Math.cos(P.yaw),Math.sin(P.yaw)); while(r-VW.rot>PI) r-=TAU; while(r-VW.rot<-PI) r+=TAU; return r; }
function openDress(){
  if(focusIsland&&focusIsland!==HEROF) return false;
  HEROF.z=0; HEROF.cen=false; HEROF.auto=true; focusOn(HEROF); VW.rotT=faceRot(); heroFocusUpdate(); return true;
}
function closeDress(){ if(focusIsland===HEROF) focusOff(); }
function heroFocusUpdate(){
  HEROF.cx=P.x; HEROF.cz=P.z; HEROF.yo=P.y-119;
  if(HEROF.auto&&VW.rotT===null) HEROF.auto=false;                // 使用者自己拖曳旋轉後，不再自動轉回正面
  if(HEROF.auto&&!P.steps.length) VW.rotT=faceRot();
}
function equip(slot,id){ WL.eq[slot]=id; saveWallet(); if(slot==='pet') trailReset(); }
function itemAction(slot,id){
  const have=WL.owned.includes(id), on=WL.eq[slot]===id;
  if(!have){
    if(WL.coins<PRICE){ toast('花幣不夠，答對題目就能賺花幣。'); return; }
    WL.coins-=PRICE; WL.owned.push(id); equip(slot,id); renderWallet(); return;
  }
  if(on){ if(id==='short') return; equip(slot,slot==='hair'?'short':null); } else equip(slot,id);
}
let hudWasMin=false;
function buildDress(){
  const hud=document.getElementById('hud'), btn=document.createElement('button'), box=document.createElement('div');
  btn.id='dressBtn'; btn.type='button'; btn.textContent='服裝商店'; btn.setAttribute('aria-expanded','false');
  box.id='dress'; box.hidden=true; box.setAttribute('role','dialog'); box.setAttribute('aria-label','服裝商店');
  const view=()=>{
    const tabs='<div class="tabs" role="tablist">'+SLOTS.map(([k,n])=>'<button type="button" role="tab" data-tab="'+k+'" aria-selected="'+(dressTab===k)+'" class="'+(dressTab===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
    let body='';
    if(dressTab==='color'){
      body=HERO_PARTS.map(([k,nm])=>'<div class="dr" data-part="'+k+'"><span>'+nm+'</span><div class="sw">'+
        heroSw(k).map(([n,c])=>'<button type="button" style="--c:'+toHex(c)+'" data-rgb="'+c.join(',')+'" aria-label="'+nm+'：'+n+'" title="'+n+'"></button>').join('')+
        '<label class="cu" title="自選顏色"><input type="color" aria-label="'+nm+'：自選顏色"></label></div></div>').join('')+'<button type="button" class="reset">還原預設顏色</button>';
    } else {
      body='<div class="items">'+ITEMS[dressTab].map(([id,nm,ds])=>{
        const have=WL.owned.includes(id), on=WL.eq[dressTab]===id, free=id==='short';
        return '<button type="button" class="it'+(on?' on':'')+'" data-slot="'+dressTab+'" data-id="'+id+'"><b>'+nm+'</b><small>'+ds+'</small><em>'+(on?(free?'穿戴中':'穿戴中，點一下卸下'):have?'已擁有，點一下穿上':PRICE+' 花幣，點一下購買')+'</em></button>';
      }).join('')+'</div>';
    }
    box.innerHTML='<div class="dh"><h3>服裝商店</h3><span class="mine"><i class="coin"></i><b id="dressCoins">'+WL.coins+'</b></span><button type="button" class="front" title="轉到角色正面">看正面</button><button type="button" class="done">完成</button></div>'+tabs+'<div class="body">'+body+'</div>';
    if(dressTab==='color') mark();
  };
  const mark=()=>{ box.querySelectorAll('.dr').forEach(r=>{ const cur=heroCol[r.dataset.part].join(','); let hit=false;
    r.querySelectorAll('button[data-rgb]').forEach(b=>{ const on=b.dataset.rgb===cur; b.classList.toggle('on',on); hit=hit||on; });
    const cu=r.querySelector('.cu'); cu.classList.toggle('on',!hit); r.querySelector('input').value=toHex(heroCol[r.dataset.part]); }); };
  const set=(part,rgb)=>{ heroCol[part]=rgb; applyHero(); saveHero(); mark(); };
  const toggle=on=>{
    if(on){ if(!openDress()){ if(typeof toast==='function') toast('鏡頭還在移動，請稍等一下再開服裝商店。'); return; } view(); } else closeDress();
    box.hidden=!on; btn.setAttribute('aria-expanded',String(on));
    if(matchMedia('(max-width:520px)').matches){               // 手機：開商店時先把資訊卡收成標題列，給角色和商店留空間
      const tg=document.getElementById('hudToggle');
      if(on){ hudWasMin=hud.classList.contains('min'); if(!hudWasMin) tg.click(); }
      else if(!hudWasMin&&hud.classList.contains('min')) tg.click();
    }
  };
  box.addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.classList.contains('done')){ toggle(false); return; }
    if(b.classList.contains('front')){ HEROF.auto=true; VW.rotT=faceRot(); return; }
    if(b.dataset.tab){ dressTab=b.dataset.tab; view(); return; }
    if(b.classList.contains('reset')){ heroCol=JSON.parse(JSON.stringify(HERO_DEF)); applyHero(); saveHero(); mark(); return; }
    if(b.dataset.rgb){ set(b.closest('.dr').dataset.part,b.dataset.rgb.split(',').map(Number)); return; }
    if(b.dataset.slot){ itemAction(b.dataset.slot,b.dataset.id); view(); }
  });
  box.addEventListener('input',e=>{ if(e.target.type==='color') set(e.target.closest('.dr').dataset.part,fromHex(e.target.value)); });
  btn.addEventListener('click',()=>toggle(box.hidden));
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!box.hidden) toggle(false); });
  document.getElementById('restart').insertAdjacentElement('afterend',btn); hud.appendChild(box);
}
