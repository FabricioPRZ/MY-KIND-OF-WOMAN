'use strict';
(() => {
  const config = window.MKOW_MUSIC;
  if (!config?.src) return;
  const get = id => document.getElementById(id);
  const audio = get('background-song'), player = get('background-player');
  const toggle = get('music-toggle'), volume = get('music-volume');
  const key = 'mkow-music-v1';
  let preferences = { volume: .3, paused: false };
  let attempt = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved.paused === 'boolean' && Number.isFinite(saved.volume) && saved.volume >= 0 && saved.volume <= 1) preferences = saved;
  } catch { /* Optional preferences must never prevent opening the page. */ }
  audio.src = config.src;
  audio.volume = preferences.volume;
  volume.value = Math.round(preferences.volume * 100);
  function save() { try { localStorage.setItem(key, JSON.stringify(preferences)); } catch { /* Playback remains available. */ } }
  function update() {
    toggle.textContent = audio.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', audio.paused ? 'Reproducir música de fondo' : 'Pausar música de fondo');
    get('music-state').textContent = audio.paused ? 'En pausa' : 'Sonando para ti';
  }
  async function play() {
    const token = ++attempt;
    get('music-error').hidden = true;
    try { await audio.play(); }
    catch (error) {
      if (token !== attempt || error.name === 'AbortError') return;
      get('music-error').hidden = false;
      get('music-error').textContent = error.name === 'NotAllowedError'
        ? 'Toca reproducir para escuchar la canción.'
        : 'No se pudo reproducir la canción. Puedes volver a intentarlo.';
      update();
    }
  }
  function pause() { attempt++; audio.pause(); }
  toggle.addEventListener('click', () => {
    preferences.paused = !audio.paused;
    save();
    if (audio.paused) play(); else pause();
  });
  volume.addEventListener('input', () => {
    preferences.volume = Number(volume.value) / 100;
    audio.volume = preferences.volume; save();
  });
  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, update);
  get('open-contract').addEventListener('click', () => { if (!preferences.paused) play(); });
  document.addEventListener('mkow:viewchange', event => {
    player.hidden = event.detail === 'welcome';
    document.body.classList.toggle('has-background-music', !player.hidden);
    if (player.hidden) pause();
  });
  // Keep the two sound sources from speaking over each other.
  document.querySelectorAll('video').forEach(video => video.addEventListener('play', pause));
  get('load-song').addEventListener('click', pause);
  get('music-options').addEventListener('click', () => {
    const panel = get('music-settings'); panel.hidden = !panel.hidden;
    get('music-options').setAttribute('aria-expanded', String(!panel.hidden));
  });
  player.addEventListener('keydown', event => {
    if (event.key === 'Escape') { get('music-settings').hidden = true; get('music-options').setAttribute('aria-expanded', 'false'); get('music-options').focus(); }
  });
  update();
})();
