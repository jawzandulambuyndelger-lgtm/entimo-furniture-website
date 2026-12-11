import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const base = process.env.ENTIMO_CAPTURE_URL || 'http://localhost:3000';
const ids = [
  'demo-kitchen',
  'demo-wardrobe',
  'demo-living-room',
  'demo-bedroom',
  'demo-bathroom',
  'demo-entrance',
  'demo-custom',
];
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  page.setDefaultTimeout(90000);
  await fs.mkdir('public/images/demos', { recursive: true });
  await page.goto(`${base}/en/configurator`);
  for (const id of ids) {
    if (id !== 'demo-kitchen') await page.locator('#design').selectOption(id);
    await page.locator(`.viewer-canvas[data-model-id="${id}"][data-model-ready="true"]`).waitFor();
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save a preview', exact: true }).click();
    const download = await pending;
    const file = await download.path();
    const rendered = await sharp(file).trim({ threshold: 9 }).toBuffer();
    const meta = await sharp(rendered).metadata();
    const pad = Math.round(Math.max(meta.width, meta.height) * 0.09);
    await sharp(rendered)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#efeeeb' })
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 89 })
      .toFile(`public/images/demos/${id}.webp`);
    console.log(`Captured actual GLB preview: ${id}`);
  }
} finally {
  await browser.close();
}
