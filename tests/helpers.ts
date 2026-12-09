import { expect, type Page } from '@playwright/test';

/** Visible element by testID (React Navigation keeps earlier screens mounted but hidden). */
export const tid = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true }).first();

export async function freshStart(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/welcome');
}

export async function onboard(page: Page, role: 'parent' | 'student' | 'tutor' = 'parent') {
  await freshStart(page);
  await tid(page, 'get-started').click();
  await tid(page, `role-${role}`).click();
  await tid(page, 'continue-role').click();
  await expect(page).toHaveURL(new RegExp(`create-profile\\?role=${role}`));
  await tid(page, 'save-profile').click();
  await expect(tid(page, 'greeting')).toBeVisible();
}
