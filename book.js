// ===== 《此花名冊非彼花名冊》花朵圖鑑：一朵花一頁，翻書特效＋翻頁音效＋舒緩鋼琴 =====
const BOOK_TITLE='此花名冊非彼花名冊';
const BK={open:false,cur:0,busy:false};
const BK_N=7;                                      // 0 封面與目錄、1–5 五種花、6 附錄

// ---------- 插畫（手繪風 SVG，示意用）----------
const svgLeaf=(x,y,len,wid,ang,fill,stroke,vein)=>'<g transform="translate('+x+' '+y+') rotate('+ang+')"><path d="M0 0C'+wid+' '+(-len*.3)+' '+wid*.8+' '+(-len*.8)+' 0 '+(-len)+'C'+(-wid*.8)+' '+(-len*.8)+' '+(-wid)+' '+(-len*.3)+' 0 0Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4" stroke-linejoin="round"/>'+(vein?'<path d="M0 -4L0 '+(-len*.82)+'" stroke="'+vein+'" stroke-width="1" opacity=".55" fill="none"/>':'')+'</g>';
const svgStem=(d,col,w)=>'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(w||3)+'" stroke-linecap="round"/>';
const svgRing=(cx,cy,n,len,wid,rot,fill,stroke)=>{ let s=''; for(let k=0;k<n;k++) s+=svgLeaf(cx,cy,len,wid,rot+360/n*k,fill,stroke); return s; };
const svgDots=(cx,cy,pts,r,fill)=>pts.map(([x,y])=>'<circle cx="'+(cx+x)+'" cy="'+(cy+y)+'" r="'+r+'" fill="'+fill+'"/>').join('');

