// The world behind the page: live pond, a stone bridge that builds as you walk, and the castle it leads to.
(()=>{
const canvas=document.getElementById('world');
const gl=canvas.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
if(!gl){canvas.remove();return}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fs=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define RIP 20
uniform vec2 res;uniform float time,camZ,front,night,prog,W,hor;
uniform vec3 rip[RIP];uniform float gz,opn;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.1;a*=.5;}return v;}
float tower(vec2 p,float x,float w,float h,float r){
 float dx=abs(p.x-x);
 float body=step(dx,w)*step(p.y,h);
 float roof=step(h,p.y)*step(dx,w*1.25*(1.-(p.y-h)/r))*step(p.y,h+r);
 float tip=step(dx,.0016)*step(p.y,h+r+.018)*step(h,p.y);
 return max(max(body,roof),tip)*step(-.02,p.y);}
vec4 castle(vec2 uv){
 float s=mix(.95,1.6,smoothstep(.0,1.,prog));
 vec2 p=(uv-vec2(0.,.012))/s;
 if(abs(p.x)>.2||p.y>.4||p.y<-.02)return vec4(0.);
 float m=tower(p,0.,.022,.15,.13);
 m=max(m,tower(p,-.035,.014,.115,.08));m=max(m,tower(p,.034,.017,.125,.095));
 m=max(m,tower(p,-.072,.017,.08,.07));m=max(m,tower(p,.07,.014,.07,.06));
 m=max(m,tower(p,-.11,.011,.06,.05));m=max(m,tower(p,.112,.012,.085,.055));
 m=max(m,tower(p,.0,.12,.045,.012));m=max(m,tower(p,.143,.008,.048,.04));
 vec3 col=mix(vec3(.55,.52,.55),vec3(.78,.72,.68),clamp(-p.x*5.+.5,0.,1.));
 col*=.93+.12*noise(p*420.);
 vec2 g=p*vec2(170.,95.),c=fract(g)-.5;
 float win=step(abs(c.x),.16)*step(abs(c.y),.27)*step(.55,hash(floor(g)));
 col=mix(col,vec3(.36,.34,.42),win*.7);
 col=mix(col,vec3(.075,.085,.17),night*.9);
 col+=night*win*step(.8,hash(floor(g)+7.))*vec3(1.,.72,.34)*.8;
 return vec4(col,m*(1.-smoothstep(26.,12.,gz-camZ)));}
