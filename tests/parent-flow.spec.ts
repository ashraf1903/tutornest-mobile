import { expect, test } from '@playwright/test';
import { freshStart, onboard, tid } from './helpers';

test('first run shows onboarding before the Parent dashboard', async ({ page }) => {
  await freshStart(page);
  await page.goto('/');
  await expect(page).toHaveURL(/\/welcome/);
  await expect(page.getByText('Learn • Connect • Grow').first()).toBeVisible();
  await page.goto('/home');
  await expect(page).toHaveURL(/\/welcome/);
});

test('profile form validates required fields inline', async ({ page }) => {
  await freshStart(page);
  await tid(page, 'get-started').click();
  await tid(page, 'role-parent').click();
  await tid(page, 'continue-role').click();
  await tid(page, 'field-name').fill('');
  await tid(page, 'field-location').fill('');
  await tid(page, 'subject-Mathematics').click();
  await tid(page, 'subject-Science').click();
  await tid(page, 'save-profile').click();
  await expect(page.getByText('Enter a name with at least 2 letters.')).toBeVisible();
  await expect(page.getByText('Pick at least one subject.')).toBeVisible();
  await expect(page.getByText('Enter your area or city.')).toBeVisible();
  await expect(page).toHaveURL(/create-profile/);
});

test('parent flow: onboarding → search → book → classroom → review', async ({ page }) => {
  await onboard(page, 'parent');
  await expect(tid(page, 'greeting')).toHaveText('Hello, Parent!');

  // Search & filter
  await tid(page, 'quick-find').click();
  await expect(tid(page, 'tutor-card-priya-sharma')).toBeVisible();
  await expect(tid(page, 'tutor-card-arjun-ravi')).toBeVisible();
  await tid(page, 'tutor-search').fill('Mathematics');
  await tid(page, 'class-11-12').click();
  await tid(page, 'mode-home').click();
  await expect(tid(page, 'result-count')).toHaveText('2 tutors found');
  await tid(page, 'tutor-search').fill('Tamil');
  await expect(tid(page, 'empty-state')).toBeVisible();
  await tid(page, 'empty-reset').click();
  await expect(tid(page, 'result-count')).toHaveText('6 tutors found');

  // Details & reviews
  await tid(page, 'tutor-card-priya-sharma').click();
  await expect(page.getByText('4.8').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('(120 reviews)').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('B.Sc Mathematics').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('5 km away').filter({ visible: true })).toBeVisible();
  await tid(page, 'detail-tab-reviews').click();
  await expect(tid(page, 'reviews-panel')).toBeVisible();
  await tid(page, 'detail-tab-slots').click();
  await expect(tid(page, 'slots-panel')).toBeVisible();

  // Book & pay (demo) — double tap must create one booking only
  await tid(page, 'book-session').click();
  await expect(page.getByText('Demo payment').filter({ visible: true }).first()).toBeVisible();
  await page.locator('[data-testid^="slot-"]').filter({ visible: true }).first().click();
  await tid(page, 'book-mode-online').click();
  await tid(page, 'pay-confirm').dblclick();
  await expect(tid(page, 'session-confirmed')).toHaveText('Session Confirmed!');
  const bookings = await page.evaluate(() => JSON.parse(localStorage.getItem('tutornest:snapshot')!).bookings.length);
  expect(bookings).toBe(3);

  // Classroom
  await tid(page, 'open-classroom').click();
  await expect(page.getByText('Demo classroom').filter({ visible: true }).first()).toBeVisible();
  await tid(page, 'toggle-mic').click();
  await expect(page.getByText('Mic off')).toBeVisible();
  await tid(page, 'toggle-camera').click();
  await expect(page.getByText('Camera off').first()).toBeVisible();
  await tid(page, 'end-call').click();
  await tid(page, 'confirm-ok').click();

  // Review (one per booking)
  await expect(tid(page, 'session-completed')).toHaveText('Session Completed!');
  await tid(page, 'submit-review').click();
  await expect(page.getByText('Please tap a star to rate the session.')).toBeVisible();
  await tid(page, 'star-4').click();
  await tid(page, 'review-text').fill('Clear and patient — great first class.');
  await tid(page, 'submit-review').click();
  await expect(tid(page, 'review-done')).toBeVisible();
  await tid(page, 'view-reviews').click();
  await expect(tid(page, 'reviews-panel').getByText('Clear and patient — great first class.')).toBeVisible();
  await expect(page.getByText('(121 reviews)').filter({ visible: true }).first()).toBeVisible();

  // Completed booking shows the review, no second review allowed
  await page.goto('/bookings');
  await tid(page, 'bookings-tab-completed').click();
  await expect(page.getByText('You rated 4/5')).toBeVisible();
});
