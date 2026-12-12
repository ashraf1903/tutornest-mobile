import { expect, test } from '@playwright/test';
import { onboard, tid } from './helpers';

const snap = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('tutornest:snapshot')!));

test('parent dashboard: rich data, homework toggle persists after refresh', async ({ page }) => {
  await onboard(page, 'parent');
  await expect(tid(page, 'child-hero')).toContainText('Kavin · Class 8');
  await expect(tid(page, 'next-class')).toContainText('Book a class to see your next session here.');
  await expect(tid(page, 'stat-classes')).toHaveAttribute('aria-label', 'Classes this month: 12');
  await expect(tid(page, 'weekly-minutes')).toHaveAttribute('aria-label', /Sat 90m/);
  await expect(tid(page, 'activity-feed')).toContainText('Priya Sharma sent a message about fractions');
  await expect(tid(page, 'homework-panel')).toContainText('3 due');
  await tid(page, 'homework-hw-1').click();
  await expect(tid(page, 'homework-hw-1')).toHaveAttribute('aria-checked', 'true');
  await expect(tid(page, 'homework-panel')).toContainText('2 due');
  expect((await snap(page)).dashboard.homework.find((h: { id: string }) => h.id === 'hw-1').done).toBe(true);
  await page.reload();
  await expect(tid(page, 'homework-hw-1')).toHaveAttribute('aria-checked', 'true');
});

test('student dashboard: XP, streak, goals and badges', async ({ page }) => {
  await onboard(page, 'student');
  await expect(tid(page, 'next-class')).toContainText('Book a class to see your next session here.');
  await expect(tid(page, 'student-hero')).toContainText('1,240 XP');
  await expect(tid(page, 'student-hero')).toContainText('DAY STREAK');
  await expect(tid(page, 'goals-panel')).toContainText('1/3 done');
  await tid(page, 'goal-g-1').click();
  await expect(tid(page, 'goals-panel')).toContainText('2/3 done');
  await expect(tid(page, 'badges-panel')).toContainText('3/6 earned');
  await expect(tid(page, 'quick-progress')).toBeVisible();
});

test('tutor dashboard: earnings, students, accepting a request adds it to the schedule', async ({ page }) => {
  await onboard(page, 'tutor');
  await expect(tid(page, 'tutor-hero')).toContainText('₹42,600');
  await expect(tid(page, 'students-panel')).toContainText('Aarav Menon');
  await expect(tid(page, 'requests-panel')).toContainText('2 NEW');
  await tid(page, 'accept-rq-1').click();
  await expect(tid(page, 'request-rq-1')).toHaveCount(0);
  await expect(tid(page, 'teaching-ts-rq-1')).toContainText('Harini');
  await tid(page, 'decline-rq-2').click();
  await expect(tid(page, 'requests-panel')).toContainText('all caught up');
  await tid(page, 'tab-bookings').click();
  await expect(tid(page, 'schedule-ts-rq-1')).toBeVisible();
});