vec3 sky(vec3 d){
 vec2 uv=d.xy/max(d.z,.05);float y=max(uv.y,0.);
 vec3 day=mix(vec3(.985,.93,.86),vec3(.62,.70,.80),smoothstep(0.,.55,y));
 day+=vec3(.16,.1,.02)*exp(-7.*length(uv-vec2(-.22,.2)));
 float cl=fbm(vec2(uv.x*2.6+time*.006,uv.y*7.));
 day=mix(day,vec3(1.,.965,.945),smoothstep(.45,.75,cl)*.75);
 vec3 ni=mix(vec3(.17,.2,.38),vec3(.015,.022,.075),smoothstep(0.,.5,y));
 if(night>.01){
  ni+=vec3(.09,.07,.16)*smoothstep(.45,.85,fbm(uv*3.3+vec2(3.,time*.003)));
  for(int k=0;k<2;k++){
   float n=k==0?46.:95.;vec2 g=uv*n,id=floor(g);float h=hash(id+float(k)*19.);
   if(h>.9){vec2 o=fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.6;
    float tw=.6+.4*sin(time*(1.+h*3.)+h*40.);
    ni+=vec3(1.,.95,.86)*tw*smoothstep(k==0?.16:.12,0.,length(o));
    if(h>.985)ni+=vec3(.8,.85,1.)*tw*.5*(smoothstep(.03,0.,abs(o.x))*smoothstep(.45,0.,abs(o.y))+smoothstep(.03,0.,abs(o.y))*smoothstep(.45,0.,abs(o.x)));}
  }
  vec2 mp=uv-vec2(min(.3,.34*res.x/res.y),hor>.3?.25:.2);
  float moon=smoothstep(.048,.045,length(mp))*smoothstep(.038,.046,length(mp-vec2(.022,.012)));
  ni+=vec3(1.,.95,.8)*moon+vec3(.35,.38,.55)*exp(-14.*length(mp));
 }
 vec3 col=mix(day,ni,night);
 // far mountains
 float mh=.075+.09*fbm(vec2(uv.x*3.1+4.,1.))-.05*exp(-uv.x*uv.x*18.);
 col=mix(col,mix(vec3(.70,.72,.77),vec3(.09,.11,.22),night),smoothstep(mh+.004,mh,uv.y)*.8);
 vec4 c=castle(uv);col=mix(col,mix(c.rgb,col,.16),c.a);
 // the castle's soft golden glow
 float halo=exp(-length((uv-vec2(0.,.13))*vec2(7.,4.6))*1.3);
 col+=vec3(1.,.78,.42)*halo*(.24+.07*sin(time*1.1))*(1.+night*.5)*(1.-c.a*.55);
 col+=c.a*vec3(.16,.11,.03)*(.6+.4*sin(time*1.1));
 // forest: far band then tall trees at the sides
 float edge=smoothstep(.2,.75,abs(uv.x)/max(res.x/res.y*.62,.35));
 for(int i=0;i<2;i++){
  float fi=float(i);
  float t=.018+.04*fbm(vec2(uv.x*(11.-fi*4.)+fi*9.,2.))+.012*noise(vec2(uv.x*90.,fi))+edge*(.07+.2*fi)*(.5+fbm(vec2(uv.x*6.+fi*5.,4.)));
  float leaf=fbm(uv*vec2(46.,60.)+fi*3.);
  float m=smoothstep(t+.012,t-.012,uv.y+(leaf-.5)*.05);
  vec3 tc=mix(mix(vec3(.66,.72,.66),vec3(.33,.43,.33),fi),mix(vec3(.08,.12,.2),vec3(.025,.05,.09),fi),night);
  tc*=.75+.55*leaf;
  col=mix(col,tc,m*(i==0?.85:edge));
 }
 col=mix(col,mix(vec3(.96,.93,.9),vec3(.2,.24,.42),night),exp(-abs(uv.y-.01)*45.)*.55*(1.-c.a*.5));
 return col;}
vec4 rose(vec2 p,float dens){
 vec4 o=vec4(0.);
 vec2 g=p*11.,id=floor(g),f=fract(g)-.5;
 float n=noise(id*.31);
 if(n<dens)return o;
 float lf=noise(p*34.);
 if(lf>.36)o=vec4(mix(vec3(.17,.27,.18),vec3(.46,.56,.34),noise(p*71.)),1.);
 vec2 j=vec2(hash(id),hash(id+5.))-.5;f-=j*.35;
 float r=length(f),R=.22+.2*hash(id+9.);
 if(hash(id+2.)>.5&&r<R){
  float a=atan(f.y,f.x),sw=sin(r/R*11.+a*2.+hash(id)*6.);
  vec3 c=mix(vec3(.80,.42,.50),vec3(.99,.83,.83),smoothstep(0.,R,r));
  o=vec4(c*(.86+.18*sw),1.);}
 return o;}
