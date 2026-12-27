const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=s=>[...document.querySelectorAll(s)];
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(o));menu.textContent=o?'Close':'Menu'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'}));

// lily pads turn over
$$('.pad').forEach(p=>p.addEventListener('click',()=>p.setAttribute('aria-pressed',p.getAttribute('aria-pressed')!=='true')));

// project demos
const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
const lines={0:['Creating the project','Setting IAM roles','Laying out the network','Enabling APIs. Baseline ready.'],
  1:['Request received','Checking the details','Project created from a clean request.'],
  2:['User found','Added to the group','The group grants the app.']};
$$('.demo').forEach((d,i)=>{
  const btn=d.querySelector('.run'),say=d.querySelector('.say'),chips=[...d.querySelectorAll('.chip')];let n=0,busy=false;
  btn.addEventListener('click',async()=>{
    if(busy)return;busy=true;chips.forEach(c=>c.classList.remove('on'));
    const kind=d.dataset.demo;
    if(kind==='seq')for(let k=0;k<chips.length;k++){chips[k].classList.add('on');say.textContent=lines[i][k];await wait(650)}
    if(kind==='route'){const okta=n++%2;say.textContent=okta?'Ticket: an app integration will not sign in.':'Ticket: a laptop needs setting up.';chips[0].classList.add('on');await wait(800);chips[okta?2:1].classList.add('on');say.textContent+=okta?' Routed to Okta support.':' Routed to the help desk.'}
    if(kind==='secret'){d.classList.add('checked');say.textContent='Reminder sent to the owner. The secret itself stays untouched.'}
    if(kind==='wardrobe'){d.dataset.look=(++n)%3;say.textContent=['Sage and cream','Rose and plum','Ink and gold'][n%3]}
    busy=false;
  });
});

// about tabs
const tabs=$$('.tabs button'),panels=$$('.panel');
tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(o=>o.setAttribute('aria-selected',o===t));panels.forEach((p,i)=>p.hidden=i!==+t.dataset.tab)}));

// timeline roses light up as you reach them
const stops=$$('.timeline article'),line=document.querySelector('.timeline');
const walkPath=()=>{
  const mid=innerHeight*.62;let now=null;
  stops.forEach(a=>{const passed=a.getBoundingClientRect().top<mid;a.classList.toggle('passed',passed);if(passed)now=a});
  stops.forEach(a=>a.classList.toggle('lit',a===now));
  const r=line.getBoundingClientRect();
  line.style.setProperty('--walked',Math.max(0,Math.min(1,(mid-r.top)/r.height)));
};
addEventListener('scroll',walkPath,{passive:true});addEventListener('resize',walkPath);walkPath();

document.getElementById('copy').addEventListener('click',async()=>{
  const out=document.getElementById('copied');
  try{await navigator.clipboard.writeText('nisakharrl@gmail.com');out.textContent='Copied nisakharrl@gmail.com'}
  catch{out.textContent='Select to copy: nisakharrl@gmail.com'}
});

// Rose petals that spill from the cursor
(()=>{
  const canvas=document.getElementById('trail');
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
      life:0,max:110+Math.random()*90,c:colours[Math.random()*colours.length|0],star:document.body.classList.contains('is-night')});
    if(!running){running=true;then=performance.now();requestAnimationFrame(tick)}
  };
  const draw=p=>{
    const s=p.s;
    if(p.star){
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a*.4);
      ctx.globalAlpha=Math.max(0,Math.min(1,p.life/8,(p.max-p.life)/45))*(.65+.35*Math.sin(p.f*3));
      ctx.shadowColor='#ffe9a8';ctx.shadowBlur=12;ctx.fillStyle=p.s>11?'#fff':'#ffe9a8';ctx.beginPath();
      for(let i=0;i<10;i++){const r=i%2?s*.3:s*.8,t=i*Math.PI/5;ctx.lineTo(Math.sin(t)*r,-Math.cos(t)*r)}
      ctx.closePath();ctx.fill();ctx.restore();return;
    }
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
