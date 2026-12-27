// Nisa's story as a book with turning pages
(()=>{
const dlg=document.getElementById('storybook'),book=dlg.querySelector('.sb-book'),
  left=book.querySelector('.sb-left'),right=book.querySelector('.sb-right'),
  prev=dlg.querySelector('.sb-prev'),next=dlg.querySelector('.sb-next'),count=dlg.querySelector('.sb-count');
const pages=[...document.getElementById('story').content.querySelectorAll('section')].map(s=>s.innerHTML);
const small=matchMedia('(max-width:700px)'),still=matchMedia('(prefers-reduced-motion: reduce)');
let at=0,busy=false;
const step=()=>small.matches?1:2;
const draw=()=>{
  if(small.matches)right.innerHTML=pages[at];
  else{at-=at%2;left.innerHTML=pages[at];right.innerHTML=pages[at+1]||''}
  prev.disabled=at===0;next.disabled=at+step()>=pages.length;
  count.textContent=small.matches?`Page ${at+1} of ${pages.length}`:`Pages ${at+1} and ${at+2} of ${pages.length}`;
};
const face=(html,side)=>{const f=document.createElement('div');f.className=`sb-page sb-face ${side}`;f.innerHTML=html;f.style.display='block';return f};
const turn=dir=>{
  const to=at+dir*step();
  if(busy||to<0||to>=pages.length)return;
  if(still.matches){at=to;draw();return}
  busy=true;
  const leaf=document.createElement('div');leaf.className='sb-leaf';leaf.setAttribute('aria-hidden','true');
  let frames;
  if(small.matches){
    leaf.style.left='10px';leaf.style.transformOrigin='left center';
    leaf.append(face(pages[dir>0?at:to],'right'));
    if(dir>0)right.innerHTML=pages[to];
    frames=['rotateY(0deg)','rotateY(-105deg)'];if(dir<0)frames.reverse();
  }else{
    leaf.style[dir>0?'right':'left']='10px';
    leaf.style.transformOrigin=dir>0?'left center':'right center';
    leaf.append(face(pages[dir>0?at+1:at],dir>0?'right':'left'),face(pages[dir>0?to:to+1],dir>0?'left':'right'));
    if(dir>0)right.innerHTML=pages[to+1];else left.innerHTML=pages[to];
    frames=['rotateY(0deg)',`rotateY(${-180*dir}deg)`];
  }
  book.append(leaf);
  leaf.animate(frames.map(transform=>({transform})),{duration:750,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'})
    .finished.finally(()=>{at=to;draw();leaf.remove();busy=false});
};
document.querySelector('.book').addEventListener('click',()=>{at=0;draw();dlg.showModal()});
dlg.querySelector('.sb-close').addEventListener('click',()=>dlg.close());
prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)});
// tap a page or swipe to turn
let x0=null;
book.addEventListener('pointerdown',e=>x0=e.clientX);
book.addEventListener('pointerup',e=>{
  if(x0===null||e.target.closest('a'))return;const dx=e.clientX-x0;x0=null;
  if(Math.abs(dx)>40)turn(dx<0?1:-1);
  else{const r=book.getBoundingClientRect();turn(e.clientX>r.left+r.width*(small.matches?.35:.5)?1:-1)}
});
small.addEventListener('change',()=>{if(dlg.open)draw()});
})();
