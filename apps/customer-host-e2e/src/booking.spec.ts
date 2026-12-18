import { expect, Page, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { getRequiredEnv } from './helpers/auth';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function openFirstNightlyPropertyDetail(page: Page): Promise<void> {
  await page.goto('/catalog');

  const firstOrg = page.locator('main').getByRole('link').first();
  await expect(firstOrg).toBeVisible();
  await firstOrg.click();
  await expect(page).toHaveURL(/\/catalog\/[^/]+$/);

  const firstProperty = page.locator('main').getByRole('link').first();
  await expect(firstProperty).toBeVisible();
  await firstProperty.click();
  await expect(page).toHaveURL(/\/catalog\/[^/]+\/[^/]+$/);
}

test.describe('Customer Host — Short-Term Booking', () => {
  test('opens a nightly listing, navigates to /book, and passes WCAG 2.1 AA on detail and booking pages', async ({
                                                                                                                   page,
                                                                                                                 }) => {
    await openFirstNightlyPropertyDetail(page);
    await expect(page.locator('main h1')).toBeVisible();

    const detailA11y = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(detailA11y.violations).toEqual([]);

    const bookLink = page.getByRole('link', { name: 'Book Stay' });
    await expect(bookLink).toBeVisible();
    await bookLink.click();

    await expect(page).toHaveURL(/\/book\/.+/);
    await expect(page.getByRole('heading', { name: 'Book your stay' })).toBeVisible();
    await expect(page.getByLabel('Check-in')).toBeVisible();
    await expect(page.getByLabel('Check-out')).toBeVisible();
    await expect(page.getByLabel('Guests')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Sign in or register to book' }),
    ).toBeVisible();

    const bookingA11y = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(bookingA11y.violations).toEqual([]);
  });

  test('preserves booking URL and guest count across Keycloak sign-in', async ({ page }) => {
    await openFirstNightlyPropertyDetail(page);
    await page.getByRole('link', { name: 'Book Stay' }).click();

    await expect(page).toHaveURL(/\/book\/.+/);
    await page.getByLabel('Guests').fill('3');
    await page.getByRole('button', { name: 'Sign in or register to book' }).click();

    await page.locator('#username').waitFor({ state: 'visible' });
    await page.locator('#username').fill(getRequiredEnv('E2E_GUEST_USERNAME'));
    await page.locator('#password').fill(getRequiredEnv('E2E_GUEST_PASSWORD'));
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/\/book\/.+/);
    await expect(page.getByRole('heading', { name: 'Book your stay' })).toBeVisible();
    await expect(page.getByLabel('Guests')).toHaveValue('3');
    await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
  });
});
