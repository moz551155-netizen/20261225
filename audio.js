// ===== 輕快的背景音樂（Web Audio 即時合成，不需要音檔） =====
// 八小節循環：C – G – Am – F ／ C – G – F – G，馬林巴琴旋律＋music box 分解和弦＋低音＋沙鈴
const Music=(()=>{
  const BPM=112, STEP=60/BPM/2;                       // 八分音符長度（秒）
  const mf=m=>440*Math.pow(2,(m-69)/12);
  const CH=[[60,64,67,72],[59,62,67,71],[57,60,64,69],[57,60,65,69]];   // C G Am F
  const ROOT={C:48,G:43,A:45,F:41};
  const PROG=['C','G','A','F','C','G','F','G'];
  const TONES={C:CH[0],G:CH[1],A:CH[2],F:CH[3]};
  const MEL=[   // 每小節 8 個八分音符，0 代表休止
    [76,0,79,76,74,0,72,0],[74,0,71,74,79,0,74,0],[72,0,76,0,81,76,72,0],[77,0,72,0,69,72,74,0],
    [76,79,81,79,76,0,72,76],[74,0,79,0,83,79,74,0],[77,0,76,0,72,0,69,0],[74,76,74,71,67,0,0,0]];

  function pluck(ctx,out,t,f,dur,vol,kind){
    const o=ctx.createOscillator(), o2=ctx.createOscillator(), g=ctx.createGain();
    o.type=kind==='box'?'sine':'triangle'; o.frequency.value=f;
    o2.type='sine'; o2.frequency.value=f*(kind==='box'?4:2);       // 泛音：馬林巴/音樂盒的亮度
    const g2=ctx.createGain(); g2.gain.value=kind==='box'?.16:.22;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.008);
    g.gain.exponentialRampToValueAtTime(.0008,t+dur);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
    o.start(t); o2.start(t); o.stop(t+dur+.05); o2.stop(t+dur+.05);
  }
  function bass(ctx,out,t,f,dur){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.value=f;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.26,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.05);
  }
  let noiseBuf=null;
  function shaker(ctx,out,t,vol){
    if(!noiseBuf||noiseBuf.sampleRate!==ctx.sampleRate){ noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
    const s=ctx.createBufferSource(), hp=ctx.createBiquadFilter(), g=ctx.createGain();
    s.buffer=noiseBuf; hp.type='highpass'; hp.frequency.value=6500;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.004); g.gain.exponentialRampToValueAtTime(.0005,t+.07);
    s.connect(hp); hp.connect(g); g.connect(out); s.start(t); s.stop(t+.12);
  }
  function wood(ctx,out,t,vol){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(1500,t); o.frequency.exponentialRampToValueAtTime(900,t+.04);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0005,t+.06); o.connect(g); g.connect(out); o.start(t); o.stop(t+.08);
  }
  // 排入一小節（bar 為 0 起算的小節序號）
  function playBar(ctx,out,t0,bar){
    const b=bar%8, ch=PROG[b], tones=TONES[ch];
    // 低音：一、三拍
    bass(ctx,out,t0,mf(ROOT[ch]),STEP*3.6); bass(ctx,out,t0+STEP*4,mf(ROOT[ch]+(ch==='C'||ch==='F'?7:12)),STEP*3.4);
    for(let s=0;s<8;s++){
      const t=t0+s*STEP;
      // music box 分解和弦
      pluck(ctx,out,t,mf(tones[[0,1,2,3,2,1,2,1][s]]+12),STEP*2.4,.045,'box');
      // 旋律
      const n=MEL[b][s]; if(n) pluck(ctx,out,t+(s%2?.012:0),mf(n),STEP*(MEL[b][s+1]===0?3.4:2.2),.15,'mar');
      // 節奏：沙鈴在反拍，木魚在每拍後半
      if(s%2) shaker(ctx,out,t,.05); else shaker(ctx,out,t,.022);
      if(s===3||s===7) wood(ctx,out,t,.05);
    }
  }
  // ---------- 舒緩鋼琴（圖鑑用）----------
  const PSTEP=60/66/2;                                  // 66 BPM 的八分音符
  const PCH=[[60,64,67,71],[57,60,64,67],[60,65,69,72],[59,62,67,71],[59,64,67,71],[57,60,64,67],[57,60,65,69],[60,62,65,67]];
  const PBASS=[[36,43],[33,40],[29,36],[31,38],[28,35],[33,40],[26,33],[31,38]];
  const PMEL=[ [[76,0,4],[74,4,2],[72,6,2]], [[72,0,3],[76,3,1],[74,4,4]], [[72,0,2],[69,2,2],[72,4,4]], [[71,0,3],[74,3,1],[79,4,4]],
               [[76,0,4],[79,4,2],[76,6,2]], [[72,0,3],[76,3,1],[81,4,4]], [[74,0,2],[77,2,2],[81,4,2],[77,6,2]], [[74,0,4],[72,4,4]] ];
  function keys(ctx,out,t,f,dur,vol){            // 柔和鋼琴音色：基音＋泛音，高次泛音衰減較快
    t=Math.max(t,ctx.currentTime);
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=Math.min(5200,f*9); lp.connect(out);
    [[1,1,1],[2,.42,.7],[3,.18,.45],[4,.08,.3]].forEach(([m,a,d])=>{
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.value=f*m*(1+(Math.random()-.5)*.0008);
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol*a,t+.006); g.gain.exponentialRampToValueAtTime(.0004,t+dur*d);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t+dur*d+.05);
    });
  }
  function pianoBar(ctx,out,t0,bar){
    const b=bar%8, ch=PCH[b], hm=()=>(Math.random()-.5)*.016;
    keys(ctx,out,t0,mf(PBASS[b][0]),PSTEP*8.5,.2); keys(ctx,out,t0+PSTEP*.02,mf(PBASS[b][1]),PSTEP*7.5,.1);
    [0,1,2,3,2,1,3,2].forEach((ix,s)=>keys(ctx,out,t0+s*PSTEP+hm(),mf(ch[ix]+(s%4===3?12:0)),PSTEP*4,s===0?.07:.055));
    PMEL[b].forEach(([n,s,d])=>keys(ctx,out,t0+s*PSTEP+hm(),mf(n),PSTEP*(d+3),.17));
  }
  const pLen=PSTEP*8;

  // ---------- 答題音效 ----------
  // 帶通濾波的雜訊掃頻：氣流、水花
  function noiseSweep(ctx,out,t,dur,f0,f1,vol){
    if(!noiseBuf||noiseBuf.sampleRate!==ctx.sampleRate){ noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
    const s=ctx.createBufferSource(), bp=ctx.createBiquadFilter(), g=ctx.createGain(); s.buffer=noiseBuf; s.loop=true; bp.type='bandpass'; bp.Q.value=.8;
    bp.frequency.setValueAtTime(f0,t); bp.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+dur*.3); g.gain.exponentialRampToValueAtTime(.001,t+dur);
    s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t+dur+.05);
  }
  function sfxPlay(ctx,out,t,kind,arg){
    if(kind==='bloom'){          // 花開：晶亮的上行鈴音＋輕輕的氣流與暖暖的和弦
      [[84,0],[88,.07],[91,.14],[93,.21],[96,.29],[100,.38]].forEach(([m,d])=>{ pluck(ctx,out,t+d,mf(m),1.2,.11,'box'); });
      [60,64,67].forEach((m,i)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.value=mf(m);
        g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.07,t+.35); g.gain.exponentialRampToValueAtTime(.001,t+1.5); o.connect(g); g.connect(out); o.start(t); o.stop(t+1.6); });
      noiseSweep(ctx,out,t,.9,500,5200,.12);
      return;
    }
    if(kind==='fountain'){       // 噴水池修復：石臺落定、水滴咕嚕咕嚕冒出、水花湧起；最後一層有長長的流水聲
      const n=arg||0, top=n>=4;
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(130,t); o.frequency.exponentialRampToValueAtTime(55,t+.28);
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.34,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.4); o.connect(g); g.connect(out); o.start(t); o.stop(t+.45);
      for(let i=0;i<12;i++){ const tt=t+.14+i*.085+Math.random()*.03, f=420+n*110+Math.random()*900, d=ctx.createOscillator(), dg=ctx.createGain(); d.type='sine';
        d.frequency.setValueAtTime(f,tt); d.frequency.exponentialRampToValueAtTime(f*1.55,tt+.07);
        dg.gain.setValueAtTime(0,tt); dg.gain.linearRampToValueAtTime(.09,tt+.006); dg.gain.exponentialRampToValueAtTime(.0008,tt+.13); d.connect(dg); dg.connect(out); d.start(tt); d.stop(tt+.16); }
      noiseSweep(ctx,out,t+.2,.9+n*.12,900,2800+n*500,.2+n*.04);
      if(top){ noiseSweep(ctx,out,t+.5,2.6,1100,1800,.2);
        [72,76,79,84].forEach((m,i)=>pluck(ctx,out,t+1.0+i*.12,mf(m),1.4,.13,'mar')); }
      return;
    }
    if(kind==='ok'){            // 答對：明亮上行的小鈴聲
      [[72,0],[76,.075],[79,.15],[84,.225]].forEach(([m,d],i)=>{ pluck(ctx,out,t+d,mf(m),.55,.2,'mar'); pluck(ctx,out,t+d,mf(m+12),.4,.06,'box'); });
      pluck(ctx,out,t+.3,mf(96),.6,.05,'box');
    } else if(kind==='flip'){   // 翻書：紙張摩擦的沙沙聲，最後輕輕落下
      if(!noiseBuf||noiseBuf.sampleRate!==ctx.sampleRate){ noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
      const s=ctx.createBufferSource(), bp=ctx.createBiquadFilter(), g=ctx.createGain(); s.buffer=noiseBuf; s.loop=true; bp.type='bandpass'; bp.Q.value=.9;
      bp.frequency.setValueAtTime(900,t); bp.frequency.exponentialRampToValueAtTime(3600,t+.26);
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.55,t+.05); g.gain.linearRampToValueAtTime(.3,t+.18); g.gain.exponentialRampToValueAtTime(.001,t+.42);
      s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t+.45);
      const o=ctx.createOscillator(), g2=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(150,t+.38); o.frequency.exponentialRampToValueAtTime(80,t+.46);
      g2.gain.setValueAtTime(0,t+.38); g2.gain.linearRampToValueAtTime(.16,t+.392); g2.gain.exponentialRampToValueAtTime(.001,t+.5); o.connect(g2); g2.connect(out); o.start(t+.38); o.stop(t+.55);
    } else {                    // 答錯：兩聲下行的「嗚嗚」，音高落在喇叭聽得清楚的範圍，仍保持圓潤不刺耳
      [[0,392,311],[.2,330,247]].forEach(([d,f0,f1])=>{
        const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1900; lp.connect(out);
        [['triangle',1,.24],['square',1,.05],['sine',2,.085]].forEach(([ty,m,v])=>{
          const o=ctx.createOscillator(), g=ctx.createGain(); o.type=ty;
          o.frequency.setValueAtTime(f0*m,t+d); o.frequency.exponentialRampToValueAtTime(f1*m,t+d+.3);
          g.gain.setValueAtTime(0,t+d); g.gain.linearRampToValueAtTime(v,t+d+.02); g.gain.setValueAtTime(v,t+d+.14); g.gain.exponentialRampToValueAtTime(.001,t+d+.46);
          o.connect(g); g.connect(lp); o.start(t+d); o.stop(t+d+.5);
        });
      });
    }
  }
  const barLen=STEP*8;

  // ---------- 播放控制 ----------
  let ctx=null, master=null, started=false, timer=0, nextT=0, bar=0, pNext=0, pbar=0, vol=.4, muted=false, mode='island';
  const gainOf=()=>muted?0:Math.pow(vol,1.6)*.8;
  function build(){
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
    ctx=new AC(); master=ctx.createGain(); master.gain.value=gainOf();
    const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=3;
    // 簡單殘響：把雜訊衰減做成脈衝響應
    const len=ctx.sampleRate*1.6, ir=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); }
    const rev=ctx.createConvolver(); rev.buffer=ir; const wet=ctx.createGain(); wet.gain.value=.22; const dry=ctx.createGain(); dry.gain.value=.9;
    const bus=ctx.createGain(), pbus=ctx.createGain(), sbus=ctx.createGain();
    bus.gain.value=mode==='island'?1:0; pbus.gain.value=mode==='piano'?1:0;
    [bus,pbus,sbus].forEach(n=>{ n.connect(dry); n.connect(rev); }); rev.connect(wet); dry.connect(comp); wet.connect(comp); comp.connect(master); master.connect(ctx.destination);
    Music.bus=bus; Music.pbus=pbus; Music.sbus=sbus; return true;
  }
  function pump(){
    if(!ctx||ctx.state!=='running') return;
    if(nextT<ctx.currentTime) nextT=ctx.currentTime+.08;              // 分頁被暫停過後重新對時
    if(mode==='island'){ while(nextT<ctx.currentTime+.6){ playBar(ctx,Music.bus,nextT,bar++); nextT+=barLen; } }
    else { if(pNext<ctx.currentTime) pNext=ctx.currentTime+.1; while(pNext<ctx.currentTime+.8){ pianoBar(ctx,Music.pbus,pNext,pbar++); pNext+=pLen; } }
  }
  function start(){
    if(started){ if(ctx&&ctx.state==='suspended') ctx.resume(); return; }
    if(!build()) return; started=true; ctx.resume(); nextT=ctx.currentTime+.15; pump(); timer=setInterval(pump,120);
  }
  function apply(){ if(master) master.gain.setTargetAtTime(gainOf(),ctx.currentTime,.05); }
  return {
    start, playBar, sfxPlay, barLen, STEP,
    sfx(kind,delay,arg){ if(ctx&&ctx.state==='running'&&this.sbus) sfxPlay(ctx,this.sbus,ctx.currentTime+.02+(delay||0),kind,arg); },
    pianoBar, pLen,
    setMode(m){ mode=m; if(!ctx) return; const t=ctx.currentTime;
      Music.bus.gain.setTargetAtTime(m==='island'?1:0,t,.5); Music.pbus.gain.setTargetAtTime(m==='piano'?1:0,t,.5); if(m==='piano') pNext=0; pump(); },
    get mode(){ return mode; },
    setVol(v){ vol=Math.max(0,Math.min(1,v)); if(vol>0&&muted&&this.autoUnmute) muted=false; apply(); },
    setMuted(m){ muted=m; apply(); }, get muted(){ return muted; }, get vol(){ return vol; },
    suspend(){ if(ctx&&ctx.state==='running') ctx.suspend(); }, resume(){ if(started&&ctx&&ctx.state==='suspended') ctx.resume(); },
    get ctx(){ return ctx; }
  };
})();

