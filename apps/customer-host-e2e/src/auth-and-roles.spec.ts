import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { getRequiredEnv, loginViaKeycloak } from './helpers/auth';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Customer Host — Auth, Roles & Entitlements', () => {
  test('redirects unauthenticated /account visit to Keycloak login', async ({ page }) => {
    await page.goto('/account');
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('GUEST lands on /account/stays, is blocked from /account/lease, and passes a11y', async ({
    page,
  }) => {
    await loginViaKeycloak(
      page,
      getRequiredEnv('E2E_GUEST_USERNAME'),
      getRequiredEnv('E2E_GUEST_PASSWORD'),
    );

    await page.getByRole('link', { name: 'My Account' }).click();
    await expect(page).toHaveURL(/\/account\/stays/);
    await expect(page.locator('main')).toBeVisible();

    const a11y = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(a11y.violations).toEqual([]);

    await page.goto('/account/lease');
    await expect(page).toHaveURL(/\/forbidden/);
  });

  test('RESIDENT lands on /account/lease, is blocked from /account/statements, and passes a11y', async ({
    page,
  }) => {
    await loginViaKeycloak(
      page,
      getRequiredEnv('E2E_RESIDENT_USERNAME'),
      getRequiredEnv('E2E_RESIDENT_PASSWORD'),
    );

    await page.getByRole('link', { name: 'My Account' }).click();
    await expect(page).toHaveURL(/\/account\/lease/);
    await expect(page.locator('main')).toBeVisible();

    const a11y = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(a11y.violations).toEqual([]);

    await page.goto('/account/statements');
    await expect(page).toHaveURL(/\/forbidden/);
  });

  test('OWNER lands on /account/statements, is blocked from /account/lease, and passes a11y', async ({
    page,
  }) => {
    await loginViaKeycloak(
      page,
      getRequiredEnv('E2E_OWNER_USERNAME'),
      getRequiredEnv('E2E_OWNER_PASSWORD'),
    );

    await page.getByRole('link', { name: 'My Account' }).click();
    await expect(page).toHaveURL(/\/account\/statements/);
    await expect(page.locator('main')).toBeVisible();

    const a11y = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(a11y.violations).toEqual([]);

    await page.goto('/account/lease');
    await expect(page).toHaveURL(/\/forbidden/);
  });

  test('logs out cleanly and hides My Account', async ({ page }) => {
    await loginViaKeycloak(
      page,
      getRequiredEnv('E2E_GUEST_USERNAME'),
      getRequiredEnv('E2E_GUEST_PASSWORD'),
    );

    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'My Account' })).toBeHidden();
  });
});
