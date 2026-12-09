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
  await page.waitForTimeout(1200); // let the staggered entrance animation settle
  const a = (await cards.nth(0).boundingBox())!;
  const b = (await cards.nth(1).boundingBox())!;
  if (info.project.name === 'laptop') expect(Math.abs(a.y - b.y)).toBeLessThan(4); // side by side
  else expect(b.y).toBeGreaterThan(a.y + a.height - 4); // stacked
});

test('Get Started reveals and focuses the role choices at this screen size', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/welcome');
  await expect(tid(page, 'role-parent')).toHaveCount(0);
  await tid(page, 'get-started').click();
  await expect(tid(page, 'role-parent')).toBeVisible();
  await expect(tid(page, 'role-parent')).toBeFocused();
  await tid(page, 'role-parent').click();
  await tid(page, 'continue-role').click();
  await expect(page).toHaveURL(/create-profile\?role=parent/);
});
