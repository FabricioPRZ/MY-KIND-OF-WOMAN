'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const hero=document.querySelector('.hero');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(hero&&!reduce){
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.06) translate('+(-x*9)+'px,'+(-y*7)+'px)'});
  hero.addEventListener('pointerleave',()=>{const photo=hero.querySelector('.hero-photo');if(photo)photo.style.transform='scale(1.035)'});
 }
 const photos=[10,14,11,16,9,15,13,12,3,5,6,4,1,2,8,7];
 const shape=document.getElementById('memory-shape');
 const shapeOrbit=document.getElementById('memory-shape-orbit');
 const shapeButton=document.getElementById('memory-shape-button');
 const shapeHint=document.getElementById('memory-shape-hint');
 const shapeNames={sphere:'ESFERA',circle:'CÍRCULO',heart:'CORAZÓN',diamond:'ROMBO',flower:'FLOR'};
 const shapeOrder=['sphere','circle','heart','diamond','flower'];
 if(shape&&shapeOrbit&&shapeButton){
  photos.forEach((photo,index)=>{
   const frame=document.createElement('span');frame.className='memory-photo';
   const img=document.createElement('img');img.src='public/foto'+photo+'.jpeg';img.alt='Recuerdo '+(index+1);img.loading='eager';img.decoding='async';
   frame.append(img);shapeOrbit.append(frame);
  });
  const frames=[...shapeOrbit.children];
  const arrange=(kind)=>{
   shape.dataset.shape=kind;
   const total=frames.length;
   frames.forEach((frame,i)=>{
    let x=0,y=0,z=0,rotate=0,scale=1;
    if(kind==='sphere'){
     const lat=Math.asin(-1+2*(i+.5)/total);
     const lon=i*2.399963229728653;
     const radius=kind==='sphere'?Math.min(shape.clientWidth,shape.clientHeight)*.34:150;
     x=Math.cos(lat)*Math.cos(lon)*radius;
     y=Math.sin(lat)*radius*.88;
     z=Math.cos(lat)*Math.sin(lon)*radius;
     rotate=-lon*180/Math.PI;
     scale=.88+(z/radius)*.16;
    }else{
     let t=i/total*Math.PI*2;
     const radius=Math.min(shape.clientWidth,shape.clientHeight)*.34;
     if(kind==='circle'){
      const ringX=radius*1.28;
      const ringZ=radius*.62;
      x=Math.cos(t)*ringX;
      y=0;
      z=Math.sin(t)*ringZ;
      rotate=90-t*180/Math.PI;
      scale=.82+(Math.sin(t)*.17);
     }
     if(kind==='diamond'){
      const side=i%4,step=Math.floor(i/4),perSide=Math.ceil(total/4),u=(step+.5)/perSide;
      const points=[[0,-radius],[radius,0],[0,radius],[-radius,0]];
      const next=points[(side+1)%4];x=points[side][0]*(1-u)+next[0]*u;y=points[side][1]*(1-u)+next[1]*u;
     }
     if(kind==='heart'){
      const hx=16*Math.pow(Math.sin(t),3);
      const hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
      x=hx*radius/18;y=hy*radius/18;
     }
     if(kind==='flower'){
      const petal=radius*(.72+.22*Math.cos(5*t));
      x=Math.cos(t)*petal;y=Math.sin(t)*petal;
     }
     rotate=t*180/Math.PI+90;
    }
    frame.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotate('+rotate+'deg) scale('+scale+')';
    frame.style.zIndex=String(Math.round(z+radiusForLayer(kind)));
   });
  };
  const radiusForLayer=kind=>kind==='sphere'?500:0;
  let current=0;arrange(shapeOrder[current]);
  shapeButton.addEventListener('click',()=>{
   current=(current+1)%shapeOrder.length;
   arrange(shapeOrder[current]);
   shapeHint.textContent=shapeNames[shapeOrder[current]]+' · TOCA PARA CAMBIAR DE FIGURA';
   shapeButton.setAttribute('aria-label','Figura actual: '+shapeNames[shapeOrder[current]]+'. Toca para cambiar');
  });
 }
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduceMotion){const layer=document.createElement('div');layer.className='birthday-sparkles';layer.setAttribute('aria-hidden','true');const colors=['#8dc8e8','#f0b8cf','#f4d98d','#ffffff','#a9d9e8'];for(let i=0;i<30;i++){const bit=document.createElement('i');bit.style.left=(i*37%100)+'%';bit.style.setProperty('--confetti',colors[i%colors.length]);bit.style.setProperty('--fall',(9+(i%9))+'s');bit.style.setProperty('--delay',(-i*.83)+'s');bit.style.setProperty('--spin',(i*41)+'deg');bit.style.setProperty('--sway',((i%2?1:-1)*(18+i%55))+'px');layer.append(bit)}document.body.append(layer)}
 document.querySelectorAll('.birthday-video-frame video').forEach(video=>video.addEventListener('error',()=>{const link=document.createElement('a');link.href=video.querySelector('source')?.src||video.currentSrc;link.textContent='Abrir video ↗';link.target='_blank';link.rel='noopener';link.className='letter-full-link';video.insertAdjacentElement('afterend',link)},{once:true}));
});