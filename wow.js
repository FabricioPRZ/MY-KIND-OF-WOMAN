(()=>{const D=document,R=matchMedia('(prefers-reduced-motion:reduce)').matches,$=(s,e=D)=>e.querySelector(s),$$=(s,e=D)=>[...e.querySelectorAll(s)],C=(v,a,b)=>Math.min(b,Math.max(a,v)),P='public/';
const items=[['VID-20260419-WA0069.mp4',1],['foto1.jpeg'],['foto2.jpeg'],['VID-20260427-WA0006.mp4',1],['IMG-20260430-WA0007.jpg'],['IMG-20260430-WA0008.jpg'],['foto3.jpeg'],['foto4.jpeg'],['VID-20260519-WA0008.mp4',1],['VID-20260521-WA0004.mp4',1],['foto5.jpeg'],['foto6.jpeg'],['VID-20260525-WA0008.mp4',1],['foto7.jpeg'],['foto8.jpeg'],['VID_20260606_173956_774.mp4',1],['foto9.jpeg'],['foto10.jpeg'],['foto11.jpeg'],['IMG_20260915_233126_100.webp'],['foto12.jpeg'],['foto13.jpeg'],['IMG_20261029_194503_382.webp'],['IMG_20261029_194541_884.webp'],['foto14.jpeg'],['foto15.jpeg'],['video.mp4',1],['foto16.jpeg']];
const mk=(t,c,h)=>{const e=D.createElement(t);e.className=c;if(h)e.innerHTML=h;return e};
const bar=mk('i','wow-bar'),cv=mk('canvas','wow-fx');D.body.append(bar,cv);
const x=cv.getContext('2d'),col=['#e9c8d5','#cfeaf9','#f3d6e0','#b8dff1'];let W,H,ps=[],hs=[];
let lw=0;const rs=()=>{if(innerWidth===lw)return;lw=innerWidth;W=cv.width=innerWidth;H=cv.height=innerHeight};rs();addEventListener('resize',rs);
for(let i=0;!R&&i<(innerWidth<700?14:24);i++)ps.push({x:Math.random()*W,y:Math.random()*H,r:5+Math.random()*7,v:.3+Math.random()*.6,s:Math.random()*6,c:col[i%4]});
const burst=(px,py,n=14)=>{if(!R)for(let i=0;i<n;i++)hs.push({x:px,y:py,vx:(Math.random()-.5)*6,vy:-2-Math.random()*4,l:1,z:10+Math.random()*14,c:i%2?'#e48fb0':'#7fb6d6'})};
const tick=t=>{x.clearRect(0,0,W,H);for(const p of ps){p.y+=p.v;p.x+=Math.sin(t/1500+p.s)*.5;if(p.y>H+20){p.y=-20;p.x=Math.random()*W}x.save();x.translate(p.x,p.y);x.rotate(Math.sin(t/900+p.s));x.globalAlpha=.55;x.fillStyle=p.c;x.beginPath();x.ellipse(0,0,p.r,p.r*.55,0,0,7);x.fill();x.restore()}
hs=hs.filter(h=>h.l>0);for(const h of hs){h.x+=h.vx;h.y+=h.vy;h.vy+=.09;h.l-=.012;x.globalAlpha=Math.max(h.l,0);x.fillStyle=h.c;x.font=h.z+'px serif';x.fillText('♥',h.x,h.y)}x.globalAlpha=1;requestAnimationFrame(tick)};requestAnimationFrame(tick);
addEventListener('click',e=>{if(!e.target.closest('video,input,button,a,.lb,.reel-card'))burst(e.clientX,e.clientY,10)});
if(!$('.hero'))return addEventListener('scroll',()=>bar.style.transform=`scaleX(${scrollY/Math.max(1,D.documentElement.scrollHeight-innerHeight)})`,{passive:true});

/* Intro */
let seen=0;try{seen=sessionStorage.getItem('wowIntro');sessionStorage.setItem('wowIntro',1)}catch(e){}
if(!seen&&!R){D.body.classList.add('has-intro','lock');const cu=mk('div','curtain','<small>19 · 12</small><div class="cu-name">'+[...'Alondra'].map((l,i)=>`<span style="--d:${.3+i*.09}s">${l}</span>`).join('')+'</div><p>feliz cumpleaños, mi amor</p>');D.body.append(cu);
const end=()=>{if(cu.classList.contains('out'))return;cu.classList.add('out');D.body.classList.remove('lock');setTimeout(()=>burst(innerWidth/2,innerHeight*.55,34),500);setTimeout(()=>cu.remove(),1300)};cu.onclick=end;setTimeout(end,3300)}
$$('.hero-content>*').forEach((e,i)=>e.style.setProperty('--i',i));

/* Carrete */
const at=$('.welcome-note'),reel=mk('section','reel','<div class="reel-pin"><div class="reel-head"><span>Nuestro carrete</span><h2>Cada cuadro, <em>un motivo para amarte.</em></h2></div><div class="reel-track"></div></div>'),tr=$('.reel-track',reel),cards=[];
at&&at.after(reel);
items.forEach(([f,v],i)=>{const c=mk('figure','reel-card'+(v?' is-v':''),v?`<video src="${P+f}" muted loop playsinline preload="none"></video><b>▶</b>`:`<img src="${P+f}" loading="lazy" alt="Un recuerdo de nosotros">`);c.onclick=()=>show(i);tr.append(c);cards.push(c)});
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;e.isIntersecting?v.play().catch(()=>{}):v.pause()}),{threshold:.6});$$('video',tr).forEach(v=>vio.observe(v));
let K=1,VH=innerHeight,vw=0;const trav=()=>tr.scrollWidth-innerWidth*.9;const size=()=>{if(innerWidth===vw)return;vw=innerWidth;K=vw<700?1.7:1;VH=innerHeight;reel.style.height=(trav()/K+VH)+'px'};addEventListener('resize',size);addEventListener('load',()=>{vw=0;size()});size();
const hp=$('.hero-photo');
const upd=()=>{const y=scrollY;bar.style.transform=`scaleX(${y/Math.max(1,D.documentElement.scrollHeight-innerHeight)})`;if(hp&&!R&&y<innerHeight*1.3)hp.style.transform=`translate3d(0,${y*.22}px,0) scale(${1.06+y/6000})`;
const r=reel.getBoundingClientRect(),d=reel.offsetHeight-VH,p=C(-r.top/d,0,1);tr.style.transform=`translate3d(${-p*trav()}px,0,0)`;
if(!R&&r.top<innerHeight&&r.bottom>0)for(const c of cards){const b=c.getBoundingClientRect();if(b.right<-200||b.left>innerWidth+200)continue;c.firstElementChild.style.transform=`translate3d(${(b.left+b.width/2-innerWidth/2)*-.07}px,0,0) scale(1.2)`}};
let q=0;addEventListener('scroll',()=>q||(q=requestAnimationFrame(()=>{q=0;upd()})),{passive:true});upd();