// ---------- 右下角音量面板 ----------
(function(){
  const box=document.getElementById('audio'), btn=document.getElementById('audMute'), rng=document.getElementById('audVol'), lab=document.getElementById('audNum');
  function paint(){
    const off=Music.muted||Music.vol===0;
    box.classList.toggle('off',off); btn.setAttribute('aria-pressed',String(off));
    btn.setAttribute('aria-label',off?'開啟音樂':'靜音'); lab.textContent=off?'靜音':Math.round(Music.vol*100)+'%';
    rng.style.setProperty('--p',(Music.muted?0:Music.vol*100)+'%');
  }
  rng.addEventListener('input',()=>{ Music.start(); const v=rng.value/100; if(v>0) Music.setMuted(false); Music.setVol(v); paint(); });
  btn.addEventListener('click',()=>{ Music.start(); if(Music.muted||Music.vol===0){ Music.setMuted(false); if(Music.vol===0){ Music.setVol(.4); rng.value=40; } } else Music.setMuted(true); paint(); });
  // 瀏覽器要求先有使用者操作才能發聲：第一次點擊或按鍵時開始播放
  const go=()=>{ Music.start(); removeEventListener('pointerdown',go,true); removeEventListener('keydown',go,true); };
  addEventListener('pointerdown',go,true); addEventListener('keydown',go,true);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) Music.suspend(); else Music.resume(); });
  rng.value=Math.round(Music.vol*100); paint();
})();
