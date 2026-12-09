import { expect, test } from '@playwright/test';
import { onboard, tid } from './helpers';

test('responsive layout: sidebar tabs on laptop, bottom tabs on phone', async ({ page }, info) => {
  await onboard(page);
  const tab = tid(page, 'tab-home');
  const box = (await tab.boundingBox())!;
  const viewport = page.viewportSize()!;
  if (info.project.name === 'laptop') {
    expect(box.x).toBeLessThan(260);
    expect(box.y).toBeLessThan(viewport.height / 2);
  } else {
    expect(box.y).toBeGreaterThan(viewport.height - 120);
  }
  await page.goto('/tutors');
  const cards = page.locator('[data-testid^="tutor-card-"]').filter({ visible: true });
  const a = (await cards.nth(0).boundingBox())!;
  const b = (await cards.nth(1).boundingBox())!;
  if (info.project.name === 'laptop') expect(Math.abs(a.y - b.y)).toBeLessThan(4); // side by side
  else expect(b.y).toBeGreaterThan(a.y + a.height - 4); // stacked
});
