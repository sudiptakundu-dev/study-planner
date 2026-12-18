import { expect, test } from '@playwright/test';

test.describe('Authentication UI flows', () => {
  test('redirects unauthenticated user to /login and validates empty form', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login/);

    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Email address is required.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
  });

  test('toggles password visibility on login page', async ({ page }) => {
    await page.goto('/login');
    const passwordInput = page.getByLabel('Password', { exact: true });
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('validates registration form fields', async ({ page }) => {
    await page.goto('/register');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Full name is required.')).toBeVisible();
    await expect(page.getByText('Email address is required.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
    await expect(page.getByText('Please confirm your password.')).toBeVisible();
  });

  test('validates forgot password form', async ({ page }) => {
    await page.goto('/forgot-password');
    await page.getByRole('button', { name: 'Send recovery link' }).click();
    await expect(page.getByText('Email address is required.')).toBeVisible();
  });
});
