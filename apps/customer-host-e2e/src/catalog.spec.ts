import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Customer Host — Public Catalog', () => {
  test('redirects to /catalog, loads federated listings, and hides My Account when logged out', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/catalog/);
    await expect(page.getByRole('link', { name: 'TPMA' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Catalog' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'My Account' })).toBeHidden();

    const firstListingLink = page.locator('main').getByRole('link').first();
    await expect(firstListingLink).toBeVisible();

    await firstListingLink.click();
    await expect(page).toHaveURL(/\/catalog\/.+/);
    await expect(page.locator('main h1')).toBeVisible();
  });

  test('supports keyboard navigation across the header', async ({ page }) => {
    await page.goto('/catalog');
    await expect(page.locator('main').getByRole('link').first()).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'TPMA' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Catalog' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Log in' })).toBeFocused();
  });

  test('passes WCAG 2.1 AA accessibility checks on /catalog', async ({ page }) => {
    await page.goto('/catalog');
    await expect(page.locator('main').getByRole('link').first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
