// ===== 遊戲流程：歡迎 → 角色設定 → 答題 → 拯救失敗／重新開始 =====
const MAXFAIL=3;                       // 同一座島連續 3 次沒過關就拯救失敗
const GM={state:'welcome',name:'',fails:{},st:{t0:0,tEnd:0,ans:0,right:0,isl:{}}};
function newStats(){ GM.st={t0:Date.now(),tEnd:0,ans:0,right:0,isl:{}}; }
const NAME_MAX=8;
const PH={on:false,shot:false};   // 拍照模式狀態

// 舊版曾把進度存在瀏覽器裡，這裡順手清掉，確保每次載入都從頭開始
try{ ['tw-flower-garden-v1','tw-flower-garden-wallet-v1','tw-flower-garden-hero-v1'].forEach(k=>localStorage.removeItem(k)); }catch(e){}

function ovShow(html,opt){
  opt=opt||{};
  const ov=$('ov'); ov.className=opt.thru?'thru':'';
  ov.innerHTML='<div class="ovc '+(opt.cls||'')+'" role="dialog" aria-modal="'+(opt.thru?'false':'true')+'" aria-label="'+(opt.label||'')+'">'+html+'</div>';
  ov.hidden=false;
}
function ovHide(){ $('ov').hidden=true; $('ov').innerHTML=''; }
function setPre(on){ document.body.classList.toggle('pre',on); }

// ---------- 1. 歡迎 ----------
function showWelcome(){
  GM.state='welcome'; setPre(true); updateTag();
  const dots=ORDER.map(id=>'<i style="--c:'+FLOWERS[id].acc+'"></i>').join('');
  ovShow('<h1>島嶼花信</h1><p class="sub" style="text-align:center;margin-bottom:8px">五種台灣特有種花朵的浮島花園</p><div class="sp" aria-hidden="true">'+dots+'</div>'+
    '<p>五座漂浮的小島原本開滿了花，現在草地枯黃，主島的噴水池也乾涸了。請你當一位旅人，依序拜訪五種台灣特有種花朵的小島，用答題喚醒它們。</p>'+
    '<ul><li>每座島回答三題，答對兩題以上，花園就會重新綻放，噴水池也會逐漸修復。</li>'+
    '<li>同一座島連續三次沒過關，拯救就失敗了。</li>'+
    '<li>每答對一題可得 10 花幣，能到服裝商店打扮旅人。</li></ul>'+
    '<button class="primary" id="goStart" type="button">開始</button>'+
    '<button class="bookLink" id="goBook" type="button">翻閱花朵圖鑑《此花名冊非彼花名冊》</button>',{label:'歡迎',cls:'welcome'});
  $('goStart').focus({preventScroll:true});
  $('goStart').addEventListener('click',showSetup);
  $('goBook').addEventListener('click',()=>openBook());
}

// ---------- 2. 暱稱與初始顏色 ----------
function colorRows(){
  return HERO_PARTS.map(([k,nm])=>'<div class="dr" data-part="'+k+'"><span>'+nm+'</span><div class="sw">'+
    heroSw(k).map(([n,c])=>'<button type="button" style="--c:'+toHex(c)+'" data-rgb="'+c.join(',')+'" aria-label="'+nm+'：'+n+'" title="'+n+'"></button>').join('')+
    '<label class="cu" title="自選顏色"><input type="color" aria-label="'+nm+'：自選顏色"></label></div></div>').join('');
}
function markSetup(){
  const box=$('ov');
  box.querySelectorAll('.dr').forEach(r=>{ const cur=heroCol[r.dataset.part].join(','); let hit=false;
    r.querySelectorAll('button[data-rgb]').forEach(b=>{ const on=b.dataset.rgb===cur; b.classList.toggle('on',on); hit=hit||on; });
    r.querySelector('.cu').classList.toggle('on',!hit); r.querySelector('input').value=toHex(heroCol[r.dataset.part]); });
}
function showSetup(){
  GM.state='setup'; setPre(true);
  if(window.openDress) openDress();             // 鏡頭拉近到角色正面
  ovShow('<h2>設定你的旅人</h2><p class="sub">取一個暱稱，並選好旅人初始的衣服與髮色。</p>'+
    '<label class="nmrow"><span>暱稱</span><input id="nmIn" type="text" maxlength="'+NAME_MAX+'" placeholder="最多 '+NAME_MAX+' 個字" autocomplete="off" value="'+esc(GM.name)+'"></label>'+
    colorRows()+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px"><button type="button" class="ghost" id="clrReset">還原預設顏色</button></div>'+
    '<button class="primary" id="goPlay" type="button">進入島嶼</button>',{thru:true,label:'角色設定'});
  markSetup(); updateTag();
  const ov=$('ov'), inp=$('nmIn');
  inp.focus({preventScroll:true});
  inp.addEventListener('input',()=>{ GM.name=inp.value.trim().slice(0,NAME_MAX); updateTag(inp.value); });
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter') startPlay(); });
  const set=(part,rgb)=>{ heroCol[part]=rgb; applyHero(); markSetup(); };
  ov.addEventListener('click',onSetupClick);
  ov.addEventListener('input',onSetupInput);
  function onSetupClick(e){
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.rgb){ set(b.closest('.dr').dataset.part,b.dataset.rgb.split(',').map(Number)); }
    else if(b.id==='clrReset'){ heroCol=JSON.parse(JSON.stringify(HERO_DEF)); applyHero(); markSetup(); }
    else if(b.id==='goPlay') startPlay();
  }
  function onSetupInput(e){ if(e.target.type==='color') set(e.target.closest('.dr').dataset.part,fromHex(e.target.value)); }
  GM.off=()=>{ ov.removeEventListener('click',onSetupClick); ov.removeEventListener('input',onSetupInput); };
}

