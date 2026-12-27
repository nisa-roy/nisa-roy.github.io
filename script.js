const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('.nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰'});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu.textContent='☰'}));
const detail=document.querySelector('.orbit-detail');
document.querySelectorAll('.orbit-node').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.orbit-node').forEach(n=>n.classList.remove('active'));btn.classList.add('active');detail.textContent=btn.dataset.detail}));
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=document.querySelector(a.getAttribute('href'));if(target){e.preventDefault();target.scrollIntoView({behavior:reduced?'auto':'smooth'})}}));

// Rose petals that spill from the cursor
(()=>{
  const canvas=document.getElementById('petals');
  if(!canvas||reduced) return;
  const ctx=canvas.getContext('2d');
  const colours=[['#ffd9e2','#e8889f'],['#f7b6c6','#c9536f'],['#fff0ee','#f0a8b8'],['#e98aa0','#a93a5a'],['#f6cfe4','#c886b4']];
  let petals=[],w=0,h=0,last=null,running=false,then=0;
  const size=()=>{const d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)};
  addEventListener('resize',size);size();
  const spawn=(x,y,vx=0,vy=0)=>{
    if(petals.length>160) petals.shift();
    petals.push({x:x+(Math.random()-.5)*12,y:y+(Math.random()-.5)*8,vx:vx*.08+(Math.random()-.5)*1.1,vy:vy*.04+Math.random()*.5,
      s:6+Math.random()*8,a:Math.random()*6.28,va:(Math.random()-.5)*.07,f:Math.random()*6.28,vf:.04+Math.random()*.07,
      life:0,max:110+Math.random()*90,c:colours[Math.random()*colours.length|0]});
    if(!running){running=true;then=performance.now();requestAnimationFrame(tick)}
  };
  const draw=p=>{
    const s=p.s;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.scale(Math.cos(p.f)*.65+.35*Math.sign(Math.cos(p.f)||1),1);
    ctx.globalAlpha=Math.min(1,p.life/8,(p.max-p.life)/45);
    const g=ctx.createLinearGradient(0,-s,0,s);g.addColorStop(0,p.c[0]);g.addColorStop(1,p.c[1]);
    ctx.fillStyle=g;ctx.beginPath();
    ctx.moveTo(0,s);
    ctx.bezierCurveTo(-s*1.25,s*.35,-s*.95,-s*.95,-s*.18,-s*.78);
    ctx.quadraticCurveTo(0,-s*.55,s*.18,-s*.78);
    ctx.bezierCurveTo(s*.95,-s*.95,s*1.25,s*.35,0,s);
    ctx.fill();ctx.restore();
  };
  function tick(now){
    const k=Math.min(3,(now-then)/16.7);then=now;
    ctx.clearRect(0,0,w,h);
    petals=petals.filter(p=>(p.life+=k)<p.max&&p.y<h+20);
    for(const p of petals){
      p.vy=Math.min(1.7,p.vy+.028*k);p.vx*=Math.pow(.97,k);p.f+=p.vf*k;p.a+=p.va*k;
      p.x+=(p.vx+Math.sin(p.f*.6)*.7)*k;p.y+=p.vy*k;draw(p);
    }
    if(petals.length) requestAnimationFrame(tick); else running=false;
  }
  let pointer=null,travel=0;
  addEventListener('pointermove',e=>{
    const x=e.clientX,y=e.clientY;
    if(last){const dx=x-last.x,dy=y-last.y;travel+=Math.hypot(dx,dy);if(travel>22){travel=0;spawn(x,y,dx,dy)}}
    last={x,y};if(e.pointerType==='mouse') pointer=last;
  },{passive:true});
  addEventListener('pointerdown',e=>{for(let i=0;i<9;i++) spawn(e.clientX,e.clientY,(Math.random()-.5)*70,-Math.random()*60)},{passive:true});
  addEventListener('pointerup',()=>last=null);
  document.addEventListener('mouseleave',()=>{pointer=last=null});
  // a few petals keep falling while the cursor rests
  setInterval(()=>{if(pointer&&!document.hidden) spawn(pointer.x,pointer.y+10)},320);
})();