// balustrade on the plane x=±W
vec4 rail(vec3 ro,vec3 d,float side,out float t){
 t=1e5;if(d.x*side<=1e-4)return vec4(0.);
 t=(side*W-ro.x)/d.x;
 float y=ro.y+d.y*t,z=ro.z+d.z*t;
 if(y<-.16||y>1.5||z>front-1.2)return vec4(0.);
 float cell=.52,u=fract(z/cell),du=abs(u-.5)*cell,post=abs(fract(z/(cell*6.)+.5)-.5)*cell*6.;
 float stone=0.,sh=1.;
 if(y<.13){stone=1.;sh=y<.0?.62:.86;}
 if(y>.72&&y<.9){stone=1.;sh=y>.84?1.12:(y<.76?.68:.92);}
 if(y>=.13&&y<=.72){
  float a=.19;float open=y<.44?step(du,a):step(length(vec2(du+a,y-.44)),2.*a);
  if(open<.5){stone=1.;sh=.72+.3*smoothstep(a,a+.06,du)-.1*step(du,a+.02);}
 }
 if(post<.14&&y<1.08){stone=1.;sh=.8+.3*smoothstep(.14,0.,post)-.14*step(abs(post-.07),.008)*step(.2,y)*step(y,.9);}
 if(y>=1.08&&y<1.16&&post<.18){stone=1.;sh=1.08;}
 if(y>=1.16&&length(vec2(post,(y-1.23)*1.1))<.085){stone=1.;sh=1.-post*2.+(y-1.2);}
 vec3 col=vec3(.76,.70,.60)*sh*(.78+.4*fbm(vec2(z*7.,y*9.+side*4.)));
 col=mix(col,vec3(.40,.47,.30),smoothstep(.55,.8,fbm(vec2(z*2.3+side*9.,y*3.)))*.6);
 vec4 o=vec4(col,stone);
 float clump=noise(vec2(z*.62+side*13.,side));
 if(clump>.4){
  float lo=1.02-smoothstep(.46,.8,clump)*(.55+.5*noise(vec2(z*3.,side)));
  if(y>lo&&y<1.05+.14*noise(vec2(z*5.,2.))){vec4 r=rose(vec2(z+side*3.,y),.34);o=vec4(mix(o.rgb,r.rgb,r.a),max(o.a,r.a));}
 }
 float built=smoothstep(front-1.2,front-2.6,z);
 o.a*=built;
 return o;}
vec3 stoneTop(vec2 p,float idx,float glow){
 float off=hash(vec2(idx,3.))*.9,bw=1.05;
 float bx=(p.x+off)/bw;vec2 id=vec2(floor(bx),idx);
 float ex=min(fract(bx),1.-fract(bx))*bw,v=fract(p.y/.8),ez=min(v,1.-v)*.8;
 float e=min(ex,ez)+(noise(p*14.)-.5)*.022;
 vec3 c=mix(vec3(.66,.60,.52),vec3(.82,.76,.65),hash(id));
 c*=.72+.56*fbm(p*4.3+id*7.);
 c*=.93+.14*noise(p*38.);
 c=mix(c,vec3(.34,.42,.25),smoothstep(.56,.76,fbm(p*1.7+20.))*(.35+.6*smoothstep(W*.4,W,abs(p.x))));
 c*=mix(.42,1.,smoothstep(.006,.03,e));
 c+=.09*smoothstep(.05,.028,e)*step(.03,e)*step(.5,v);
 c*=1.-.25*smoothstep(W-.3,W,abs(p.x));
 vec2 g=p*5.5,pid=floor(g),f=fract(g)-.5-(vec2(hash(pid),hash(pid+4.))-.5)*.5;
 float a=hash(pid+8.)*6.28;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;
 if(hash(pid+1.)>.93-.12*smoothstep(W*.5,W,abs(p.x))&&length(f*vec2(1.,1.7))<.27)c=mix(vec3(.82,.44,.54),vec3(.98,.8,.82),f.x+.5);
 c+=glow*vec3(1.,.82,.42)*(.25+.9*smoothstep(.07,0.,e));
 return c;}
