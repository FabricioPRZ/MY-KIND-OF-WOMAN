'use strict';

(() => {
  const contract = window.RELATIONSHIP_CONTRACT;
  const get = id => document.getElementById(id);
  const welcome = get('welcome-screen');
  const contractScreen = get('contract-screen');
  const site = get('site-content');
  const canvas = get('signature-canvas');
  const context = canvas.getContext('2d');
  const key = `mkow-contract-signature-v1:${contract.id}:${contract.version}`;
  const ink = '#493439';
  let strokes = [];
  let stroke = null;
  let pointerId = null;
  let modelHeight = 320;
  let method = 'drawn';
  let signed = null;
  let persisted = false;
  let editing = false;
  let saving = false;
  let view = 'welcome';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function appendParts(node, parts) {
    for (const part of parts) node.append(part.style
      ? element(part.style === 'strong' ? 'strong' : 'em', '', part.text)
      : document.createTextNode(part.text));
  }
  const body = get('contract-body');
  for (const block of contract.blocks) {
    if (block.type === 'heading') body.append(element('h2', '', block.text));
    else if (block.type === 'list') {
      const list = element('ol');
      for (const parts of block.items) { const item = element('li'); appendParts(item, parts); list.append(item); }
      body.append(list);
    } else { const paragraph = element('p'); appendParts(paragraph, block.parts); body.append(paragraph); }
  }
  get('contract-title').textContent = contract.title;
  get('contract-closing-note').textContent = contract.closingNote;
  get('author-signature-image').src = contract.authorSignature;

  function showStatus(message = '', error = false) {
    get('signature-status').textContent = message;
    get('signature-status').dataset.error = String(error);
  }
  function drawStroke(ctx, points) {
    if (!points.length) return;
    ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  function transformFor(width, height, logicalHeight = modelHeight) {
    const scale = Math.min(width / 1000, height / logicalHeight);
    return { scale, x: (width - 1000 * scale) / 2, y: (height - logicalHeight * scale) / 2 };
  }
  function renderDrawing(ctx, lines, width, height, logicalHeight) {
    const matrix = transformFor(width, height, logicalHeight);
    ctx.clearRect(0, 0, width, height);
    ctx.save(); ctx.translate(matrix.x, matrix.y); ctx.scale(matrix.scale, matrix.scale);
    ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink;
    for (const line of lines) drawStroke(ctx, line);
    ctx.restore();
  }
  function resizeCanvas() {
    if (!context || canvas.getBoundingClientRect().width === 0) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.round(rect.width * ratio), height = Math.round(rect.height * ratio);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    renderDrawing(context, strokes, canvas.width, canvas.height, modelHeight);
  }
  function pathLength(lines) {
    return lines.reduce((sum, line) => sum + line.slice(1).reduce((length, point, index) => length + Math.hypot(point.x - line[index].x, point.y - line[index].y), 0), 0);
  }
  function hasSignature() {
    if (method === 'typed') return /[\p{L}\p{N}]/u.test(get('signature-name').value.trim()) && get('signature-name').value.trim().length >= 2;
    return strokes.some(line => line.length >= 3) && pathLength(strokes) >= 35;
  }
  function updateTools() {
    get('save-signature').disabled = saving || !hasSignature();
    get('undo-signature').disabled = !strokes.length;
    get('clear-signature').disabled = !strokes.length;
    get('signature-placeholder').hidden = strokes.length > 0;
  }
  function pointFrom(event) {
    const rect = canvas.getBoundingClientRect();
    const matrix = transformFor(rect.width, rect.height);
    return {
      x: Math.max(0, Math.min(1000, (event.clientX - rect.left - matrix.x) / matrix.scale)),
      y: Math.max(0, Math.min(modelHeight, (event.clientY - rect.top - matrix.y) / matrix.scale))
    };
  }
  function addPoint(event) {
    if (!stroke) return;
    const point = pointFrom(event), previous = stroke[stroke.length - 1];
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) >= .8) stroke.push(point);
  }
  function finishStroke(event) {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return;
    if (event && event.type === 'pointerup') addPoint(event);
    const lastPointer = pointerId;
    pointerId = null; stroke = null;
    if (canvas.hasPointerCapture(lastPointer)) canvas.releasePointerCapture(lastPointer);
    resizeCanvas(); updateTools();
  }
  canvas.addEventListener('pointerdown', event => {
    if (pointerId !== null || event.button !== 0 || method !== 'drawn' || !context) return;
    if (!strokes.length) {
      const rect = canvas.getBoundingClientRect();
      modelHeight = 1000 * rect.height / rect.width;
    }
    event.preventDefault(); showStatus();
    pointerId = event.pointerId; stroke = []; strokes.push(stroke);
    canvas.setPointerCapture(pointerId); addPoint(event); updateTools();
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId) return;
    const samples = event.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) addPoint(sample);
    resizeCanvas(); updateTools();
  });
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);
  canvas.addEventListener('lostpointercapture', finishStroke);
  get('undo-signature').addEventListener('click', () => { finishStroke(); strokes.pop(); resizeCanvas(); updateTools(); showStatus(); });
  get('clear-signature').addEventListener('click', () => { finishStroke(); strokes = []; resizeCanvas(); updateTools(); showStatus(); });
  get('signature-name').addEventListener('input', () => { updateTools(); showStatus(); });
  function setMethod(next) {
    finishStroke(); method = next;
    get('draw-signature-mode').setAttribute('aria-pressed', String(next === 'drawn'));
    get('type-signature-mode').setAttribute('aria-pressed', String(next === 'typed'));
    get('draw-signature-panel').hidden = next !== 'drawn';
    get('type-signature-panel').hidden = next !== 'typed';
    resizeCanvas(); updateTools(); showStatus();
  }
  get('draw-signature-mode').addEventListener('click', () => setMethod('drawn'));
  get('type-signature-mode').addEventListener('click', () => { setMethod('typed'); get('signature-name').focus(); });

  function signatureImage(record) {
    const output = document.createElement('canvas');
    output.width = 1200;
    output.height = Math.round(1200 * record.height / 1000);
    const ctx = output.getContext('2d');
    if (!ctx) throw Error('No pudimos crear la imagen de la firma. Inténtalo de nuevo.');
    if (record.method === 'drawn') renderDrawing(ctx, record.strokes, output.width, output.height, record.height);
    else {
      ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let size = 85;
      ctx.font = `italic ${size}px Georgia, serif`;
      while (ctx.measureText(record.name).width > output.width - 80 && size > 16) { size -= 1; ctx.font = `italic ${size}px Georgia, serif`; }
      ctx.fillText(record.name, output.width / 2, output.height / 2, output.width - 80);
    }
    return output.toDataURL('image/png');
  }
  function validRecord(record) {
    if (!record || record.version !== 1 || record.contractId !== contract.id || record.contractVersion !== contract.version || !['drawn', 'typed'].includes(record.method) || !Number.isFinite(Date.parse(record.signedAt))) return false;
    if (!Number.isFinite(record.height) || record.height < 150 || record.height > 1200) return false;
    if (record.method === 'typed') return typeof record.name === 'string' && record.name.trim().length >= 2 && record.name.length <= 100 && /[\p{L}\p{N}]/u.test(record.name);
    if (!Array.isArray(record.strokes) || record.strokes.length > 1000) return false;
    let points = 0;
    for (const line of record.strokes) {
      if (!Array.isArray(line) || line.length > 20000) return false;
      points += line.length;
      if (points > 100000 || line.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.x > 1000 || p.y < 0 || p.y > record.height)) return false;
    }
    return record.strokes.some(line => line.length >= 3) && pathLength(record.strokes) >= 35;
  }
  function loadSignature() {
    try {
      const raw = localStorage.getItem(key);
      if (raw && raw.length < 5 * 1024 * 1024) {
        const record = JSON.parse(raw);
        if (validRecord(record)) { signed = record; persisted = true; }
      }
    } catch { /* Signing still works in memory if browser storage is unavailable. */ }
  }
  function displaySignature() {
    const visibleSignature = Boolean(signed);
    get('saved-signature-image').hidden = !visibleSignature;
    get('signature-pending').hidden = visibleSignature;
    get('signature-form').hidden = visibleSignature && !editing;
    get('signed-contract-actions').hidden = !visibleSignature || editing;
    get('cancel-signature-edit').hidden = !visibleSignature || !editing;
    get('enter-without-signing').hidden = visibleSignature;
    get('contract-saved-banner').hidden = !visibleSignature || editing;
    if (signed) {
      get('saved-signature-image').src = signatureImage(signed);
      get('signature-date').textContent = `Firmado el ${new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date(signed.signedAt))}`;
      get('contract-saved-banner').querySelector('p').textContent = persisted
        ? 'Tu firma ya está guardada en este navegador.'
        : 'Tu firma está en esta visita. Descarga una copia para conservarla.';
    }
  }
  get('signature-form').addEventListener('submit', event => {
    event.preventDefault(); finishStroke();
    if (saving || !hasSignature()) return;
    saving = true; updateTools();
    try {
      const candidate = {
        version: 1, contractId: contract.id, contractVersion: contract.version,
        signedAt: new Date().toISOString(), method,
        height: method === 'drawn' ? modelHeight : 320,
        strokes: method === 'drawn' ? strokes.map(line => line.map(p => ({ x: p.x, y: p.y }))) : [],
        name: method === 'typed' ? get('signature-name').value.trim().normalize('NFC') : ''
      };
      if (!validRecord(candidate)) throw Error('No pudimos guardar ese trazo. Borra el recuadro y vuelve a firmar.');
      signatureImage(candidate); // Confirm that the image can render before replacing a saved signature.
      try {
        const json = JSON.stringify(candidate);
        localStorage.setItem(key, json);
        persisted = localStorage.getItem(key) === json;
      } catch { persisted = false; }
      signed = candidate; editing = false;
      displaySignature();
      showStatus(persisted ? 'Tu firma quedó guardada. Ya forma parte de nuestro contrato.' : 'La firma se añadió, pero este navegador no pudo guardarla. Descarga una copia antes de salir.', !persisted);
      get('signature-heading').scrollIntoView({ block: 'start', behavior: 'instant' });
      get('enter-story').focus({ preventScroll: true });
    } catch (error) { showStatus(error.message, true); }
    finally { saving = false; updateTools(); }
  });
  get('edit-signature').addEventListener('click', () => {
    editing = true; strokes = []; get('signature-name').value = ''; setMethod('drawn'); displaySignature(); resizeCanvas();
    get('signature-form').scrollIntoView({ block: 'center', behavior: 'instant' });
    get('draw-signature-mode').focus({ preventScroll: true });
  });
  get('cancel-signature-edit').addEventListener('click', () => { editing = false; displaySignature(); showStatus(); get('edit-signature').focus(); });

  function setView(next) {
    finishStroke(); view = next;
    welcome.hidden = next !== 'welcome';
    contractScreen.hidden = next !== 'contract';
    site.hidden = next !== 'story'; site.inert = next !== 'story';
    document.body.dataset.entryView = next;
    document.dispatchEvent(new CustomEvent('mkow:viewchange', { detail: next }));
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (next === 'contract') {
      displaySignature(); resizeCanvas(); get('contract-title').focus({ preventScroll: true });
    } else if (next === 'welcome') get('open-contract').focus({ preventScroll: true });
    else {
      const main = get('contenido');
      if (!main) { window.location.href = 'index.html'; return; }
      main.tabIndex = -1; main.focus({ preventScroll: true });
      // The existing reader observes its now-visible dimensions and lays out its pages.
    }
  }
  get('open-contract').addEventListener('click', () => { if (!signed) loadSignature(); setView('contract'); });
  get('back-to-welcome').addEventListener('click', () => setView('welcome'));
  get('enter-story').addEventListener('click', () => setView('story'));
  get('continue-saved').addEventListener('click', () => setView('story'));
  get('enter-without-signing').addEventListener('click', () => setView('story'));
  get('view-contract').addEventListener('click', () => setView('contract'));

  get('download-contract').addEventListener('click', () => {
    if (!signed) return;
    const copy = get('contract-document').cloneNode(true);
    for (const selector of ['#contract-saved-banner', '#signature-form', '#signature-status', '#signed-contract-actions', '#cancel-signature-edit', '#enter-without-signing', '#signature-pending']) copy.querySelector(selector)?.remove();
    copy.querySelector('.contract-heading>img')?.remove();
    copy.querySelector('#saved-signature-image').src = signatureImage(signed);
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    copy.removeAttribute('id');
    const documentCopy = document.implementation.createHTMLDocument(contract.title);
    documentCopy.documentElement.lang = 'es';
    const charset = documentCopy.createElement('meta'); charset.setAttribute('charset', 'utf-8');
    const viewport = documentCopy.createElement('meta'); viewport.name = 'viewport'; viewport.content = 'width=device-width, initial-scale=1';
    const style = documentCopy.createElement('style');
    style.textContent = 'body{margin:0;padding:30px 18px;background:#f8efea;color:#493439;font:19px/1.5 Georgia,serif}article{max-width:760px;margin:auto;padding:45px;background:#fffdf8}h1{font-size:40px;line-height:1.15}h2{font-size:28px;line-height:1.2;margin-top:32px}p,li{margin-bottom:1em}.contract-heading{text-align:center}.eyebrow{font:12px sans-serif;letter-spacing:.08em;text-transform:uppercase}.contract-signing{border-top:1px solid #d7c3c8;margin-top:35px;padding-top:24px}.contract-signatures{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:28px}.signature-line>span,.signature-line>p{font:12px sans-serif}.author-signature-space,.signed-image-space{height:110px;border-bottom:1px solid #a98a93}.author-signature-space img,.signed-image-space img{width:100%;height:100%;object-fit:contain}.contract-closing-note{font-style:italic;margin-top:35px}[hidden]{display:none}@media(max-width:540px){article{padding:22px}.contract-signatures{grid-template-columns:1fr}h1{font-size:34px}}@media print{body,article{background:#fff;padding:0}.contract-signatures{break-inside:avoid}}';
    documentCopy.head.prepend(charset); documentCopy.head.append(viewport, style); documentCopy.body.append(copy);
    const blob = new Blob(['<!DOCTYPE html>\n', documentCopy.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob), link = element('a');
    link.href = url; link.download = 'nuestro-primer-contrato-firmado.html'; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus('Copia firmada descargada. Puedes abrirla sin conexión e imprimirla o guardarla como PDF.');
  });
  new ResizeObserver(resizeCanvas).observe(canvas);
  if (!context) {
    get('draw-signature-mode').disabled = true;
    setMethod('typed');
  }
  loadSignature(); updateTools();
  // Every fresh visit starts at the lilies; a saved signature is restored on opening.
  document.body.dataset.entryView = view;
})();
