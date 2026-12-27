document.documentElement.classList.add('js-ready');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('.nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰'});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu.textContent='☰'}));
const detail=document.querySelector('.orbit-detail');
document.querySelectorAll('.orbit-node').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.orbit-node').forEach(n=>n.classList.remove('active'));btn.classList.add('active');detail.innerHTML=btn.dataset.detail+' <span>✧</span>'}));
if(!reduced && window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-copy',{y:35,opacity:0,duration:1.1,ease:'power3.out',delay:.15});
  gsap.utils.toArray('.section-kicker,.section-heading,.intro-grid,.project,.about-copy,.about-art,.timeline article,.lab-card,.contact-content').forEach((el,i)=>gsap.from(el,{y:28,opacity:0,duration:.8,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
  const bird=document.querySelector('.guide-bird');
  gsap.to(bird,{keyframes:[
    {x:window.innerWidth*.55,y:window.innerHeight*.55,rotation:12},
    {x:window.innerWidth*.18,y:window.innerHeight*1.45,rotation:-12},
    {x:window.innerWidth*.68,y:window.innerHeight*2.45,rotation:10},
    {x:window.innerWidth*.12,y:window.innerHeight*3.4,rotation:-8},
    {x:window.innerWidth*.62,y:window.innerHeight*4.4,rotation:12}
  ],ease:'none',scrollTrigger:{trigger:'main',start:'top top',end:'bottom bottom',scrub:1}});
  gsap.to('.cloud-back',{x:'12vw',y:'-3vh',ease:'none',scrollTrigger:{trigger:'main',start:'top top',end:'bottom bottom',scrub:2}});
  gsap.to('.cloud-mid',{x:'-10vw',y:'5vh',ease:'none',scrollTrigger:{trigger:'main',start:'top top',end:'bottom bottom',scrub:2}});
}else{document.documentElement.classList.remove('js-ready')}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=document.querySelector(a.getAttribute('href'));if(target){e.preventDefault();target.scrollIntoView({behavior:reduced?'auto':'smooth'})}}));
