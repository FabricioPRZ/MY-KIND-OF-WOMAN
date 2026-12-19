'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const hero=document.querySelector('.hero');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(hero&&!reduce){
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.06) translate('+(-x*9)+'px,'+(-y*7)+'px)'});
  hero.addEventListener('pointerleave',()=>{const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.035)'});
 }
 const photos=[10,14,11,16,9,15,13,12,3,5,6,4,1,2,8,7];
 const stripSlots=[];
 const makeStrip=(id,sequence,offset=0)=>{
  const lane=document.getElementById(id);if(!lane)return;
  sequence.slice(0,8).forEach((photo,i)=>{
   const frame=document.createElement('div');frame.className='film-frame';
   const img=document.createElement('img');img.src='public/foto'+photo+'.jpeg';
   img.alt='';img.loading='eager';img.decoding='async';
   frame.append(img);lane.append(frame);
   stripSlots.push({img,sequence,position:(i+offset)%sequence.length});
  });
 };
 makeStrip('film-lane-one',photos,0);
 makeStrip('film-lane-two',[...photos].reverse(),4);
 if(stripSlots.length){
  let rotation=0;
  window.setInterval(()=>{
   rotation++;
   stripSlots.forEach((slot,index)=>{
    const next=slot.sequence[(slot.position+rotation+index%3+1)%slot.sequence.length];
    slot.img.classList.add('is-changing');
    window.setTimeout(()=>{
     slot.img.src='public/foto'+next+'.jpeg';
     slot.img.onload=()=>slot.img.classList.remove('is-changing');
     slot.img.onerror=()=>slot.img.classList.remove('is-changing');
    },230);
   });
  },3200);
 }
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduceMotion){const layer=document.createElement('div');layer.className='birthday-sparkles';layer.setAttribute('aria-hidden','true');const colors=['#8dc8e8','#f0b8cf','#f4d98d','#ffffff','#a9d9e8'];for(let i=0;i<30;i++){const bit=document.createElement('i');bit.style.left=(i*37%100)+'%';bit.style.setProperty('--confetti',colors[i%colors.length]);bit.style.setProperty('--fall',(9+(i%9))+'s');bit.style.setProperty('--delay',(-i*.83)+'s');bit.style.setProperty('--spin',(i*41)+'deg');bit.style.setProperty('--sway',((i%2?1:-1)*(18+i%55))+'px');layer.append(bit)}document.body.append(layer)}
 document.querySelectorAll('.birthday-video-frame video').forEach(video=>video.addEventListener('error',()=>{const link=document.createElement('a');link.href=video.querySelector('source')?.src||video.currentSrc;link.textContent='Abrir video ↗';link.target='_blank';link.rel='noopener';link.className='letter-full-link';video.insertAdjacentElement('afterend',link)},{once:true}));
});