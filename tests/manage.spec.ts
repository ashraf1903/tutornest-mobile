import { expect, test } from '@playwright/test';
import { mockWikipedia } from './fakes';
import { onboard, tid } from './helpers';

const snapshot = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('tutornest:snapshot')!));

test('reschedule moves the booking and releases the old slot; cancel releases the slot', async ({ page }) => {
  await onboard(page);
  await tid(page, 'tab-bookings').click();
  await expect(tid(page, 'bookings-tab-upcoming')).toContainText('Upcoming (1)');
  const before = await snapshot(page);
  const oldSlot = before.bookings.find((b: { id: string }) => b.id === 'bk-seed-upcoming').slotId;

  await tid(page, 'reschedule-bk-seed-upcoming').click();
  const sheet = tid(page, 'reschedule-sheet');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: /\d+ slots available$/ }).first().click();
  await sheet.locator('[data-testid^="slot-"]').first().click();
  await tid(page, 'confirm-reschedule').click();
  await expect(page.getByText(/Rescheduled to/)).toBeVisible();

  const after = await snapshot(page);
  const moved = after.bookings.find((b: { id: string }) => b.id === 'bk-seed-upcoming');
  expect(moved.slotId).not.toBe(oldSlot);
  expect(after.slots.find((s: { id: string }) => s.id === oldSlot).bookingId).toBeNull();
  expect(after.slots.find((s: { id: string }) => s.id === moved.slotId).bookingId).toBe('bk-seed-upcoming');

  // Cancel with confirmation
  await tid(page, 'cancel-bk-seed-upcoming').click();
  await expect(tid(page, 'confirm-dialog')).toBeVisible();
  await tid(page, 'confirm-cancel').click();
  await expect(tid(page, 'booking-bk-seed-upcoming')).toBeVisible();
  await tid(page, 'cancel-bk-seed-upcoming').click();
  await tid(page, 'confirm-ok').click();
  await expect(page.getByText(/Booking cancelled/)).toBeVisible();
  const cancelled = await snapshot(page);
  expect(cancelled.bookings.find((b: { id: string }) => b.id === 'bk-seed-upcoming').status).toBe('cancelled');
  expect(cancelled.slots.find((s: { id: string }) => s.id === moved.slotId).bookingId).toBeNull();

  await tid(page, 'bookings-tab-completed').click();
  await expect(tid(page, 'booking-bk-seed-upcoming')).toContainText('CANCELLED');
  await expect(tid(page, 'booking-bk-seed-completed')).toContainText('COMPLETED');
  await tid(page, 'review-bk-seed-completed').click();
  await expect(tid(page, 'session-completed')).toBeVisible();
});

test('reschedule to a slot that was taken keeps the original reservation', async ({ page }) => {
  await onboard(page);
  await tid(page, 'tab-bookings').click();
  await tid(page, 'reschedule-bk-seed-upcoming').click();
  const sheet = tid(page, 'reschedule-sheet');
  const dateButton = sheet.getByRole('button', { name: /[2-9] slots available$/ }).first();
  const dateId = (await dateButton.getAttribute('data-testid'))!;
  await dateButton.click();
  const slotButton = sheet.locator('[data-testid^="slot-"]').first();
  const slotId = (await slotButton.getAttribute('data-testid'))!.replace('slot-', '');
  await slotButton.click();
  // Simulate another device taking that slot by updating persisted state, then reload the store view.
  const before = await snapshot(page);
  await page.evaluate((id) => {
    const s = JSON.parse(localStorage.getItem('tutornest:snapshot')!);
    s.slots.find((x: { id: string }) => x.id === id).bookingId = 'someone-else';
    localStorage.setItem('tutornest:snapshot', JSON.stringify(s));
  }, slotId);
  await page.reload();
  await tid(page, 'reschedule-bk-seed-upcoming').click();
  const sheet2 = tid(page, 'reschedule-sheet');
  await sheet2.getByTestId(dateId).click();
  await expect(sheet2.locator(`[data-testid="slot-${slotId}"]`)).toHaveCount(0);
  await page.keyboard.press('Escape');
  const after = await snapshot(page);
  expect(after.bookings.find((b: { id: string }) => b.id === 'bk-seed-upcoming').slotId).toBe(before.bookings.find((b: { id: string }) => b.id === 'bk-seed-upcoming').slotId);
});

