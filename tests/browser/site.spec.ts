import { test, expect } from '@playwright/test';
import { products } from '../../src/data/products';
import { projects } from '../../src/data/projects';
import { readFileSync } from 'node:fs';

test('inquiry export retains materials, handles, and optional uploaded references without claiming delivery', async ({
  page,
}) => {
  await page.goto(
    '/en/contact?product=demo-kitchen&cabinet_door=sage-matte&drawer_front=charcoal&handle=black-metal',
  );
  await page.getByLabel('Full name', { exact: false }).fill('Test Visitor');
  await page.getByLabel('Phone number', { exact: false }).fill('+976 9911 2233');
  await page.getByLabel('Email address', { exact: false }).fill('visitor@example.com');
  await page
    .getByLabel('Your project', { exact: false })
    .fill('Please include the chosen sample finishes with this furniture inquiry.');
  await page.locator('#reference').setInputFiles({
    name: 'reference.jpg',
    mimeType: 'image/jpeg',
    buffer: readFileSync('public/brand/entimo-logo-original.jpg'),
  });
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download your inquiry', exact: true }).click();
  const downloaded = await pending;
  const inquiry = JSON.parse(readFileSync((await downloaded.path())!, 'utf8'));
  expect(inquiry.delivery).toEqual({ sent: false, mode: 'demo' });
  expect(inquiry.configuration.materials.cabinet_door).toBe('sage-matte');
  expect(inquiry.configuration.materials.drawer_front).toBe('charcoal');
  expect(inquiry.configuration.materials.handle).toBe('black-metal');
  expect(inquiry.configuration.modelName).toBe('/models/kitchen/demo.glb');
  expect(inquiry.productId).toBe('demo-kitchen');
  expect(inquiry.referenceImage.filename).toBe('reference.jpg');
  expect(inquiry.referenceImage.dataUrl).toMatch(/^data:image\/jpeg;base64,/);
  await expect(page.getByRole('status')).toContainText('No message has been sent');
});

test('default route, localized pages, metadata, and mobile layouts', async ({
  page,
  request,
}, testInfo) => {
  const response = await request.get('/', { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/\/mn$/);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const locale of ['mn', 'en']) {
    for (const path of [
      '',
      '/about',
      '/products',
      '/manufacturing',
      '/projects',
      '/materials',
      '/contact',
    ]) {
      const result = await page.goto(`/${locale}${path}`);
      expect(result?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.locator('link[rel="alternate"][hreflang="mn"]').count()).toBe(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        `${locale}${path} must not overflow`,
      ).toBe(true);
    }
  }
  await page.goto('/mn');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  await expect(page.locator('.hero .button')).toBeInViewport({ ratio: 0.8 });
  await page.screenshot({ path: `artifacts/home-${testInfo.project.name}.png`, fullPage: false });
  await page.goto('/en/products/quiet-kitchen');
  await expect(page.locator('h1')).toContainText('quiet kitchen');
  expect(errors).toEqual([]);
});

test('every product and project detail responds in both languages', async ({ request }) => {
  const paths = [
    ...products.map((product) => `/products/${product.slug}`),
    ...projects.map((project) => `/projects/${project.id}`),
  ];
  for (const locale of ['mn', 'en']) {
    for (const path of paths) {
      const response = await request.get(`/${locale}${path}`);
      expect(response.status(), `${locale}${path}`).toBe(200);
      const html = await response.text();
      expect(html).toContain(`lang="${locale}"`);
      expect(html).toContain(`/${locale}${path}`);
    }
  }
});

