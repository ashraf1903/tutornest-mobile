import { expect, test } from '@playwright/test';
import { mockWikipedia } from './fakes';
import { onboard, tid } from './helpers';

test('Explore More: subject card opens real learning content with a source link', async ({ page }) => {
  await mockWikipedia(page);
  await onboard(page);
  await tid(page, 'explore-more').click();
  await tid(page, 'explore-subject-Mathematics').click();
  await expect(page).toHaveURL(/learn\/Mathematics/);
  await expect(tid(page, 'overview-title')).toHaveText('Mathematics');
  await expect(tid(page, 'overview-summary')).toContainText('Mathematics is the study of numbers, shapes and patterns.');
  await expect(tid(page, 'overview-source').locator('[href]').first()).toHaveAttribute('href', 'https://simple.wikipedia.org/wiki/Mathematics');

  await tid(page, 'topic-Fraction').click();
  await expect(tid(page, 'topic-title')).toHaveText('Fraction');
  await expect(tid(page, 'topic-source')).toContainText('Simple English Wikipedia · Fraction');

  // Search with results, then with no results.
  await tid(page, 'learn-search').fill('photosynthesis');
  await tid(page, 'learn-search-go').click();
  await expect(page.getByTestId('search-result').filter({ visible: true })).toHaveCount(1);
  await page.getByTestId('search-result').filter({ visible: true }).first().click();
  await expect(tid(page, 'topic-title')).toHaveText('Photosynthesis');
  await tid(page, 'learn-search').fill('zzqxv');
  await tid(page, 'learn-search-go').click();
  await expect(page.getByText('No articles found for “zzqxv”')).toBeVisible();

  // Still links to tutors for the subject.
  await tid(page, 'find-subject-tutors').click();
  await expect(tid(page, 'tutor-search')).toHaveValue('Mathematics');
});

test('Explore More: loading and fetch-failure states with retry', async ({ page }) => {
  await mockWikipedia(page, 'down');
  await onboard(page);
  await page.goto('/learn/Science');
  await expect(tid(page, 'overview-error')).toBeVisible();
  await expect(tid(page, 'overview-error')).toContainText('couldn’t reach Wikipedia');
  await page.unroute(/wikipedia\.org/);
  let release: () => void = () => undefined;
  const gate = new Promise<void>((r) => (release = r));
  await page.route(/wikipedia\.org/, async (route) => {
    await gate;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ type: 'standard', title: 'Science', extract: 'Science is a way of learning about the world. Scientists test ideas with experiments.', content_urls: { desktop: { page: 'https://simple.wikipedia.org/wiki/Science' } } }) });
  });
  await tid(page, 'overview-retry').click();
  await expect(tid(page, 'overview-loading')).toBeVisible();
  release();
  await expect(tid(page, 'overview-summary')).toContainText('Science is a way of learning about the world.');
});

test('Explore More: rate-limited source shows an honest message', async ({ page }) => {
  await mockWikipedia(page, 'rate-limited');
  await onboard(page);
  await page.goto('/learn/English');
  await expect(tid(page, 'overview-error')).toContainText('too many requests');
});

test('Tamil Nadu subjects and practice change with class and higher-secondary group', async ({ page }) => {
  await mockWikipedia(page);
  await onboard(page);
  await tid(page, 'explore-more').click();
  await tid(page, 'curriculum-class-2').click();
  await expect(tid(page, 'explore-subject-Environmental-Studies')).toBeVisible();
  await expect(tid(page, 'explore-subject-Science')).toHaveCount(0);
  await tid(page, 'curriculum-class-3').click();
  await expect(tid(page, 'explore-subject-Science')).toBeVisible();
  await expect(tid(page, 'explore-subject-Social-Studies')).toContainText('Social Science');
  await tid(page, 'curriculum-class-10').click();
  await expect(tid(page, 'explore-subject-Mathematics')).toContainText('Coordinate geometry');
  await tid(page, 'curriculum-class-11').click();
  await expect(tid(page, 'explore-subject-Computer-Science')).toBeVisible();
  await tid(page, 'curriculum-group-biology').click();
  await expect(tid(page, 'explore-subject-Biology')).toBeVisible();
  await expect(tid(page, 'explore-subject-Computer-Science')).toHaveCount(0);
  await tid(page, 'curriculum-group-commerce').click();
  await expect(tid(page, 'explore-subject-Accountancy')).toContainText('Journal entries');
  await expect(tid(page, 'explore-subject-Physics')).toHaveCount(0);
  await tid(page, 'curriculum-class-12').click();
  await expect(tid(page, 'explore-subject-Accountancy')).toContainText('Partnership accounts');
  await tid(page, 'explore-subject-Accountancy').click();
  await expect(tid(page, 'curriculum-practice')).toContainText('Partnership accounts');
  await expect(tid(page, 'curriculum-practice').locator('a')).toHaveAttribute('href', 'https://textbookcorp.tn.gov.in/textbook1.php');
});

test('a Tamil Nadu class and subject carry from Explore into the booked classroom', async ({ page }) => {
  await mockWikipedia(page);
  await onboard(page);
  await tid(page, 'explore-more').click();
  await tid(page, 'curriculum-class-7').click();
  await tid(page, 'explore-subject-Science').click();
  await expect(tid(page, 'curriculum-practice')).toContainText('Heat and temperature');
  await tid(page, 'find-subject-tutors').click();
  await tid(page, 'tutor-card-priya-sharma').click();
  await tid(page, 'book-session').click();
  await expect(page).toHaveURL(/grade=7/);
  await tid(page, 'book-mode-online').click();
  await page.locator('[data-testid^="slot-"]').filter({ visible: true }).first().click();
  await tid(page, 'pay-confirm').click();
  await expect(tid(page, 'screen-booking-confirmed')).toContainText('Your Science session');
  await tid(page, 'open-classroom').click();
  await expect(tid(page, 'classroom-practice')).toContainText('Class 7 practice');
  await expect(tid(page, 'classroom-practice')).toContainText('Heat and temperature');
});
