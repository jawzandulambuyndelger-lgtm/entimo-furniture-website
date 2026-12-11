import { test, expect, type Page } from '@playwright/test';

const reader = (page: Page) => page.locator('[data-project-book="casa-da-vinci-127"]');

test('project photo book keeps the existing product image gallery working', async ({ page }) => {
  await page.goto('/mn/products/garden-city-kitchen');
  await expect(page.locator('[data-project-book]')).toHaveCount(0);
  const images = page.locator('.gallery-thumbnail');
  await expect(images).toHaveCount(2);
  await images.first().click();
  const lightbox = page.locator('.gallery-lightbox');
  await expect(lightbox).toBeVisible();
  await lightbox.getByRole('button', { name: 'Дараагийн зураг', exact: true }).click();
  await expect(lightbox.locator('.lightbox-bottom p')).toContainText('2 / 2');
  await lightbox.getByRole('button', { name: 'Дараагийн зураг', exact: true }).click();
  await expect(lightbox.locator('.lightbox-bottom p')).toContainText('1 / 2');
  await page.keyboard.press('Escape');
  await expect(lightbox).not.toBeVisible();
  await expect(images.first()).toBeFocused();
});

test('project photo book preserves native navigation and bounded turns', async ({
  page,
}, testInfo) => {
  await page.goto('/mn/projects');
  const card = page.locator('[data-project="casa-da-vinci-127"]');
  await card.getByRole('link', { name: 'Төсөл үзэх', exact: true }).click();
  await expect(page).toHaveURL('/mn/projects/casa-da-vinci-127');
  const book = reader(page);
  await expect(book).toHaveAttribute('data-entered', 'true');
  await expect(book).toBeFocused();
  await expect(book).toHaveAttribute('data-photo-count', '6');
  await expect(book.getByRole('button', { name: 'Өмнөх хуудас', exact: true })).toBeDisabled();
  await book.getByRole('button', { name: 'Дараагийн хуудас', exact: true }).click();
  const sheet = book.locator('.book-turning-sheet');
  await expect(sheet).toHaveCount(1);
  const milliseconds = await sheet.evaluate(
    (element) => parseFloat(getComputedStyle(element).animationDuration) * 1000,
  );
  expect(milliseconds).toBeGreaterThanOrEqual(600);
  expect(milliseconds).toBeLessThanOrEqual(900);
  await expect(sheet.locator('.book-sheet-back')).toHaveCSS('backface-visibility', 'hidden');
  await expect(book).toHaveAttribute(
    'data-current-page',
    testInfo.project.name === 'mobile' ? '2' : '3',
  );
  await expect(book).toHaveAttribute('data-turning', 'false');
  await page.keyboard.press('ArrowLeft');
  await expect(book).toHaveAttribute('data-current-page', '1');
  await expect(book).toHaveAttribute('data-turning', 'false');
  for (let i = 0; i < 6; i++) {
    const next = book.getByRole('button', { name: 'Дараагийн хуудас', exact: true });
    if (await next.isDisabled()) break;
    await next.click();
    await expect(book).toHaveAttribute('data-turning', 'false');
  }
  await expect(book.getByRole('button', { name: 'Дараагийн хуудас', exact: true })).toBeDisabled();
  await page.goBack();
  await expect(page).toHaveURL('/mn/projects');
  await expect(page.locator('.is-book-opening')).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL('/mn/projects/casa-da-vinci-127');
  await reader(page).getByRole('link', { name: 'Төслүүд рүү буцах', exact: true }).click();
  await expect(page).toHaveURL('/mn/projects');
  await expect(page.locator('.project-card')).toHaveCount(6);
});

test('project photo book adapts to desktop tablet and compact mobile screens', async ({ page }) => {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 820, height: 1180 },
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/en/projects/casa-da-vinci-127');
    const book = reader(page);
    await expect(book).toHaveAttribute('data-view', viewport.width <= 760 ? 'single' : 'spread');
    await book.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const stage = await book.locator('.project-book-stage').boundingBox();
    expect(stage!.x).toBeGreaterThanOrEqual(0);
    expect(stage!.x + stage!.width).toBeLessThanOrEqual(viewport.width);
    expect(stage!.height).toBeLessThan(viewport.height);
    await expect(book.locator('.book-base-page img').first()).toHaveCSS('object-fit', 'contain');
    await book.getByRole('button', { name: 'Next page', exact: true }).click();
    await expect(book).toHaveAttribute('data-current-page', viewport.width <= 760 ? '2' : '3');
    await expect(book).toHaveAttribute('data-turning', 'false');
    for (const src of await book
      .locator('.book-base-page img')
      .evaluateAll((images) => images.map((img) => (img as HTMLImageElement).src)))
      expect(decodeURIComponent(src)).toContain('casa-da-vinci-127');
  }
});

test('project photo book respects browser reduced motion settings', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/mn/projects');
  await page.locator('[data-project="casa-da-vinci-127"] .project-card-photo').click();
  await expect(page).toHaveURL('/mn/projects/casa-da-vinci-127');
  const book = reader(page);
  await expect(book).toHaveAttribute('data-entered', 'true');
  await book.getByRole('button', { name: 'Дараагийн хуудас', exact: true }).click();
  await expect(book).toHaveAttribute(
    'data-current-page',
    testInfo.project.name === 'mobile' ? '2' : '3',
  );
  await expect(book.locator('.book-turning-sheet')).toHaveCount(0);
  await expect(book).toHaveAttribute('aria-busy', 'false');
});

test('project photo book accepts native mobile swipes and retains vertical scrolling', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Native touch is checked in the mobile browser profile.');
  await page.goto('/mn/projects/casa-da-vinci-127');
  const book = reader(page);
  await expect(book).toHaveAttribute('data-view', 'single');
  await book.scrollIntoViewIfNeeded();
  const session = await page.context().newCDPSession(page);
  async function swipe(horizontal: number, vertical = 0) {
    const stage = await book.locator('.project-book-stage').boundingBox();
    const x = stage!.x + stage!.width / 2 - horizontal / 2,
      y = Math.max(150, stage!.y + stage!.height / 2 - vertical / 2);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++)
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + (horizontal * i) / 5, y: y + (vertical * i) / 5 }],
      });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await swipe(-160);
  await expect(book).toHaveAttribute('data-current-page', '2');
  await expect(book).toHaveAttribute('data-turning', 'false');
  await expect(book.locator('dialog')).not.toBeVisible();
  await swipe(160);
  await expect(book).toHaveAttribute('data-current-page', '1');
  await expect(book).toHaveAttribute('data-turning', 'false');
  await swipe(0, 100);
  await expect(book).toHaveAttribute('data-current-page', '1');
  await expect(book.locator('dialog')).not.toBeVisible();
  await session.detach();
});
