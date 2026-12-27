// each project lives in its own keepsake box; the key button lifts the lid and the story rises out
(()=>{
const key='<svg viewBox="0 0 32 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M14 8h16M24 8v5M29 8v4"/></svg>';
const boxes=new Map();
document.querySelectorAll('.work .project').forEach(card=>{
  const demo=card.querySelector('.demo'),info=card.querySelector('.project-info');
  const name=info.querySelector('h3').innerHTML.replace(/<br>/g,' ');
  const lid=document.createElement('div');lid.className='lid';lid.setAttribute('aria-hidden','true');
  const rise=document.createElement('div');rise.className='rise';rise.id=card.id+'-story';rise.hidden=true;
  rise.setAttribute('role','region');rise.setAttribute('aria-label',name);
  const close=document.createElement('button');close.className='rise-close';close.textContent='Close';
  const [meta,title,text,link]=info.children;
  rise.append(close,meta,title,text,demo,link);
  [...rise.children].forEach((el,i)=>el.style.setProperty('--i',i));
  const base=document.createElement('div');base.className='base';
  base.innerHTML=`<b>${name}</b><button class="clasp" aria-expanded="false" aria-controls="${rise.id}">${key}<span>Open the box</span></button><small>Illustrative demo, not the real system</small>`;
  info.remove();card.append(lid,rise,base);
  const btn=base.querySelector('.clasp');
  const set=open=>{
    card.classList.toggle('open',open);rise.hidden=!open;btn.setAttribute('aria-expanded',String(open));
    btn.querySelector('span').textContent=open?'Close the box':'Open the box';
    card.querySelectorAll('.mote').forEach(m=>m.remove());
    if(open)for(let i=0;i<16;i++){
      const m=document.createElement('span');m.className='mote';m.textContent=i%3?'✦':'·';m.setAttribute('aria-hidden','true');
      m.style.cssText=`left:${10+Math.random()*80}%;bottom:100px;font-size:${10+Math.random()*16}px;--x:${(Math.random()-.5)*120}px;animation-delay:${Math.random()*.7}s`;
      m.addEventListener('animationend',()=>m.remove());card.append(m);
    }
  };
  btn.addEventListener('click',()=>set(rise.hidden));
  close.addEventListener('click',()=>{set(false);btn.focus()});
  card.addEventListener('keydown',e=>{if(e.key==='Escape'&&!rise.hidden){set(false);btn.focus()}});
  boxes.set('#'+card.id,set);
});
// "Try the little demo" links from the lily pads open the matching box
document.getElementById('panel').addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go)boxes.get(go.getAttribute('href'))?.(true)},true);
})();