function artEdel(){
  const flower=(cx,cy,s)=>svgRing(cx,cy,9,62*s,17*s,0,'#f8f9f4','#b9c6bf')+svgRing(cx,cy,5,40*s,13*s,36,'#eef1ea','#c5d0ca')+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(12*s)+'" fill="#efe19a" stroke="#d3bf6a" stroke-width="1.4"/>'+svgDots(cx,cy,[[-4,-3],[3,-5],[5,3],[-2,5],[0,0],[-6,2]].map(([a,b])=>[a*s,b*s]),1.6*s,'#cdb35a')+
    svgDots(cx,cy,[[0,-48],[28,-36],[-30,-34],[40,-4],[-42,2],[24,34],[-26,38],[2,50]].map(([a,b])=>[a*s,b*s]),2.2*s,'#fff');
  return '<ellipse cx="160" cy="392" rx="120" ry="16" fill="#cfd8d2" opacity=".6"/><ellipse cx="118" cy="388" rx="26" ry="9" fill="#b9bfc4"/><ellipse cx="214" cy="390" rx="20" ry="7" fill="#c6cbd0"/>'+
    [[-70,86],[-48,100],[-26,92],[0,104],[26,94],[50,100],[72,84]].map(([a,l])=>svgLeaf(160,388,l,15,a,'#b7cbbd','#7c9688','#8aa496')).join('')+
    svgStem('M160 388C158 320 162 240 160 176','#8fa89a',4)+svgStem('M140 388C128 340 104 300 96 262','#8fa89a',3.4)+svgStem('M182 388C196 340 226 292 236 244','#8fa89a',3.4)+
    flower(96,248,.62)+flower(236,232,.7)+flower(160,162,1);
}
function artDian(){
  const fr=(cx,cy,R,rot)=>{ let s=''; for(let k=0;k<5;k++){ const a=(rot+72*k-90)*Math.PI/180; let d='M'+cx+' '+cy;
      for(let j=0;j<=10;j++){ const t=a+(-34+68*j/10)*Math.PI/180, r=R*(j%2?.86:1); d+='L'+(cx+Math.cos(t)*r).toFixed(1)+' '+(cy+Math.sin(t)*r).toFixed(1); }
      s+='<path d="'+d+'Z" fill="#f5a3c4" stroke="#c2417a" stroke-width="1.3" stroke-linejoin="round"/>'+
         '<path d="M'+cx+' '+cy+'L'+(cx+Math.cos(a)*R*.62).toFixed(1)+' '+(cy+Math.sin(a)*R*.62).toFixed(1)+'" stroke="#d9619b" stroke-width="1.2" opacity=".6"/>'; }
    return s+'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*.26)+'" fill="#fff3f8" stroke="#c2417a" stroke-width="1"/>'+svgDots(cx,cy,[[0,-R*.12],[R*.11,R*.08],[-R*.11,R*.08]],R*.035,'#a3235e'); };
  const grass=(x,ang)=>svgLeaf(x,392,150,7,ang,'#97c690','#5f9a67')+svgLeaf(x,392,120,6,ang+14,'#a9d29f','#6aa573')+svgLeaf(x,392,100,6,ang-16,'#8fbf88','#5f9a67');
  return '<ellipse cx="160" cy="396" rx="124" ry="14" fill="#d9cfc3" opacity=".7"/>'+grass(110,-24)+grass(206,22)+grass(160,2)+
    svgStem('M112 392C108 330 96 270 92 214','#6aa573',3.4)+svgStem('M160 392C160 320 164 240 166 150','#6aa573',3.6)+svgStem('M208 392C214 330 232 280 238 232','#6aa573',3.4)+
    svgLeaf(160,300,46,6,-56,'#97c690','#5f9a67')+svgLeaf(160,270,46,6,58,'#97c690','#5f9a67')+svgLeaf(112,330,40,5,-50,'#97c690','#5f9a67')+svgLeaf(210,320,40,5,50,'#97c690','#5f9a67')+
    fr(92,206,44,8)+fr(238,224,48,-6)+fr(166,142,62,0);
}
function artLily(){
  const trumpet=(x,y,ang,s)=>'<g transform="translate('+x+' '+y+') rotate('+ang+') scale('+s+')">'+
    [-17,17,0].map(r=>'<g transform="rotate('+r+')"><path d="M0 0C34 -22 88 -20 126 0C88 20 34 22 0 0Z" fill="#fffdf6" stroke="#cdc4aa" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 0L96 0" stroke="#8c5a58" stroke-width="2.6" opacity=".75" stroke-linecap="round"/><path d="M8 -2L20 -2M8 2L20 2" stroke="#9cc58b" stroke-width="2"/></g>').join('')+
    '<ellipse cx="108" cy="0" rx="11" ry="24" fill="#efe6c2" opacity=".55"/>'+
    [-8,0,8].map(r=>'<g transform="rotate('+r+')"><path d="M70 0L138 0" stroke="#d9d3b5" stroke-width="1.6"/><ellipse cx="141" cy="0" rx="8" ry="3.6" fill="#c0643c"/></g>').join('')+'</g>';
  return '<ellipse cx="160" cy="398" rx="110" ry="12" fill="#d5d9c8" opacity=".7"/>'+svgStem('M148 400C150 330 144 250 164 188C170 168 174 160 176 150','#6fa36b',5)+
    [[360,60,-70],[330,56,64],[300,60,-66],[266,54,60],[232,48,-60],[204,44,56]].map(([y,l,a])=>svgLeaf(150,y+36,l,8,a,'#8cc084','#5c915e','#5c915e')).join('')+
    svgLeaf(176,150,40,9,-18,'#a6d19a','#5c915e')+
    '<g transform="translate(176 150)"><path d="M0 0C-4 -24 -2 -44 10 -64C20 -50 22 -26 0 0Z" fill="#b6dba6" stroke="#5c915e" stroke-width="1.3"/></g>'+
    trumpet(160,210,-28,.82)+trumpet(176,150,-62,1.0)+
    '<g transform="translate(152 252) rotate(-100)"><path d="M0 0C-4 -14 -2 -34 8 -50C18 -36 18 -14 0 0Z" fill="#b6dba6" stroke="#5c915e" stroke-width="1.3"/></g>';
}
function artAzal(){
  const fl=(cx,cy,R,rot)=>{ let s=''; for(let k=0;k<5;k++){ const a=rot+72*k; s+='<g transform="translate('+cx+' '+cy+') rotate('+a+')"><ellipse cx="0" cy="'+(-R*.56)+'" rx="'+(R*.46)+'" ry="'+(R*.58)+'" fill="#f4b0d6" stroke="#a2459f" stroke-width="1.3"/></g>'; }
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*.34)+'" fill="#e485bf" opacity=".85"/>';
    s+='<g transform="translate('+cx+' '+cy+') rotate('+rot+')">'+svgDots(0,0,[[-R*.18,-R*.62],[R*.04,-R*.78],[R*.2,-R*.58],[-R*.04,-R*.5],[R*.1,-R*.4]],R*.045,'#8e2a86')+'</g>';
    for(let k=0;k<5;k++){ const a=(rot+72*k+36-90)*Math.PI/180; s+='<path d="M'+cx+' '+cy+'L'+(cx+Math.cos(a)*R*.7).toFixed(1)+' '+(cy+Math.sin(a)*R*.7).toFixed(1)+'" stroke="#c46a9c" stroke-width="1.2"/><circle cx="'+(cx+Math.cos(a)*R*.7).toFixed(1)+'" cy="'+(cy+Math.sin(a)*R*.7).toFixed(1)+'" r="'+R*.05+'" fill="#7a3a6e"/>'; }
    return s; };
  const lv=(x,y)=>[-70,-30,10,50,90].map(a=>svgLeaf(x,y,58,9,a-20,'#86ad76','#557a52','#a1625a')).join('');
  return '<ellipse cx="160" cy="398" rx="118" ry="13" fill="#d3d3dc" opacity=".6"/><ellipse cx="96" cy="392" rx="46" ry="14" fill="#b9bcc6"/>'+
    svgStem('M70 396C110 350 150 310 196 262C226 232 236 206 244 170','#7a5a4c',6)+svgStem('M110 350C100 320 92 300 78 286','#7a5a4c',4)+
    lv(150,312)+lv(104,350)+lv(208,248)+
    [[212,232,0],[250,210,30]].map(([x,y,r])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="16" fill="#f0a1c8" stroke="#a2459f" stroke-width="1.2" transform="rotate('+r+' '+x+' '+y+')"/>').join('')+
    fl(180,150,58,10)+fl(248,128,44,-14)+fl(122,214,40,24);
}
function artGent(){
  const star=(cx,cy,R,rot)=>{ let d=''; for(let k=0;k<10;k++){ const a=(rot+36*k-90)*Math.PI/180, r=k%2?R*.5:R; d+=(k?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+' '+(cy+Math.sin(a)*r).toFixed(1); }
    let s='<path d="'+d+'Z" fill="#6f68dc" stroke="#3f3aa6" stroke-width="1.6" stroke-linejoin="round"/>';
    for(let k=0;k<5;k++){ const a=(rot+72*k-90)*Math.PI/180; s+='<path d="M'+cx+' '+cy+'L'+(cx+Math.cos(a)*R*.86).toFixed(1)+' '+(cy+Math.sin(a)*R*.86).toFixed(1)+'" stroke="#9a94f0" stroke-width="1.4" opacity=".8"/>'; }
    return s+'<circle cx="'+cx+'" cy="'+cy+'" r="'+R*.3+'" fill="#f7f1c9" stroke="#3f3aa6" stroke-width="1.2"/>'+svgDots(cx,cy,[[0,-R*.14],[R*.12,R*.1],[-R*.12,R*.1],[0,R*.02]],R*.045,'#4b2f98'); };
  const bell=(x,y,ang,s)=>'<g transform="translate('+x+' '+y+') rotate('+ang+') scale('+s+')"><path d="M-9 0C-18 -40 -28 -70 -38 -100L38 -100C28 -70 18 -40 9 0Z" fill="#6f68dc" stroke="#3f3aa6" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<path d="M-38 -100L-26 -128L-14 -100L0 -132L14 -100L26 -128L38 -100Z" fill="#7f78ea" stroke="#3f3aa6" stroke-width="1.4" stroke-linejoin="round"/><path d="M-22 -4L-26 -98M0 -4L0 -100M22 -4L26 -98" stroke="#b8b3f8" stroke-width="3" opacity=".85" stroke-linecap="round"/></g>';
  return '<ellipse cx="160" cy="398" rx="118" ry="13" fill="#d6d3c8" opacity=".7"/><ellipse cx="214" cy="392" rx="30" ry="9" fill="#bcb8b0"/>'+
    [[-60,48],[-20,56],[20,52],[60,46]].map(([a,l])=>svgLeaf(158,394,l,10,a,'#8fb98a','#5b8a5f','#5b8a5f')).join('')+
    svgStem('M158 394C156 330 164 280 164 216','#7aa874',4)+svgStem('M156 340C130 300 108 268 98 232','#7aa874',3.4)+svgStem('M162 300C200 270 228 236 244 204','#7aa874',3.4)+
    [[300,30,-70],[300,30,70],[262,28,-66],[262,28,66]].map(([y,l,a])=>svgLeaf(161,y,l,7,a,'#a0cb98','#5b8a5f')).join('')+
    bell(98,236,-10,.7)+bell(244,206,14,.62)+star(164,166,74,4);
}
const ART={edel:artEdel,dian:artDian,lily:artLily,azal:artAzal,gent:artGent};
const artInline=id=>'<svg viewBox="0 0 320 420" role="img" aria-label="'+esc(FLOWERS[id].name)+'插畫（示意）" xmlns="http://www.w3.org/2000/svg">'+ART[id]()+'</svg>';

// 使用者的手繪圖（img/ 資料夾）；載入失敗時退回上面的 SVG 示意圖
const artSvg=id=>'<img class="hand" src="img/'+id+'.png" alt="'+esc(FLOWERS[id].name)+'手繪圖" data-fb="'+id+'" draggable="false">';
addEventListener('error',e=>{ const t=e.target; if(t&&t.tagName==='IMG'&&t.dataset.fb){ const s=document.createElement('div'); s.className='hand fb'; s.innerHTML=artInline(t.dataset.fb); t.replaceWith(s.firstChild); } },true);

// ---------- 頁面內容 ----------
const bkBloomed=id=>{ try{ return !!islandByPlant(id).bloom; }catch(e){ return false; } };
function pageLeft(i){
  if(i===0) return '<div class="cv"><div class="sp" aria-hidden="true">'+ORDER.map(id=>'<i style="--c:'+FLOWERS[id].acc+'"></i>').join('')+'</div>'+
    '<h2 class="bt">'+BOOK_TITLE+'</h2><p class="bs">台灣特有種花朵圖鑑</p><p class="bd">五座漂浮小島上的花，都能在這裡找到它們的名字、長相和故事。</p><p class="bm">島嶼花信 隨身圖鑑</p></div>';
  if(i>=1&&i<=5){ const id=ORDER[i-1], F=FLOWERS[id], on=bkBloomed(id);
    return '<figure class="plate" style="--c:'+F.acc+'">'+artSvg(id)+'<figcaption>圖 '+i+'　'+esc(F.name)+'</figcaption></figure>'+
      '<span class="stamp'+(on?' on':'')+'">'+(on?'已綻放':'等你喚醒')+'</span>'; }
  const defs=[['特有種','只自然分布在某個地區的物種。本書的五種花，都只自然分布在台灣。'],['苞片','花序外圍像花瓣的葉片。玉山薄雪草銀白、毛茸茸的「花瓣」，其實是苞片。'],['學名','全世界通用的拉丁文名字。前一半是屬名，後一半是種小名，例如 Lilium formosanum。'],['蒴果','成熟後會裂開、灑出細小種子的乾果。玉山石竹和台灣百合都結蒴果。']];
  return '<div class="pgh"><h3>小辭典</h3></div><dl class="gl">'+defs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
}
function pageRight(i){
  if(i===0) return '<div class="pgh"><h3>目錄</h3></div><ol class="toc">'+ORDER.map((id,k)=>'<li><button type="button" data-go="'+(k+1)+'" style="--c:'+FLOWERS[id].acc+'"><i></i><b>'+esc(FLOWERS[id].name)+'</b><em>'+esc(FLOWERS[id].sci)+'</em><span>'+(k+1)+'</span></button></li>').join('')+
    '<li><button type="button" data-go="6" style="--c:#b08a98"><i></i><b>小辭典與資料來源</b><em></em><span>6</span></button></li></ol>'+
    '<p class="tip">翻頁可以用下方的按鈕，或鍵盤的左右方向鍵。題庫裡出現過的知識，都收在各頁的「題庫重點」。</p>';
  if(i>=1&&i<=5){ const id=ORDER[i-1], F=FLOWERS[id];
    return '<div class="pgh" style="--c:'+F.acc+'"><h3>'+esc(F.name)+'</h3><p class="sci">'+esc(F.sci)+'</p><p class="tg">'+esc(F.tag)+'</p></div>'+
      '<dl class="facts">'+F.facts.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
      '<h4>題庫重點</h4><ul class="notes" style="--c:'+F.acc+'">'+F.qs.map(q=>'<li>'+esc(q.why)+'</li>').join('')+'</ul><div class="pn">'+i+' / 5</div>'; }
  return '<div class="pgh"><h3>資料來源</h3></div><p class="src">'+esc(SOURCES)+'</p><p class="tip">插畫為手繪示意，花形與顏色做了簡化，不代表真實比例。想看真正的花，歡迎走進島嶼，或到植物園、高山步道尋找它們。</p>'+
    '<button type="button" class="primary" data-act="close" style="margin-top:10px">回到島嶼</button>';
}
const pageMobile=i=>(i===0?pageLeft(0)+pageRight(0):i===6?pageRight(6)+pageLeft(6):pageLeft(i)+pageRight(i));   // 手機：一頁式

// ---------- 版面 ----------
function buildBook(){
  const el=document.createElement('div'); el.id='book'; el.hidden=true; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','花朵圖鑑《'+BOOK_TITLE+'》');
  el.innerHTML='<div class="bk-top"><button type="button" class="bkback" id="bkBack">‹ 回到島嶼</button><h2>'+BOOK_TITLE+'</h2><span class="bksp"></span></div>'+
    '<div class="bk-stage"><div class="bk"><div class="sheets" id="bkSheets"><div class="pg pgL" id="bkL"></div><div class="pg pgR" id="bkR"></div><div class="spine"></div></div>'+
    '<div class="ribs" id="bkRibs"></div></div></div>'+
    '<div class="bk-nav"><button type="button" id="bkPrev" aria-label="上一頁">‹ 上一頁</button><div class="dots" id="bkDots"></div><button type="button" id="bkNext" aria-label="下一頁">下一頁 ›</button></div>';
  document.body.appendChild(el);
  $('bkRibs').innerHTML=ORDER.map((id,k)=>'<button type="button" data-go="'+(k+1)+'" style="--c:'+FLOWERS[id].acc+'" aria-label="翻到'+esc(FLOWERS[id].name)+'" title="'+esc(FLOWERS[id].name)+'"></button>').join('');
  $('bkDots').innerHTML=Array.from({length:BK_N},(_,k)=>'<button type="button" data-go="'+k+'" aria-label="第 '+(k+1)+' 頁"></button>').join('');
  el.addEventListener('click',e=>{ const b=e.target.closest('[data-go],[data-act],#bkBack,#bkPrev,#bkNext'); if(!b) return;
    if(b.dataset.go!==undefined) bookGo(+b.dataset.go); else if(b.dataset.act==='close'||b.id==='bkBack') closeBook(); else if(b.id==='bkPrev') bookGo(BK.cur-1); else if(b.id==='bkNext') bookGo(BK.cur+1); });
}
const bkMobile=()=>matchMedia('(max-width:759px)').matches;
const pgi=h=>'<div class="pgi">'+h+'</div>';
function bkRender(i){
  const m=bkMobile();
  $('bkL').innerHTML=m?'':pgi(pageLeft(i)); $('bkR').innerHTML=pgi(m?pageMobile(i):pageRight(i));
  $('bkR').scrollTop=0; const sc=$('bkR').firstChild; if(sc) sc.scrollTop=0;
  $('bkPrev').disabled=i<=0; $('bkNext').disabled=i>=BK_N-1;
  $('bkDots').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===i));
  $('bkRibs').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k+1===i));
}
function bookGo(to){
  if(BK.busy||to===BK.cur||to<0||to>=BK_N) return;
  const from=BK.cur, fwd=to>from, m=bkMobile(), reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(typeof Music!=='undefined') Music.sfx('flip');
  if(reduce){ BK.cur=to; bkRender(to); return; }
  BK.busy=true;
  const sheets=$('bkSheets'), leaf=document.createElement('div'); leaf.className='leaf';
  const face=(cls,h)=>'<div class="lf '+cls+'">'+pgi(h)+'</div>';
  let after;
  if(m){                                                   // 手機：整頁從左側翻入／翻出
    leaf.style.cssText='left:0;width:100%;transform-origin:left center;transform:rotateY('+(fwd?0:-180)+'deg)';
    leaf.innerHTML=face('pgR',fwd?pageMobile(from):pageMobile(to))+face('pgL back','');
    if(fwd) $('bkR').innerHTML=pgi(pageMobile(to));
    after=()=>{ $('bkR').innerHTML=pgi(pageMobile(to)); };
  } else if(fwd){                                          // 右頁往左翻，露出下一頁
    leaf.style.cssText='left:50%;width:50%;transform-origin:left center';
    leaf.innerHTML=face('pgR',pageRight(from))+face('pgL back',pageLeft(to));
    $('bkR').innerHTML=pgi(pageRight(to));
    after=()=>{ $('bkL').innerHTML=pgi(pageLeft(to)); };
  } else {                                                 // 左頁往右翻，露出上一頁
    leaf.style.cssText='left:0;width:50%;transform-origin:right center';
    leaf.innerHTML=face('pgL',pageLeft(from))+face('pgR back',pageRight(to));
    $('bkL').innerHTML=pgi(pageLeft(to));
    after=()=>{ $('bkR').innerHTML=pgi(pageRight(to)); };
  }
  sheets.appendChild(leaf); void leaf.offsetWidth;
  const end=m?(fwd?-180:0):(fwd?-180:180);
  leaf.classList.add('go'); leaf.style.transform='rotateY('+end+'deg)';
  let done=false;
  const fin=()=>{ if(done) return; done=true; after(); leaf.remove(); BK.cur=to; BK.busy=false; bkRender(to); };
  leaf.addEventListener('transitionend',e=>{ if(e.target===leaf) fin(); }); setTimeout(fin,1150);
}
function challengeLive(){ return !!(Q.id&&Q.live); }
function openBook(){
  if(BK.open) return;
  if(challengeLive()){ toast('答題挑戰進行中，先完成這座島的挑戰，才能翻閱圖鑑。'); return; }
  if(!$('book')) buildBook();
  BK.open=true; BK.busy=false; $('book').hidden=false; document.body.classList.add('booking');
  bkRender(BK.cur);
  if(typeof Music!=='undefined'){ Music.start(); Music.sfx('flip'); Music.setMode('piano'); }
  $('bkNext').focus({preventScroll:true});
}
function closeBook(){
  if(!BK.open) return;
  BK.open=false; $('book').hidden=true; document.body.classList.remove('booking');
  if(typeof Music!=='undefined'){ Music.sfx('flip'); Music.setMode('island'); }
}
addEventListener('keydown',e=>{
  if(!BK.open) return;
  const k=e.key; if(k==='Escape'||k==='ArrowLeft'||k==='ArrowRight'){ e.preventDefault(); e.stopImmediatePropagation();
    if(k==='Escape') closeBook(); else bookGo(BK.cur+(k==='ArrowRight'?1:-1)); }
},true);
addEventListener('resize',()=>{ if(BK.open&&!BK.busy) bkRender(BK.cur); });

// 抬頭資訊卡上的按鈕：答題挑戰進行中時暫時不能開
$('bookBtn').addEventListener('click',openBook);
setInterval(()=>{ const lock=challengeLive(), b=$('bookBtn'); if(b.disabled!==lock){ b.disabled=lock; b.title=lock?'答題挑戰進行中，不能翻閱圖鑑':'翻閱花朵圖鑑'; } },250);
