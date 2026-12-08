{
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const fine=matchMedia('(pointer:fine)').matches, still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NS='http://www.w3.org/2000/svg';
  // steady pseudo-random so decorations sit in the same place on every visit
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

  // grain layer
  const g=document.createElement('div'); g.className='grain'; document.body.append(g);

  // ----- decorations -----
  // hand-drawn loops: a looping line, like ink pulled across the photo
  for(const el of $$('[data-loop]')){
    const [w,h,n]=el.dataset.loop.split(',').map(Number);
    const a=w/(n*2*Math.PI), b=h*.36; let d='';
    for(let t=0;t<=n*2*Math.PI;t+=.06){
      const r=b*(.75+.35*Math.sin(t*.43+1));
      const x=a*t-r*Math.sin(t)+r, y=h/2-r*Math.cos(t)*(.9+.2*Math.sin(t*.7));
      d+=(d?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }
    const svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','loop'); svg.setAttribute('viewBox',`0 0 ${w+2*b} ${h}`);
    svg.setAttribute('style',el.dataset.style||''); svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(NS,'path'); p.setAttribute('d',d); p.setAttribute('pathLength','1'); p.setAttribute('stroke',el.dataset.color||'currentColor');
    svg.append(p); el.append(svg);
  }
  // sparkles: a few four-point glints that turn in 3D
  const sp='M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0z';
  for(const el of $$('[data-stars]')){
    const cols=el.dataset.stars.split(' ');
    for(let i=0;i<12;i++){
      const w=document.createElement('span'); w.className='spark';
      const z=10+rnd()*16; w.style.cssText=`left:${(rnd()*100).toFixed(1)}%;top:${(rnd()*96).toFixed(1)}%;width:${z.toFixed(0)}px;height:${z.toFixed(0)}px`;
      w.dataset.depth=(10+rnd()*40).toFixed(0);
      const id='sg'+i+Math.random().toString(36).slice(2,6);
      w.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" style="animation-delay:-${(rnd()*7).toFixed(2)}s,-${(rnd()*3.4).toFixed(2)}s"><defs><radialGradient id="${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${cols[i%cols.length]}"/><stop offset="1" stop-color="${cols[(i+1)%cols.length]}" stop-opacity=".85"/></radialGradient></defs><path d="${sp}" fill="url(#${id})"/></svg>`;
      el.append(w);
    }
  }
  // paper confetti spilling past the photo
  for(const el of $$('[data-confetti]')){
    const cols=el.dataset.confetti.split(' ');
    for(let i=0;i<30;i++){
      const d=document.createElement('span'); const z=9+rnd()*20;
      const x=rnd(), y=rnd()**1.6;
      d.className='dot'+(rnd()<.3?' speck':'');
      d.style.cssText=`left:${(x*120-12).toFixed(1)}%;top:${(y*118-14).toFixed(1)}%;width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;background-color:${cols[i%cols.length]}`;
      d.dataset.depth=(6+rnd()*40).toFixed(0); el.append(d);
    }
  }
  // textures: wood grain or marble, drawn with SVG noise
  const tex={
    wood:'<feTurbulence type="fractalNoise" baseFrequency=".0025 .09" numOctaves="3" seed="4"/><feColorMatrix values=".25 0 0 0 .58  .2 0 0 0 .43  .14 0 0 0 .27  0 0 0 0 1"/>',
    marble:'<feTurbulence type="fractalNoise" baseFrequency=".005 .02" numOctaves="5" seed="11"/><feColorMatrix values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues=".42 .74 .5 .8 .46 .7"/><feFuncG type="table" tableValues=".5 .8 .58 .86 .54 .78"/><feFuncB type="table" tableValues=".34 .62 .4 .7 .38 .6"/></feComponentTransfer>'
  };
  for(const el of $$('[data-texture]')){
    const id='t'+Math.random().toString(36).slice(2,7);
    el.innerHTML=`<svg aria-hidden="true" preserveAspectRatio="none"><filter id="${id}" x="0" y="0" width="100%" height="100%">${tex[el.dataset.texture]}</filter><rect width="100%" height="100%" filter="url(#${id})"/></svg>`;
  }

  // ----- reveal loops when in view -----
  const inObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');inObs.unobserve(e.target)}}),{threshold:.15});
  $$('.fig,.cell,.board,.band,.text').forEach(f=>inObs.observe(f));

  // ----- running header label and page mood -----
  const now=$('#now'), base=document.body.dataset.mood||'';
  // a section takes over once its big title is fully on screen (or, with no title, once it reaches mid-screen)
  const secs=$$('[data-sec],[data-mood]:not(body)');
  let pend=false;
  const pick=()=>{
    pend=false; let cur=null;
    for(const s of secs){
      const t=$('.sname .script',s)||$('.giant',s), r=(t||s).getBoundingClientRect();
      if(t? r.bottom<=innerHeight-8 : r.top<=innerHeight*.5) cur=s;
    }
    if(!cur)cur=secs[0];
    if(now&&cur&&cur.dataset.sec)now.textContent=cur.dataset.sec;
    if(cur&&!(document.getElementById('panel')&&!document.getElementById('panel').hidden))document.body.dataset.mood=cur.dataset.mood??base;
  };
  addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(pick)}},{passive:true});
  addEventListener('resize',pick); pick();

  // ----- mouse: layered drift, floating photo over the contents -----
  if(fine&&!still){
    let mx=0,my=0,cx=0,cy=0,px=0,py=0,tx=0,ty=0;
    const layers=$$('[data-depth]');
    addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;tx=e.clientX;ty=e.clientY});
    const peek=$('#peek'), pimg=peek&&$('img',peek);
    $$('[data-img]').forEach(a=>{
      a.addEventListener('pointerenter',()=>{pimg.src=a.dataset.img;peek.classList.add('on')});
      a.addEventListener('pointerleave',()=>peek.classList.remove('on'));
    });
    const tick=()=>{
      cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
      for(const l of layers){const d=+l.dataset.depth;l.style.translate=`${(cx*d).toFixed(2)}px ${(cy*d).toFixed(2)}px`}
      if(peek){px+=(tx-px)*.14;py+=(ty-py)*.14;peek.style.transform=`translate(${px+28}px,${py-150}px) rotate(${((tx-px)*.04).toFixed(2)}deg)`}
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // catalogue covers tilt toward the cursor
    $$('.cover').forEach(c=>{
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${x*14}deg) rotateX(${-y*14}deg) translateY(-6px)`});
      c.addEventListener('pointerleave',()=>c.style.transform='');
    });
  }

  // ----- about: prints you can drag around the collage -----
  if(fine){
    let top=10;
    $$('.drag').forEach(el=>{
      el.addEventListener('pointerdown',e=>{
        e.preventDefault(); el.setPointerCapture(e.pointerId); el.style.zIndex=++top; el.classList.add('held');
        const box=el.offsetParent.getBoundingClientRect(), sx=e.clientX, sy=e.clientY, ox=el.offsetLeft, oy=el.offsetTop;
        const move=ev=>{el.style.left=((ox+ev.clientX-sx)/box.width*100)+'%';el.style.top=((oy+ev.clientY-sy)/box.height*100)+'%'};
        const up=()=>{el.classList.remove('held');el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up)};
        el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);
      });
    });
  }

  // ----- projects: hover tints the page, click opens the case -----
  const panel=$('#panel');
  if(panel){
    const body=$('.pbody',panel); let last=null;
    const open=cell=>{
      last=cell; body.innerHTML=$('template',cell).innerHTML;
      document.body.dataset.mood=cell.dataset.mood; panel.hidden=false;
      requestAnimationFrame(()=>panel.classList.add('open')); $('.close',panel).focus();
    };
    const close=()=>{panel.classList.remove('open');setTimeout(()=>panel.hidden=true,350);document.body.dataset.mood=base;last&&$('button',last).focus()};
    $$('.cell').forEach(c=>{
      $('button',c).addEventListener('click',()=>open(c));
      c.addEventListener('pointerenter',()=>{if(panel.hidden)document.body.dataset.mood=c.dataset.mood});
      c.addEventListener('pointerleave',()=>{if(panel.hidden)document.body.dataset.mood=base});
    });
    $('.close',panel).addEventListener('click',close);
    $('.scrim',panel).addEventListener('click',close);
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
  }

  // ----- dance reels: play while on screen, sound on request -----
  const reels=$$('.reel video');
  if(reels.length){
    const vObs=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!still)v.play().catch(()=>{});else v.pause()}),{threshold:.35});
    reels.forEach(v=>vObs.observe(v));
    $$('.reel .snd').forEach(b=>b.addEventListener('click',()=>{
      const v=$('video',b.closest('.reel')), on=v.muted;
      reels.forEach(o=>{o.muted=true});$$('.reel .snd').forEach(o=>{o.textContent='Sound on';o.setAttribute('aria-pressed','false')});
      if(on){v.muted=false;v.play().catch(()=>{});b.textContent='Sound off';b.setAttribute('aria-pressed','true')}
    }));
  }

  // ----- sparkler: the cursor becomes a birthday sparkler over the golden-hour photo -----
  const hero=$('.hero .main');
  if(hero&&fine&&!still){
    const cv=document.createElement('canvas'); cv.className='sparkler'; cv.setAttribute('aria-hidden','true'); hero.append(cv);
    const ctx=cv.getContext('2d'); let W=0,H=0,dpr=1,on=false,run=false,x=0,y=0,lx=0,ly=0; const P=[];
    const size=()=>{dpr=Math.min(devicePixelRatio||1,2);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
    const sparkRO=new ResizeObserver(size); sparkRO.observe(hero); size();
    const spawn=(sx,sy,n,sp)=>{for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(sp||1)*(1+Math.random()*4.2);P.push({x:sx,y:sy,px:sx,py:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:14+Math.random()*30,h:38+Math.random()*16,b:Math.random()<.07})}};
    const frame=()=>{
      ctx.clearRect(0,0,W,H);
      if(on){
        spawn(x,y,9);
        // stick, then the burning tip
        ctx.globalCompositeOperation='source-over';
        ctx.lineCap='round';ctx.strokeStyle='#2b2724';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x+5,y+8);ctx.lineTo(x+46,y+92);ctx.stroke();
        ctx.strokeStyle='#5a3a24';ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(x+2,y+3);ctx.lineTo(x+9,y+17);ctx.stroke();
        ctx.globalCompositeOperation='lighter';
        const g=ctx.createRadialGradient(x,y,0,x,y,34);g.addColorStop(0,'rgba(255,250,225,.95)');g.addColorStop(.25,'rgba(255,205,120,.55)');g.addColorStop(1,'rgba(255,150,40,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill();
      }
      ctx.globalCompositeOperation='lighter';
      for(let i=P.length-1;i>=0;i--){
        const s=P[i]; s.px=s.x;s.py=s.y; s.vy+=.07; s.vx*=.97;s.vy*=.97; s.x+=s.vx;s.y+=s.vy; s.l++;
        const t=1-s.l/s.m;
        if(t<=0){ if(s.b) spawn(s.x,s.y,5,.5); P.splice(i,1); continue }
        ctx.strokeStyle=`hsla(${s.h},100%,${72+t*22}%,${t})`;ctx.lineWidth=.6+t*1.2;
        ctx.beginPath();ctx.moveTo(s.px-s.vx*1.6,s.py-s.vy*1.6);ctx.lineTo(s.x,s.y);ctx.stroke();
      }
      if(P.length>900)P.splice(0,P.length-900);
      if(on||P.length)requestAnimationFrame(frame);else{run=false;ctx.clearRect(0,0,W,H)}
    };
    const go=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
    hero.addEventListener('pointerenter',e=>{on=true;go()});
    hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();lx=x;ly=y;x=e.clientX-r.left;y=e.clientY-r.top;go()});
    hero.addEventListener('pointerleave',()=>{on=false});
    hero.addEventListener('click',()=>{spawn(x,y,140,1.6);go()});
  }
}

/* cross-stitch lace, drawn as dots on a grid */
(()=>{const P={"B": [".........x....................", ".......x.x.x..................", "......x.xxx.x.................", "..xx..xxxxxxx........x.x.x....", ".xxxx..xxxxx.........xxxxx....", "xxxxxx..xxx..........xxxxx....", ".xxxx....x............xxx.....", "...xx...x..............x......", ".....x.x...............x......", "......x....xxx.........x......", "x.....x...x...x.......x.......", ".x....x...x.x.x.....xx........", ".xx...x...x..x.....x..........", "..xx..x....xx....xx...........", "...xxxx.....x...x.............", "......x.....x..x..............", ".xxx..x......xx.......xxx.....", "x...x.x....xx.........x..x....", "x.x.x.x...x.............x.x...", "x..x..x..x.....xxx......x.x...", ".x....x.x.....x...x....xx..x..", "..xxxxxxxxxxxx.x..x..xx...x...", "...............xx.xxx...xx....", "........................xx...."], "V": ["x.x..........................", ".......xxxx..................", ".....xx....xx........x..x....", "....x..xxx...x.......x..x....", "....x.x...x...xx.xx...x.x....", "....x.x.x.x.....x......x.....", "....x..xx.x............x.....", ".....x....x............x.....", "......xxxx.............x.....", "......................x......", ".....................x.......", "...................xxxxx.....", "..................x.....x....", "..................x.xxx.x....", "..................x.x.x.x....", "..................x.x...x....", "..................x..xxx.....", "...................x.........", "....................xxxx....."]};
 for(const el of document.querySelectorAll('[data-stitch]')){const L=P[el.dataset.stitch];if(!L)continue;let d='';
  L.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='x')d+=`<circle cx="${x*10+5}" cy="${y*10+5}" r="3.4"/>`}));
  el.innerHTML=`<svg viewBox="0 0 ${L[0].length*10} ${L.length*10}" fill="currentColor">${d}</svg>`;}
 const cr=document.getElementById('credits');
 if(cr&&'IntersectionObserver'in window){new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting&&!cr.classList.contains('on')){const r=cr.querySelector('.roll');r.style.animation='none';r.offsetHeight;r.style.animation='';cr.classList.add('on')}}},{threshold:.35}).observe(cr)}
 else if(cr)cr.classList.add('on');})();

/* weather: pollen in summer, leaves in fall, snow in winter, petals in spring */
(()=>{if(!document.querySelector('.spread')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const cv=document.createElement('canvas');cv.className='weather';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 const x=cv.getContext('2d');let W,H,dpr;const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};size();addEventListener('resize',size);
 const K={aritzia:{n:34,c:['#fff1c9','#f6d88e','#ffe9b0']},kabam:{n:16,c:['#ff8d3a','#c8551b','#ffb57d','#8a3a12']},unilever:{n:70,c:['#ffffff','#f3f7ff']},aritzia2:{n:20,c:['#f7c9d4','#f2b2c3','#fde4ea']}};
 const R=Math.random;let P=[],kind=null,alpha=0;
 const make=(k,y)=>{const s=K[k];return{x:R()*W,y:y??R()*H,r:k==='unilever'?1+R()*2.2:k==='aritzia'?1+R()*1.8:5+R()*5,c:s.c[R()*s.c.length|0],vx:(R()-.5)*.3,vy:k==='aritzia'?-(.1+R()*.25):k==='unilever'?.25+R()*.55:.45+R()*.6,a:R()*6.28,va:(R()-.5)*.04,ph:R()*6.28}};
 const tick=t=>{const m=document.body.dataset.mood;const want=K[m]?m:null;
  if(want!==kind){ if(alpha>0.02&&kind){alpha-=.03}else{kind=want;P=kind?Array.from({length:K[kind].n},()=>make(kind)):[]} }
  else if(kind&&alpha<1)alpha=Math.min(1,alpha+.02);
  x.clearRect(0,0,W,H);
  if(kind&&!document.hidden){x.globalAlpha=alpha;
   for(const p of P){p.ph+=.01;p.x+=p.vx+Math.sin(p.ph)*(kind==='unilever'?.3:.6);p.y+=p.vy;p.a+=p.va;
    if(p.y>H+20)Object.assign(p,make(kind,-20));if(p.y<-20)Object.assign(p,make(kind,H+20));if(p.x<-20)p.x=W+20;if(p.x>W+20)p.x=-20;
    x.save();x.translate(p.x,p.y);x.fillStyle=p.c;
    if(kind==='aritzia'){x.shadowColor=p.c;x.shadowBlur=8;x.globalAlpha=alpha*(.45+.35*Math.sin(p.ph*3));x.beginPath();x.arc(0,0,p.r,0,7);x.fill()}
    else if(kind==='unilever'){x.globalAlpha=alpha*.85;x.beginPath();x.arc(0,0,p.r,0,7);x.fill()}
    else{x.rotate(p.a);x.scale(1,Math.abs(Math.cos(p.a*1.7))*.8+.2);x.globalAlpha=alpha*.85;x.beginPath();
     if(kind==='kabam'){x.moveTo(-p.r,0);x.quadraticCurveTo(0,-p.r*.7,p.r,0);x.quadraticCurveTo(0,p.r*.7,-p.r,0)}else{x.ellipse(0,0,p.r*.8,p.r*.5,0,0,7)}x.fill()}
    x.restore()}}
  requestAnimationFrame(tick)};requestAnimationFrame(tick);})();

/* scenes: light that follows you, a lamp in the dark, frost to wipe, lace that stitches itself, hares that run */
(()=>{const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
 for(const st of document.querySelectorAll('.stage')){const obj=st.querySelector('.obj');let auto=true;const t0=performance.now();
  const set=(x,y)=>{st.style.setProperty('--mx',x+'px');st.style.setProperty('--my',y+'px')};
  st.addEventListener('pointermove',e=>{auto=false;const r=st.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;set(x,y);
   if(obj&&fine&&!still){const dx=x/r.width-.5,dy=y/r.height-.5;obj.style.transform=`perspective(900px) rotateY(${dx*10}deg) rotateX(${-dy*10}deg)`}});
  st.addEventListener('pointerleave',()=>{auto=true;if(obj)obj.style.transform=''});
  if(!still&&(st.dataset.fx==='lamp'||st.dataset.fx==='sun')){const loop=t=>{if(auto){const r=st.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const k=(t-t0)/1000;set(r.width*(.5+.3*Math.sin(k*.35)),r.height*(st.dataset.fx==='sun'?.26+.1*Math.cos(k*.5):.5+.22*Math.cos(k*.45)))}}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
  else if(still){const r=st.getBoundingClientRect();set(r.width*.5,r.height*.4)}
  if(st.dataset.fx==='frost'){const cv=document.createElement('canvas');cv.className='frost';cv.setAttribute('aria-hidden','true');st.querySelector('.atmos').after(cv);
   const hint=document.createElement('p');hint.className='wipe';hint.textContent=fine?'Wipe the frost':'Drag to wipe the frost';st.append(hint);
   const x=cv.getContext('2d');const img=new Image();img.src='img/s-frost.jpg';let W=0,H=0,ready=false;
   const paint=a=>{x.globalCompositeOperation='source-over';x.globalAlpha=a;x.filter='brightness(1.3) contrast(.85) saturate(.6)';const s=Math.max(W/img.width,H/img.height);x.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);x.filter='none';x.fillStyle='rgba(244,248,253,.5)';x.fillRect(0,0,W,H);x.globalAlpha=1};
   const size=()=>{const r=st.getBoundingClientRect();W=cv.width=Math.round(r.width/2);H=cv.height=Math.round(r.height/2);if(ready)paint(.88)};
   img.onload=()=>{ready=true;size()};addEventListener('resize',size);
   let last=null,down=!fine;
   const wipe=(px,py)=>{x.globalCompositeOperation='destination-out';const g=x.createRadialGradient(px,py,0,px,py,46);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,46,0,7);x.fill();st.classList.add('wiped')};
   const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/2,(e.clientY-r.top)/2]};
   st.addEventListener('pointermove',e=>{if(!ready||(e.pointerType!=='mouse'&&!down))return;const [px,py]=at(e);if(last){const n=Math.ceil(Math.hypot(px-last[0],py-last[1])/10);for(let i=1;i<=n;i++)wipe(last[0]+(px-last[0])*i/n,last[1]+(py-last[1])*i/n)}else wipe(px,py);last=[px,py]});
   st.addEventListener('pointerdown',()=>{down=true;last=null});st.addEventListener('pointerup',()=>{down=!fine;last=null});st.addEventListener('pointerleave',()=>{last=null});
   if(!still)setInterval(()=>{if(ready)paint(.018)},120);}
 }
 for(const f of document.querySelectorAll('.grow')){const cs=[...f.querySelectorAll('circle')];cs.forEach(c=>{const y=+c.getAttribute('cy');c.style.setProperty('--d',(Math.max(0,300-y)*9+Math.random()*120)+'ms')});
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){f.classList.add('on');o.disconnect()}}),{threshold:.3}).observe(f)}
 const F=[["..................................", "..................................", "........................x.........", ".......................xx.........", ".......................xx.........", "........................x.........", "........................xx........", "........................xx........", ".....xxxxxx............xxxx.......", "...xxxxxxxxxxxxxxx...xxxxxxx......", "...xxxxxxxxxxxxxxxxxxxxxxxxx......", "..xxxxxxxxxxxxxxxxxxxxxxx.........", "...xxxxxxxxxxxxxxxxxxxxxx.........", "...xxxxxxxxxxxxxxxxxxxxxx.........", "....xxxxxxx..x...xxxxxxxx.........", "....xxx.x..............xxxx.......", "...xxx.................xx.xxxx....", ".xxxx...................x.....xxx.", "..................................", ".................................."], ["..................................", "..................................", "..................x...............", ".................xx...............", ".................xx...............", "...xxxxxxxx.......x...............", ".xxxxxxxxxxxx.....xx..............", ".xxxxxxxxxxxxx....xx..............", "xxxxxxxxxxxxxxx..xxxx.............", "xxxxxxxxxxxxxxxxxxxxxx............", ".xxxxxxxxxxxxxxxxxxxxxx...........", "xxxxxxxxxxxxxxxxxxxxxx............", ".x....xxxxxxxxxxx.................", "........xxxxxxxx..................", "........xxxxxxx...................", "..........xx......................", ".........xx.......................", ".........xxxx.....................", "........xx........................", ".................................."], [".....................x............", "....................xx............", "....................xx............", ".....................x............", ".....................x............", ".....................xx...........", ".....................xxx..........", "....................xxxxx.........", "..................xxxxxxxx........", ".....xxxxxxxxxxxxxxxxxxxxx........", "...xxxxxxxxxxxxxxxxxxxx...........", "..xxxxxxxxxxxxxxxxxxxxx...........", "..xxxxxxxxxxxxxxxxxxxxx...........", ".xxxxxxxxxxxxxxxxxxxxxx...........", ".xxxxxxxxxxxx......xxxxx..........", "...xxxxxxx.............xxxx.......", "...xxxx...........................", "...xxx............................", ".xxx..............................", ".................................."], ["..................................", "..................xx..............", "..................xx..............", "..................x...............", "..................xx..............", ".....xxxxx.........x..............", "...xxxxxxxxxx.....xxx.............", "..xxxxxxxxxxxxx..xxxxx............", ".xxxxxxxxxxxxxxxxxxxxxx...........", ".xxxxxxxxxxxxxxxxxxxxxx...........", ".xxxxxxxxxxxxxxxxxx...............", "xxxxxxxxxx.xxxxxxx................", ".xxxxxxx....xxxxx.................", ".....xx.....xxxxx.................", ".....x......xxxx..................", "....x.......xxx...................", ".....xx.....x.....................", "........xx..x.....................", ".........x..x.....................", ".......x.........................."]];const A={"horse":[["..................................","..................................","..................................","...........................x......",".......................xxxxx......","......................xxxxxx......","........xxx.........xxxxxxxx......",".......xxxxxxxxxxxxxxxxxx.xx......","......xxx..xxxxxxxxxxxxx..xx......","......xxx..xxxxxxxxxxxxx..........","......xxx..xxxxxxxxxxxxxxx........",".....xxx..xxxxxxxxxxxxxxxx........",".....x...xxx.xxx....xx...x........",".........xx..xxxx...x....x........",".........x......xx..x...xx........","........xx.......x..xx............",".........xx..........xx...........","..................................","..................................",".................................."],["..................................","..................................","..................................","...........................x......",".......................xxxxx......","......................xxxxxx......",".......xxxx.........xxxxxxxx......","......xxxxxxxxxxxxxxxxxxx.xx......","......xxx..xxxxxxxxxxxxxx.xx......",".....xxx...xxxxxxxxxxxxx..........",".....xx...xxxxxxxxxxxxxx..........",".....x..xxxxxxxxxxxxxxxx..........",".....x..xxx..xxx....xxxxx.........","........x...xxx..xx.xx.xx.........","........x....xxx..xxx...xx........",".......xx......xx........xx.......","................xx................","..................................","..................................",".................................."],["..................................","..................................","..................................","...........................x......",".......................xxxxx......","......................xxxxxx......","........xxx.........xxxxxxxx......",".......xxxxxxxxxxxxxxxxxx.xx......","......xxx..xxxxxxxxxxxxx..xx......","......xxx..xxxxxxxxxxxxx..........","......xxx..xxxxxxxxxxxxxxx........",".....xxx..xxxxxxxxxxxxxxxx........",".....x...xxx.xxx....xx...x........",".........xx..xxxx...x....x........",".........x......xx..x...xx........","........xx.......x..xx............",".........xx..........xx...........","..................................","..................................",".................................."],["..................................","..................................","..................................","...........................x......",".......................xxxxx......","......................xxxxxx......",".......xxxx.........xxxxxxxx......","......xxxxxxxxxxxxxxxxxxx.xx......","......xxx..xxxxxxxxxxxxxx.xx......",".....xxx...xxxxxxxxxxxxx..........",".....xx...xxxxxxxxxxxxxx..........",".....x..xxxxxxxxxxxxxxxx..........",".....x..xxx..xxx....xxxxx.........","........x...xxx..xx.xx.xx.........","........x....xxx..xxx...xx........",".......xx......xx........xx.......","................xx................","..................................","..................................",".................................."]],"goose":[[".............x....................","..........x..xx...................","..........xxxxx...................","..........xxxxxx..................","..........xxxxxxx.................","..........xxxxxxx.................","..........xxxxxxxx...........xx...","..........xxxxxxxx..........xxxxxx","...........xxxxxxxx........xx.xx..","..x.......xxxxxxxxxx.....xxx.xx...","...xxxxxxxxxxxxxxxxxxxx.xxx.......","....xxxxxxxxxxxxxxxxxxxx..........","...xxxxxxxxxxxxxxxxxxxx...........","..x.......xxxxxxxxxx..............","..................................","..................................","..................................","..................................","..................................",".................................."],["..................................","..................................","..................................","......x...........................",".......xxx........................",".......xxxxx......................","....xxxxxxxxxxx..............xx...",".....xxxxxxxxxxx............xxxxxx",".......xxxxxxxxxx..........xx.xx..","..x.....xxxxxxxxxxxx.....xxx.xx...","...xxxxxxxxxxxxxxxxxxxx.xxx.......","....xxxxxxxxxxxxxxxxxxxx..........","...xxxxxxxxxxxxxxxxxxxx...........","..x.......xxxxxxxxxx..............","..................................","..................................","..................................","..................................","..................................",".................................."],["..................................","..................................","..................................","..................................","..................................","..................................",".............................xx...","............................xxxxxx","...........................xx.xx..","..x.......xxxxxxxxxx.....xxx.xx...","...xxxxxxxxxxxxxxxxxxxx.xxx.......","....xxxxxxxxxxxxxxxxxxxx..........","...xxxxxxxxxxxxxxxxxxxx...........","..x.......xxxxxxxxxx..............","...........xxxxxxxx...............","...........xxxxxxx................","...........xxxxxxx................","...........xxxxxx.................","...........xx.xx..................","...........x..x..................."],["..................................","..................................","..................................","..................................","..................................","..................................",".............................xx...","............................xxxxxx","...xxxxxxxxxxx.............xx.xx..","..x...xxxxxxxxxxxxxx.....xxx.xx...","..xxxxxxxxxxxxxxxxxxxxx.xxx.......","....xxxxxxxxxxxxxxxxxxxx..........","...xxxxxxxxxxxxxxxxxxxx...........","..x.......xxxxxxxxxx..............","..................................","..................................","..................................","..................................","..................................",".................................."]],"bug":[["..................................","..................................","..................................","..................................","..................................","..................................","..........xx.xx.xxx..........xx...",".........xxxxxx.xxxxx.......xx....","........xxx.xxx.xx.xxx.....x......",".......xxxxxxxx.xxxxxxx....x......","......xxxxxxxxx.xxxxxxx.xxx.......","......xxx.xxxxx.x.xx.xx.xxxx......","......xxxxxxx.x.xxxxxxx.xxxx......","......xxxxxxxxx.xxxxxxx.xxx.......",".........x....x....x..............","........xx....xx..xx..............","........x......x..x...............",".......x........xx................","..................................",".................................."],["..................................","..................................","..................................","..................................","..................................","..................................","..........xx.xx.xxx...............",".........xxxxxx.xxxxx........xx...","........xxx.xxx.xx.xxx......xx....",".......xxxxxxxx.xxxxxxx....x......","......xxxxxxxxx.xxxxxxx.xxx.......","......xxx.xxxxx.x.xx.xx.xxxx......","......xxxxxxx.x.xxxxxxx.xxxx......","......xxxxxxxxx.xxxxxxx.xxx.......",".........x....x....x..............",".........xx..xx....xx.............","..........x..x......x.............","...........xx........x............","..................................",".................................."],["..................................","..................................","..................................","..................................","..................................","..................................","..........xx.xx.xxx..........xx...",".........xxxxxx.xxxxx.......xx....","........xxx.xxx.xx.xxx.....x......",".......xxxxxxxx.xxxxxxx....x......","......xxxxxxxxx.xxxxxxx.xxx.......","......xxx.xxxxx.x.xx.xx.xxxx......","......xxxxxxx.x.xxxxxxx.xxxx......","......xxxxxxxxx.xxxxxxx.xxx.......",".........x....x....x..............","........xx....xx..xx..............","........x......x..x...............",".......x........xx................","..................................",".................................."],["..................................","..................................","..................................","..................................","..................................","..................................","..........xx.xx.xxx...............",".........xxxxxx.xxxxx.............","........xxx.xxx.xx.xxx.......xxx..",".......xxxxxxxx.xxxxxxx....xx.....","......xxxxxxxxx.xxxxxxx.xxx.......","......xxx.xxxxx.x.xx.xx.xxxx......","......xxxxxxx.x.xxxxxxx.xxxx......","......xxxxxxxxx.xxxxxxx.xxx.......",".........x....x....x..............",".........xx..xx....xx.............","..........x..x......x.............","...........xx........x............","..................................",".................................."]]};const draw=L=>{let d='';L.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='x')d+=`<circle cx="${x*10+5}" cy="${y*10+5}" r="3.6"/>`}));return`<svg viewBox="0 0 ${L[0].length*10} ${L.length*10}" fill="currentColor">${d}</svg>`};const SET={bunny:F.map(draw),horse:A.horse.map(draw),goose:A.goose.map(draw),bug:A.bug.map(draw)};const kind=h=>h.closest('.s-summer')?'bug':h.closest('.s-fall,.interlude.tri')?'horse':h.closest('.s-winter,.interlude.cold')?'goose':'bunny';
 const hs=[...document.querySelectorAll('.hare')];hs.forEach(h=>{h._fr=SET[kind(h)];h.dataset.k=kind(h);h.parentElement.dataset.k=h.dataset.k;h.innerHTML=h._fr[0];h.dataset.f=0});
 const run=()=>{for(const h of hs){const r=h.parentElement.getBoundingClientRect();const cl=Math.min(1,Math.max(0,1-(r.top+r.height)/(innerHeight+r.height)));
  h.style.setProperty('--hx',(cl*(innerWidth+240)-160)+'px');const fi=Math.floor(cl*28)%4;if(+h.dataset.f!==fi){h.dataset.f=fi;h.innerHTML=h._fr[fi]}}};
 addEventListener('scroll',run,{passive:true});run();
})();

// round 4: footage plays only while it is on screen
(()=>{const vs=[...document.querySelectorAll('video.bg,video.bg-in')];if(!vs.length)return;
 if(matchMedia('(max-width:860px)').matches)vs.forEach(v=>{if(v.dataset.srcM){v.poster=v.dataset.posterM;v.src=v.dataset.srcM}});
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!still)e.target.play().catch(()=>{});else e.target.pause()}),{threshold:.2});
 vs.forEach(v=>o.observe(v));})();

// about: the mixtape. pick a CD, get a few photos that go with the song
(()=>{const m=document.getElementById('mix');if(!m||!window.MIX)return;
 const D=window.MIX,discs=[...m.querySelectorAll('.disc')],img=m.querySelector('.shot img'),dots=m.querySelector('.dots'),
  h=m.querySelector('.liner h3'),by=m.querySelector('.by'),ln=m.querySelector('.line'),path=m.querySelector('.cord path'),svg=m.querySelector('.cord'),shot=m.querySelector('.shot');
 let cur=0,k=0,au=null;const pp=m.querySelector('.pp'),bar=m.querySelector('.bar i'),aus=D.map(t=>t.m?Object.assign(new Audio(),{preload:'none',src:t.m}):null);
 const ui=()=>{const on=au&&!au.paused;pp.textContent=on?'❚❚ Pause':'▶ Play';discs.forEach((d,j)=>d.classList.toggle('playing',on&&j===cur))};
 aus.forEach(a=>{if(!a)return;a.addEventListener('timeupdate',()=>{if(a===au)bar.style.width=(a.currentTime/(a.duration||30)*100)+'%'});a.addEventListener('ended',()=>{a.currentTime=0;bar.style.width='0';ui()});a.addEventListener('play',ui);a.addEventListener('pause',ui)});
 const play=()=>{if(!au)return;au.play().catch(()=>{});};const stop=()=>{if(au){au.pause();au.currentTime=0}bar.style.width='0'};
 const show=()=>{const p=D[cur].p[k];img.classList.remove('in');void img.offsetWidth;img.src=p.s;img.alt=p.alt;img.classList.add('in');
  [...dots.children].forEach((d,j)=>d.classList.toggle('on',j===k))};
 const cord=()=>{const d=discs[cur],r=m.getBoundingClientRect(),a=d.querySelector('.t').getBoundingClientRect(),b=shot.getBoundingClientRect();
  svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
  const x1=a.left+a.width/2-r.left,y1=a.bottom-r.top+8,x2=b.left+b.width*.72-r.left,y2=b.top-r.top+2,dy=Math.max(30,(y2-y1)*.6);
  path.setAttribute('d',`M${x1},${y1} C${x1},${y1+dy} ${x2},${y2-dy} ${x2},${y2}`);
  const L=path.getTotalLength();path.style.strokeDasharray=L;path.style.transition='none';path.style.strokeDashoffset=L;void path.getBoundingClientRect();
  path.style.transition='stroke-dashoffset .8s cubic-bezier(.3,.7,.2,1)';path.style.strokeDashoffset=0};
 const pick=(i,go)=>{if(i===cur&&au&&go){au.paused?play():au.pause();return}stop();cur=i;k=0;au=aus[i];const t=D[i];m.style.setProperty('--a',t.c);
  discs.forEach((d,j)=>{d.setAttribute('aria-selected',j===i);d.classList.toggle('on',j===i)});
  h.textContent=t.t;by.textContent=t.a;ln.textContent=t.l;const lk=m.querySelector('.listen');if(lk){lk.href=t.u||'#';lk.hidden=!t.u}
  dots.innerHTML=t.p.map((_,j)=>`<button aria-label="Photo ${j+1} of ${t.p.length}"></button>`).join('');
  [...dots.children].forEach((b,j)=>b.onclick=()=>{k=j;show()});
  t.p.forEach(p=>{const im=new Image();im.src=p.s});show();requestAnimationFrame(cord);ui();if(go)play()};
 discs.forEach((d,i)=>d.addEventListener('click',()=>pick(i,true)));
 pp.addEventListener('click',()=>{if(!au)return;au.paused?play():au.pause()});
 const step=n=>{const L=D[cur].p.length;k=(k+n+L)%L;show()};
 m.querySelector('.prev').onclick=()=>step(-1);m.querySelector('.next').onclick=()=>step(1);
 img.addEventListener('click',()=>step(1));
 m.querySelector('.discs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const i=(cur+(e.key==='ArrowRight'?1:-1)+D.length)%D.length;pick(i,true);discs[i].focus()}});
 addEventListener('resize',()=>requestAnimationFrame(cord));m.querySelector('.discs').addEventListener('scroll',()=>requestAnimationFrame(cord),{passive:true});
 new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting&&au&&!au.paused)au.pause()}),{threshold:0}).observe(m);
 pick(0);
})();