test('home visit booking can be completed from booking details', async ({ page }) => {
  await onboard(page);
  await page.goto('/tutors/rahul-verma');
  await tid(page, 'book-session').click();
  await page.locator('[data-testid^="slot-"]').filter({ visible: true }).first().click();
  await tid(page, 'pay-confirm').click();
  await expect(tid(page, 'session-confirmed')).toBeVisible();
  await expect(tid(page, 'open-classroom')).toHaveCount(0);
  await tid(page, 'go-bookings').click();
  const card = page.locator('[data-testid^="booking-bk-"]').filter({ hasText: 'Rahul Verma' }).filter({ visible: true }).first();
  await card.getByRole('button').first().click();
  await card.locator('[data-testid^="complete-"]').click();
  await expect(tid(page, 'session-completed')).toBeVisible();
});

test('chat message persists after refresh', async ({ page }) => {
  await onboard(page);
  await tid(page, 'tab-chat').click();
  await expect(page.getByText('Online · demo status').filter({ visible: true }).first()).toBeVisible();
  await tid(page, 'thread-th-priya').click();
  await expect(tid(page, 'send-message')).toHaveAttribute('aria-disabled', 'true');
  await tid(page, 'compose-input').fill('   ');
  await expect(tid(page, 'send-message')).toHaveAttribute('aria-disabled', 'true');
  await tid(page, 'compose-input').fill('Can we cover algebra next time?');
  await tid(page, 'send-message').click();
  await expect(tid(page, 'message-list').getByText('Can we cover algebra next time?', { exact: true })).toBeVisible();
  await expect(tid(page, 'compose-input')).toHaveValue('');
  await page.reload();
  await expect(tid(page, 'message-list').getByText('Can we cover algebra next time?', { exact: true })).toBeVisible();
});

test('explore subject → learning page → Find a Tutor with the filter applied', async ({ page }) => {
  await mockWikipedia(page, 'down');
  await onboard(page);
  await tid(page, 'explore-more').click();
  await tid(page, 'explore-subject-Tamil').click();
  await expect(page).toHaveURL(/learn\/Tamil/);
  await tid(page, 'find-subject-tutors').click();
  await expect(page).toHaveURL(/tutors\?subject=Tamil/);
  await expect(tid(page, 'tutor-search')).toHaveValue('Tamil');
  await expect(tid(page, 'result-count')).toHaveText('1 tutor found');
  await expect(tid(page, 'tutor-card-divya-natarajan')).toBeVisible();
  await page.goto('/explore');
  await tid(page, 'explore-tab-tutors').click();
  await tid(page, 'tutor-card-arjun-ravi').click();
  await expect(tid(page, 'tutor-name')).toHaveText('Arjun Ravi');
});

test('progress shows the seeded score and accessible chart text', async ({ page }) => {
  await onboard(page);
  await tid(page, 'quick-progress').click();
  await expect(tid(page, 'performance-score')).toHaveText('87%');
  await expect(tid(page, 'progress-chart')).toHaveAttribute('aria-label', /Wk 6: 87%/);
  await expect(tid(page, 'stat-attendance')).toBeVisible();
  await expect(tid(page, 'stat-assignments')).toBeVisible();
  await expect(tid(page, 'stat-topic-mastery')).toBeVisible();
});

test('profile edit and confirmed Reset Demo Data', async ({ page }) => {
  await onboard(page);
  await tid(page, 'tab-profile').click();
  await tid(page, 'edit-profile').click();
  await tid(page, 'field-name').fill('Anitha K');
  await tid(page, 'save-profile').click();
  await expect(tid(page, 'profile-name')).toHaveText('Anitha K');

  await tid(page, 'reset-demo').click();
  await tid(page, 'confirm-ok').click();
  await expect(page).toHaveURL(/\/welcome/);
  const s = await snapshot(page);
  expect(s.profile).toBeNull();
  expect(s.bookings).toHaveLength(2);
});

test('student and tutor roles get their own dashboards', async ({ page }) => {
  await onboard(page, 'student');
  await expect(tid(page, 'greeting')).toHaveText('Hello, Student!');
  await expect(tid(page, 'quick-progress')).toBeVisible();
  await onboard(page, 'tutor');
  await expect(tid(page, 'greeting')).toHaveText('Hello, Tutor!');
  await expect(tid(page, 'teaching-ts-1')).toBeVisible();
  await expect(tid(page, 'quick-messages')).toBeVisible();
  await expect(tid(page, 'quick-profile')).toBeVisible();
  await tid(page, 'tab-bookings').click();
  await expect(tid(page, 'schedule-ts-1')).toBeVisible();
});