test('official project galleries, lightbox controls, language preservation and furniture quote context', async ({
  page,
}, testInfo) => {
  await page.goto('/en/projects');
  await expect(page.locator('.project-card')).toHaveCount(6);
  await page.locator('[data-project="casa-da-vinci-127"] .project-card-photo').click();
  await expect(page).toHaveURL('/en/projects/casa-da-vinci-127');
  await expect(page.locator('[data-project-book]')).toHaveAttribute('data-photo-count', '6');
  await page.locator('.book-base-page button.book-photo-open').first().click();
  const lightbox = page.locator('.gallery-lightbox');
  await expect(lightbox).toBeVisible();
  await lightbox.getByRole('button', { name: 'Next photograph', exact: true }).click();
  await expect(lightbox.locator('.lightbox-bottom p')).toContainText('2 of 6');
  if (testInfo.project.name === 'desktop') {
    await page.keyboard.press('ArrowLeft');
    await expect(lightbox.locator('.lightbox-bottom p')).toContainText('1 of 6');
    await page.keyboard.press('Escape');
  } else await lightbox.getByRole('button', { name: 'Close gallery', exact: true }).click();
  await expect(lightbox).not.toBeVisible();
  await expect(page.locator('.book-base-page button.book-photo-open').first()).toBeFocused();
  await page.getByRole('button', { name: 'Монгол хэл', exact: true }).first().click();
  await expect(page).toHaveURL('/mn/projects/casa-da-vinci-127');
  await expect(page.locator('h1')).toContainText('127 м²');
  await page.goto('/en/projects/casa-da-vinci-260');
  await expect(page.locator('[data-project-book]')).toHaveAttribute('data-photo-count', '12');
  await expect(page.locator('.area-discrepancy')).toContainText('270 m²');
  await page.screenshot({
    path: `artifacts/project-${testInfo.project.name}.png`,
    fullPage: false,
  });
  await page.goto('/en/products/garden-city-kitchen');
  await expect(page.locator('.product-info')).toContainText('official 3D model');
  await page
    .locator('.product-info')
    .getByRole('link', { name: 'Request a quote', exact: true })
    .click();
  await expect(page.locator('.product-reference')).toContainText('GARDEN CITY');
  await expect(page.locator('#category')).toHaveValue('kitchen');
  await expect(page.locator('input[name="productId"]')).toHaveValue('garden-city-kitchen');
  await page.goto('/en/contact?category=institutional');
  await expect(page.locator('#category')).toHaveValue('institutional');
});

test('catalog filtering, material filtering, and mobile menu links', async ({ page }, testInfo) => {
  await page.goto('/en/products');
  await expect(page.locator('.product-card')).toHaveCount(19);
  await page.getByRole('button', { name: 'Bedroom', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'All spaces', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(19);
  await page.goto('/en/materials');
  await page.getByRole('button', { name: 'Stone', exact: true }).click();
  await expect(page.locator('.material-card')).toHaveCount(2);
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('link', { name: /Our story/ })
      .click();
    await expect(page).toHaveURL('/en/about');
    await expect(page.getByRole('dialog')).not.toBeVisible();
  }
});

test('3D loads and materials update the render, selection survives language switching and inquiry handoff', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/en/configurator?product=demo-kitchen');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.viewer-canvas')).toHaveAttribute('data-model-ready', 'true', {
    timeout: 60000,
  });
  await expect(page.getByText('Preparing your perspective…')).not.toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(1200);
  const before = await page.locator('canvas').screenshot();
  await page.getByRole('button', { name: 'Soft sage · Matte board effect', exact: true }).click();
  await page.waitForTimeout(700);
  const after = await page.locator('canvas').screenshot();
  expect(before.equals(after)).toBe(false);
  await expect(page).toHaveURL(/cabinet_door=sage-matte/);
  await page.getByRole('button', { name: 'Drawer fronts', exact: true }).click();
  const drawersBefore = await page.locator('canvas').screenshot();
  await page.getByRole('button', { name: 'Deep charcoal · Solid matte', exact: true }).click();
  await page.waitForTimeout(700);
  const drawersAfter = await page.locator('canvas').screenshot();
  expect(drawersBefore.equals(drawersAfter)).toBe(false);
  await expect(page).toHaveURL(/drawer_front=charcoal/);
  await expect(page).toHaveURL(/cabinet_door=sage-matte/);
  await page.getByRole('button', { name: 'Cabinet doors', exact: true }).click();
  await page.getByRole('button', { name: 'Монгол хэл', exact: true }).first().click();
  await expect(page).toHaveURL(/\/mn\/configurator\?.*cabinet_door=sage-matte/);
  await expect(
    page.getByRole('button', { name: 'Зөөлөн ногоон · Матт хавтангийн төрх' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'English', exact: true }).first().click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Reset view', exact: true }).click();
  await page.getByRole('button', { name: 'Inspect the interior', exact: true }).click();
  await page.waitForTimeout(1400);
  await expect(
    page.getByRole('button', { name: 'Close cabinet fronts', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .locator('canvas')
    .screenshot({ path: `artifacts/interior-${testInfo.project.name}.png` });
  await page.getByRole('button', { name: 'Close cabinet fronts', exact: true }).click();
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    (document.activeElement as HTMLElement)?.blur();
  });
  await page.waitForTimeout(700);
  await page.screenshot({
    path: `artifacts/configurator-${testInfo.project.name}.png`,
    fullPage: true,
  });
  const savedPreview = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a preview', exact: true }).click();
  await savedPreview;
  await expect(page.locator('.configurator-panel .toast')).toContainText('available to attach');
  await page.locator('.configurator-panel').getByRole('link', { name: 'Request a quote' }).click();
  await expect(page).toHaveURL(/\/en\/contact\?.*cabinet_door=sage-matte/);
  await expect(page.getByText('Your configuration is attached')).toBeVisible();
  await expect(page.locator('.config-summary')).toContainText('Soft sage');
  await expect(page.getByText('Demonstration mode', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: 'Include the 3D preview image', exact: true }),
  ).toBeChecked();
  await page.getByLabel('Full name', { exact: false }).fill('Test Visitor');
  await page.getByLabel('Phone number', { exact: false }).fill('+976 9911 2233');
  await page.getByLabel('Email address', { exact: false }).fill('visitor@example.com');
  await page
    .getByLabel('Your project', { exact: false })
    .fill('I am planning kitchen furniture and would like to discuss these sample finishes.');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download your inquiry' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ENTIMO-inquiry-en.json');
  await expect(page.getByRole('status')).toContainText('No message has been sent');
  expect(errors).toEqual([]);
});

