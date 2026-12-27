// Exploration panels, typewriter, sound and hidden surprises
(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

const paths={
 cloud:{title:'Cloud & DevOps',intro:'Google Cloud, infrastructure as code, repeatable environments and automation.',projects:[
  {name:'GCP Terraform starter template',id:'terraform',Problem:'New Google Cloud projects needed a consistent, reviewed baseline.','What it is':'A reusable infrastructure-as-code starting point.',Tools:'Google Cloud, Terraform'},
  {name:'Self-service GCP project requests',id:'requests',Problem:'Inconsistent submissions caused avoidable back-and-forth.','My contribution':'Redesigned request intake and validation.',Tools:'n8n, Asana'}]},
 cyber:{title:'Cybersecurity',intro:'Identity, access management, security processes and thoughtful risk reduction.',projects:[
  {name:'Secrets rotation reminder workflow',id:'secrets',Goal:'Track ownership and rotation dates without exposing secret values to the automation.','What it is':'A read-only reminder design.',Tools:'n8n, Asana'},
  {name:'Access requests and provisioning',id:'access','My contribution':'Explored SaaS provisioning options through Okta.',Patterns:'SCIM, JIT and group-based access',Tools:'Okta, IAM'}]},
 ai:{title:'AI engineering',intro:'AI agents, specialist workflows, knowledge systems and practical automation.',projects:[
  {name:'IT Productivity Assistant',id:'assistant',Problem:'Grounded in real team pain points around help desk triage and Okta app integration.','My contribution':'Designed a main agent with specialist workflows.',Tools:'Claude Code, sub-agents'}]},
 design:{title:'Product & design',intro:'Digital experiences, interface design, product thinking and independent projects.',projects:[
  {name:'Veridian Studio',id:'veridian','What it is':'An independent concept exploring an editorial wardrobe experience, visual identity and interactive product presentation.',Areas:'Frontend, product, UI/UX',link:['https://nisa-roy.github.io/veridian-studio/','Visit Veridian Studio']}]},
 data:{title:'Data & analytics',intro:'Working with spreadsheets, structured information and visual explanations of data.',projects:[
  {name:'Tracking progress as a tutor','What it is':'I use structured spreadsheets and individual study plans to track each student\'s progress.',Tools:'Spreadsheets'}]},
 code:{title:'Programming',intro:'Building applications, programming fundamentals and solving problems with code.',puzzle:true,projects:[
  {name:'Web systems',Areas:'A university web development project.',link:['https://nisa-roy.github.io/web-systems-assignment/','Open the project']}]}
};

const panel=$('#panel'),body=panel.querySelector('.body'),canvas=panel.querySelector('.motif'),ctx=canvas.getContext('2d');
let theme=null,frame=0;

// each path has its own little world at the top of its panel
const rnd=i=>{const v=Math.sin(i*91.7+3.1)*43758.5;return v-Math.floor(v)};
const dot=(x,y,r,c,glow=18)=>{ctx.shadowColor=c;ctx.shadowBlur=glow;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.shadowBlur=0};
const line=(pts,c,wd=2)=>{ctx.strokeStyle=c;ctx.lineWidth=wd;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()};
const skies={ai:['#2c2450','#6d4f7e'],cyber:['#171d2c','#3b4652'],cloud:['#9cbdd6','#f3e3da'],design:['#efe6d2','#e6d8bd'],data:['#0d1534','#2b3766'],code:['#56705f','#a9b89a']};
const motifs={
 ai(t){for(let i=0;i<26;i++){const x=rnd(i)*1200,y=150+Math.sin(t*.7+i)*40+(rnd(i+50)-.5)*200;dot(x,y,3+rnd(i+9)*9,['#ffd6f0','#b9e8ff','#ffe9a8'][i%3],30)}
   ctx.strokeStyle='#ffe9a8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(545,110);ctx.lineTo(575,110);ctx.lineTo(575,160);ctx.bezierCurveTo(680,270,520,270,545,160);ctx.lineTo(545,110);ctx.moveTo(575,110);ctx.stroke();
   for(let i=0;i<9;i++)dot(548+rnd(i)*40,230-((t*30+i*23)%110),3+i%3,'#ffb6e0')},
 cyber(t){for(let r=0;r<3;r++){const R=60+r*38;ctx.strokeStyle='#9fd8c8';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(600,150,R,0,7);ctx.stroke();
     ctx.save();ctx.translate(600,150);ctx.rotate(t*.12*(r%2?-1:1));ctx.fillStyle='#e6d29a';ctx.shadowColor='#e6d29a';ctx.shadowBlur=12;ctx.font='22px serif';ctx.textAlign='center';
     const set='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗ',n=10+r*5;for(let i=0;i<n;i++){ctx.rotate(6.283/n);ctx.fillText(set[(i+r*3)%set.length],0,-R+24)}ctx.restore()}
   for(let i=0;i<34;i++){const x=(i<17?30:850)+(i%17)*19,h=70+rnd(i)*130;ctx.fillStyle=['#5a4a56','#4d5c52','#6b5a44'][i%3];ctx.fillRect(x,290-h,15,h);ctx.fillStyle='#d9bd7c';ctx.fillRect(x,300-h,15,3)}},
 cloud(t){const isl=[[190,190],[470,120],[740,200],[1010,130]].map(([x,y],i)=>[x,y+Math.sin(t+i*1.7)*10]);
   for(let i=0;i<3;i++){const a=isl[i],b=isl[i+1];line([a,b],'#fff',3);const k=(t*.35+i*.3)%1;dot(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,6,'#ffd76a')}
   isl.forEach(([x,y])=>{ctx.fillStyle='#8a7268';ctx.beginPath();ctx.moveTo(x-80,y);ctx.lineTo(x+80,y);ctx.lineTo(x+10,y+75);ctx.fill();ctx.fillStyle='#7f9a6c';ctx.beginPath();ctx.ellipse(x,y,82,16,0,0,7);ctx.fill();
     for(const [dx,h] of [[-28,42],[0,66],[28,48]]){ctx.fillStyle='#eadfce';ctx.fillRect(x+dx-11,y-h,22,h);ctx.fillStyle='#a9657a';ctx.beginPath();ctx.moveTo(x+dx-15,y-h);ctx.lineTo(x+dx,y-h-30);ctx.lineTo(x+dx+15,y-h);ctx.fill()}})},
 design(t){for(let x=0;x<1200;x+=30)line([[x,0],[x,300]],'#c9b99455',1);for(let y=0;y<300;y+=30)line([[0,y],[1200,y]],'#c9b99455',1);
   ctx.setLineDash([2400]);ctx.lineDashOffset=still?0:2400*Math.max(0,1-(t%8)/3);
   line([[240,60],[560,60],[560,250],[240,250],[240,60],[240,100],[560,100]],'#57684c',4);line([[270,130],[390,130],[390,220],[270,220],[270,130],[390,220]],'#57684c',3);line([[420,140],[530,140],[530,170],[420,170],[420,200],[500,200]],'#9d4d63',3);
   line([[700,230],[730,160],[890,40],[935,85],[775,205],[700,230],[760,185],[905,62]],'#b08d4a',5);ctx.setLineDash([])},
 data(t){const p=Array.from({length:12},(_,i)=>[70+i*96,230-i*12-rnd(i)*70]);line(p,'#ffe9a877',2);p.forEach(([x,y],i)=>{ctx.fillStyle='#8ea6e833';ctx.fillRect(x-14,y,28,300-y);dot(x,y,5+2*Math.sin(t*2+i),'#ffe9a8')});for(let i=0;i<60;i++)dot(rnd(i)*1200,rnd(i+80)*300,1.4,'#fff',4)},
 code(t){const words=['if','for','{ }','()','return','=>','let','[ ]','+ 1'];words.forEach((w,i)=>{const x=60+i*124,y=150+Math.sin(t*1.3+i*.8)*45;ctx.fillStyle=['#f3eee2','#e6b7c0','#d9bd7c'][i%3];ctx.shadowColor='#0005';ctx.shadowBlur=14;ctx.fillRect(x,y,104,56);ctx.shadowBlur=0;ctx.fillStyle='#35382f';ctx.font='bold 24px monospace';ctx.textAlign='center';ctx.fillText(w,x+52,y+36)})}
};
function animate(now){
  if(!panel.open||!theme)return;
  const g=ctx.createLinearGradient(0,0,0,300);g.addColorStop(0,skies[theme][0]);g.addColorStop(1,skies[theme][1]);ctx.fillStyle=g;ctx.fillRect(0,0,1200,300);
  motifs[theme](still?3:now/1000);
  if(!still)frame=requestAnimationFrame(animate);
}
const show=(html,key)=>{
  body.innerHTML=html;theme=key;canvas.hidden=!key;cancelAnimationFrame(frame);
  if(!panel.open)panel.showModal();panel.scrollTop=0;frame=requestAnimationFrame(animate);
};
const openPath=key=>{
  const p=paths[key];
  show(`<h2 id="panel-title">${p.title}</h2><p>${p.intro}</p>`+p.projects.map(x=>`<h3>${x.name}</h3><dl>`+
    Object.entries(x).filter(([k])=>!['name','id','link'].includes(k)).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>'+
    (x.id?`<a href="#p-${x.id}" data-go>Try the little demo</a>`:'')+(x.link?`<a href="${x.link[0]}" target="_blank" rel="noreferrer">${x.link[1]}</a>`:'')).join('')+
    (p.puzzle?'<div class="puzzle"><h3>A small challenge</h3><p>Press the lines in the right order to add up the numbers in a list.</p><div class="blocks"><button data-n="3">return total</button><button data-n="1">for n in numbers:</button><button data-n="0">total = 0</button><button data-n="2">total = total + n</button></div><p class="result" aria-live="polite"></p></div>':''),key);
  let step=0;
  body.querySelectorAll('.blocks button').forEach(b=>b.addEventListener('click',()=>{
    const out=body.querySelector('.result');
    if(+b.dataset.n===step){b.disabled=true;b.style.order=step++;out.textContent=step===4?'Solved. The bridge holds.':'Good, what comes next?'}
    else out.textContent='Not that one yet. Think about what has to exist first.';
  }));
};
$$('.pad').forEach(b=>b.addEventListener('click',e=>{openPath(b.dataset.path);if(e.detail)b.blur()}));
$('.book').addEventListener('click',()=>show($('#story').innerHTML,null));
panel.querySelector('.close').addEventListener('click',()=>panel.close());
panel.addEventListener('click',e=>{
  if(e.target===panel)panel.close();
  const go=e.target.closest('[data-go]');
  if(go){e.preventDefault();panel.close();setTimeout(()=>$(go.getAttribute('href')).scrollIntoView({behavior:still?'auto':'smooth',block:'center'}),60)}
});

// skills constellation
$$('.star').forEach(s=>['click','mouseenter','focus'].forEach(ev=>s.addEventListener(ev,()=>{
  $$('.star').forEach(o=>o.classList.toggle('on',o===s));$('.where').textContent=s.textContent+': '+s.dataset.where;
})));

// typewriter under the heading
const lines=['I build cloud automation that others can repeat.','I make access easier to reason about.','I design AI helpers for real team problems.','I explain complex ideas clearly.'];
const out=$('#type');
if(still)out.textContent=lines[0];
else{let i=0,n=0,dir=1;const tick=()=>{n+=dir;out.textContent=lines[i].slice(0,n);let wait=dir>0?48:22;
  if(n===lines[i].length){dir=-1;wait=2200}else if(n===0){dir=1;i=(i+1)%lines.length;wait=350}setTimeout(tick,wait)};setTimeout(tick,500)}

// hidden surprises
const whisper=$('.whisper');let timer;
const say=t=>{whisper.textContent=t;whisper.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>whisper.classList.remove('show'),5000)};
$('#window-egg').addEventListener('click',()=>say('Someone is still up in the tower, debugging. Fun fact: I won two debating grand finals.'));
$('.egg-rose').addEventListener('click',()=>say('You found a rose. Fun fact: I tutor students from Kindergarten to Year 12.'));

// optional water sounds, made in the browser; only ever starts on a click
let audio,gain,drops;
$('#sound').addEventListener('click',async e=>{
  const on=e.currentTarget.getAttribute('aria-pressed')!=='true';
  e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Sound on':'Sound off';
  if(!audio){
    audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
    const buf=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),d=buf.getChannelData(0);let last=0;
    for(let i=0;i<d.length;i++){last=(last+.025*(Math.random()*2-1))/1.025;d[i]=last*3}
    const src=audio.createBufferSource(),lp=audio.createBiquadFilter(),lfo=audio.createOscillator(),depth=audio.createGain();
    src.buffer=buf;src.loop=true;lp.type='lowpass';lp.frequency.value=650;lfo.frequency.value=.13;depth.gain.value=220;
    lfo.connect(depth).connect(lp.frequency);src.connect(lp).connect(gain);src.start();lfo.start();
  }
  await audio.resume();gain.gain.setTargetAtTime(on?.35:0,audio.currentTime,.4);
  clearInterval(drops);
  if(on)drops=setInterval(()=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime,f=500+Math.random()*700;
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.09);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.16);
    o.connect(g).connect(gain);o.start(t);o.stop(t+.18)},1700);
});
})();