/* Lightbox */
const lb=mk('div','lb','<button class="lb-x" aria-label="Cerrar">×</button><button class="lb-p" aria-label="Anterior">‹</button><button class="lb-n" aria-label="Siguiente">›</button><div class="lb-s"></div>'),ls=$('.lb-s',lb),song=$('#background-song');lb.hidden=true;D.body.append(lb);let li=0,wasOn=0;
function show(i){li=(i+items.length)%items.length;const[f,v]=items[li];ls.innerHTML=v?`<video src="${P+f}" controls autoplay playsinline loop></video>`:`<img src="${P+f}" alt="">`;if(!lb.hidden===false&&song){wasOn=!song.paused}if(v&&song)song.pause();lb.hidden=false;D.body.classList.add('lb-open')}
const shut=()=>{ls.innerHTML='';lb.hidden=true;D.body.classList.remove('lb-open');if(wasOn&&song)song.play().catch(()=>{});wasOn=0};
$('.lb-x',lb).onclick=shut;$('.lb-p',lb).onclick=()=>show(li-1);$('.lb-n',lb).onclick=()=>show(li+1);lb.onclick=e=>e.target===lb&&shut();
addEventListener('keydown',e=>{if(lb.hidden)return;e.key==='Escape'?shut():e.key==='ArrowLeft'?show(li-1):e.key==='ArrowRight'&&show(li+1)});

let sx=0;lb.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>60&&!e.target.closest('video'))show(li+(dx<0?1:-1))});

/* Carta: se lee línea a línea */
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{rootMargin:'-30% 0px -30% 0px'});$$('.home-letter-paper p').forEach(p=>{p.classList.add('rd');io.observe(p)});

/* Final */
const cl=$('.closing-note');cl&&new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();[0,450,900].forEach((d,i)=>setTimeout(()=>burst(innerWidth*(.25+i*.25),innerHeight*.65,28),d))}},{threshold:.6}).observe(cl);
})();