vec3 light(vec3 c){return mix(c*vec3(1.04,1.,.95),c*vec3(.26,.32,.58),night);}
vec3 ripples(vec2 p,out vec2 grad){
 grad=vec2(0.);float glint=0.;
 for(int i=0;i<RIP;i++){
  float age=time-rip[i].z;
  if(age<0.||age>4.5)continue;
  vec2 q=p-rip[i].xy;float r=length(q)+1e-3,x=r-age*1.25;
  float env=exp(-x*x*5.)*exp(-age*.75)/(1.+r*.25);
  grad+=q/r*cos(x*15.)*env;glint+=max(0.,sin(x*15.))*env;
 }
 return vec3(glint);}
// lily pads scattered on the water
vec4 pads(vec2 p){
 float cs=1.7;vec2 id=floor(p/cs),f=p-(id+.5)*cs;
 float h=hash(id+11.);
 float patchy=noise(id*.37);
 if(h<.62-patchy*.45)return vec4(0.);
 vec2 j=(vec2(hash(id+1.),hash(id+2.))-.5)*.45;
 vec2 q=f-j+.025*vec2(sin(time*.7+h*20.),cos(time*.6+h*31.));
 float R=.28+.33*hash(id+6.),r=length(q),a=atan(q.y,q.x),na=h*40.;
 float da=abs(atan(sin(a-na),cos(a-na)));
 float m=smoothstep(R,R-.02,r*(1.+.02*sin(a*11.)))*smoothstep(.04,.09,da+.02/(r+.02)*step(r,.03));
 float shadow=smoothstep(R+.14,R-.05,length(q-vec2(.07,-.09)))*.35;
 vec3 c=mix(vec3(.45,.56,.30),vec3(.18,.36,.26),smoothstep(.1,1.,r/R));
 float vn=smoothstep(.86,1.,abs(cos(a*9.+r*2.)));
 c=mix(c,vec3(.72,.78,.50),vn*.45*smoothstep(R,R*.2,r));
 c*=.86+.3*fbm(q*16.+h*9.);
 c+=smoothstep(R-.06,R-.02,r)*vec3(.22,.2,.08);
 vec4 o=m>0.?vec4(c,m):vec4(0.,.05,.04,shadow);
 if(hash(id+20.)>.6){
  vec2 fq=(q-vec2(.03,.02))*vec2(1.,1.18);float fr=length(fq),fa=atan(fq.y,fq.x);
  for(int k=0;k<3;k++){
   float fk=float(k),rr=(.27-.075*fk)*(.5+.5*pow(abs(cos(fa*(5.5-fk*.5)+fk*.9+h*9.)),.6));
   float mm=smoothstep(rr,rr-.015,fr);
   vec3 pc=mix(vec3(1.,.95,.94),mix(vec3(.86,.45,.62),vec3(.97,.72,.79),fk*.5),smoothstep(.02,rr,fr));
   o=vec4(mix(o.rgb,pc,mm),max(o.a,mm));
  }
  float y=smoothstep(.055,.04,fr);o=vec4(mix(o.rgb,vec3(.98,.75,.22)*(.8+.4*noise(fq*90.)),y),max(o.a,y));
 }
 return o;}