// ---------- 3. 開始答題 ----------
function startPlay(){
  if(GM.state!=='setup') return;
  GM.name=($('nmIn').value.trim()||'旅人').slice(0,NAME_MAX);
  if(GM.off) GM.off();
  ovHide(); setPre(false); GM.state='play'; newStats();
  if(window.closeDress) closeDress();
  renderHud(); updateTag();
  toast(GM.name+'，歡迎來到島嶼。點亮著的名牌，前往第一座小島「'+FLOWERS[ORDER[0]].name+'」。');   // 回到全島，由玩家自己走向小島
}

// ---------- 4. 拯救失敗 ----------
function gameOver(F){
  GM.state='over'; Q.id=null; $('panel').hidden=true; document.body.classList.remove('focused'); cineBack(); renderHud();
  ovShow('<h1 class="over-h">拯救失敗</h1><div class="sp" aria-hidden="true"><i style="--c:#cfc3b0"></i><i style="--c:#cfc3b0"></i><i style="--c:#cfc3b0"></i></div>'+
    '<p>「'+esc(F.name)+'」島連續 '+MAXFAIL+' 次沒有過關，花園沒能重新綻放，噴水池也還是乾涸的。</p>'+
    '<p>別灰心，重新開始再試一次吧。</p>'+
    '<button class="primary" id="goRestart" type="button">重新開始</button>',{cls:'fail',label:'拯救失敗'});
  $('goRestart').focus({preventScroll:true});
  $('goRestart').addEventListener('click',fullRestart);
}

// ---------- 重新開始：花幣、裝扮、進度、暱稱全部歸零 ----------
function fullRestart(){
  if(GM.off) GM.off();
  if(window.closeDress) closeDress();
  const box=$('dress'); if(box&&!box.hidden){ const dn=box.querySelector('.done'); if(dn) dn.click(); box.hidden=true; const b=$('dressBtn'); if(b) b.setAttribute('aria-expanded','false'); }
  Q.id=null; Q.seen={}; $('panel').hidden=true; document.body.classList.remove('focused');
  focusOff(); resetIslands();
  WL.coins=0; WL.owned=['short']; WL.eq={hat:null,hair:'short',back:null,pet:null}; WL.rewarded=[];
  renderWallet(); if(window.trailReset) trailReset();
  heroCol=JSON.parse(JSON.stringify(HERO_DEF)); applyHero();
  GM.name=''; GM.fails={}; newStats(); $('toast').classList.remove('show');
  renderHud(); showWelcome();
}

// ---------- 角色頭上的暱稱牌 ----------
function updateTag(preview){
  if(preview===undefined) photoTick();
  const el=$('ntag'); if(!el) return;
  const nm=(typeof preview==='string'?preview.trim():GM.name);
  if(!nm||GM.state==='welcome'||GM.state==='over'||typeof P==='undefined'||!P.ready){ el.hidden=true; return; }
  if(el.textContent!==nm) el.textContent=nm;
  el.hidden=false;
  const [x,y]=project(P.x,P.y-92,P.z);
  el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
}

