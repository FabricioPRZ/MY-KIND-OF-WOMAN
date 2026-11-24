const { test, expect } = require('@playwright/test');
async function audioFixture(page) {
  // A silent WAV is a test fixture, never a substitute for the supplied song.
  const samples = 8000, buffer = Buffer.alloc(44 + samples * 2);
  buffer.write('RIFF'); buffer.writeUInt32LE(buffer.length - 8, 4); buffer.write('WAVE', 8);
  buffer.write('fmt ', 12); buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(8000, 24); buffer.writeUInt32LE(16000, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(samples * 2, 40);
  await page.route('**/music-config.js', route => route.fulfill({ contentType: 'text/javascript', body: 'window.MKOW_MUSIC = {src:"test-song.wav",title:"Nuestra canción"};' }));
  await page.route('**/test-song.wav', route => route.fulfill({ contentType: 'audio/wav', body: buffer }));
}
test('background music starts on opening, pauses, remembers volume and avoids competing audio', async ({ page }) => {
  await audioFixture(page); await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/'); await expect(page.locator('#background-player')).toBeHidden();
  expect(await page.locator('#background-song').evaluate(audio => audio.paused)).toBe(true);
  await page.locator('#open-contract').click(); await expect(page.locator('#background-player')).toBeVisible();
  await expect.poll(() => page.locator('#background-song').evaluate(audio => audio.paused)).toBe(false);
  await page.locator('#music-options').click(); await page.locator('#music-volume').fill('55');
  expect(await page.locator('#background-song').evaluate(audio => audio.volume)).toBe(.55);
  await page.locator('#music-toggle').click(); await page.reload(); await page.locator('#open-contract').click();
  expect(await page.locator('#background-song').evaluate(audio => audio.paused)).toBe(true);
  expect(await page.locator('#background-song').evaluate(audio => audio.volume)).toBe(.55);
  await page.locator('#music-toggle').click(); await expect.poll(() => page.locator('#background-song').evaluate(audio => audio.paused)).toBe(false);
  await page.locator('#enter-without-signing').click();
  await page.locator('video').dispatchEvent('play'); expect(await page.locator('#background-song').evaluate(audio => audio.paused)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('#pagination-status')).toBeHidden();
  await page.locator('#reader').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/reader-player-320.png' });
  await page.locator('#view-contract').click(); await page.locator('#back-to-welcome').click();
  await expect(page.locator('#background-player')).toBeHidden();
  await expect(page.locator('button:visible')).toHaveCount(1);
});
test('blocked autoplay provides a manual retry with no false playing state', async ({ page }) => {
  await audioFixture(page);
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError')); });
  await page.goto('/'); await page.locator('#open-contract').click();
  await expect(page.locator('#music-error')).toContainText('Toca reproducir');
  await expect(page.locator('#music-state')).toHaveText('En pausa');
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-label', 'Reproducir música de fondo');
});
test('the supplied song loads and plays after opening on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/'); await page.locator('#open-contract').click();
  await expect.poll(() => page.locator('#background-song').evaluate(audio => audio.readyState), { timeout: 15000 }).toBeGreaterThanOrEqual(2);
  await expect.poll(() => page.locator('#background-song').evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
  await expect(page.locator('#music-error')).toBeHidden();
  await page.locator('#signature-canvas').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/signature-with-song-390.png' });
  await page.locator('#music-toggle').click();
  await expect(page.locator('#music-state')).toHaveText('En pausa');
});