// the castle gatehouse waiting at the end of the bridge; x across, y above the deck
vec4 gate(float x,float y){
 float ax=abs(x),a=0.;
 float wall=step(ax,2.3)*step(y,4.1+.28*step(.5,fract(x*1.7+.25)));
 float gable=step(ax,1.5*(1.-(y-4.1)/1.5))*step(4.1,y)*step(y,5.6);
 float tw=step(abs(ax-2.85),.68)*step(y,5.);
 float roof=step(5.,y)*step(abs(ax-2.85),.86*(1.-(y-5.)/2.1))*step(y,7.1);
 a=max(max(wall,gable),max(tw,roof))*step(-1.25,y);
 if(a<.5)return vec4(0.);
 // stone blocks
 float row=floor(y/.3),bx=x/.62+.5*mod(row,2.);
 float e=min(min(fract(bx),1.-fract(bx))*.62,min(fract(y/.3),1.-fract(y/.3))*.3);
 vec3 c=mix(vec3(.74,.68,.66),vec3(.87,.81,.76),hash(vec2(floor(bx),row)));
 c*=(.88+.24*fbm(vec2(x,y)*5.))*mix(.74,1.,smoothstep(.004,.022,e));
 if(tw>.5){float u=(ax-2.85)/.68;c*=1.08-.34*u*u-.1*u;
  vec2 q=vec2(ax-2.85,mod(y-.7,1.45)-.6);
  float win=step(abs(q.x),.14)*step(-.22,q.y)*max(step(q.y,.18),step(length(vec2(q.x,q.y-.18)),.14));
  if(y<4.6)c=mix(c,mix(vec3(.38,.34,.48),vec3(1.,.76,.4),.25+.7*night),win);}
 if(roof>.5&&tw<.5)c=mix(vec3(.42,.36,.56),vec3(.62,.52,.70),.5+.5*sin((y*14.+step(.5,fract(x*5.))*3.14)))*(1.-.2*abs(ax-2.85));
 if(tw<.5)c*=.91;
 // rose window above the doors
 vec2 rw=vec2(x,y-3.65);float rr=length(rw);
 if(rr<.4){float sp=abs(sin(atan(rw.y,rw.x)*4.));c=rr>.33||sp<.14||abs(rr-.14)<.02?vec3(.88,.82,.76):mix(vec3(.55,.48,.72),vec3(1.,.74,.62),rr*2.5);}
 // doorway: arch springing at 1.9
 float dd=y<1.9?ax:length(vec2(x,y-1.9));
 if(y>=0.&&dd<1.24){
  float seg=fract(atan(y-1.9,x)*4.5);if(y<1.9)seg=fract(y*2.6);
  c=vec3(.93,.87,.81)*(.9+.12*fbm(vec2(x,y)*9.))*(seg<.05?.72:1.)*(dd<1.04?.72:1.);
 }
 if(y>=0.&&dd<.98){
  float gap=opn*.56;
  if(ax<gap){c=mix(vec3(1.,.93,.78),vec3(.98,.66,.46),clamp(y/2.9,0.,1.));c+=.14*exp(-length(vec2(x*3.,y-.9))*1.2);return vec4(c,2.);}
  float u=(ax-gap)/max(.98-gap,.01);
  c=mix(vec3(.45,.27,.24),vec3(.60,.39,.31),noise(vec2(u*5.+step(0.,x)*7.,y*.8)));
  c*=.82+.28*noise(vec2(u*60.,y*3.));
  c*=mix(.6,1.,smoothstep(.0,.07,min(fract(u*4.),1.-fract(u*4.))));
  float strap=step(abs(y-.45),.055)+step(abs(y-1.55),.055);
  if(strap>0.&&u>.06){c=vec3(.19,.17,.21);if(length(vec2(fract(u*7.)-.5,mod(y-.45,1.1)*7.))<.22)c=vec3(.75,.62,.42);}
  if(abs(length(vec2((u-.17)*(.98-gap),y-1.08))-.085)<.022)c=vec3(.93,.76,.42);
  c*=1.-.35*smoothstep(.75,1.,dd/.98);
  c+=vec3(1.,.72,.4)*opn*.5*exp(-(ax-gap)*14.);
 }
 // climbing roses
 float clim=noise(vec2(x*1.6,y*1.3))+.35*smoothstep(1.3,2.2,ax)-.25*smoothstep(1.,3.4,y);
 if(clim>.83&&dd>1.05){vec4 r=rose(vec2(x,y)*.8,.3);c=mix(c,r.rgb,r.a);}
 // lanterns beside the doors
 vec2 l=vec2(ax-1.55,y-1.75);
 c+=vec3(1.,.72,.34)*exp(-length(l)*6.)*(.45+.6*night);
 if(abs(l.x)<.07&&abs(l.y)<.13)c=vec3(1.,.88,.58);
 if(abs(l.x)<.11&&abs(abs(l.y)-.15)<.025)c=vec3(.2,.17,.22);
 return vec4(c,1.);}
