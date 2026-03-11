import { test, expect } from '@playwright/test'

test('items added in one month do not appear in another', async ({ page }) => {
  await page.goto('/')

  // Add an item to Income in current month
  await page.getByTestId('category-income').getByRole('button').first().click()
  await expect(page.getByText('Double-click to edit').first()).toBeVisible()

  // Navigate forward one month (ChevronRight is the second icon button in header)
  await page.locator('button').filter({ has: page.locator('svg') }).nth(1).click()

  // Income table in the new month should be empty
  await expect(page.getByText('No items yet').first()).toBeVisible()
})
