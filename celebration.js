'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const hero=document.querySelector('.hero');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(hero&&!reduce){
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.06) translate('+(-x*9)+'px,'+(-y*7)+'px)'});
  hero.addEventListener('pointerleave',()=>{const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.035)'});
 }
 const photos=['IMG-20260430-WA0007.jpg','IMG-20260430-WA0008.jpg','IMG_20260915_233126_100.webp','IMG_20261029_194503_382.webp','IMG_20261029_194541_884.webp',...Array.from({length:16},(_,i)=>'foto'+(i+1)+'.jpeg')];
 const shape=document.getElementById('memory-shape');
 const shapeOrbit=document.getElementById('memory-shape-orbit');
 const shapeButton=document.getElementById('memory-shape-button');
 const shapeHint=document.getElementById('memory-shape-hint');
 const shapeNames={sphere:'ESFERA',circle:'ANILLO HORIZONTAL',torus:'TORO 3D',heart:'CORAZÓN',diamond:'ROMBO',flower:'FLOR',infinity:'INFINITO',helix:'DOBLE HÉLICE',galaxy:'GALAXIA',wave:'ONDA'};
 const shapeOrder=['sphere','circle','torus','heart','diamond','flower','infinity','helix','galaxy','wave'];
 if(shape&&shapeOrbit&&shapeButton){
  photos.forEach((photo,index)=>{
   const frame=document.createElement('span');frame.className='memory-photo';
   const img=document.createElement('img');img.src='public/'+photo;img.alt='Recuerdo '+(index+1);img.loading='eager';img.decoding='async';
   frame.append(img);shapeOrbit.append(frame);
  });
  const frames=[...shapeOrbit.children];
  const arrange=(kind)=>{
   shape.dataset.shape=kind;
   const total=frames.length;
   const size=Math.min(shape.clientWidth,shape.clientHeight);
   const radius=size*.34;
   frames.forEach((frame,i)=>{
    const t=i/total*Math.PI*2;
    let x=0,y=0,z=0,rotate=0,scale=1;
    if(kind==='sphere'){
     const lat=Math.asin(-1+2*(i+.5)/total),lon=i*2.399963229728653;
     x=Math.cos(lat)*Math.cos(lon)*radius;
     y=Math.sin(lat)*radius*.88;
     z=Math.cos(lat)*Math.sin(lon)*radius;
     rotate=-lon*180/Math.PI;scale=.82+(z/radius)*.18;
    }
    if(kind==='circle'){
     const ringX=radius*1.28,ringZ=radius*.62;
     x=Math.cos(t)*ringX;y=0;z=Math.sin(t)*ringZ;
     rotate=90-t*180/Math.PI;scale=.82+(Math.sin(t)*.17);
    }
    if(kind==='torus'){
     const theta=i/total*Math.PI*2*2;
     const phi=i/total*Math.PI*2*4;
     const major=radius*.68,minor=radius*.28;
     x=(major+minor*Math.cos(phi))*Math.cos(theta);
     y=minor*Math.sin(phi);
     z=(major+minor*Math.cos(phi))*Math.sin(theta);
     rotate=theta*180/Math.PI;scale=.82+(z/radius)*.16;
    }
    if(kind==='heart'){
     const hx=16*Math.pow(Math.sin(t),3);
     const hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
     x=hx*radius/18;y=hy*radius/18;rotate=t*180/Math.PI+90;
    }
    if(kind==='diamond'){
     const side=i%4,step=Math.floor(i/4),perSide=Math.ceil(total/4),u=(step+.5)/perSide;
     const points=[[0,-radius],[radius,0],[0,radius],[-radius,0]],next=points[(side+1)%4];
     x=points[side][0]*(1-u)+next[0]*u;y=points[side][1]*(1-u)+next[1]*u;rotate=t*180/Math.PI+90;
    }
    if(kind==='flower'){
     const petal=radius*(.72+.22*Math.cos(5*t));
     x=Math.cos(t)*petal;y=Math.sin(t)*petal;rotate=t*180/Math.PI+90;
    }
    if(kind==='infinity'){
     const den=1+Math.pow(Math.sin(t),2);
     x=radius*1.05*Math.cos(t)/den;
     y=radius*.72*Math.sin(t)*Math.cos(t)/den;
     z=Math.sin(t*2)*radius*.08;
     rotate=t*180/Math.PI;scale=.9+(z/radius)*.4;
    }
    if(kind==='helix'){
     const turns=2.4,angle=t*turns;
     const strand=i%2===0?0:Math.PI;
     x=Math.cos(angle+strand)*radius*.58;
     y=((i/(total-1))-.5)*radius*1.8;
     z=Math.sin(angle+strand)*radius*.58;
     rotate=(angle+strand)*180/Math.PI;scale=.84+(z/radius)*.12;
    }
    if(kind==='galaxy'){
     const spiral=t*2.6,r=radius*(.18+.78*(i/(total-1)));
     x=Math.cos(spiral)*r;y=Math.sin(spiral)*r*.58;
     z=Math.sin(spiral)*radius*.2;rotate=spiral*180/Math.PI;scale=.72+(i/total)*.3;
    }
    if(kind==='wave'){
     x=((i/(total-1))-.5)*radius*2.15;
     y=Math.sin(t*2.4)*radius*.52;
     z=Math.cos(t*2.4)*radius*.2;
     rotate=Math.cos(t*2.4)*22;scale=.82+(z/radius)*.18;
    }
    frame.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotate('+rotate+'deg) scale('+scale+')';
    frame.style.zIndex=String(Math.round(z+500));
   });
  };
  let current=0;
  const updateShapeLabel=()=>{
   shapeHint.textContent=shapeNames[shapeOrder[current]]+' · CAMBIO AUTOMÁTICO';
   shapeButton.setAttribute('aria-label','Figura actual: '+shapeNames[shapeOrder[current]]+'. Toca para avanzar');
  };
  const showNextShape=()=>{
   current=(current+1)%shapeOrder.length;
   arrange(shapeOrder[current]);
   updateShapeLabel();
   // Reinicia la animación para que cada figura complete su propio ciclo.
   void shapeOrbit.offsetWidth;
  };
  arrange(shapeOrder[current]);
  updateShapeLabel();
  shapeOrbit.addEventListener('animationend',event=>{
   if(event.target===shapeOrbit) showNextShape();
  });
  // Si el dispositivo reduce movimiento, conserva la secuencia sin animaciones CSS.
  if(reduce){
   window.setInterval(showNextShape,10000);
  }
  shapeButton.addEventListener('click',showNextShape);
 }
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduceMotion){const layer=document.createElement('div');layer.className='birthday-sparkles';layer.setAttribute('aria-hidden','true');const colors=['#8dc8e8','#f0b8cf','#f4d98d','#ffffff','#a9d9e8'];for(let i=0;i<30;i++){const bit=document.createElement('i');bit.style.left=(i*37%100)+'%';bit.style.setProperty('--confetti',colors[i%colors.length]);bit.style.setProperty('--fall',(9+(i%9))+'s');bit.style.setProperty('--delay',(-i*.83)+'s');bit.style.setProperty('--spin',(i*41)+'deg');bit.style.setProperty('--sway',((i%2?1:-1)*(18+i%55))+'px');layer.append(bit)}document.body.append(layer)}
 document.querySelectorAll('.birthday-video-frame video').forEach(video=>video.addEventListener('error',()=>{const link=document.createElement('a');link.href=video.querySelector('source')?.src||video.currentSrc;link.textContent='Abrir video ↗';link.target='_blank';link.rel='noopener';link.className='letter-full-link';video.insertAdjacentElement('afterend',link)},{once:true}));
});