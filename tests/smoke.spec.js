import { test, expect } from '@playwright/test'

test('renders all 5 category tables and the month picker', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/january|february|march|april|may|june|july|august|september|october|november|december/i).first()).toBeVisible()
  for (const label of ['Income', 'Bills', 'Expenses', 'Savings', 'Debt']) {
    await expect(page.getByText(label).first()).toBeVisible()
  }
})
