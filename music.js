'use strict';
(() => {
  const config = window.MKOW_MUSIC;
  const audio = document.getElementById('background-song');
  const toggle = document.getElementById('music-toggle');
  const state = document.getElementById('music-state');
  const error = document.getElementById('music-error');
  const volume = document.getElementById('music-volume');
  const options = document.getElementById('music-options');
  const panel = document.getElementById('music-settings');
  if (!config?.src || !audio || !toggle) return;

  const storageKey = 'mkow-music-v2';
  let preferences = { volume: 0.3, paused: false };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved.paused === 'boolean' && Number.isFinite(saved.volume)) {
      preferences = { paused: saved.paused, volume: Math.min(1, Math.max(0, saved.volume)) };
    }
  } catch { /* La música sigue disponible aunque el almacenamiento esté bloqueado. */ }

  audio.src = config.src;
  audio.loop = true;
  audio.volume = preferences.volume;
  if (volume) volume.value = String(Math.round(preferences.volume * 100));

  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
  };
  const render = () => {
    const playing = !audio.paused;
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
    toggle.setAttribute('aria-pressed', String(playing));
    if (state) state.textContent = playing ? 'Nuestra canción está sonando' : 'Nuestra canción está en pausa';
  };
  const play = async () => {
    if (error) error.hidden = true;
    try {
      await audio.play();
    } catch (err) {
      if (err.name !== 'AbortError' && error) {
        error.textContent = err.name === 'NotAllowedError'
          ? 'Tu navegador necesita un toque para permitir la música. Pulsa ▶ para escucharla.'
          : 'No se pudo iniciar la canción. Pulsa ▶ para intentarlo de nuevo.';
        error.hidden = false;
      }
    }
    render();
  };
  const pause = () => { audio.pause(); render(); };

  toggle.addEventListener('click', () => {
    preferences.paused = !audio.paused;
    save();
    if (preferences.paused) pause();
    else play();
  });
  if (volume) volume.addEventListener('input', () => {
    preferences.volume = Number(volume.value) / 100;
    audio.volume = preferences.volume;
    save();
  });
  if (options && panel) options.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    options.setAttribute('aria-expanded', String(!panel.hidden));
  });
  audio.addEventListener('play', render);
  audio.addEventListener('pause', render);
  document.querySelectorAll('video').forEach(video => video.addEventListener('play', () => {
    if (!video.muted) pause();
  }));

  render();
  if (!preferences.paused) play();
})();