showWelcome();

// ---------- 白天／黃昏：按 L 鍵切換 ----------
function setDusk(on,quiet){
  document.body.classList.toggle('dusk',on);
  const b=$('modeBtn'); if(b) b.textContent=on?'白天模式':'黃昏模式';
  if(!quiet) toast(on?'黃昏降臨了。再按 L 回到白天。':'回到白天。再按 L 切換黃昏。');
}
$('modeBtn').addEventListener('click',()=>setDusk(!document.body.classList.contains('dusk')));
addEventListener('keydown',e=>{
  if((e.key==='l'||e.key==='L')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')) return;
    setDusk(!document.body.classList.contains('dusk'));
  }
});

// ---------- 坐上長椅：鏡頭轉到正面，出現拍照鍵 ----------
function photoOn(){
  HEROF.auto=true; HEROF.z=2.4; HEROF.cen=true; ZMIN=.2; focusOn(HEROF); VW.rotT=faceRot(); heroFocusUpdate(); PH.on=true;
}
function photoLeave(){ if(PH.on&&focusIsland===HEROF) focusOff(); PH.on=false; }
const zoomBy=k=>{ VW.zoom=Math.max(ZMIN,Math.min(2.5,VW.zoom*k)); };
function photoTick(){
  const sit=GM.state==='play'&&P.ready&&P.sitting&&!VW.cineEnd;
  if(PH.on&&focusIsland!==HEROF) PH.on=false;
  if(!PH.on&&ZMIN<.5){ if(VW.zoom<.5) VW.zoom+=(.5-VW.zoom)*.08+.002; if(VW.zoom>=.5){ VW.zoom=Math.max(.5,VW.zoom); ZMIN=.5; } }
  if(sit&&!PH.on&&!focusIsland) photoOn();
  else if(!sit&&PH.on) photoLeave();
  const show=sit&&!Q.id;
  if(document.body.classList.contains('photo')!==show) document.body.classList.toggle('photo',show);
  if(PH.shot){ PH.shot=false; takePhoto(); }
}
function takePhoto(){
  const cv=document.querySelector('#stage canvas'); if(!cv) return;
  const W2=cv.width,H2=cv.height, out=document.createElement('canvas'); out.width=W2; out.height=H2;
  const g=out.getContext('2d'), dusk=document.body.classList.contains('dusk');
  const gr=g.createLinearGradient(0,0,0,H2);
  if(dusk){ [[0,'#4b4a8f'],[.34,'#9a6aa0'],[.68,'#f08f86'],[1,'#ffcf8a']].forEach(([s,c])=>gr.addColorStop(s,c)); }
  else { [[0,'#bfe0fa'],[.42,'#d3e5fb'],[1,'#fbd2e2']].forEach(([s,c])=>gr.addColorStop(s,c)); }
  g.fillStyle=gr; g.fillRect(0,0,W2,H2);
  if(dusk&&'filter' in g) g.filter='brightness(.9) sepia(.22) saturate(1.05) hue-rotate(-8deg)';
  g.drawImage(cv,0,0); g.filter='none';
  // 把暱稱牌也畫進照片
  const nt=$('ntag'); if(nt&&!nt.hidden&&GM.name){
    const r=nt.getBoundingClientRect(), k=W2/innerWidth, x=r.left*k, y=r.top*k, w=r.width*k, h=r.height*k;
    g.fillStyle='#fff7f9'; g.strokeStyle='#f6cbd8'; g.lineWidth=2*k;
    g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,h/2):g.rect(x,y,w,h); g.fill(); g.stroke();
    g.fillStyle='#f6b4c6'; for(let i=0;i<5;i++){ const a=i*Math.PI*2/5-Math.PI/2; g.beginPath(); g.arc(x+15*k+Math.cos(a)*3.6*k,y+h/2+Math.sin(a)*3.6*k,3.2*k,0,7); g.fill(); }
    g.fillStyle='#ffd98a'; g.beginPath(); g.arc(x+15*k,y+h/2,2.4*k,0,7); g.fill();
    g.fillStyle='#5a3f66'; g.font='700 '+(13*k)+'px '+getComputedStyle(nt).fontFamily; g.textBaseline='middle'; g.fillText(GM.name,x+28*k,y+h/2);
  }
  const fl=$('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  out.toBlob(b=>{
    if(!b){ toast('這個瀏覽器無法儲存照片。'); return; }
    const a=document.createElement('a'), d=new Date(), pad=n=>String(n).padStart(2,'0');
    a.href=URL.createObjectURL(b); a.download='島嶼花信_'+(GM.name||'旅人')+'_'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'_'+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())+'.png';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    toast('照片已儲存。');
  },'image/png');
}
$('photoBtn').addEventListener('click',()=>{ PH.shot=true; });

