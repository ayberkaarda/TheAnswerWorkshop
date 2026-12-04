import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const url = process.env.SCREENSHOT_URL || 'https://ayberkaarda.github.io/TheAnswerWorkshop/';
const out = new URL('../docs/images/', import.meta.url);
await mkdir(out, { recursive: true });
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({
  headless: true,
  ...(existsSync(chrome) ? { executablePath: chrome } : {}),
  args: ['--enable-unsafe-swiftshader'],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
async function capture(name, fullPage = true) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL(name + '.png', out)), fullPage, animations: 'disabled' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (overflow) throw new Error('Horizontal overflow in ' + name);
}
try {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.getByRole('switch', { name: 'Animations', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Animations', exact: true })).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('.machine-pin')).toHaveCount(5);
  await page.getByRole('tab', { name: /RAG/ }).click();
  await page.getByRole('button', { name: 'Source-grounded answer', exact: true }).click();
  await page.evaluate(() => scrollTo(0, 0));
  await capture('workshop-light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await capture('workshop-dark');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Animations' })).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.locator('.top-nav').getByRole('link', { name: 'Concept index' }).click();
  await expect(page.locator('.term-card')).toHaveCount(32);
  await capture('concept-index');
  await page.locator('.term-card').filter({ has: page.getByRole('heading', { name: 'RAG', exact: true }) }).click();
  await expect(page.getByRole('heading', { name: 'How does it work?' })).toBeVisible();
  await capture('concept-rag');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Türkçe', exact: true }).click();
  await page.locator('.masthead .brand').click();
  await capture('mobile-light');
  await page.getByRole('button', { name: 'Koyu temaya geç' }).click();
  await capture('mobile-dark');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({ url, screenshots: 6, javascriptErrors: errors, checks: ['theme persistence', 'motion persistence', '32 concepts', 'expanded RAG content', 'no horizontal overflow'] }, null, 2));
} finally {
  await browser.close();
}
