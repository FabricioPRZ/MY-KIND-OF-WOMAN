'use strict';
(() => {
  const birthdayVideo = document.getElementById('birthday-video');
  const tracks = [...document.querySelectorAll('[data-filmstrip]')];
  if (!birthdayVideo || tracks.length !== 2) return;

  const media = [
    { type: 'image', src: 'public/foto10.jpeg', alt: 'Nosotros sonriendo juntos' },
    { type: 'image', src: 'public/IMG-20260430-WA0007.jpg', alt: 'Un recuerdo especial juntos' },
    { type: 'video', src: 'public/VID-20260419-WA0069.mp4', alt: 'Un instante de nuestros recuerdos' },
    { type: 'image', src: 'public/foto14.jpeg', alt: 'Un beso para guardar' },
    { type: 'image', src: 'public/IMG_20260915_233126_100.webp', alt: 'Un recuerdo que quiero conservar' },
    { type: 'video', src: 'public/VID-20260427-WA0006.mp4', alt: 'Un video de nuestros momentos' },
    { type: 'image', src: 'public/foto11.jpeg', alt: 'Una noche juntos' },
    { type: 'image', src: 'public/IMG-20260430-WA0008.jpg', alt: 'Otro pedacito de nuestra historia' },
    { type: 'video', src: 'public/VID-20260519-WA0008.mp4', alt: 'Un recuerdo en movimiento' },
    { type: 'image', src: 'public/foto16.jpeg', alt: 'Una de nuestras locuras' },
    { type: 'image', src: 'public/IMG_20261029_194503_382.webp', alt: 'Un momento que guardo con cariño' },
    { type: 'video', src: 'public/VID-20260521-WA0004.mp4', alt: 'Un instante compartido' },
    { type: 'image', src: 'public/foto9.jpeg', alt: 'Mi sonrisa favorita' },
    { type: 'image', src: 'public/IMG_20261029_194541_884.webp', alt: 'Un recuerdo más para nuestra colección' },
    { type: 'video', src: 'public/VID-20260525-WA0008.mp4', alt: 'Un video de nuestros recuerdos' },
    { type: 'image', src: 'public/foto15.jpeg', alt: 'Un momento para volver a vivir' },
    { type: 'video', src: 'public/VID_20260606_173956_774.mp4', alt: 'Otro video de nuestra historia' },
    { type: 'image', src: 'public/foto13.jpeg', alt: 'Tú haces bonito cualquier lugar' },
    { type: 'image', src: 'public/foto3.jpeg', alt: 'Qué bonito coincidir contigo' },
    { type: 'image', src: 'public/foto5.jpeg', alt: 'Un beso que se queda conmigo' },
    { type: 'image', src: 'public/foto6.jpeg', alt: 'Contigo, así de cerca' },
    { type: 'image', src: 'public/foto4.jpeg', alt: 'Un beso para guardar' },
    { type: 'image', src: 'public/foto1.jpeg', alt: 'Tus ojos, mi lugar favorito' },
    { type: 'image', src: 'public/foto2.jpeg', alt: 'Mi persona favorita' },
    { type: 'image', src: 'public/foto8.jpeg', alt: 'Tan bonita siendo tú' },
    { type: 'image', src: 'public/foto7.jpeg', alt: 'Un recuerdo de tu infancia' }
  ];

  const visibleVideos = new Set();\n  const videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {\n    entries.forEach(entry => {\n      const video = entry.target;\n      if (entry.isIntersecting) {\n        visibleVideos.add(video);\n        if (birthdayVideo.paused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});\n      } else {\n        visibleVideos.delete(video);\n        video.pause();\n      }\n    });\n  }, { rootMargin: '100px' }) : null;\n\n  function frame(item, index) {
    const figure = document.createElement('figure');
    figure.className = 'film-frame';
    if (item.type === 'video') {
      const video = document.createElement('video');
      video.src = item.src;
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('aria-label', item.alt);
      video.setAttribute('tabindex', '-1');
      video.addEventListener('loadedmetadata', () => { video.currentTime = 0; }, { once: true });
      figure.append(video);
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      figure.append(img);
    }
    const number = document.createElement('figcaption');
    number.textContent = String(index + 1).padStart(2, '0');
    figure.append(number);
    return figure;
  }

  tracks.forEach((track, lane) => {
    const ordered = lane === 0 ? media : [...media].reverse();
    const fragment = document.createDocumentFragment();
    [...ordered, ...ordered].forEach((item, index) => fragment.append(frame(item, index % ordered.length)));
    track.append(fragment);
    track.classList.toggle('filmstrip-reverse', lane === 1);
  });

  birthdayVideo.addEventListener('play', () => {
    document.querySelectorAll('#birthday-filmstrips video').forEach(video => video.pause());
  });
  birthdayVideo.addEventListener('pause', () => {
    document.querySelectorAll('#birthday-filmstrips video').forEach(video => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
    });
  });
})();