$('zoomOut').addEventListener('click',()=>zoomBy(.72));
$('zoomIn').addEventListener('click',()=>zoomBy(1.39));
// ---------- 資訊卡收合 ----------
$('hudToggle').addEventListener('click',()=>{
  const h=$('hud'), m=h.classList.toggle('min'), b=$('hudToggle');
  b.textContent=m?'＋':'−'; b.setAttribute('aria-expanded',String(!m)); b.setAttribute('aria-label',m?'展開資訊卡':'收合資訊卡');
});

// ---------- 隨時改暱稱 ----------
(function(){
  const view=$('hnView'), box=$('hnBox'), inp=$('hnIn');
  const open=()=>{ view.hidden=true; box.hidden=false; inp.value=GM.name; inp.focus(); inp.select(); };
  const close=save=>{
    if(save){ const v=inp.value.trim().slice(0,NAME_MAX); if(v&&v!==GM.name){ GM.name=v; renderHud(); updateTag(); toast('暱稱改成「'+v+'」了。'); } }
    box.hidden=true; view.hidden=false;
  };
  $('hnEdit').addEventListener('click',open);
  $('hnOk').addEventListener('click',()=>close(true));
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') close(true); else if(e.key==='Escape') close(false); });
})();

// ---------- 5. 旅程結算 ----------
function fmtTime(ms){ const s=Math.max(0,Math.round(ms/1000)), m=Math.floor(s/60); return m+' 分 '+String(s%60).padStart(2,'0')+' 秒'; }
function showSummary(){
  const st=GM.st, end=st.tEnd||Date.now(), tot=st.ans, acc=tot?Math.round(st.right/tot*100):0;
  const tries=ORDER.reduce((n,id)=>n+((st.isl[id]||{}).tries||0),0), perfect=ORDER.filter(id=>((st.isl[id]||{}).best||0)===NQ).length;
  const title=acc>=90&&tries===ORDER.length?'花園守護者':acc>=75?'島嶼園丁':acc>=55?'認真的旅人':'初來乍到的旅人';
  const rows=ORDER.map(id=>{ const F=FLOWERS[id], s=st.isl[id]||{tries:0,best:0};
    return '<li><i style="--c:'+F.acc+'"></i><span class="nm">'+esc(F.name)+'</span><span class="sc">'+s.best+' / '+NQ+'</span><span class="tr">'+(s.tries?s.tries+' 次挑戰':'未挑戰')+'</span></li>'; }).join('');
  const cell=(v,l)=>'<div><b>'+v+'</b><span>'+l+'</span></div>';
  ovShow('<p class="sumk">旅程結算</p><h1>'+esc(GM.name||'旅人')+'，'+(bloomedCount()===ORDER.length?'花園重新綻放了':'旅程進行中')+'</h1>'+
    '<p class="sumt">稱號：<b>'+title+'</b></p>'+
    '<div class="sumg">'+cell(acc+'%','答對率')+cell(st.right+' / '+tot,'答對題數')+cell(fmtTime(end-st.t0),'花費時間')+cell(WL.rewarded.length*10,'累積花幣')+'</div>'+
    '<ul class="sumr" aria-label="各島成績">'+rows+'</ul>'+
    '<p class="sumn">'+(perfect===ORDER.length?'五座島都拿到滿分。':'滿分的島：'+perfect+' 座。')+'購買 '+(WL.owned.length-1)+' 件裝扮，剩餘 '+WL.coins+' 花幣。</p>'+
    '<div class="sumb"><button class="primary" id="sumBack" type="button">回到島嶼</button><button class="ghost" id="sumBook" type="button">花朵圖鑑</button><button class="ghost" id="sumAgain" type="button">再玩一次</button></div>',{cls:'sum',label:'旅程結算'});
  $('sumBack').focus({preventScroll:true});
  $('sumBack').addEventListener('click',ovHide);
  $('sumBook').addEventListener('click',()=>{ ovHide(); openBook(); });
  $('sumAgain').addEventListener('click',fullRestart);
}
$('sumBtn').addEventListener('click',showSummary);
