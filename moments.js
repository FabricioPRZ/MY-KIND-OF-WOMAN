'use strict';
(() => {
  const book = window.RELATIONSHIP_BOOK;
  const passages = [
    ['capitulo-1', 'No necesito que un calendario'],
    ['capitulo-6', 'Hay algo muy bonito en descubrir'],
    ['capitulo-7', 'Hay algo especial en saber'],
    ['capitulo-8', 'Pero estar contigo me permite'],
    ['capitulo-10', 'Y me gusta que tengamos sueños']
  ].map(([id, beginning]) => ({
    chapter: book.chapters.find(chapter => chapter.id === id),
    text: book.pages.flatMap(page => page.paragraphs).find(paragraph => paragraph.text.startsWith(beginning))?.text
  })).filter(passage => passage.chapter && passage.text);
  let current = 0;
  function show() {
    document.getElementById('moment-quote').textContent = `«${passages[current].text}»`;
    document.getElementById('moment-chapter').textContent = passages[current].chapter.title;
  }
  document.getElementById('next-moment').addEventListener('click', () => { current = (current + 1) % passages.length; show(); });
  document.getElementById('read-moment').addEventListener('click', () => document.dispatchEvent(new CustomEvent('mkow:read-chapter', { detail: passages[current].chapter.id })));
  show();
})();