vec3 gateShade(vec4 g,float t){
 vec3 c=g.a>1.5?g.rgb:light(g.rgb);
 return mix(c,mix(vec3(.93,.89,.91),vec3(.17,.21,.38),night),1.-exp(-max(t-7.,0.)*.055));}
void main(){
 vec2 uv=(gl_FragCoord.xy-vec2(res.x*.5,res.y*hor))/res.y;
 vec3 d=normalize(vec3(uv,1.));
 float bob=.028*sin(camZ*6.5);
 vec3 ro=vec3(0.,1.55+bob,camZ);
 const float WY=-1.25;
 vec3 col;float tHit=1e4;
 if(d.y>-1e-3){col=sky(vec3(d.x,max(d.y,0.),d.z));}
 else{
  float t=(WY-ro.y)/d.y;vec3 P=ro+d*t;tHit=t;
  vec2 g;vec3 glint=ripples(P.xz,g);
  float fade=1./(1.+t*.08);
  vec2 w=vec2(fbm(P.xz*vec2(1.1,2.3)+time*.13),fbm(P.xz*vec2(1.3,2.1)-time*.11+5.))-.47;
  vec2 w2=vec2(noise(P.xz*7.+time*.5),noise(P.xz*7.-time*.45+9.))-.5;
  vec2 slope=(w*.085+w2*.022)*fade+g*.16;
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 rd=reflect(d,n);rd.y=abs(rd.y);
  vec3 refl=sky(rd);
  for(int s=0;s<2;s++){float tr;vec4 r=rail(P,rd,s==0?-1.:1.,tr);if(tr<60.)refl=mix(refl,light(r.rgb)*.85,r.a);}
  if(rd.z>.05){float tg=(gz-P.z)/rd.z;if(tg>0.){vec4 gr=gate(P.x+rd.x*tg,P.y+rd.y*tg);if(gr.a>.5)refl=mix(refl,gateShade(gr,t)*.9,smoothstep(36.,18.,gz-camZ));}}
  float fr=.2+.8*pow(1.-max(dot(-d,n),0.),3.);
  vec3 deep=mix(vec3(.17,.31,.29),vec3(.012,.035,.085),night);
  deep=mix(deep,mix(vec3(.36,.5,.43),vec3(.04,.09,.17),night),fbm(P.xz*.33)*.8);
  col=mix(deep,refl,clamp(fr+.12,0.,.92));
  col+=glint*mix(vec3(.32,.3,.24),vec3(.2,.27,.45),night);
  float sp=pow(noise(P.xz*vec2(9.,16.)+vec2(time*.8,-time*.5)),14.)*(1.+6.*length(g));
  col+=sp*mix(vec3(1.,.92,.72),vec3(.6,.72,1.),night)*2.2*exp(-abs(P.x+2.)*.12)*fade;
  if(abs(P.x)>W+.1&&t<45.){
   vec4 pd=pads(P.xz+g*.05);
   col=mix(col,light(pd.rgb),pd.a*smoothstep(45.,25.,t));
  }
  // moving light across the surface
  vec2 cq=P.xz*1.7+w*5.;
  float ca=pow(1.-abs(noise(cq+time*.35)-noise(cq*1.3-time*.28+4.)),12.);
  col+=ca*mix(vec3(.16,.18,.13),vec3(.07,.1,.22),night)*exp(-t*.08);
  // bridge shadow on the water
  col*=1.-.3*smoothstep(W+.9,W,abs(P.x))*step(P.z,front-2.);
  // fireflies
  vec2 fg=P.xz*.9+vec2(sin(time*.3+P.z),time*.12),fi=floor(fg);
  if(night>.05&&hash(fi)>.86){float l=length(fract(fg)-.5);col+=night*vec3(1.,.82,.36)*(.02/(l*l+.02))*.5*(.6+.4*sin(time*2.+hash(fi)*30.));}
  col=mix(col,sky(vec3(d.x,.002,d.z)),smoothstep(7.,48.,t));
 }
 // stone deck, with the newest stones rising out of the water
 float tDeck=1e5;vec3 deck=vec3(0.);
 if(d.y<-1e-3){
  float t=-ro.y/d.y;vec3 P=ro+d*t;float idx=floor(P.z/.8);
  if(abs(P.x)<W&&(idx+1.)*.8<=front-3.2){tDeck=t;deck=stoneTop(P.xz,idx,0.);}
  float first=floor((front-3.2)/.8);
  for(int i=0;i<6;i++){
   float k=first+float(i);
   float p=clamp((front-k*.8)/3.4,0.,1.);if(p<=0.)continue;
   float e=1.-pow(1.-p,3.),lift=-(1.-e)*1.2;
   float ts=(lift-ro.y)/d.y;vec3 S=ro+d*ts;
   if(ts<tDeck&&floor(S.z/.8)==k&&abs(S.x)<W){tDeck=ts;deck=stoneTop(S.xz,k,(1.-p)*.9);}
  }
 }
 if(tDeck<tHit){
  col=light(deck);
  col+=night*vec3(1.,.66,.3)*.16*exp(-length(vec2(abs((ro+d*tDeck).x)-W,fract((ro+d*tDeck).z/3.12+.5)-.5)*vec2(1.,3.1))*1.6);
  col=mix(col,mix(vec3(.94,.92,.89),vec3(.17,.21,.38),night),1.-exp(-max(tDeck-6.,0.)*.04));
  tHit=tDeck;
 }
 float tGate=(gz-ro.z)/d.z,gk=smoothstep(36.,18.,gz-ro.z),tBlock=1e5;
 if(tGate>0.&&tGate<tHit){vec4 gc=gate(ro.x+d.x*tGate,ro.y+d.y*tGate);if(gc.a>.5){col=mix(col,gateShade(gc,tGate),gk);if(gk>.5)tBlock=tGate;}}
 // warm light spilling from the open doors
 if(tDeck<tGate){vec3 S=ro+d*tDeck;col+=opn*vec3(1.,.66,.36)*.4*exp(-abs(S.x)*2.2)*exp(-(gz-S.z)*.5);}
 for(int s=0;s<2;s++){
  float side=s==0?-1.:1.,t;vec4 r=rail(ro,d,side,t);
  if(r.a>0.&&(t<tDeck)&&t<tBlock){
   vec3 c=light(r.rgb);
   float z=ro.z+d.z*t,y=ro.y+d.y*t,post=abs(fract(z/3.12+.5)-.5)*3.12;
   c+=night*vec3(1.,.7,.32)*exp(-length(vec2(post,y-1.24))*5.)*1.4;
   c=mix(c,mix(vec3(.94,.92,.89),vec3(.17,.21,.38),night),1.-exp(-max(t-6.,0.)*.04));
   col=mix(col,c,r.a);
  }
  // lantern glow on the posts at night
  if(night>.05&&d.x*side>1e-4){float tl=(side*W-ro.x)/d.x;float z=ro.z+d.z*tl;
   if(z<front-2.6&&tl<tBlock){float post=abs(fract(z/3.12+.5)-.5)*3.12;col+=night*vec3(1.,.68,.3)*.5*exp(-length(vec2(post,ro.y+d.y*tl-1.25))*9.);}}
 }
 col*=1.-.14*dot(uv*.8,uv*.8);
 col+=(hash(gl_FragCoord.xy)-.5)/90.;
 gl_FragColor=vec4(col,1.);
}`;
const mk=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
const prog=gl.createProgram();gl.attachShader(prog,mk(gl.VERTEX_SHADER,vs));gl.attachShader(prog,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(prog));canvas.remove();return}
gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(prog,n);
const u={res:U('res'),time:U('time'),camZ:U('camZ'),front:U('front'),night:U('night'),prog:U('prog'),W:U('W'),hor:U('hor'),gz:U('gz'),opn:U('opn'),rip:U('rip[0]')};
const rip=new Float32Array(60).fill(-99);let next=0,quality=Math.min(devicePixelRatio||1,1.5)*.85,w=1,h=1,W=1.8,hor=.6;
const size=()=>{w=innerWidth;h=innerHeight;canvas.width=Math.round(w*quality);canvas.height=Math.round(h*quality);gl.viewport(0,0,canvas.width,canvas.height);
  W=Math.max(.95,Math.min(1.9,w/h*1.5));hor=w<700?.64:.6;if(still)render(performance.now())};
const start=performance.now();
let camZ=0,front=9,night=0,last=start,slow=0;
const clock=()=>(performance.now()-start)/1000;
const addRip=(x,z,delay=0)=>{rip.set([x,z,clock()+delay],next*3);next=(next+1)%20};
// screen point -> point on the water
const touch=(sx,sy,big)=>{
  const ux=(sx-w/2)/h,uy=(h-sy)/h-hor;if(uy>-.02)return;
  const t=(-1.25-1.55)/uy,x=ux*t,z=camZ+t;
  addRip(x,z);if(big){addRip(x,z,.22);addRip(x,z,.46)}
};
let lx=0,ly=0;
addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-lx,e.clientY-ly)>60){lx=e.clientX;ly=e.clientY;touch(lx,ly)}},{passive:true});
addEventListener('pointerdown',e=>touch(e.clientX,e.clientY,true),{passive:true});
if(!still)setInterval(()=>{if(!document.hidden){const side=Math.random()<.5?-1:1;addRip(side*(W+.5+Math.random()*4),camZ+3+Math.random()*9)}},650);
const lab=document.getElementById('lab');
function render(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight),p=Math.min(1,Math.max(0,scrollY/max));
  const r=lab.getBoundingClientRect(),sm=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
  const nt=sm((h*1.25-r.top)/(h*.85))*sm((r.bottom+h*.1)/(h*.7));
  const zt=scrollY*.0055,ft=zt+7.5+Math.min(3,scrollY*.004)+sm((p-.88)/.12)*45;
  const k=still?1:1-Math.exp(-dt*5);
  camZ+=(zt-camZ)*k;front+=(ft-front)*(still?1:1-Math.exp(-dt*2.6));night+=(nt-night)*k;
  document.body.classList.toggle('is-night',night>.5);
  gl.uniform2f(u.res,canvas.width,canvas.height);gl.uniform1f(u.time,still?8:clock());
  gl.uniform1f(u.camZ,camZ);gl.uniform1f(u.front,front);gl.uniform1f(u.night,night);gl.uniform1f(u.prog,p);
  const gz=max*.0055+8.4,x=Math.min(1,Math.max(0,1-(gz-camZ-8.4)/3.2));
  gl.uniform1f(u.gz,gz);gl.uniform1f(u.opn,x*x*(3-2*x));
  document.body.classList.toggle('at-gate',gz-camZ<24);
  gl.uniform1f(u.W,W);gl.uniform1f(u.hor,hor);gl.uniform3fv(u.rip,rip);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
function loop(now){
  if(!document.hidden){
    // drop resolution if this device is struggling
    slow=now-last>40?slow+1:Math.max(0,slow-1);
    if(slow>40&&quality>.6){quality*=.8;slow=0;size()}
    render(now);
  }
  requestAnimationFrame(loop);
}
addEventListener('resize',size);size();
if(still){addEventListener('scroll',()=>requestAnimationFrame(render),{passive:true});render(start)}
else requestAnimationFrame(loop);
canvas.addEventListener('webglcontextlost',()=>canvas.remove());
})();