test('inquiry endpoint validates origin, payloads, and never reports fake success', async ({
  request,
}) => {
  expect((await request.get('/api/inquiry')).status()).toBe(200);
  const hostile = await request.post('/api/inquiry', {
    headers: { origin: 'https://unrelated.example' },
    multipart: { name: 'Test' },
  });
  expect(hostile.status()).toBe(403);
  const valid = {
    locale: 'en',
    name: 'Test Visitor',
    phone: '+976 9911 2233',
    email: 'visitor@example.com',
    category: 'kitchen',
    description: 'Please help me plan my kitchen furniture.',
    startedAt: String(Date.now() - 5000),
  };
  const invalid = await request.post('/api/inquiry', {
    headers: { origin: process.env.ENTIMO_TEST_URL || 'http://localhost:3000' },
    multipart: { ...valid, email: 'invalid' },
  });
  expect(invalid.status()).toBe(422);
  const demo = await request.post('/api/inquiry', {
    headers: { origin: process.env.ENTIMO_TEST_URL || 'http://localhost:3000' },
    multipart: valid,
  });
  expect(demo.status()).toBe(503);
  expect((await demo.json()).code).toBe('DEMO');
});

test('all seven models load, camera actions work, and reset restores original finishes', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const models: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) models.push(request.url());
  });
  await page.goto('/en');
  expect(models).toHaveLength(0);
  await page.goto('/en/configurator');
  await expect(page.locator('canvas')).toBeVisible();
  for (const id of [
    'demo-wardrobe',
    'demo-living-room',
    'demo-bedroom',
    'demo-bathroom',
    'demo-entrance',
    'demo-custom',
    'demo-kitchen',
  ]) {
    await page.locator('#design').selectOption(id);
    await expect(page.locator('#design')).toHaveValue(id);
    await expect(page.locator('.viewer-canvas')).toHaveAttribute('data-model-id', id);
    await expect(page.locator('.viewer-canvas')).toHaveAttribute('data-model-ready', 'true', {
      timeout: 60000,
    });
    await expect(page.locator('.viewer-error')).not.toBeVisible();
    await expect
      .poll(() => models.some((url) => url.includes(`/${id.replace('demo-', '')}/`)))
      .toBe(true);
    await expect(page.getByText('Preparing your perspective…')).not.toBeVisible();
    if (testInfo.project.name === 'desktop')
      await page.locator('canvas').screenshot({ path: `artifacts/model-${id}.png` });
  }
  await page.getByRole('button', { name: 'Soft sage · Matte board effect', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Soft sage · Matte board effect', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Reset finishes', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Quiet taupe · Matte board effect', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  const save = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a preview', exact: true }).click();
  expect((await save).suggestedFilename()).toMatch(/\.png$/);
  expect(errors).toEqual([]);
});
