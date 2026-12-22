import { expect, test } from '@playwright/test';

/**
 * An unknown NGO id must end on the not found page, not on a stack trace or an
 * endless spinner.
 */
test.describe('unknown NGO page', () => {
  test('shows the not found heading, status text and a link back to the explorer', async ({
    page,
  }) => {
    await page.goto('/ngos/this-ngo-does-not-exist');

    await expect(page.getByRole('heading', { name: 'Page not found', level: 1 })).toBeVisible();
    await expect(page.getByText(/couldn.t find what you were looking for/i)).toBeVisible();

    const explorerLink = page.getByRole('main').getByRole('link', { name: 'Explore NGOs' });
    await expect(explorerLink).toBeVisible();
    await expect(explorerLink).toHaveAttribute('href', /\/ngos$/);
  });
});
