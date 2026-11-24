const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('contract.js', 'utf8'), context);
const contract = context.window.RELATIONSHIP_CONTRACT;
const key = `mkow-contract-signature-v1:${contract.id}:${contract.version}`;
async function open(page) { await page.goto('/'); await page.locator('#open-contract').click(); }
async function sign(page) {
  await page.locator('#signature-canvas').scrollIntoViewIfNeeded();
  const rect = await page.locator('#signature-canvas').boundingBox();
  await page.mouse.move(rect.x + rect.width * .2, rect.y + rect.height * .7);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * .4, rect.y + rect.height * .2, { steps: 12 });
  await page.mouse.move(rect.x + rect.width * .5, rect.y + rect.height * .7, { steps: 12 });
  await page.mouse.move(rect.x + rect.width * .8, rect.y + rect.height * .4, { steps: 12 });
  await page.mouse.up();
}
async function fits(page) { expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); }

test('contract contains exactly the supplied prose and original author signature', async ({ page }) => {
  await open(page);
  await expect(page.locator('#contract-body li')).toHaveCount(10);
  const source = fs.readFileSync('Nuestro_primer_contrato.md', 'utf8').split(/\n\s*\n/).slice(1).filter(chunk => chunk.trim() && chunk.trim() !== '---' && !/^\*\*(Mi firma|Tu firma|Fecha)/.test(chunk) && !chunk.startsWith('*Nuestro primer contrato.')).join('\n').replace(/^## /gm, '').replace(/^\d+\. /gm, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  expect((await page.locator('#contract-body').innerText()).replace(/\s+/g, ' ').trim()).toBe(source);
  expect(contract.authorSignature).toBe('data:image/png;base64,' + fs.readFileSync('draw-signature.png').toString('base64'));
  await expect.poll(() => page.locator('#author-signature-image').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
});

test('draw, undo, save, restore, cancel edits and export both signatures offline', async ({ page }) => {
  await open(page); await expect(page.locator('#save-signature')).toBeDisabled();
  await sign(page); await expect(page.locator('#save-signature')).toBeEnabled();
  await page.locator('#undo-signature').click(); await expect(page.locator('#save-signature')).toBeDisabled();
  await sign(page); await page.locator('#save-signature').click();
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  expect(stored.strokes[0].length).toBeGreaterThan(10);
  const image = await page.locator('#saved-signature-image').getAttribute('src');
  await page.reload(); await expect(page.locator('#welcome-screen')).toBeVisible();
  await page.locator('#open-contract').click(); await expect(page.locator('#contract-saved-banner')).toContainText('guardada');
  await expect(page.locator('#saved-signature-image')).toHaveAttribute('src', image);
  await page.locator('#edit-signature').click(); await sign(page);
  await page.locator('#cancel-signature-edit').click();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)).toEqual(stored);
  const downloadEvent = page.waitForEvent('download'); await page.locator('#download-contract').click();
  const download = await downloadEvent;
  const exported = fs.readFileSync(await download.path(), 'utf8');
  expect(exported).toContain(contract.authorSignature); expect(exported).toContain(image);
  expect(exported).not.toContain('<script'); expect(exported).not.toContain('<canvas');
  expect(exported).not.toContain('src="public/');
  await page.locator('#enter-story').click(); await expect(page.locator('#site-content')).toBeVisible();
  await page.locator('#view-contract').click(); await expect(page.locator('#saved-signature-image')).toHaveAttribute('src', image);
});

test('touch signing survives rotation and does not scroll the document', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const page = await ctx.newPage(); await open(page);
  await page.locator('#signature-canvas').scrollIntoViewIfNeeded();
  const rect = await page.locator('#signature-canvas').boundingBox();
  const y = await page.evaluate(() => scrollY);
  const client = await ctx.newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x + 30, y: rect.y + 120 }] });
  for (let i = 1; i < 20; i++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: rect.x + 30 + i * 9, y: rect.y + 100 - 40 * Math.sin(i / 3) }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(page.locator('#save-signature')).toBeEnabled();
  await page.setViewportSize({ width: 844, height: 390 }); await fits(page);
  await page.locator('#save-signature').click();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  expect(saved.strokes[0].length).toBeGreaterThan(10);
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page);
  await expect(page.locator('#saved-signature-image')).toBeVisible();
  await ctx.close();
});

test('keyboard signature and failed storage give an honest downloadable result', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); }; });
  await open(page); await page.locator('#type-signature-mode').click();
  await page.locator('#signature-name').fill('Mi nombre'); await page.locator('#save-signature').click();
  await expect(page.locator('#signature-status')).toContainText('no pudo guardarla');
  await expect(page.locator('#saved-signature-image')).toBeVisible();
  await expect(page.locator('#download-contract')).toBeVisible();
});

test('invalid or outdated saved signatures never bypass the unsigned form', async ({ page }) => {
  for (const data of ['{broken', JSON.stringify({ version: 1, contractId: contract.id, contractVersion: 'outdated', method: 'typed', height: 320, name: 'Nombre', signedAt: new Date().toISOString() })]) {
    await page.goto('/'); await page.evaluate(({ key, data }) => localStorage.setItem(key, data), { key, data });
    await page.reload(); await page.locator('#open-contract').click();
    await expect(page.locator('#signature-form')).toBeVisible();
    await expect(page.locator('#saved-signature-image')).toBeHidden();
  }
});

for (const width of [320, 390, 768, 1440]) test(`all views fit at ${width}px with accessible controls and existing content`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/'); await fits(page);
  await expect(page.locator('button:visible')).toHaveCount(1);
  await page.screenshot({ path: `test-results/welcome-${width}.png` });
  await page.locator('#open-contract').click(); await fits(page);
  await page.screenshot({ path: `test-results/contract-${width}.png` });
  await page.locator('#signature-canvas').scrollIntoViewIfNeeded(); await fits(page);
  await page.screenshot({ path: `test-results/signature-${width}.png` });
  await page.locator('#enter-without-signing').click();
  await expect(page.locator('#pagination-status')).toBeHidden(); await fits(page);
  await page.screenshot({ path: `test-results/story-${width}.png` });
  for (const section of ['#nosotros', '#recuerdos', '#reader', '#carta', '#cancion', '.little-moments', '.site-footer']) {
    await page.locator(section).scrollIntoViewIfNeeded(); await fits(page);
  }
  await page.locator('.little-moments').screenshot({ path: `test-results/moments-${width}.png` });
  const quote = await page.locator('#moment-quote').textContent();
  await page.locator('#next-moment').click(); await expect(page.locator('#moment-quote')).not.toHaveText(quote);
  await page.locator('#read-moment').click();
  await expect(page.locator('#book-page')).toContainText('¿Ya desayunaste?');
  await page.locator('#random-memory').click(); await expect(page.locator('#lightbox')).toBeVisible();
  await page.locator('#close-lightbox').click();
  expect(errors).toEqual([]);
});
